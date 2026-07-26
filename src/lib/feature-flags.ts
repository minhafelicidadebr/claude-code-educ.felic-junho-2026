/**
 * Feature flags simples resolvidas de VITE_* — Plano Master Plus, Onda 1.
 * Para estado mais rico (3 modos, contexto React), ver ProductModeContext.
 */

function readBooleanFlag(raw: unknown, fallback: boolean): boolean {
  if (raw === undefined || raw === null || raw === '') return fallback;
  const v = String(raw).toLowerCase().trim();
  if (v === 'true' || v === '1') return true;
  if (v === 'false' || v === '0') return false;
  return fallback;
}

/**
 * Checkout público self-service (Contratar.tsx → mp-create-preference →
 * Mercado Pago real). Default FALSE — fail-safe: enquanto os gates de
 * billing/entitlements/cancelamento/reconciliação da Onda 5 não fecharem,
 * a venda é consultiva/assistida, nunca automática. Ligar exige
 * VITE_PUBLIC_SELF_SERVICE_CHECKOUT=true explícito.
 */
export function isSelfServiceCheckoutEnabled(): boolean {
  return readBooleanFlag(import.meta.env.VITE_PUBLIC_SELF_SERVICE_CHECKOUT, false);
}

/**
 * Promessa pública de trial em PLANO PAGO ("30 dias grátis"). Default
 * FALSE — Plano Master Plus, Onda 6.
 *
 * Motivo: não existe NENHUM mecanismo real de trial de plano pago hoje.
 * `activate_subscription_from_mp` ativa a assinatura direto como
 * 'active' assim que o pagamento é aprovado; não há período de carência,
 * não há cobrança adiada, não há conversão. Anunciar "30 dias grátis"
 * num plano pago seria promessa comercial sem implementação — o mesmo
 * tipo de overclaim que o Claim Registry (Onda 1) existe pra impedir.
 *
 * O plano `free` (Semente) não depende desta flag: ele é gratuito de
 * fato e recebe `status='trial'` com `trial_ends_at` real via o trigger
 * `on_school_created_provision_free`.
 *
 * Ligar exige (1) implementar o ciclo de trial de verdade — quem pode
 * iniciar, duração, o que acontece no vencimento, prevenção de abuso —
 * e (2) aprovação comercial explícita do founder. Ver
 * `EXTERNAL_ACTIONS.md` #9.
 */
export function isPaidPlanTrialOfferEnabled(): boolean {
  return readBooleanFlag(import.meta.env.VITE_PUBLIC_PAID_PLAN_TRIAL, false);
}
