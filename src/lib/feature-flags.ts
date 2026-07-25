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
