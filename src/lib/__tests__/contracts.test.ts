/**
 * Testes da fronteira de contratos da rede de serviços.
 * O contrato de billing protege o Fluxo 6 (receita): mudança no shape da
 * RPC get_subscription_summary deve quebrar aqui antes de chegar ao usuário.
 */
import { describe, it, expect, vi, afterEach } from 'vitest';
import {
  parseContract,
  ServiceContractViolation,
  SubscriptionSummarySchema,
} from '@/lib/services/contracts';

afterEach(() => vi.restoreAllMocks());

const validSummary = {
  plan: 'pro',
  status: 'active',
  trial_ends_at: '2026-07-01T00:00:00Z',
  seats_used: 12,
  seats_included: 50,
  features: { copsoq: { enabled: true }, api: { enabled: false } },
};

describe('SubscriptionSummarySchema (tolerant reader)', () => {
  it('aceita o payload canônico', () => {
    expect(SubscriptionSummarySchema.safeParse(validSummary).success).toBe(true);
  });

  it('aceita campos novos do backend sem quebrar (passthrough)', () => {
    const comExtras = { ...validSummary, novo_campo_futuro: 'x', nested: { a: 1 } };
    const r = SubscriptionSummarySchema.safeParse(comExtras);
    expect(r.success).toBe(true);
    if (r.success) expect((r.data as Record<string, unknown>).novo_campo_futuro).toBe('x');
  });

  it('aceita resposta mínima (escola free sem assinatura configurada)', () => {
    expect(SubscriptionSummarySchema.safeParse({}).success).toBe(true);
    expect(SubscriptionSummarySchema.safeParse({ plan: null, features: null }).success).toBe(true);
  });

  it('rejeita tipos errados (seats como string)', () => {
    expect(SubscriptionSummarySchema.safeParse({ seats_used: '12' }).success).toBe(false);
  });
});

describe('parseContract — modo report (default)', () => {
  it('retorna o dado validado quando o contrato passa', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const out = parseContract('svc', validSummary, SubscriptionSummarySchema);
    expect(out.plan).toBe('pro');
    expect(warn).not.toHaveBeenCalled();
  });

  it('em violação: loga aviso e deixa o dado passar (sem regressão)', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const invalid = { seats_used: 'doze' };
    const out = parseContract('svc', invalid, SubscriptionSummarySchema, 'report');
    expect(out).toBe(invalid); // dado bruto preservado
    expect(warn).toHaveBeenCalledOnce();
  });
});

describe('parseContract — modo enforce', () => {
  it('lança ServiceContractViolation com serviço e issues', () => {
    expect(() =>
      parseContract('get_subscription_summary', { seats_used: 'doze' }, SubscriptionSummarySchema, 'enforce'),
    ).toThrowError(ServiceContractViolation);

    try {
      parseContract('get_subscription_summary', { seats_used: 'doze' }, SubscriptionSummarySchema, 'enforce');
    } catch (e) {
      const v = e as ServiceContractViolation;
      expect(v.service).toBe('get_subscription_summary');
      expect(v.issues.length).toBeGreaterThan(0);
      expect(v.message).toContain('seats_used');
    }
  });
});
