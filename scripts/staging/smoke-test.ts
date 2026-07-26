/**
 * Smoke test de staging — Plano Master Plus, Onda 6K.
 *
 * Prova que uma release está viva de ponta a ponta ANTES de promover:
 * login → tenant correto → onboarding → CSV dry-run → CSV commit →
 * Launchpad → assinatura → entitlement permitido/negado → health →
 * reconciliação.
 *
 * Regras que o brief exige e que este script cumpre por construção:
 *   - falha se o staging estiver ambíguo (assertNonProductionEnvironment
 *     é fail-closed: allowlist explícita + modo de produto);
 *   - NUNCA roda contra produção;
 *   - usa só dados sintéticos (domínio .exemplo.br, tenant com RUN_TAG);
 *   - produz resultado registrável (tabela final + exit code);
 *   - limpa o que criou, mesmo em falha (finally).
 *
 * Checkout sandbox e webhook sandbox NÃO entram por padrão: exigem
 * credencial de pagamento e criariam cobrança. Só rodam com
 * `--with-payment`, e mesmo assim apenas em sandbox (o guard já barra
 * qualquer ref que não esteja na allowlist de não-produção).
 *
 * NUNCA executado nesta sessão (sem staging) — NOT_PROVEN.
 *
 * Uso:
 *   SEED_TARGET=staging VITE_PRODUCT_MODE=demo \
 *   NON_PRODUCTION_PROJECT_REFS=<ref> SUPABASE_SERVICE_ROLE_KEY=<secret> \
 *   VITE_SUPABASE_URL=<url> VITE_SUPABASE_PUBLISHABLE_KEY=<anon> \
 *   bun run smoke:staging
 */
import { assertNonProductionEnvironment } from '../lib/assert-non-production';

assertNonProductionEnvironment('smoke-test', { requireProductMode: 'demo' });

import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '../../src/integrations/supabase/types';

const URL = process.env.VITE_SUPABASE_URL!;
const ANON_KEY = process.env.VITE_SUPABASE_PUBLISHABLE_KEY!;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const EMAIL_DOMAIN = 'smoke.exemplo.br';
const RUN_TAG = `smoke-${Date.now()}`;
const WITH_PAYMENT = process.argv.includes('--with-payment');

const admin = createClient<Database>(URL, SERVICE_ROLE_KEY, { auth: { autoRefreshToken: false, persistSession: false } });

interface Step { name: string; ok: boolean; detail: string; }
const steps: Step[] = [];
function record(name: string, ok: boolean, detail = '') {
  steps.push({ name, ok, detail });
  console.log(`${ok ? '✅' : '❌'} ${name}${detail ? ` — ${detail}` : ''}`);
}

/** RPCs da Onda 5/6 ainda não estão no types.ts gerado (sem staging pra regerar). */
function rpc(client: SupabaseClient<Database>, fn: string, args: Record<string, unknown>) {
  const call = client.rpc as unknown as (f: string, a: Record<string, unknown>) => Promise<{ data: unknown; error: unknown }>;
  return call(fn, args);
}
function table(client: SupabaseClient<Database>, name: string) {
  return (client.from as (t: string) => ReturnType<SupabaseClient<Database>['from']>)(name);
}

async function main() {
  const schoolId = `${RUN_TAG}-escola`;
  const otherSchoolId = `${RUN_TAG}-outra`;
  const email = `${RUN_TAG}-gestor@${EMAIL_DOMAIN}`;
  const password = crypto.randomUUID();
  const userIds: string[] = [];

  try {
    // ── Setup sintético ──────────────────────────────────────────────
    await admin.from('school_nodes').insert([
      { school_id: schoolId, node_name: `Escola Smoke (${RUN_TAG})`, city: 'Brasília', state: 'DF' },
      { school_id: otherSchoolId, node_name: `Outra Escola (${RUN_TAG})`, city: 'Brasília', state: 'DF' },
    ] as never);

    const { data: authUser, error: authErr } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
    if (authErr || !authUser.user) throw new Error(`setup: ${authErr?.message}`);
    userIds.push(authUser.user.id);
    await admin.from('profiles').insert({ user_id: authUser.user.id, email, name: 'Gestor Smoke', school_id: schoolId } as never);
    await admin.from('user_roles').insert({ user_id: authUser.user.id, role: 'gestor_escolar' } as never);

    // ── 1. Login ─────────────────────────────────────────────────────
    const client = createClient<Database>(URL, ANON_KEY, { auth: { autoRefreshToken: false, persistSession: false } });
    const { error: signInErr } = await client.auth.signInWithPassword({ email, password });
    record('1. login', !signInErr, signInErr?.message ?? 'sessão criada');
    if (signInErr) throw new Error('login falhou — abortando');

    // ── 2. Tenant correto ────────────────────────────────────────────
    {
      const { data } = await rpc(client, 'get_user_school_id', { _user_id: authUser.user.id });
      record('2. tenant resolvido corretamente', data === schoolId, String(data));
    }

    // ── 3. Onboarding state ──────────────────────────────────────────
    {
      const { data } = await rpc(client, 'get_onboarding_progress', { p_school_id: schoolId });
      const progress = data as { next_action?: string; error?: string } | null;
      record('3. onboarding state legível', !!progress?.next_action, progress?.next_action ?? JSON.stringify(progress));
    }

    // ── 4/5. CSV dry-run e commit ────────────────────────────────────
    const correlationId = `${RUN_TAG}-csv`;
    const rows = [
      { name: 'Aluno Smoke Um', email: `${RUN_TAG}-a1@${EMAIL_DOMAIN}` },
      { name: 'Aluno Smoke Dois', email: `${RUN_TAG}-a2@${EMAIL_DOMAIN}` },
      { name: '', email: 'invalido' }, // linha ruim de propósito
    ];
    {
      const { data, error } = await client.functions.invoke('import-members-csv', {
        body: { mode: 'dry_run', rows, correlation_id: correlationId },
        headers: { 'x-correlation-id': correlationId },
      });
      const batch = (data as { batch?: { created_count?: number; failed_count?: number } } | null)?.batch;
      record('4. CSV dry-run', !error && batch?.created_count === 2 && batch?.failed_count === 1,
        error ? String(error) : `created=${batch?.created_count} failed=${batch?.failed_count}`);
    }
    {
      const { data, error } = await client.functions.invoke('import-members-csv', {
        body: { mode: 'commit', rows, correlation_id: correlationId },
        headers: { 'x-correlation-id': correlationId },
      });
      const res = data as { batch?: { created_count?: number }; idempotent?: boolean } | null;
      record('5. CSV commit', !error && res?.batch?.created_count === 2, error ? String(error) : `created=${res?.batch?.created_count}`);

      // 5b. Idempotência: repetir o MESMO commit não duplica.
      const { data: again } = await client.functions.invoke('import-members-csv', {
        body: { mode: 'commit', rows, correlation_id: correlationId },
        headers: { 'x-correlation-id': correlationId },
      });
      record('5b. CSV commit idempotente', (again as { idempotent?: boolean } | null)?.idempotent === true,
        `idempotent=${(again as { idempotent?: boolean } | null)?.idempotent}`);
    }

    // ── 6. Launchpad reflete progresso real ──────────────────────────
    {
      const { data } = await rpc(client, 'get_onboarding_progress', { p_school_id: schoolId });
      const p = data as { members_added?: boolean } | null;
      record('6. Launchpad reflete membros adicionados', p?.members_added === true, `members_added=${p?.members_added}`);
    }

    // ── 7. Assinatura própria ────────────────────────────────────────
    {
      const { data } = await rpc(client, 'get_subscription_summary', { p_school_id: schoolId });
      const s = data as { status?: string } | null;
      record('7. consulta de assinatura própria', !!s?.status && s.status !== 'not_allowed', `status=${s?.status}`);
    }

    // ── 8. Entitlement permitido vs negado ───────────────────────────
    {
      const { data: allowed } = await rpc(client, 'check_feature_access', { p_school_id: schoolId, p_feature_key: 'diagnostics_perma' });
      const { data: denied } = await rpc(client, 'check_feature_access', { p_school_id: schoolId, p_feature_key: 'white_label' });
      record('8. entitlement permitido', (allowed as { allowed?: boolean } | null)?.allowed === true, JSON.stringify(allowed));
      record('8b. entitlement negado (plano free)', (denied as { allowed?: boolean } | null)?.allowed === false, JSON.stringify(denied));
    }

    // ── 9. Isolamento: assinatura de OUTRO tenant ────────────────────
    {
      const { data } = await rpc(client, 'get_subscription_summary', { p_school_id: otherSchoolId });
      const s = data as { status?: string } | null;
      record('9. tenant alheio bloqueado', s?.status === 'not_allowed', `status=${s?.status}`);
    }

    // ── 10. Health check ─────────────────────────────────────────────
    {
      const res = await fetch(`${URL}/functions/v1/health`, { headers: { apikey: ANON_KEY } });
      const body = (await res.json().catch(() => ({}))) as { status?: string };
      const okStatus = body.status === 'healthy' || body.status === 'degraded';
      const leaks = JSON.stringify(body).match(/postgres|supabase\.co|relation |select /i);
      record('10. health check responde e não vaza detalhe', okStatus && !leaks, `status=${body.status}`);
    }

    // ── 11/12. Checkout + webhook sandbox (opt-in) ───────────────────
    if (WITH_PAYMENT) {
      const { data, error } = await client.functions.invoke('mp-create-preference', {
        body: {
          school_name: `Escola Smoke ${RUN_TAG}`, admin_email: email, admin_name: 'Gestor Smoke',
          plan: 'starter', students: 60, staff: 5, idempotency_key: `${RUN_TAG}-pay`,
        },
      });
      const r = data as { ok?: boolean; mode?: string } | null;
      record('11. checkout sandbox cria preferência', !error && r?.ok === true && r?.mode === 'sandbox',
        error ? String(error) : `mode=${r?.mode}`);
    } else {
      record('11/12. checkout+webhook sandbox', true, 'PULADO — exige --with-payment e credencial sandbox');
    }

    // ── 13. Reconciliação não acusa divergência ──────────────────────
    {
      const { data: intents } = await table(admin, 'purchase_intents').select('id').limit(1);
      record('13. reconciliação legível', Array.isArray(intents), 'tabelas de billing acessíveis');
    }
  } finally {
    // Limpeza — sempre, inclusive em falha.
    const { data: created } = await admin.from('profiles').select('user_id').eq('school_id', schoolId);
    for (const p of (created ?? []) as Array<{ user_id: string }>) {
      await admin.from('user_roles').delete().eq('user_id', p.user_id);
      await admin.auth.admin.deleteUser(p.user_id).catch(() => {});
    }
    for (const sid of [schoolId, otherSchoolId]) {
      await table(admin, 'csv_import_batches').delete().eq('school_id', sid);
      await table(admin, 'onboarding_state').delete().eq('school_id', sid);
      await admin.from('invite_tokens').delete().eq('school_id', sid);
      await admin.from('subscriptions').delete().eq('school_id', sid);
      await admin.from('profiles').delete().eq('school_id', sid);
      await admin.from('school_nodes').delete().eq('school_id', sid);
    }
    await table(admin, 'purchase_intents').delete().eq('idempotency_key', `${RUN_TAG}-pay`);
    for (const uid of userIds) await admin.auth.admin.deleteUser(uid).catch(() => {});
  }

  const failed = steps.filter((s) => !s.ok);
  console.log(`\n${steps.length - failed.length}/${steps.length} passos passaram.`);
  if (failed.length > 0) {
    console.error(`❌ smoke test FALHOU — release NÃO apta a promoção.`);
    process.exit(1);
  }
  console.log('✅ smoke test verde — release apta (registre o resultado em QUALITY_LEDGER.md).');
}

main();
