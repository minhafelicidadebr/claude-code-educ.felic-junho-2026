/**
 * Testes do Entitlement Engine — o código que decide quem paga o quê.
 * Fluxo 6 (receita): erro aqui significa cliente pagante sem acesso ao que
 * comprou, ou cliente free com acesso ao que não comprou. Ambos custam caro.
 */
import { describe, it, expect } from 'vitest';
import { checkEntitlement, getAllEntitlements } from '@/lib/billing/entitlementEngine';

const PLAN_ORDER = ['free', 'starter', 'pro', 'rede'] as const;

describe('checkEntitlement — gates por plano', () => {
  it('free: check-in e PERMA liberados (núcleo de valor nunca é pago)', () => {
    expect(checkEntitlement('free', 'checkin').enabled).toBe(true);
    expect(checkEntitlement('free', 'diagnostics_perma').enabled).toBe(true);
  });

  it('free: IA com limite 5 (gate de conversão, não bloqueio)', () => {
    const e = checkEntitlement('free', 'ai_chatbot');
    expect(e.enabled).toBe(true);
    expect(e.limit).toBe(5);
  });

  it('free: COPSOQ bloqueado com upgrade message apontando o plano mínimo', () => {
    const e = checkEntitlement('free', 'copsoq');
    expect(e.enabled).toBe(false);
    expect(e.upgradeMessage).toContain('starter');
  });

  it('pro: certificação liberada; API/SSO só no rede', () => {
    expect(checkEntitlement('pro', 'certification').enabled).toBe(true);
    const api = checkEntitlement('pro', 'api_access');
    expect(api.enabled).toBe(false);
    expect(api.upgradeMessage).toContain('rede');
  });

  it('rede: API, SSO e white-label liberados', () => {
    expect(checkEntitlement('rede', 'api_access').enabled).toBe(true);
    expect(checkEntitlement('rede', 'sso').enabled).toBe(true);
    expect(checkEntitlement('rede', 'custom_branding').enabled).toBe(true);
  });

  it('plano desconhecido cai no free (nunca dá acesso por engano)', () => {
    expect(checkEntitlement('plano-invalido', 'copsoq').enabled).toBe(false);
    expect(checkEntitlement('plano-invalido', 'checkin').enabled).toBe(true);
  });

  it('feature desconhecida: bloqueada, aponta enterprise', () => {
    const e = checkEntitlement('rede', 'feature-inexistente');
    expect(e.enabled).toBe(false);
    expect(e.upgradeMessage).toContain('enterprise');
  });
});

describe('INVARIANTE: upgrade nunca perde acesso (monotonicidade)', () => {
  // Protege o catálogo contra regressão acidental: se um plano superior
  // perder uma feature ou reduzir um limite, o cliente que fez upgrade
  // seria rebaixado — quebra de contrato comercial.
  const allFeatures = Object.keys(getAllEntitlements('rede'));

  it.each(allFeatures)('feature "%s" nunca regride ao subir de plano', (feature) => {
    for (let i = 1; i < PLAN_ORDER.length; i++) {
      const lower = checkEntitlement(PLAN_ORDER[i - 1], feature);
      const higher = checkEntitlement(PLAN_ORDER[i], feature);

      if (lower.enabled) {
        expect(higher.enabled, `${feature}: ${PLAN_ORDER[i]} perdeu o que ${PLAN_ORDER[i - 1]} tinha`).toBe(true);
        if (lower.limit !== undefined && higher.limit !== undefined) {
          expect(higher.limit, `${feature}: limite caiu de ${PLAN_ORDER[i - 1]} para ${PLAN_ORDER[i]}`)
            .toBeGreaterThanOrEqual(lower.limit);
        }
      }
    }
  });
});

describe('getAllEntitlements', () => {
  it('retorna o catálogo completo e consistente com checkEntitlement', () => {
    const all = getAllEntitlements('starter');
    expect(Object.keys(all).length).toBeGreaterThanOrEqual(15);
    expect(all.copsoq.enabled).toBe(checkEntitlement('starter', 'copsoq').enabled);
  });
});
