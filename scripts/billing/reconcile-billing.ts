/**
 * Reconciliação de billing — Plano Master Plus, Onda 5E.
 *
 * Somente leitura (nenhuma escrita, nenhuma correção automática — achar
 * uma divergência aqui é sinal pra investigação humana, nunca pra um
 * script decidir sozinho o que corrigir). Idempotente: pode rodar
 * quantas vezes quiser, sempre o mesmo resultado pro mesmo estado do
 * banco. Enquanto não existir scheduler confiável (nenhum neste repo),
 * esta é a "execução manual" prevista pelo plano — rodar sob demanda
 * contra staging/produção, nunca automaticamente.
 *
 * Compara: purchase_intents × subscriptions × payment_webhook_events ×
 * subscription_transitions, procurando:
 *   1. pagamento aprovado sem assinatura correspondente
 *   2. assinatura ativa sem pagamento (e sem ser provisionamento assistido)
 *   3. webhook preso em "processing"/"error" (nunca fechou)
 *   4. seats_quantity da intent divergente de seats_included da subscription
 *   5. cancelamento pedido mas subscriptions.status não reflete
 *
 * Uso (contra staging, quando existir):
 *   NON_PRODUCTION_PROJECT_REFS=<ref> VITE_PRODUCT_MODE=demo \
 *   SUPABASE_SERVICE_ROLE_KEY=<secret> VITE_SUPABASE_URL=<url> \
 *   bun run billing:reconcile
 */
import { assertNonProductionEnvironment } from '../lib/assert-non-production';

assertNonProductionEnvironment('reconcile-billing', { requireProductMode: 'demo' });

import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '../../src/integrations/supabase/types';

const URL = process.env.VITE_SUPABASE_URL!;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const admin = createClient<Database>(URL, SERVICE_ROLE_KEY, { auth: { autoRefreshToken: false, persistSession: false } });

interface Finding { check: string; severity: 'error' | 'warning'; detail: string; }
const findings: Finding[] = [];
function flag(check: string, severity: Finding['severity'], detail: string) {
  findings.push({ check, severity, detail });
  console.log(`${severity === 'error' ? '❌' : '⚠️ '} ${check}: ${detail}`);
}

interface IntentRow { id: string; external_reference: string; school_id: string | null; plan: string; status: string; seats_quantity: number | null; created_at: string; }
interface SubscriptionRow { id: string; school_id: string; plan: string; status: string; seats_included: number; contract_type: string; mp_payment_id: string | null; cancel_at_period_end: boolean; current_period_end: string; }
interface WebhookEventRow { id: string; event_ref: string; event_status: string; external_reference: string | null; result: string; received_at: string; }

async function main() {
  // purchase_intents.seats_quantity e payment_webhook_events inteira são
  // Onda 5 (types.ts gerado não foi regenerado contra staging real ainda
  // — não existe staging). cast só no nome da tabela/coluna nova,
  // mesmo padrão de AdminBilling.tsx:cliente não tipado.
  const [{ data: intents }, { data: subs }, { data: webhookEvents }] = await Promise.all([
    (admin as unknown as SupabaseClient).from('purchase_intents').select('id, external_reference, school_id, plan, status, seats_quantity, created_at').order('created_at', { ascending: false }).limit(500) as unknown as Promise<{ data: IntentRow[] | null }>,
    admin.from('subscriptions').select('id, school_id, plan, status, seats_included, contract_type, mp_payment_id, cancel_at_period_end, current_period_end').limit(2000) as unknown as Promise<{ data: SubscriptionRow[] | null }>,
    (admin as unknown as SupabaseClient).from('payment_webhook_events').select('id, event_ref, event_status, external_reference, result, received_at').order('received_at', { ascending: false }).limit(500) as unknown as Promise<{ data: WebhookEventRow[] | null }>,
  ]);

  const subsBySchool = new Map((subs ?? []).map((s) => [s.school_id, s]));

  // 1. Pagamento aprovado (status='paid') sem subscription correspondente.
  for (const intent of intents ?? []) {
    if (intent.status !== 'paid' || !intent.school_id) continue;
    const sub = subsBySchool.get(intent.school_id);
    if (!sub) {
      flag('pagamento_sem_assinatura', 'error', `intent ${intent.external_reference} (escola ${intent.school_id}) está 'paid' mas não há subscriptions para essa escola`);
      continue;
    }
    // 4. seats_quantity da intent vs seats_included provisionado.
    if (intent.seats_quantity != null && sub.seats_included !== intent.seats_quantity) {
      flag('seats_divergentes', 'warning', `escola ${intent.school_id}: intent pediu ${intent.seats_quantity} seats, subscription tem ${sub.seats_included} (pode ser upgrade/downgrade manual legítimo — confirmar)`);
    }
  }

  // 2. Assinatura ativa sem pagamento correspondente E sem ser provisionamento assistido.
  for (const sub of subs ?? []) {
    if (sub.status !== 'active') continue;
    if (sub.contract_type === 'assisted_manual') continue; // esperado não ter mp_payment_id
    if (sub.plan === 'free') continue; // trigger provisiona free sem pagamento, por design
    if (!sub.mp_payment_id) {
      flag('assinatura_ativa_sem_pagamento', 'error', `escola ${sub.school_id}: plano ${sub.plan} ativo sem mp_payment_id e sem contract_type='assisted_manual' — origem do pagamento não rastreável`);
    }
  }

  // 3. Webhook preso.
  const stuckThresholdMs = 24 * 60 * 60 * 1000;
  for (const ev of webhookEvents ?? []) {
    if (ev.result === 'processed' || ev.result === 'ignored' || ev.result === 'rejected') continue;
    const ageMs = Date.now() - new Date(ev.received_at).getTime();
    if (ageMs > stuckThresholdMs) {
      flag('webhook_preso', 'error', `evento ${ev.event_ref}/${ev.event_status} (ref ${ev.external_reference}) em '${ev.result}' há mais de 24h — investigar antes de reenviar`);
    }
  }

  // 5. Cancelamento agendado cujo período já terminou, mas ninguém
  // aplicou (sem scheduler — execução manual, ver EXTERNAL_ACTIONS.md).
  for (const sub of subs ?? []) {
    if (!sub.cancel_at_period_end || sub.status === 'cancelled') continue;
    if (sub.current_period_end && new Date(sub.current_period_end) < new Date()) {
      flag('cancelamento_nao_aplicado', 'warning', `escola ${sub.school_id}: cancelamento agendado com período encerrado em ${sub.current_period_end}, status ainda '${sub.status}' — chamar admin_cancel_subscription_now`);
    }
  }

  const errors = findings.filter((f) => f.severity === 'error');
  console.log(`\n${findings.length} divergência(s) encontrada(s) — ${errors.length} crítica(s), ${findings.length - errors.length} aviso(s).`);
  if (findings.length === 0) console.log('✅ Nenhuma divergência — purchase_intents/subscriptions/webhook ledger consistentes.');
  if (errors.length > 0) process.exit(1);
}

main();
