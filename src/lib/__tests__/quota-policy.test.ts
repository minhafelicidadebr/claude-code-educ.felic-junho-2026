/**
 * Testes da Quota Policy — limites de consumo por tenant.
 * As fronteiras 80/95/100% disparam avisos de upgrade (Fluxo 6) e o
 * bloqueio em 100% protege a margem. Fronteira errada = receita perdida
 * ou cliente bloqueado indevidamente.
 */
import { describe, it, expect } from 'vitest';
import { checkQuota, getTenantQuotas, type TenantQuotas } from '@/lib/billing/quotaPolicy';

const PLAN_ORDER = ['free', 'starter', 'pro', 'rede'] as const;

describe('checkQuota — fronteiras de aviso', () => {
  it('79% → ok, sem mensagem', () => {
    // free: ai_calls_monthly = 300; 237/300 = 79%
    const q = checkQuota('free', 'ai_calls_monthly', 237);
    expect(q.warningLevel).toBe('ok');
    expect(q.allowed).toBe(true);
    expect(q.message).toBeUndefined();
  });

  it('80% → warning', () => {
    const q = checkQuota('free', 'ai_calls_monthly', 240);
    expect(q.warningLevel).toBe('warning');
    expect(q.allowed).toBe(true);
  });

  it('95% → critical, com mensagem de upgrade', () => {
    const q = checkQuota('free', 'ai_calls_monthly', 285);
    expect(q.warningLevel).toBe('critical');
    expect(q.allowed).toBe(true);
    expect(q.message).toContain('upgrade');
  });

  it('100% → blocked, não permitido', () => {
    const q = checkQuota('free', 'ai_calls_monthly', 300);
    expect(q.warningLevel).toBe('blocked');
    expect(q.allowed).toBe(false);
    expect(q.message).toContain('Limite');
  });

  it('acima de 100% permanece bloqueado', () => {
    expect(checkQuota('free', 'ai_calls_monthly', 999).allowed).toBe(false);
  });
});

describe('checkQuota — ilimitado (-1)', () => {
  it('rede: relatórios ilimitados sempre permitidos', () => {
    const q = checkQuota('rede', 'reports_monthly', 100000);
    expect(q.allowed).toBe(true);
    expect(q.limit).toBe(-1);
    expect(q.warningLevel).toBe('ok');
  });
});

describe('getTenantQuotas', () => {
  it('plano desconhecido cai no free (nunca dá quota por engano)', () => {
    expect(getTenantQuotas('inexistente')).toEqual(getTenantQuotas('free'));
  });

  it('INVARIANTE: quotas nunca diminuem ao subir de plano (-1 = infinito)', () => {
    const resources: Array<keyof Omit<TenantQuotas, 'seats'>> = [
      'storage_mb', 'ai_calls_monthly', 'reports_monthly', 'csv_imports_monthly',
    ];
    const norm = (v: number) => (v === -1 ? Number.POSITIVE_INFINITY : v);

    for (let i = 1; i < PLAN_ORDER.length; i++) {
      const lower = getTenantQuotas(PLAN_ORDER[i - 1]);
      const higher = getTenantQuotas(PLAN_ORDER[i]);
      for (const r of resources) {
        expect(norm(higher[r] as number), `${r}: caiu de ${PLAN_ORDER[i - 1]} para ${PLAN_ORDER[i]}`)
          .toBeGreaterThanOrEqual(norm(lower[r] as number));
      }
      expect(higher.seats.included).toBeGreaterThanOrEqual(lower.seats.included);
    }
  });
});
