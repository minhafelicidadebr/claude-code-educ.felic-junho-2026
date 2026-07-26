import { describe, it, expect } from 'vitest';
import {
  ERROR_CATALOG, REDACTED, CORRELATION_HEADER,
  buildLogLine, redact, maskEmail, resolveCorrelationId, pseudonymize,
  toSafeErrorBody, errorStatus,
  type ErrorCode, type LogFields,
} from './observability';

const baseFields = (over: Partial<LogFields> = {}): LogFields => ({
  service: 'import-members-csv',
  operation: 'commit',
  correlationId: 'corr-123',
  ...over,
});

const at = () => new Date('2026-07-26T12:00:00.000Z');

describe('correlation ID', () => {
  it('usa o correlation ID recebido do frontend — propagação ponta a ponta', () => {
    expect(resolveCorrelationId('abc-123')).toBe('abc-123');
  });

  it('gera um novo quando ausente — nunca falha por falta dele', () => {
    expect(resolveCorrelationId(null, () => 'gerado-1')).toBe('gerado-1');
    expect(resolveCorrelationId(undefined, () => 'gerado-2')).toBe('gerado-2');
    expect(resolveCorrelationId('   ', () => 'gerado-3')).toBe('gerado-3');
  });

  it('rejeita valor hostil e gera um limpo — impede log forging por quebra de linha', () => {
    expect(resolveCorrelationId('abc\ninjetado', () => 'seguro')).toBe('seguro');
    expect(resolveCorrelationId('a'.repeat(200), () => 'seguro')).toBe('seguro');
    expect(resolveCorrelationId('<script>', () => 'seguro')).toBe('seguro');
  });

  it('aparece na linha de log com nome estável', () => {
    const line = buildLogLine('info', baseFields({ correlationId: 'corr-xyz' }), at);
    expect(line.correlation_id).toBe('corr-xyz');
  });

  it('expõe um nome de header único — sem padrões concorrentes', () => {
    expect(CORRELATION_HEADER).toBe('x-correlation-id');
  });
});

describe('redação de segredos', () => {
  it('remove qualquer chave que pareça segredo, em qualquer profundidade', () => {
    const out = redact({
      ok: 'visivel',
      authorization: 'Bearer supersecreto',
      nested: { SUPABASE_SERVICE_ROLE_KEY: 'sk_live_x', deeper: { apiKey: 'abc' } },
    }) as Record<string, Record<string, unknown>>;

    expect(out.ok).toBe('visivel');
    expect(out.authorization).toBe(REDACTED);
    expect(out.nested.SUPABASE_SERVICE_ROLE_KEY).toBe(REDACTED);
    expect((out.nested.deeper as Record<string, unknown>).apiKey).toBe(REDACTED);
  });

  it('cobre os segredos concretos deste repo', () => {
    const out = redact({
      MERCADO_PAGO_ACCESS_TOKEN: 'APP_USR-123',
      MERCADO_PAGO_WEBHOOK_SECRET: 'whsec',
      VC_ED25519_PRIVATE_JWK: '{"d":"..."}',
      'x-signature': 'ts=1,v1=deadbeef',
      cookie: 'session=abc',
    }) as Record<string, unknown>;
    for (const v of Object.values(out)) expect(v).toBe(REDACTED);
  });

  it('nunca deixa o segredo vazar no JSON serializado', () => {
    const serialized = JSON.stringify(redact({ token: 'valor-secreto-real' }));
    expect(serialized).not.toContain('valor-secreto-real');
  });
});

describe('mascaramento de e-mail', () => {
  it('mascara preservando só domínio para correlação de suporte', () => {
    expect(maskEmail('maria.silva@escola.com.br')).toBe('m***@escola.com.br');
  });

  it('mascara e-mail mesmo em chave não listada — detecção por forma', () => {
    const out = redact({ contato_alternativo: 'joao@exemplo.br' }) as Record<string, string>;
    expect(out.contato_alternativo).toBe('j***@exemplo.br');
  });

  it('não deixa o local-part completo aparecer', () => {
    const serialized = JSON.stringify(redact({ email: 'nome.sobrenome.completo@x.com' }));
    expect(serialized).not.toContain('nome.sobrenome.completo');
  });

  it('valor sem formato de e-mail vira REDACTED, não passa cru', () => {
    expect(maskEmail('nao-e-email')).toBe(REDACTED);
  });
});

describe('payload sensível nunca é registrado', () => {
  it('substitui conteúdo de CSV/respostas/prompt por resumo de forma', () => {
    const out = redact({
      rows: [{ name: 'Ana', email: 'ana@x.com' }, { name: 'Beto', email: 'beto@x.com' }],
      answers: { q1: 5, q2: 3 },
      prompt: 'texto integral enviado à IA',
    }) as Record<string, string>;

    expect(out.rows).toBe('[array:2]');
    expect(out.answers).toBe('[object:2]');
    // Só o COMPRIMENTO do prompt sobrevive — nunca o texto.
    expect(out.prompt).toBe('[string:27]');
    expect(JSON.stringify(out)).not.toContain('enviado à IA');
  });

  it('nome de estudante nunca chega ao log', () => {
    const serialized = JSON.stringify(redact({ rows: [{ name: 'Criança Silva' }] }));
    expect(serialized).not.toContain('Criança Silva');
  });

  it('linha de log com extra passa tudo por redação', () => {
    const line = buildLogLine('error', baseFields({
      extra: { correlation_ok: true, password: 'p@ss', rows: [1, 2, 3] },
    }), at);
    const extra = line.extra as Record<string, unknown>;
    expect(extra.correlation_ok).toBe(true);
    expect(extra.password).toBe(REDACTED);
    expect(extra.rows).toBe('[array:3]');
  });

  it('limita profundidade — payload hostil não explode a linha', () => {
    let deep: Record<string, unknown> = { fim: 'valor' };
    for (let i = 0; i < 12; i++) deep = { nivel: deep };
    expect(JSON.stringify(redact(deep))).toContain('[MAX_DEPTH]');
  });
});

describe('pseudonimização de identificadores', () => {
  it('nunca registra o id cru de tenant ou usuário', () => {
    const line = buildLogLine('info', baseFields({
      tenantId: 'escola-secreta-abcdef123456',
      userId: '11111111-2222-3333-4444-555555555555',
    }), at);
    expect(line.tenant).toBe('escola-s…');
    expect(line.user).toBe('11111111…');
    expect(JSON.stringify(line)).not.toContain('escola-secreta-abcdef123456');
  });

  it('trata ausência sem quebrar', () => {
    expect(pseudonymize(null)).toBeNull();
    expect(pseudonymize(undefined)).toBeNull();
  });
});

describe('taxonomia de erros', () => {
  const ALL_CODES: ErrorCode[] = [
    'VALIDATION_ERROR', 'AUTHENTICATION_ERROR', 'AUTHORIZATION_ERROR', 'TENANT_SCOPE_ERROR',
    'RATE_LIMITED', 'QUOTA_EXCEEDED', 'CONFLICT', 'PROVIDER_ERROR', 'TRANSIENT_ERROR',
    'DATA_INTEGRITY_ERROR', 'INTERNAL_ERROR',
  ];

  it('cobre exatamente os 11 códigos da taxonomia mínima', () => {
    expect(Object.keys(ERROR_CATALOG).sort()).toEqual([...ALL_CODES].sort());
  });

  it('todo código distingue retry, severidade, mensagem segura, log e alerta', () => {
    for (const code of ALL_CODES) {
      const spec = ERROR_CATALOG[code];
      expect(typeof spec.retryable).toBe('boolean');
      expect(typeof spec.log).toBe('boolean');
      expect(typeof spec.alert).toBe('boolean');
      expect(spec.safeMessage.length).toBeGreaterThan(0);
      expect(spec.status).toBeGreaterThanOrEqual(400);
    }
  });

  it('erros de cliente não são retentáveis; instabilidade é', () => {
    expect(ERROR_CATALOG.VALIDATION_ERROR.retryable).toBe(false);
    expect(ERROR_CATALOG.AUTHORIZATION_ERROR.retryable).toBe(false);
    expect(ERROR_CATALOG.CONFLICT.retryable).toBe(false);
    expect(ERROR_CATALOG.TRANSIENT_ERROR.retryable).toBe(true);
    expect(ERROR_CATALOG.PROVIDER_ERROR.retryable).toBe(true);
    expect(ERROR_CATALOG.RATE_LIMITED.retryable).toBe(true);
  });

  it('divergência de dados NUNCA é retentável às cegas — exige reconciliação', () => {
    expect(ERROR_CATALOG.DATA_INTEGRITY_ERROR.retryable).toBe(false);
    expect(ERROR_CATALOG.DATA_INTEGRITY_ERROR.alert).toBe(true);
  });

  it('violação de escopo de tenant é crítica e alerta — não é um 403 comum', () => {
    expect(ERROR_CATALOG.TENANT_SCOPE_ERROR.severity).toBe('critical');
    expect(ERROR_CATALOG.TENANT_SCOPE_ERROR.alert).toBe(true);
    // Mas a mensagem ao usuário é indistinguível de um 403 comum —
    // não confirma que o tenant alvo existe.
    expect(ERROR_CATALOG.TENANT_SCOPE_ERROR.safeMessage).toBe(ERROR_CATALOG.AUTHORIZATION_ERROR.safeMessage);
  });

  it('erro categorizado aparece na linha de log com retryability', () => {
    const line = buildLogLine('error', baseFields({ errorCode: 'PROVIDER_ERROR', result: 'failure' }), at);
    expect(line.error_code).toBe('PROVIDER_ERROR');
    expect(line.retryable).toBe(true);
    expect(line.result).toBe('failure');
  });
});

describe('resposta de erro ao cliente', () => {
  it('devolve só código, mensagem segura, retryability e correlation ID', () => {
    const body = toSafeErrorBody('INTERNAL_ERROR', 'corr-9');
    expect(Object.keys(body).sort()).toEqual(['correlation_id', 'error', 'message', 'retryable']);
    expect(body.correlation_id).toBe('corr-9');
  });

  it('nunca vaza detalhe interno, stack ou SQL', () => {
    for (const code of Object.keys(ERROR_CATALOG) as ErrorCode[]) {
      const msg = toSafeErrorBody(code, 'c').message;
      expect(msg).not.toMatch(/select|insert|update|pg_|stack|at .*\.ts:|undefined is not/i);
    }
  });

  it('mapeia status HTTP coerente', () => {
    expect(errorStatus('AUTHENTICATION_ERROR')).toBe(401);
    expect(errorStatus('TENANT_SCOPE_ERROR')).toBe(403);
    expect(errorStatus('RATE_LIMITED')).toBe(429);
    expect(errorStatus('PROVIDER_ERROR')).toBe(502);
  });
});

describe('formato da linha de log', () => {
  it('sempre carrega os campos obrigatórios de correlação', () => {
    const line = buildLogLine('info', baseFields(), at);
    expect(line.timestamp).toBe('2026-07-26T12:00:00.000Z');
    expect(line.severity).toBe('info');
    expect(line.service).toBe('import-members-csv');
    expect(line.operation).toBe('commit');
    expect(line.correlation_id).toBe('corr-123');
  });

  it('é serializável em uma única linha JSON', () => {
    const serialized = JSON.stringify(buildLogLine('warn', baseFields({ durationMs: 42 }), at));
    expect(serialized).not.toContain('\n');
    expect(JSON.parse(serialized).duration_ms).toBe(42);
  });

  it('omite campos ausentes em vez de emitir null ruidoso', () => {
    const line = buildLogLine('info', baseFields(), at);
    expect('tenant' in line).toBe(false);
    expect('duration_ms' in line).toBe(false);
    expect('error_code' in line).toBe(false);
  });
});
