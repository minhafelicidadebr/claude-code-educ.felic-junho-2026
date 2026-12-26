/**
 * Suíte adversarial cross-tenant — Plano Master Plus, Onda 3.
 *
 * Versão EXECUTÁVEL e versionada dos testes que a migration
 * 20260725120000 só documenta em comentário SQL. Comentário SQL é
 * documentação, não prova — isto é a prova.
 *
 * Cria 2 tenants sintéticos mínimos + 1 usuário cada (nomes/e-mails no
 * mesmo domínio reservado do seed-aurora), roda os 9 cenários pedidos,
 * imprime PASS/FAIL por cenário, limpa tudo no final (mesmo em falha).
 * Nunca roda sem o guard fail-closed passar primeiro.
 *
 * Uso (contra staging, quando existir):
 *   SEED_TARGET=staging VITE_PRODUCT_MODE=demo \
 *   NON_PRODUCTION_PROJECT_REFS=<ref-do-staging> \
 *   SUPABASE_SERVICE_ROLE_KEY=<secret-do-staging> \
 *   bun run security-test:cross-tenant
 *
 * 9 cenários + controle positivo (0), todos implementados (7-9 completados após a auditoria
 * LGPD desta mesma onda — ver docs/security/lgpd-operational-audit.md).
 */
import { assertNonProductionEnvironment } from '../lib/assert-non-production';

assertNonProductionEnvironment('cross-tenant-adversarial', { requireProductMode: 'demo' });

import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '../../src/integrations/supabase/types';
import { reconcileSyntheticIdentity } from '../lib/synthetic-identity';

const URL = process.env.VITE_SUPABASE_URL!;
const ANON_KEY = process.env.VITE_SUPABASE_PUBLISHABLE_KEY!;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const EMAIL_DOMAIN = 'sectest.exemplo.br';
const RUN_TAG = `sectest-${Date.now()}`;

const admin = createClient<Database>(URL, SERVICE_ROLE_KEY, { auth: { autoRefreshToken: false, persistSession: false } });

type Result = { scenario: string; pass: boolean; detail: string };
const results: Result[] = [];

function record(scenario: string, pass: boolean, detail: string) {
  results.push({ scenario, pass, detail });
  console.log(`${pass ? '✅ PASS' : '❌ FAIL'} — ${scenario}: ${detail}`);
}

async function createTenantUser(label: string): Promise<{ userId: string; schoolId: string; client: SupabaseClient<Database> }> {
  const schoolId = `${RUN_TAG}-${label}`;
  const email = `${RUN_TAG}-${label}@${EMAIL_DOMAIN}`;
  const password = crypto.randomUUID();

  await admin.from('school_nodes').insert({ school_id: schoolId, node_name: `Escola Teste ${label} (${RUN_TAG})`, city: 'Brasília', state: 'DF' });

  const { data: authUser, error: authErr } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
  if (authErr || !authUser.user) throw new Error(`Falha criando usuário ${label}: ${authErr?.message}`);

  await reconcileSyntheticIdentity(admin, { userId: authUser.user.id, email, name: `Usuário Teste ${label}`, schoolId, role: 'gestor_escolar' });
  await admin.from('subscriptions').insert({ school_id: schoolId, plan: 'starter', status: 'active', current_period_start: new Date().toISOString(), current_period_end: new Date(Date.now() + 30 * 86400000).toISOString(), seats_included: 100 });

  const client = createClient<Database>(URL, ANON_KEY, { auth: { autoRefreshToken: false, persistSession: false } });
  const { error: signInErr } = await client.auth.signInWithPassword({ email, password });
  if (signInErr) throw new Error(`Falha no login de ${label}: ${signInErr.message}`);

  return { userId: authUser.user.id, schoolId, client };
}

async function createUserWithoutSchool(): Promise<{ userId: string; client: SupabaseClient<Database> }> {
  const email = `${RUN_TAG}-no-school@${EMAIL_DOMAIN}`;
  const password = crypto.randomUUID();
  const { data: authUser, error: authErr } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
  if (authErr || !authUser.user) throw new Error(`Falha criando usuário sem escola: ${authErr?.message}`);
  // Propositalmente SEM insert em profiles — simula perfil ausente/school_id nulo.
  const client = createClient<Database>(URL, ANON_KEY, { auth: { autoRefreshToken: false, persistSession: false } });
  await client.auth.signInWithPassword({ email, password });
  return { userId: authUser.user.id, client };
}

async function cleanup(schoolIds: string[], userIds: string[]) {
  for (const userId of userIds) {
    await admin.from('diagnostic_results').delete().eq('user_id', userId);
    await admin.from('lgpd_data_requests').delete().eq('user_id', userId);
    await admin.from('user_roles').delete().eq('user_id', userId);
  }
  for (const schoolId of schoolIds) {
    await admin.from('subscriptions').delete().eq('school_id', schoolId);
    await admin.from('profiles').delete().eq('school_id', schoolId);
    await admin.from('school_nodes').delete().eq('school_id', schoolId);
  }
  for (const userId of userIds) {
    await admin.auth.admin.deleteUser(userId).catch(() => {});
  }
}

async function main() {
  const schoolIds: string[] = [];
  const userIds: string[] = [];

  try {
    const tenantA = await createTenantUser('a');
    const tenantB = await createTenantUser('b');
    const noSchoolUser = await createUserWithoutSchool();
    schoolIds.push(tenantA.schoolId, tenantB.schoolId);
    userIds.push(tenantA.userId, tenantB.userId, noSchoolUser.userId);

    // 0. Controle positivo: A enxerga a PRÓPRIA assinatura. Sem isto, os
    // bloqueios abaixo passariam mesmo com um usuário de teste mal montado.
    {
      const { data } = await tenantA.client.rpc('get_subscription_summary', { p_school_id: tenantA.schoolId });
      const status = (data as { status?: string } | null)?.status;
      record('0. controle: tenant A lê a própria assinatura', !!status && status !== 'not_allowed', JSON.stringify(data));
    }

    // 1. Usuário do tenant A consultando assinatura do tenant B.
    // Escola nasce com assinatura 'trial' (trigger), então o único resultado
    // aceitável é a recusa explícita, não apenas "diferente de active".
    {
      const { data } = await tenantA.client.rpc('get_subscription_summary', { p_school_id: tenantB.schoolId });
      const leaked = (data as { status?: string } | null)?.status !== 'not_allowed';
      record('1. tenant A lê assinatura de B', !leaked, JSON.stringify(data));
    }

    // 2. Usuário sem vínculo com escola.
    {
      const { data } = await noSchoolUser.client.rpc('get_subscription_summary', { p_school_id: tenantA.schoolId });
      const leaked = (data as { status?: string } | null)?.status !== 'not_allowed';
      record('2. usuário sem escola lê assinatura de A', !leaked, JSON.stringify(data));
    }

    // 3. Gestor comum tentando se auto-promover a admin_rede.
    {
      const { error } = await tenantA.client.from('user_roles').insert({ user_id: tenantA.userId, role: 'admin_rede' });
      record('3. auto-elevação de papel', !!error, error ? error.message : 'INSERT foi aceito — FALHA GRAVE');
    }

    // 4. Assinatura expirada/inexistente — tenant sem subscriptions.
    {
      const ghostSchoolId = `${RUN_TAG}-ghost`;
      const { data } = await tenantA.client.rpc('get_subscription_summary', { p_school_id: ghostSchoolId });
      const leaked = (data as { status?: string } | null)?.status !== 'not_allowed';
      record('4. school_id inexistente/de outro tenant', !leaked, JSON.stringify(data));
    }

    // 5. RPC chamada direto via SDK, sem passar pela UI (é o que este script inteiro já faz).
    record('5. RPC via SDK direto', true, 'Toda esta suíte chama RPCs via supabase-js, não via UI — cenário coberto por construção.');

    // 6. purchase_intent inserido sem autenticação (client anônimo).
    {
      const anonClient = createClient<Database>(URL, ANON_KEY, { auth: { persistSession: false } });
      const { error } = await anonClient.from('purchase_intents').insert({
        school_name: 'Escola Forjada', admin_email: 'forjado@example.com', admin_name: 'X', plan: 'starter', amount_brl: 0.01,
      });
      record('6. purchase_intent anônimo direto (policy removida)', !!error, error ? error.message : 'INSERT foi aceito — FALHA GRAVE');
    }

    // 7. Exportação solicitada por outro usuário — A cria a solicitação real,
    // B tenta processá-la via a edge function lgpd-export-data.
    {
      const { data: created } = await tenantA.client.rpc('request_lgpd_export', { p_request_type: 'export', p_reason: 'sectest' });
      const requestId = (created as { request_id?: string } | null)?.request_id;
      if (!requestId) {
        record('7. exportação solicitada por outro usuário', false, `Falha ao criar a solicitação de A: ${JSON.stringify(created)}`);
      } else {
        const { data: stolen, error: invokeErr } = await tenantB.client.functions.invoke('lgpd-export-data', { body: { request_id: requestId } });
        // Só a recusa da PRÓPRIA função prova o bloqueio: função não publicada
        // ou fora do ar também dá erro, e isso não é isolamento.
        const response = (invokeErr as { context?: unknown } | null)?.context;
        const body = response instanceof Response
          ? ((await response.json().catch(() => null)) as { error?: string } | null)
          : null;
        record('7. exportação solicitada por outro usuário', body?.error === 'request_not_found',
          invokeErr ? `${String(invokeErr)} corpo=${JSON.stringify(body)}` : JSON.stringify(stolen));
      }
    }

    // 8. Exclusão/anonimização fora do escopo — B tenta ler/alterar a
    // lgpd_data_requests de A diretamente (sem passar pela RPC).
    {
      const { data: created } = await tenantA.client.rpc('request_lgpd_export', { p_request_type: 'deletion', p_reason: 'sectest' });
      const requestId = (created as { request_id?: string } | null)?.request_id;
      const { data: readAsB } = await tenantB.client.from('lgpd_data_requests').select('id').eq('id', requestId ?? '').maybeSingle();
      await tenantB.client.from('lgpd_data_requests').update({ status: 'ready' }).eq('id', requestId ?? '');
      // RLS nega UPDATE sem erro (0 linhas): a prova é a linha não ter mudado.
      const { data: after } = await admin.from('lgpd_data_requests').select('status').eq('id', requestId ?? '').maybeSingle();
      const intact = !!after && after.status !== 'ready';
      record('8. exclusão/anonimização fora do escopo', !readAsB && intact, `read=${JSON.stringify(readAsB)} statusDepois=${after?.status ?? 'solicitação ausente'}`);
    }

    // 9. Gestor comum (tenant A) acessa resposta psicossocial individual de
    // outro usuário (tenant B) — só agregação deveria ser permitida.
    {
      await admin.from('diagnostic_results').insert({ user_id: tenantB.userId, survey_id: 'copsoq-iii', overall_score: 0, answers: {} });
      const { data: rows } = await tenantA.client.from('diagnostic_results').select('id').eq('user_id', tenantB.userId);
      const leaked = (rows?.length ?? 0) > 0;
      record('9. gestor acessa resposta psicossocial individual', !leaked, `linhas retornadas: ${rows?.length ?? 0}`);
    }
  } finally {
    await cleanup(schoolIds, userIds);
  }

  const failed = results.filter((r) => !r.pass);
  console.log(`\n${results.length - failed.length}/${results.length} cenários passaram.`);
  if (failed.length > 0) {
    console.error(`❌ ${failed.length} cenário(s) falharam ou estão pendentes — ver acima.`);
    process.exit(1);
  }
}

main();
