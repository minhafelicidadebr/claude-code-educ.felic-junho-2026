import { describe, it, expect, afterEach, vi } from 'vitest';
import { PRICING_PLANS } from './pricing-data';
import { isPaidPlanTrialOfferEnabled, isSelfServiceCheckoutEnabled } from './feature-flags';

/**
 * Invariantes comerciais — Plano Master Plus, Onda 6.
 *
 * Travas de regressão para as duas pendências comerciais que o founder
 * exigiu fechar antes de qualquer evolução de release. Não são testes de
 * UI: são testes dos DADOS e das FLAGS que a UI consome, que é onde a
 * regressão real aconteceria (alguém adiciona `enterprise` ao catálogo
 * público, ou volta a anunciar trial, sem perceber a implicação).
 */

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('plano enterprise — sob consulta, nunca self-service', () => {
  it('não aparece no catálogo público de planos contratáveis', () => {
    // enterprise não tem entitlements em plan_features (nenhuma linha) —
    // uma escola nesse plano teria TODAS as features desabilitadas por
    // COALESCE(enabled,false). Enquanto essa decisão comercial não for
    // tomada, ele não pode ser contratável. Ver EXTERNAL_ACTIONS.md #10.
    expect(PRICING_PLANS.map((p) => p.id)).not.toContain('enterprise');
  });

  it('todo plano do catálogo público tem id conhecido e contratável', () => {
    // Se um plano novo entrar aqui, alguém precisa conscientemente
    // decidir se ele tem entitlements/catálogo — este teste força isso.
    expect(PRICING_PLANS.map((p) => p.id).sort()).toEqual(['free', 'pro', 'rede', 'starter']);
  });
});

describe('promessa de trial em plano pago', () => {
  it('está desligada por padrão — sem VITE_PUBLIC_PAID_PLAN_TRIAL definido', () => {
    vi.stubEnv('VITE_PUBLIC_PAID_PLAN_TRIAL', '');
    expect(isPaidPlanTrialOfferEnabled()).toBe(false);
  });

  it('valor inválido cai no fallback seguro (false) — nunca anuncia trial por acidente', () => {
    vi.stubEnv('VITE_PUBLIC_PAID_PLAN_TRIAL', 'talvez');
    expect(isPaidPlanTrialOfferEnabled()).toBe(false);
  });

  it('só liga com opt-in explícito', () => {
    vi.stubEnv('VITE_PUBLIC_PAID_PLAN_TRIAL', 'true');
    expect(isPaidPlanTrialOfferEnabled()).toBe(true);
  });

  it('nenhum CTA de plano pago promete trial no texto', () => {
    // A promessa some da UI via flag, mas o rótulo do botão vem do dado —
    // se voltar a dizer "Trial 30 dias", a flag não protege.
    const paidPlans = PRICING_PLANS.filter((p) => (p.price_per_student ?? 0) > 0);
    expect(paidPlans.length).toBeGreaterThan(0);
    for (const plan of paidPlans) {
      expect(plan.cta_label.toLowerCase()).not.toMatch(/trial|grátis|gratis|free/);
    }
  });
});

describe('checkout self-service (herdado da Onda 1, revalidado)', () => {
  it('continua desligado por padrão', () => {
    vi.stubEnv('VITE_PUBLIC_SELF_SERVICE_CHECKOUT', '');
    expect(isSelfServiceCheckoutEnabled()).toBe(false);
  });
});
