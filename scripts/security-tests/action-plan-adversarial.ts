/**
 * Suíte adversarial do Evidence-to-Action Loop — Plano Master Plus, Onda 7C.
 *
 * Mesmo espírito de cross-tenant-adversarial.ts / billing-adversarial.ts:
 * versão EXECUTÁVEL do que a migration 20260727100000 só documenta em
 * comentário SQL. Foca no que é NOVO nesta onda (a guarda de evidência e
 * o histórico automático) — o isolamento tenant-scoped de nr1_action_plans
 * já é de 20260430042221 e não muda aqui.
 *
 * NUNCA rodada nesta sessão (sem staging) — fica NOT_PROVEN até alguém
 * rodar contra um projeto real.
 *
 * Uso (contra staging, quando existir):
 *   SEED_TARGET=staging VITE_PRODUCT_MODE=demo \
 *   NON_PRODUCTION_PROJECT_REFS=<ref-do-staging> \
 *   SUPABASE_SERVICE_ROLE_KEY=<secret> VITE_SUPABASE_URL=<url> \
 *   VITE_SUPABASE_PUBLISHABLE_KEY=<anon-key> \
 *   bun run security-test:action-plan
 */
import { assertNonProductionEnvironment } from '../lib/assert-non-production';

assertNonProductionEnvironment('action-plan-adversarial', { requireProductMode: 'demo' });

import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '../../src/integrations/supabase/types';

const URL = process.env.VITE_SUPABASE_URL!;
const ANON_KEY = process.env.VITE_SUPABASE_PUBLISHABLE_KEY!;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const EMAIL_DOMAIN = 'actiontest.exemplo.br';
const RUN_TAG = `actiontest-${Date.now()}`;

const admin = createClient<Database>(URL, SERVICE_ROLE_KEY, { auth: { autoRefreshToken: false, persistSession: false } });

type Result = { scenario: string; pass: boolean; detail: string };
const results: Result[] = [];
function record(scenario: string, pass: boolean, detail: string) {
  results.push({ scenario, pass, detail });
  console.log(`${pass ? '✅ PASS' : '❌ FAIL'} — ${scenario}: ${detail}`);
}

function table(client: SupabaseClient<Database>, name: string) {
  return (client.from as (t: string) => ReturnType<SupabaseClient<Database>['from']>)(name);
}

async function createManager(label: string): Promise<{ userId: string; schoolId: string; client: SupabaseClient<Database> }> {
  const schoolId = `${RUN_TAG}-${label}`;
  const email = `${RUN_TAG}-${label}@${EMAIL_DOMAIN}`;
  const password = crypto.randomUUID();

  await admin.from('school_nodes').insert({ school_id: schoolId, node_name: `Escola Ação ${label} (${RUN_TAG})`, city: 'Brasília', state: 'DF' });
  const { data: authUser, error: authErr } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
  if (authErr || !authUser.user) throw new Error(`Falha criando usuário ${label}: ${authErr?.message}`);
  await admin.from('profiles').insert({ user_id: authUser.user.id, email, name: `Gestor Ação ${label}`, school_id: schoolId });
  await admin.from('user_roles').insert({ user_id: authUser.user.id, role: 'gestor_escolar' });

  const client = createClient<Database>(URL, ANON_KEY, { auth: { autoRefreshToken: false, persistSession: false } });
  const { error: signInErr } = await client.auth.signInWithPassword({ email, password });
  if (signInErr) throw new Error(`Falha no login de ${label}: ${signInErr.message}`);
  return { userId: authUser.user.id, schoolId, client };
}

async function createAction(schoolId: string) {
  const { data, error } = await admin.from('nr1_action_plans').insert({
    school_id: schoolId, title: 'Ação de teste', description: 'desc',
    driver_id: 1, driver_name: 'Driver', copsoq_subscale: 'sub',
    owner_role: 'Coordenação', owner_scope: 'Escopo',
    due_at: new Date(Date.now() + 30 * 86_400_000).toISOString(),
    expected_evidence: 'algo', requires_human_validation: false,
  }).select('id').single();
  if (error || !data) throw new Error(`Falha criando ação: ${error?.message}`);
  return data.id as string;
}

async function cleanup(schoolIds: string[], userIds: string[]) {
  for (const schoolId of schoolIds) {
    await admin.from('nr1_action_plans').delete().eq('school_id', schoolId);
    await admin.from('profiles').delete().eq('school_id', schoolId);
    await admin.from('school_nodes').delete().eq('school_id', schoolId);
  }
  for (const userId of userIds) {
    await admin.from('user_roles').delete().eq('user_id', userId);
    await admin.auth.admin.deleteUser(userId).catch(() => {});
  }
}

async function main() {
  const schoolIds: string[] = [];
  const userIds: string[] = [];

  try {
    const tenantA = await createManager('a');
    const tenantB = await createManager('b');
    schoolIds.push(tenantA.schoolId, tenantB.schoolId);
    userIds.push(tenantA.userId, tenantB.userId);

    // 1. Concluir sem evidência é rejeitado pelo trigger (não só pela UI).
    {
      const actionId = await createAction(tenantA.schoolId);
      const { error } = await admin.from('nr1_action_plans').update({ status: 'concluida' } as never).eq('id', actionId);
      const rejected = !!error && /requires_evidence/.test(error.message);
      record('1. concluir sem evidência é rejeitado', rejected, error?.message ?? 'UPDATE foi aceito sem evidência — FALHA GRAVE');
    }

    // 2. Com evidência anexada, a mesma transição funciona.
    {
      const actionId = await createAction(tenantA.schoolId);
      await admin.from('nr1_action_evidences').insert({ action_id: actionId, kind: 'documento', description: 'ev' } as never);
      const { error } = await admin.from('nr1_action_plans').update({ status: 'concluida' } as never).eq('id', actionId);
      record('2. concluir com evidência é aceito', !error, error?.message ?? 'ok');
    }

    // 3. Toda transição de status gera 1 linha em nr1_action_transitions.
    {
      const actionId = await createAction(tenantA.schoolId);
      await admin.from('nr1_action_plans').update({ status: 'em_andamento' } as never).eq('id', actionId);
      const { data: rows } = await table(admin, 'nr1_action_transitions').select('from_status, to_status').eq('action_id', actionId);
      const ok = Array.isArray(rows) && rows.length === 1 && (rows[0] as { to_status?: string }).to_status === 'em_andamento';
      record('3. transição gera histórico automático', ok, JSON.stringify(rows));
    }

    // 4. Tenant A não lê nr1_action_transitions de B.
    {
      const actionIdB = await createAction(tenantB.schoolId);
      await admin.from('nr1_action_plans').update({ status: 'em_andamento' } as never).eq('id', actionIdB);
      const { data } = await table(tenantA.client, 'nr1_action_transitions').select('id').eq('action_id', actionIdB);
      record('4. tenant A lê histórico de ação de B', (data?.length ?? 0) === 0, `linhas retornadas: ${data?.length ?? 0}`);
    }

    // 5. Gestor de A não atualiza ação de B (RLS pré-existente, confirmação).
    {
      const actionIdB = await createAction(tenantB.schoolId);
      const { error, data } = await tenantA.client.from('nr1_action_plans').update({ status: 'cancelled' } as never).eq('id', actionIdB).select();
      const blocked = !error && (!data || data.length === 0); // RLS silencia (0 linhas afetadas), não erro
      record('5. gestor de A atualiza ação de B', blocked, `error=${error?.message ?? 'none'} rows=${data?.length ?? 0}`);
    }

    // 6. Estados novos (blocked/cancelled) aceitos pelo enum estendido.
    {
      const actionId = await createAction(tenantA.schoolId);
      const { error } = await admin.from('nr1_action_plans').update({ status: 'blocked' } as never).eq('id', actionId);
      record('6. estado blocked aceito pelo enum', !error, error?.message ?? 'ok');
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
