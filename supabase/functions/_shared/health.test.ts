import { describe, it, expect } from 'vitest';
import {
  evaluateReadiness, buildHealthReport, healthHttpStatus, toPublicHealthBody,
  DEPENDENCY, CRITICAL_DB_FUNCTIONS,
  type DependencyResult,
} from './health';

const dep = (over: Partial<DependencyResult> & Pick<DependencyResult, 'name' | 'status'>): DependencyResult => ({
  criticality: 'required',
  ...over,
});

describe('readiness — dependência disponível', () => {
  it('tudo ok → healthy', () => {
    expect(evaluateReadiness([
      dep({ name: DEPENDENCY.DATABASE, status: 'ok' }),
      dep({ name: DEPENDENCY.PLAN_CATALOG, status: 'ok' }),
    ])).toBe('healthy');
  });

  it('lista vazia → healthy (nada a reprovar)', () => {
    expect(evaluateReadiness([])).toBe('healthy');
  });
});

describe('readiness — dependência indisponível', () => {
  it('dependência crítica fora → unhealthy', () => {
    expect(evaluateReadiness([
      dep({ name: DEPENDENCY.DATABASE, status: 'down' }),
      dep({ name: DEPENDENCY.PLAN_CATALOG, status: 'ok' }),
    ])).toBe('unhealthy');
  });

  it('dependência OPCIONAL fora → degraded, não unhealthy (ainda serve)', () => {
    expect(evaluateReadiness([
      dep({ name: DEPENDENCY.DATABASE, status: 'ok' }),
      dep({ name: DEPENDENCY.AI_PROVIDER, status: 'down', criticality: 'optional' }),
    ])).toBe('degraded');
  });

  it('crítica degradada → degraded', () => {
    expect(evaluateReadiness([dep({ name: DEPENDENCY.DATABASE, status: 'degraded' })])).toBe('degraded');
  });

  it('a pior dependência manda — down crítico vence degradado', () => {
    expect(evaluateReadiness([
      dep({ name: DEPENDENCY.AI_PROVIDER, status: 'degraded', criticality: 'optional' }),
      dep({ name: DEPENDENCY.MIGRATIONS, status: 'down' }),
    ])).toBe('unhealthy');
  });
});

describe('configuração ausente não é falha de runtime', () => {
  it('dependência skipped (sem credencial no ambiente) não derruba o veredito', () => {
    // Sem isto, staging sem credencial de pagamento ficaria
    // permanentemente vermelho e o sinal perderia todo o valor.
    expect(evaluateReadiness([
      dep({ name: DEPENDENCY.DATABASE, status: 'ok' }),
      dep({ name: DEPENDENCY.PAYMENT_PROVIDER, status: 'skipped', criticality: 'optional' }),
    ])).toBe('healthy');
  });

  it('skipped continua visível no corpo público — ausência é informação', () => {
    const body = toPublicHealthBody(buildHealthReport([
      dep({ name: DEPENDENCY.PAYMENT_PROVIDER, status: 'skipped', criticality: 'optional' }),
    ]));
    expect(body.checks).toEqual([{ name: 'payment_provider', status: 'skipped' }]);
  });
});

describe('liveness × readiness são perguntas distintas', () => {
  it('vivo mas NÃO pronto quando o banco está fora', () => {
    const report = buildHealthReport([dep({ name: DEPENDENCY.DATABASE, status: 'down' })]);
    expect(report.liveness).toBe('alive');
    expect(report.readiness).toBe('unhealthy');
  });

  it('só unhealthy devolve 503 — degradado ainda recebe tráfego', () => {
    expect(healthHttpStatus('healthy')).toBe(200);
    expect(healthHttpStatus('degraded')).toBe(200);
    expect(healthHttpStatus('unhealthy')).toBe(503);
  });
});

describe('migration/função crítica ausente', () => {
  it('função crítica faltando derruba readiness mesmo com banco ok', () => {
    expect(evaluateReadiness([
      dep({ name: DEPENDENCY.DATABASE, status: 'ok' }),
      dep({ name: DEPENDENCY.CRITICAL_FUNCTIONS, status: 'down', detail: 'ausente: compute_purchase_quote' }),
    ])).toBe('unhealthy');
  });

  it('cobre as funções de que os fluxos críticos dependem', () => {
    // Se um fluxo crítico novo nascer sem entrar aqui, o health check
    // diria "pronto" com a função ausente.
    expect(CRITICAL_DB_FUNCTIONS).toContain('is_admin');
    expect(CRITICAL_DB_FUNCTIONS).toContain('compute_purchase_quote');
    expect(CRITICAL_DB_FUNCTIONS).toContain('transition_subscription_status');
    expect(CRITICAL_DB_FUNCTIONS).toContain('get_onboarding_progress');
  });
});

describe('resposta pública não expõe detalhe sensível', () => {
  const report = buildHealthReport([
    dep({
      name: DEPENDENCY.DATABASE, status: 'down', latencyMs: 4821,
      detail: 'relation "public.subscriptions" does not exist — PostgreSQL 15.4 em db.abcdefgh.supabase.co',
    }),
  ]);

  it('não vaza mensagem SQL, nome de tabela, versão nem host', () => {
    const serialized = JSON.stringify(toPublicHealthBody(report));
    expect(serialized).not.toContain('subscriptions');
    expect(serialized).not.toContain('PostgreSQL');
    expect(serialized).not.toContain('supabase.co');
    expect(serialized).not.toContain('does not exist');
  });

  it('não expõe latência — ajuda a inferir topologia', () => {
    expect(JSON.stringify(toPublicHealthBody(report))).not.toContain('4821');
  });

  it('expõe apenas nome e status por dependência', () => {
    const body = toPublicHealthBody(report);
    expect(Object.keys(body.checks[0]).sort()).toEqual(['name', 'status']);
    expect(Object.keys(body).sort()).toEqual(['checks', 'liveness', 'status']);
  });

  it('o detalhe continua disponível internamente para o log', () => {
    // Só não sai na resposta — a operação ainda precisa dele.
    expect(report.dependencies[0].detail).toContain('does not exist');
  });
});
