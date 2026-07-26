/**
 * restore-verify — Plano Master Plus, Onda 6H.
 *
 * Valida um ambiente RESTAURADO a partir de backup. Responde a pergunta
 * que só um restore de verdade responde: "o que voltou é utilizável?".
 *
 * Um backup nunca restaurado é uma hipótese, não uma garantia. Este
 * script transforma a hipótese em evidência — mas ele PRÓPRIO nunca foi
 * executado (não há staging): estado RESTORE-TEST-PREPARED, não PROVEN.
 *
 * Somente leitura, exceto pelos dois tenants sintéticos que cria e
 * remove para provar isolamento. Guard fail-closed no topo.
 *
 * Uso (contra o projeto RESTAURADO, nunca produção):
 *   SEED_TARGET=staging VITE_PRODUCT_MODE=demo \
 *   NON_PRODUCTION_PROJECT_REFS=<ref-do-projeto-restaurado> \
 *   SUPABASE_SERVICE_ROLE_KEY=<secret> VITE_SUPABASE_URL=<url> \
 *   VITE_SUPABASE_PUBLISHABLE_KEY=<anon> \
 *   bun run restore:verify
 */
import { assertNonProductionEnvironment } from '../lib/assert-non-production';

assertNonProductionEnvironment('restore-verify', { requireProductMode: 'demo' });

import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '../../src/integrations/supabase/types';
import { CRITICAL_DB_FUNCTIONS } from '../../supabase/functions/_shared/health';

const URL = process.env.VITE_SUPABASE_URL!;
const ANON_KEY = process.env.VITE_SUPABASE_PUBLISHABLE_KEY!;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const RUN_TAG = `restore-${Date.now()}`;

const admin = createClient<Database>(URL, SERVICE_ROLE_KEY, { auth: { autoRefreshToken: false, persistSession: false } });

interface Check { name: string; ok: boolean; detail: string; }
const checks: Check[] = [];
function record(name: string, ok: boolean, detail = '') {
  checks.push({ name, ok, detail });
  console.log(`${ok ? '✅' : '❌'} ${name}${detail ? ` — ${detail}` : ''}`);
}

function table(client: SupabaseClient<Database>, name: string) {
  return (client.from as (t: string) => ReturnType<SupabaseClient<Database>['from']>)(name);
}
function rpc(client: SupabaseClient<Database>, fn: string, args: Record<string, unknown>) {
  const call = client.rpc as unknown as (f: string, a: Record<string, unknown>) => Promise<{ data: unknown; error: unknown }>;
  return call(fn, args);
}

/** Tabelas cuja AUSÊNCIA significa restore incompleto. */
const CRITICAL_TABLES = [
  'profiles', 'user_roles', 'school_nodes', 'class_teams',
  'subscriptions', 'purchase_intents', 'payment_webhook_events', 'subscription_transitions',
  'check_ins', 'diagnostic_results',
  'onboarding_state', 'csv_import_batches', 'invite_tokens',
  'audit_log', 'lgpd_data_requests', 'plan_catalog_versions', 'plan_features',
] as const;

async function main() {
  const schoolA = `${RUN_TAG}-a`;
  const schoolB = `${RUN_TAG}-b`;
  const userIds: string[] = [];

  try {
    // ── 1. Tabelas críticas presentes e legíveis ─────────────────────
    const missing: string[] = [];
    for (const t of CRITICAL_TABLES) {
      const { error } = await table(admin, t).select('*', { count: 'exact', head: true }).limit(1);
      if (error) missing.push(`${t} (${error.message.slice(0, 60)})`);
    }
    record('1. tabelas críticas presentes', missing.length === 0,
      missing.length ? `AUSENTES: ${missing.join(', ')}` : `${CRITICAL_TABLES.length} tabelas ok`);

    // ── 2. Contagens plausíveis ──────────────────────────────────────
    // Um restore que traz o schema mas nenhum dado é tão inútil quanto
    // nenhum restore — e passaria na checagem 1 sem isto.
    {
      const { count: schools } = await admin.from('school_nodes').select('*', { count: 'exact', head: true });
      const { count: profiles } = await admin.from('profiles').select('*', { count: 'exact', head: true });
      const { count: catalog } = await table(admin, 'plan_catalog_versions').select('*', { count: 'exact', head: true });
      const plausible = (schools ?? 0) > 0 && (profiles ?? 0) > 0 && (catalog ?? 0) > 0;
      record('2. contagens plausíveis', plausible,
        `escolas=${schools} perfis=${profiles} catálogo=${catalog}`);
    }

    // ── 3. Funções críticas instaladas ───────────────────────────────
    {
      const broken: string[] = [];
      const { error: e1 } = await rpc(admin, 'is_admin', { _user_id: '00000000-0000-0000-0000-000000000000' });
      if (e1) broken.push('is_admin');
      const { error: e2 } = await rpc(admin, 'compute_purchase_quote', { p_plan: 'starter', p_students: 100, p_staff: 10 });
      if (e2) broken.push('compute_purchase_quote');
      const { error: e3 } = await rpc(admin, 'get_school_seat_usage', { p_school_id: 'inexistente' });
      if (e3) broken.push('get_school_seat_usage');
      record('3. funções críticas instaladas', broken.length === 0,
        broken.length ? `AUSENTES: ${broken.join(', ')}` : `amostra de ${CRITICAL_DB_FUNCTIONS.length} esperadas responde`);
    }

    // ── 4. Constraint de idempotência preservada ─────────────────────
    // UNIQUE some silenciosamente em restore mal feito — e sem ela a
    // importação CSV e o webhook voltam a duplicar.
    {
      const corr = `${RUN_TAG}-dup`;
      await admin.from('school_nodes').insert({ school_id: schoolA, node_name: `A ${RUN_TAG}`, city: 'Brasília', state: 'DF' } as never);
      const row = { correlation_id: corr, school_id: schoolA, created_by: '00000000-0000-0000-0000-000000000000', mode: 'commit', status: 'completed' };
      const { error: first } = await table(admin, 'csv_import_batches').insert(row as never);
      const { error: second } = await table(admin, 'csv_import_batches').insert(row as never);
      record('4. UNIQUE de idempotência ativa', !first && !!second,
        second ? 'segunda inserção rejeitada (correto)' : 'DUPLICATA ACEITA — constraint perdida no restore');
      await table(admin, 'csv_import_batches').delete().eq('correlation_id', corr);
    }

    // ── 5. RLS habilitada + isolamento real entre tenants ────────────
    {
      await admin.from('school_nodes').insert({ school_id: schoolB, node_name: `B ${RUN_TAG}`, city: 'Brasília', state: 'DF' } as never);
      const email = `${RUN_TAG}@restore.exemplo.br`;
      const password = crypto.randomUUID();
      const { data: au, error: aErr } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
      if (aErr || !au.user) throw new Error(`setup usuário: ${aErr?.message}`);
      userIds.push(au.user.id);
      await admin.from('profiles').insert({ user_id: au.user.id, email, name: 'Restore Test', school_id: schoolA } as never);
      await admin.from('user_roles').insert({ user_id: au.user.id, role: 'gestor_escolar' } as never);

      const client = createClient<Database>(URL, ANON_KEY, { auth: { autoRefreshToken: false, persistSession: false } });
      await client.auth.signInWithPassword({ email, password });

      const { data: own } = await rpc(client, 'get_subscription_summary', { p_school_id: schoolA });
      const { data: alien } = await rpc(client, 'get_subscription_summary', { p_school_id: schoolB });
      const ownOk = (own as { status?: string } | null)?.status !== 'not_allowed';
      const alienBlocked = (alien as { status?: string } | null)?.status === 'not_allowed';
      record('5. isolamento entre tenants preservado', ownOk && alienBlocked,
        `própria=${(own as { status?: string } | null)?.status} alheia=${(alien as { status?: string } | null)?.status}`);

      // ── 6. Onboarding responde ─────────────────────────────────────
      const { data: prog } = await rpc(client, 'get_onboarding_progress', { p_school_id: schoolA });
      record('6. onboarding responde', !!(prog as { next_action?: string } | null)?.next_action,
        String((prog as { next_action?: string } | null)?.next_action));

      // ── 7. Billing responde ────────────────────────────────────────
      const { data: quote } = await rpc(admin, 'compute_purchase_quote', { p_plan: 'pro', p_students: 200, p_staff: 20 });
      record('7. billing responde (cotação do catálogo)', (quote as { ok?: boolean } | null)?.ok === true, JSON.stringify(quote));
    }
  } finally {
    for (const sid of [schoolA, schoolB]) {
      await table(admin, 'csv_import_batches').delete().eq('school_id', sid);
      await admin.from('subscriptions').delete().eq('school_id', sid);
      await admin.from('profiles').delete().eq('school_id', sid);
      await admin.from('school_nodes').delete().eq('school_id', sid);
    }
    for (const uid of userIds) {
      await admin.from('user_roles').delete().eq('user_id', uid);
      await admin.auth.admin.deleteUser(uid).catch(() => {});
    }
  }

  const failed = checks.filter((c) => !c.ok);
  console.log(`\n${checks.length - failed.length}/${checks.length} verificações passaram.`);
  if (failed.length > 0) {
    console.error('❌ restore NÃO validado — não trate este backup como recuperável.');
    process.exit(1);
  }
  console.log(
    '✅ restore validado. Registre em QUALITY_LEDGER.md com data, commit e o TEMPO medido\n' +
    '   (o tempo cronometrado substitui o RTO estimado — ver docs/operations/continuity.md).',
  );
}

main();
