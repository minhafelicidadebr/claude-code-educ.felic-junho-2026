/**
 * Testes do AI Usage Contract — quotas e rate limits por plano.
 * Invariante comercial: upgrade de plano NUNCA perde dynamic nem reduz
 * limite (mesma regra de monotonicidade do billing/entitlementEngine).
 */
import { describe, it, expect } from 'vitest';
import { PLAN_QUOTAS, getQuota, isDynamicAllowed, getUsageWarningLevel } from '@/lib/ai/usageContract';

const PLAN_ORDER = ['free', 'starter', 'pro', 'rede'] as const;

describe('[INVARIANTE COMERCIAL] monotonicidade entre planos', () => {
  it('upgrade nunca perde dynamic permitido', () => {
    for (let i = 1; i < PLAN_ORDER.length; i++) {
      const lower = PLAN_QUOTAS[PLAN_ORDER[i - 1]];
      const higher = PLAN_QUOTAS[PLAN_ORDER[i]];
      for (const dynamic of lower.allowedDynamics) {
        expect(
          higher.allowedDynamics,
          `Upgrade ${PLAN_ORDER[i - 1]}→${PLAN_ORDER[i]} perderia o dynamic "${dynamic}"`,
        ).toContain(dynamic);
      }
    }
  });

  it('upgrade nunca reduz nenhum limite numérico', () => {
    for (let i = 1; i < PLAN_ORDER.length; i++) {
      const lower = PLAN_QUOTAS[PLAN_ORDER[i - 1]];
      const higher = PLAN_QUOTAS[PLAN_ORDER[i]];
      const label = `${PLAN_ORDER[i - 1]}→${PLAN_ORDER[i]}`;
      expect(higher.monthlyCallLimit, `${label} reduz monthlyCallLimit`).toBeGreaterThanOrEqual(lower.monthlyCallLimit);
      expect(higher.dailyCallLimit, `${label} reduz dailyCallLimit`).toBeGreaterThanOrEqual(lower.dailyCallLimit);
      expect(higher.maxTokensPerCall, `${label} reduz maxTokensPerCall`).toBeGreaterThanOrEqual(lower.maxTokensPerCall);
      expect(higher.costCapUSD, `${label} reduz costCapUSD`).toBeGreaterThanOrEqual(lower.costCapUSD);
    }
  });

  it('cada plano tem quota coerente (daily ≤ monthly, custo > 0)', () => {
    for (const [planId, quota] of Object.entries(PLAN_QUOTAS)) {
      expect(quota.dailyCallLimit, `${planId}: daily > monthly`).toBeLessThanOrEqual(quota.monthlyCallLimit);
      expect(quota.costCapUSD, `${planId}: costCap inválido`).toBeGreaterThan(0);
      expect(quota.allowedDynamics.length, `${planId}: sem dynamics`).toBeGreaterThan(0);
    }
  });
});

describe('getQuota', () => {
  it('plano conhecido retorna sua quota', () => {
    expect(getQuota('pro').monthlyCallLimit).toBe(500);
  });

  it('plano desconhecido cai para free (falha fechada — nunca quota infinita)', () => {
    expect(getQuota('plano-fantasma')).toEqual(PLAN_QUOTAS.free);
    expect(getQuota('')).toEqual(PLAN_QUOTAS.free);
  });
});

describe('isDynamicAllowed', () => {
  it('free pode chatbot mas não codesign', () => {
    expect(isDynamicAllowed('free', 'chatbot')).toBe(true);
    expect(isDynamicAllowed('free', 'codesign')).toBe(false);
  });

  it('emotion_coach hoje é exclusivo do plano rede', () => {
    // ATENÇÃO PRODUTO: o recommendation engine sugere emotion_coach quando
    // humor ≤2 para QUALQUER usuário. Free/starter/pro caem no chatbot
    // (que tem clinical_guard) — decisão registrada em docs/decisions/.
    expect(isDynamicAllowed('rede', 'emotion_coach')).toBe(true);
    expect(isDynamicAllowed('pro', 'emotion_coach')).toBe(false);
  });
});

describe('getUsageWarningLevel — boundaries exatos', () => {
  it('79.9 → ok | 80 → warning | 95 → critical | 100 → blocked', () => {
    expect(getUsageWarningLevel(79.9)).toBe('ok');
    expect(getUsageWarningLevel(80)).toBe('warning');
    expect(getUsageWarningLevel(94.9)).toBe('warning');
    expect(getUsageWarningLevel(95)).toBe('critical');
    expect(getUsageWarningLevel(99.9)).toBe('critical');
    expect(getUsageWarningLevel(100)).toBe('blocked');
    expect(getUsageWarningLevel(150)).toBe('blocked');
  });

  it('0% é ok', () => {
    expect(getUsageWarningLevel(0)).toBe('ok');
  });
});
