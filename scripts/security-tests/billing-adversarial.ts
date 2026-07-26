/**
 * Suíte adversarial de billing — Plano Master Plus, Onda 5.
 *
 * Mesmo espírito de cross-tenant-adversarial.ts (Onda 3): versão
 * EXECUTÁVEL dos cenários que os comentários SQL das migrations de
 * billing só documentam. Cobre os pontos da lista obrigatória do
 * founder que dependem de Postgres real (catálogo, purchase intent,
 * state machine, RLS de subscription_transitions/payment_webhook_events)
 * — os que são lógica pura já estão em
 * supabase/functions/_shared/csv-import-validation.test.ts (Vitest).
 *
 * NUNCA rodada nesta sessão (sem staging) — fica NOT_PROVEN até alguém
 * rodar contra um projeto real.
 *
 * Uso (contra staging, quando existir):
 *   SEED_TARGET=staging VITE_PRODUCT_MODE=demo \
 *   NON_PRODUCTION_PROJECT_REFS=<ref-do-staging> \
 *   SUPABASE_SERVICE_ROLE_KEY=<secret-do-staging> \
 *   bun run security-test:billing
 */
import { assertNonProductionEnvironment } from '../lib/assert-non-production';

assertNonProductionEnvironment('billing-adversarial', { requireProductMode: 'demo' });

import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '../../src/integrations/supabase/types';

const URL = process.env.VITE_SUPABASE_URL!;
const ANON_KEY = process.env.VITE_SUPABASE_PUBLISHABLE_KEY!;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const EMAIL_DOMAIN = 'billingtest.exemplo.br';
const RUN_TAG = `billingtest-${Date.now()}`;

const admin = createClient<Database>(URL, SERVICE_ROLE_KEY, { auth: { autoRefreshToken: false, persistSession: false } });

type Result = { scenario: string; pass: boolean; detail: string };
const results: Result[] = [];
function record(scenario: string, pass: boolean, detail: string) {
  results.push({ scenario, pass, detail });
  console.log(`${pass ? '✅ PASS' : '❌ FAIL'} — ${scenario}: ${detail}`);
}

// RPCs/tabelas da Onda 5 (compute_purchase_quote, transition_subscription_status,
// subscription_transitions, payment_webhook_events, request_subscription_cancellation,
// admin_provision_pilot) ainda não existem em types.ts gerado — não há staging pra
// rodar `supabase gen types` contra. Um cast só aqui, reaproveitado, em vez de
// espalhar `as any` pelo arquivo inteiro.
function callRpc(client: SupabaseClient<Database>, name: string, args: Record<string, unknown>) {
  return (client.rpc as (fn: string, a: Record<string, unknown>) => ReturnType<SupabaseClient<Database>['rpc']>)(name, args);
}
function table(client: SupabaseClient<Database>, name: string) {
  return (client.from as (t: string) => ReturnType<SupabaseClient<Database>['from']>)(name);
}

async function createTenantUser(label: string): Promise<{ userId: string; schoolId: string; subscriptionId: string; client: SupabaseClient<Database> }> {
  const schoolId = `${RUN_TAG}-${label}`;
  const email = `${RUN_TAG}-${label}@${EMAIL_DOMAIN}`;
  const password = crypto.randomUUID();

  await admin.from('school_nodes').insert({ school_id: schoolId, node_name: `Escola Billing ${label} (${RUN_TAG})`, city: 'Brasília', state: 'DF' });
  const { data: authUser, error: authErr } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
  if (authErr || !authUser.user) throw new Error(`Falha criando usuário ${label}: ${authErr?.message}`);
  await admin.from('profiles').insert({ user_id: authUser.user.id, email, name: `Gestor Billing ${label}`, school_id: schoolId });
  await admin.from('user_roles').insert({ user_id: authUser.user.id, role: 'gestor_escolar' });

  // A escola já ganha uma subscription 'trial'/'free' pelo trigger
  // on_school_created_provision_free — buscamos o id em vez de inserir.
  const { data: sub } = await admin.from('subscriptions').select('id').eq('school_id', schoolId).single();

  const client = createClient<Database>(URL, ANON_KEY, { auth: { autoRefreshToken: false, persistSession: false } });
  const { error: signInErr } = await client.auth.signInWithPassword({ email, password });
  if (signInErr) throw new Error(`Falha no login de ${label}: ${signInErr.message}`);

  return { userId: authUser.user.id, schoolId, subscriptionId: sub!.id, client };
}

async function cleanup(schoolIds: string[], userIds: string[]) {
  for (const schoolId of schoolIds) {
    await admin.from('purchase_intents').delete().eq('school_id', schoolId);
    await admin.from('subscriptions').delete().eq('school_id', schoolId);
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
    const tenantA = await createTenantUser('a');
    const tenantB = await createTenantUser('b');
    schoolIds.push(tenantA.schoolId, tenantB.schoolId);
    userIds.push(tenantA.userId, tenantB.userId);

    // 1. compute_purchase_quote rejeita plano inexistente.
    {
      const { data } = await callRpc(admin, 'compute_purchase_quote', { p_plan: 'enterprise', p_students: 100, p_staff: 10 });
      const ok = data && (data as { ok?: boolean }).ok === false;
      record('1. cotação de plano sem catálogo ativo (enterprise)', !!ok, JSON.stringify(data));
    }

    // 2. compute_purchase_quote rejeita quantidade abaixo do mínimo do plano.
    {
      const { data } = await callRpc(admin, 'compute_purchase_quote', { p_plan: 'rede', p_students: 5, p_staff: 0 });
      const ok = data && (data as { ok?: boolean; error?: string }).error === 'below_min_seats';
      record('2. cotação abaixo do min_seats do plano', !!ok, JSON.stringify(data));
    }

    // 3. Idempotency key repetida nunca cria uma segunda purchase_intent.
    {
      const key = `${RUN_TAG}-idem`;
      const { data: first, error: e1 } = await admin.from('purchase_intents').insert({
        school_name: 'Escola Idem', admin_email: 'idem@example.com', admin_name: 'X', plan: 'starter', amount_brl: 100, idempotency_key: key,
      } as never).select('id').single();
      const { error: e2 } = await admin.from('purchase_intents').insert({
        school_name: 'Escola Idem 2', admin_email: 'idem2@example.com', admin_name: 'Y', plan: 'starter', amount_brl: 999, idempotency_key: key,
      } as never);
      const rejected = !!e2 && /idx_purchase_intents_idempotency|duplicate key/i.test(e2.message);
      record('3. idempotency_key repetida rejeitada pela constraint', !e1 && rejected, e2?.message ?? 'segundo INSERT foi aceito — FALHA GRAVE');
      if (first?.id) await admin.from('purchase_intents').delete().eq('id', first.id);
    }

    // 4. transition_subscription_status recusa transição inválida (refunded -> active).
    {
      await admin.from('subscriptions').update({ status: 'refunded' } as never).eq('id', tenantA.subscriptionId);
      const { data } = await callRpc(admin, 'transition_subscription_status', {
        p_subscription_id: tenantA.subscriptionId, p_new_status: 'active', p_reason: 'sectest', p_origin: 'admin',
      });
      const ok = data && (data as { ok?: boolean; error?: string }).error === 'invalid_transition';
      record('4. transição refunded->active recusada', !!ok, JSON.stringify(data));
    }

    // 5. Evento de webhook fora de ordem não regride o estado.
    {
      const newer = new Date().toISOString();
      const older = new Date(Date.now() - 3600_000).toISOString();
      await admin.from('subscriptions').update({ status: 'active', last_webhook_event_at: newer } as never).eq('id', tenantA.subscriptionId);
      const { data } = await callRpc(admin, 'transition_subscription_status', {
        p_subscription_id: tenantA.subscriptionId, p_new_status: 'suspended', p_reason: 'sectest-old-event',
        p_origin: 'webhook', p_provider_event_at: older,
      });
      const { data: subAfter } = await admin.from('subscriptions').select('status').eq('id', tenantA.subscriptionId).single();
      const rejected = data && (data as { error?: string }).error === 'out_of_order_event';
      const unchanged = (subAfter as { status?: string } | null)?.status === 'active';
      record('5. webhook fora de ordem não regride status', !!rejected && unchanged, `${JSON.stringify(data)} status_atual=${(subAfter as { status?: string } | null)?.status}`);
    }

    // 6. Tenant A não lê subscription_transitions de B.
    {
      await callRpc(admin, 'transition_subscription_status', {
        p_subscription_id: tenantB.subscriptionId, p_new_status: 'suspended', p_reason: 'sectest-b', p_origin: 'admin',
      });
      const { data } = await table(tenantA.client, 'subscription_transitions').select('id').eq('subscription_id', tenantB.subscriptionId);
      record('6. tenant A lê subscription_transitions de B', (data?.length ?? 0) === 0, `linhas retornadas: ${data?.length ?? 0}`);
    }

    // 7. Gestor comum não lê payment_webhook_events (só admin).
    {
      const { data } = await table(tenantA.client, 'payment_webhook_events').select('id').limit(1);
      record('7. gestor comum lê payment_webhook_events', (data?.length ?? 0) === 0, `linhas retornadas: ${data?.length ?? 0}`);
    }

    // 8. Gestor de A não cancela a assinatura de B.
    {
      const { data } = await callRpc(tenantA.client, 'request_subscription_cancellation', { p_school_id: tenantB.schoolId, p_reason: 'sectest' });
      const ok = data && (data as { ok?: boolean; error?: string }).error === 'not_allowed';
      record('8. gestor de A cancela assinatura de B', !!ok, JSON.stringify(data));
    }

    // 9. Gestor comum não chama admin_provision_pilot.
    {
      const { data } = await callRpc(tenantA.client, 'admin_provision_pilot', {
        p_school_id: tenantA.schoolId, p_plan: 'rede', p_seats: 5000, p_reason: 'sectest-privesc',
      });
      const ok = data && (data as { ok?: boolean; error?: string }).error === 'not_allowed';
      record('9. gestor comum chama admin_provision_pilot', !!ok, JSON.stringify(data));
    }

    // 10. transition_subscription_status não é chamável direto por client autenticado (sem GRANT).
    {
      const { error } = await callRpc(tenantA.client, 'transition_subscription_status', {
        p_subscription_id: tenantA.subscriptionId, p_new_status: 'active', p_reason: 'sectest-direct', p_origin: 'webhook',
      });
      record('10. transition_subscription_status chamada direto pelo client', !!error, error ? error.message : 'RPC foi aceita direto do client — FALHA GRAVE (permitiria auto-upgrade)');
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
