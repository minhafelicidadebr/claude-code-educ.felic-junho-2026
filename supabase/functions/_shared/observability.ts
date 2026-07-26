/**
 * Observabilidade compartilhada das edge functions — Plano Master Plus,
 * Onda 6 (6A logging estruturado + correlação, 6B taxonomia de erros).
 *
 * Módulo PURO (sem import de rede/Deno) — testável direto no Vitest, e é
 * de propósito o ÚNICO padrão de log/erro do repo: o brief pede
 * explicitamente "não criar múltiplos padrões concorrentes de
 * correlation ID".
 *
 * O que este módulo garante por construção:
 *   - nenhum dado sensível vai para o log (redação por chave + por forma);
 *   - nenhum stack trace / detalhe interno vai para o cliente;
 *   - todo erro tem código, severidade, e decisão explícita de retry;
 *   - o correlation ID atravessa frontend → edge → RPC → ledger → audit.
 */

// ── Taxonomia de erros (6B) ──────────────────────────────────────────
export type ErrorCode =
  | 'VALIDATION_ERROR'
  | 'AUTHENTICATION_ERROR'
  | 'AUTHORIZATION_ERROR'
  | 'TENANT_SCOPE_ERROR'
  | 'RATE_LIMITED'
  | 'QUOTA_EXCEEDED'
  | 'CONFLICT'
  | 'PROVIDER_ERROR'
  | 'TRANSIENT_ERROR'
  | 'DATA_INTEGRITY_ERROR'
  | 'INTERNAL_ERROR';

export type Severity = 'info' | 'warn' | 'error' | 'critical';

export interface ErrorSpec {
  /** Status HTTP correspondente. */
  status: number;
  /** Repetir a MESMA requisição pode dar certo? Guia retry de cliente e de fila. */
  retryable: boolean;
  severity: Severity;
  /** Mensagem exibível ao usuário final — nunca revela detalhe interno. */
  safeMessage: string;
  /** Merece linha de log? (validação trivial de input não merece.) */
  log: boolean;
  /** Merece alerta operacional? Ver docs/operations/incident-severity.md. */
  alert: boolean;
}

export const ERROR_CATALOG: Record<ErrorCode, ErrorSpec> = {
  VALIDATION_ERROR: {
    status: 400, retryable: false, severity: 'info', log: false, alert: false,
    safeMessage: 'Os dados enviados são inválidos. Revise e tente novamente.',
  },
  AUTHENTICATION_ERROR: {
    status: 401, retryable: false, severity: 'info', log: true, alert: false,
    safeMessage: 'Sessão inválida ou expirada. Entre novamente.',
  },
  AUTHORIZATION_ERROR: {
    status: 403, retryable: false, severity: 'warn', log: true, alert: false,
    safeMessage: 'Você não tem permissão para esta ação.',
  },
  // Separado de AUTHORIZATION_ERROR de propósito: tentativa de acessar
  // dado de OUTRO tenant é sinal de segurança (SEV-0 se bem-sucedida),
  // não um 403 comum. Nunca revelar se o tenant alvo existe.
  TENANT_SCOPE_ERROR: {
    status: 403, retryable: false, severity: 'critical', log: true, alert: true,
    safeMessage: 'Você não tem permissão para esta ação.',
  },
  RATE_LIMITED: {
    status: 429, retryable: true, severity: 'info', log: true, alert: false,
    safeMessage: 'Muitas tentativas em pouco tempo. Aguarde um instante.',
  },
  QUOTA_EXCEEDED: {
    status: 402, retryable: false, severity: 'warn', log: true, alert: false,
    safeMessage: 'O limite do seu plano foi atingido para esta operação.',
  },
  CONFLICT: {
    status: 409, retryable: false, severity: 'info', log: true, alert: false,
    safeMessage: 'Esta operação já foi registrada ou conflita com o estado atual.',
  },
  PROVIDER_ERROR: {
    status: 502, retryable: true, severity: 'error', log: true, alert: true,
    safeMessage: 'Um serviço externo falhou. Tente novamente em instantes.',
  },
  TRANSIENT_ERROR: {
    status: 503, retryable: true, severity: 'warn', log: true, alert: false,
    safeMessage: 'Instabilidade temporária. Tente novamente em instantes.',
  },
  // Divergência de dados nunca é retentável às cegas — repetir pode
  // piorar. Exige reconciliação (scripts/billing/reconcile-billing.ts).
  DATA_INTEGRITY_ERROR: {
    status: 500, retryable: false, severity: 'critical', log: true, alert: true,
    safeMessage: 'Inconsistência detectada. A equipe foi notificada.',
  },
  INTERNAL_ERROR: {
    status: 500, retryable: false, severity: 'error', log: true, alert: true,
    safeMessage: 'Erro interno. Tente novamente ou contate o suporte.',
  },
};

// ── Redação de dados sensíveis (6A) ──────────────────────────────────

/**
 * Chaves cujo VALOR nunca pode aparecer em log, em nenhuma profundidade.
 * Comparação case-insensitive e por substring — `MERCADO_PAGO_ACCESS_TOKEN`,
 * `authorization`, `x-signature` etc. caem aqui sem precisar listar todos.
 */
const SECRET_KEY_PATTERNS = [
  'password', 'senha', 'token', 'secret', 'apikey', 'api_key', 'authorization',
  'cookie', 'signature', 'jwk', 'private', 'credential', 'card', 'cartao',
  'cvv', 'cpf', 'cnpj', 'service_role', 'anon_key',
];

/**
 * Chaves que carregam conteúdo pessoal/sensível de negócio. O valor é
 * substituído por um resumo de forma (tipo + tamanho) — útil pra
 * diagnóstico, inútil pra reidentificação.
 */
const PII_KEY_PATTERNS = [
  'rows', 'csv', 'payload', 'answers', 'respostas', 'messages', 'prompt',
  'completion', 'content', 'body', 'name', 'nome', 'bio',
];

export const REDACTED = '[REDACTED]';

function keyMatches(key: string, patterns: string[]): boolean {
  const k = key.toLowerCase();
  return patterns.some((p) => k.includes(p));
}

/**
 * Mascara e-mail preservando só o que serve pra correlacionar suporte:
 * primeira letra + domínio. `maria.silva@escola.com.br` → `m***@escola.com.br`.
 * Não é anonimização forte (o domínio permanece) — é minimização.
 */
export function maskEmail(value: string): string {
  const at = value.indexOf('@');
  if (at <= 0) return REDACTED;
  return `${value[0]}***${value.slice(at)}`;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function describeShape(value: unknown): string {
  if (Array.isArray(value)) return `[array:${value.length}]`;
  if (value && typeof value === 'object') return `[object:${Object.keys(value).length}]`;
  if (typeof value === 'string') return `[string:${value.length}]`;
  return `[${typeof value}]`;
}

/**
 * Redige recursivamente. Regras, em ordem:
 *   1. chave de segredo → [REDACTED], sempre, em qualquer profundidade;
 *   2. e-mail (por forma, mesmo em chave não listada) → mascarado;
 *   3. chave de PII/conteúdo → resumo de forma, nunca o conteúdo;
 *   4. resto → mantido.
 * Profundidade limitada pra não explodir em payload hostil/cíclico.
 */
export function redact(value: unknown, depth = 0): unknown {
  if (depth > 6) return '[MAX_DEPTH]';
  if (value === null || value === undefined) return value;

  if (typeof value === 'string') {
    return EMAIL_RE.test(value) ? maskEmail(value) : value;
  }
  if (typeof value !== 'object') return value;

  if (Array.isArray(value)) {
    // Arrays raramente precisam ir inteiros pro log — guarda o tamanho e
    // uma amostra já redigida.
    return { _array: value.length, sample: value.slice(0, 2).map((v) => redact(v, depth + 1)) };
  }

  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
    if (keyMatches(k, SECRET_KEY_PATTERNS)) { out[k] = REDACTED; continue; }
    if (keyMatches(k, PII_KEY_PATTERNS)) { out[k] = describeShape(v); continue; }
    out[k] = redact(v, depth + 1);
  }
  return out;
}

// ── Correlação (6A) ──────────────────────────────────────────────────

export const CORRELATION_HEADER = 'x-correlation-id';

/**
 * Resolve o correlation ID de uma requisição. Aceita o header vindo do
 * frontend (permitindo rastrear a jornada inteira) e cai num id novo
 * quando ausente — nunca falha por falta dele.
 *
 * Sanitiza: só aceita [A-Za-z0-9._:-] e no máximo 128 chars, pra um
 * cliente hostil não injetar quebra de linha (log forging) nem inflar a
 * linha de log.
 */
export function resolveCorrelationId(incoming: string | null | undefined, generate: () => string = () => crypto.randomUUID()): string {
  if (typeof incoming === 'string') {
    const trimmed = incoming.trim();
    if (trimmed && /^[A-Za-z0-9._:-]{1,128}$/.test(trimmed)) return trimmed;
  }
  return generate();
}

/** Pseudonimiza um identificador técnico para log (nunca o id cru). */
export function pseudonymize(id: string | null | undefined): string | null {
  if (!id) return null;
  // Prefixo estável e curto: suficiente pra correlacionar linhas do mesmo
  // ator dentro de uma investigação, insuficiente pra reidentificar sozinho.
  return `${id.slice(0, 8)}…`;
}

// ── Log estruturado (6A) ─────────────────────────────────────────────

export interface LogFields {
  service: string;
  operation: string;
  correlationId: string;
  environment?: string;
  requestId?: string | null;
  tenantId?: string | null;
  userId?: string | null;
  result?: 'success' | 'failure' | 'ignored';
  durationMs?: number;
  errorCode?: ErrorCode;
  retryable?: boolean;
  provider?: string;
  eventRef?: string;
  /** Qualquer contexto extra — passa por `redact()` antes de sair. */
  extra?: Record<string, unknown>;
}

export interface LogLine extends Record<string, unknown> {
  timestamp: string;
  severity: Severity;
  service: string;
  operation: string;
  correlation_id: string;
}

/**
 * Monta a linha de log estruturada. Separado da emissão pra poder ser
 * testado sem espionar `console` — e pra deixar explícito que TODO
 * campo livre passa por redação.
 */
export function buildLogLine(severity: Severity, fields: LogFields, now: () => Date = () => new Date()): LogLine {
  const line: LogLine = {
    timestamp: now().toISOString(),
    severity,
    service: fields.service,
    operation: fields.operation,
    correlation_id: fields.correlationId,
  };

  if (fields.environment) line.environment = fields.environment;
  if (fields.requestId) line.request_id = fields.requestId;
  // tenant/user sempre pseudonimizados — nunca o id cru.
  if (fields.tenantId) line.tenant = pseudonymize(fields.tenantId);
  if (fields.userId) line.user = pseudonymize(fields.userId);
  if (fields.result) line.result = fields.result;
  if (typeof fields.durationMs === 'number') line.duration_ms = fields.durationMs;
  if (fields.errorCode) {
    line.error_code = fields.errorCode;
    line.retryable = fields.retryable ?? ERROR_CATALOG[fields.errorCode].retryable;
  }
  if (fields.provider) line.provider = fields.provider;
  if (fields.eventRef) line.event_ref = fields.eventRef;
  if (fields.extra && Object.keys(fields.extra).length > 0) {
    line.extra = redact(fields.extra);
  }
  return line;
}

/** Emite uma linha JSON única (formato que qualquer coletor agrega). */
export function logEvent(severity: Severity, fields: LogFields): void {
  const line = buildLogLine(severity, fields);
  const serialized = JSON.stringify(line);
  if (severity === 'error' || severity === 'critical') console.error(serialized);
  else if (severity === 'warn') console.warn(serialized);
  else console.log(serialized);
}

// ── Resposta de erro segura (6B) ─────────────────────────────────────

export interface SafeErrorBody {
  error: ErrorCode;
  message: string;
  retryable: boolean;
  correlation_id: string;
}

/**
 * Corpo de erro devolvido ao cliente. Contém APENAS código, mensagem
 * segura, retryability e o correlation ID (para o usuário citar no
 * suporte). Nunca `error.message` cru, nunca stack, nunca SQL.
 */
export function toSafeErrorBody(code: ErrorCode, correlationId: string): SafeErrorBody {
  const spec = ERROR_CATALOG[code];
  return { error: code, message: spec.safeMessage, retryable: spec.retryable, correlation_id: correlationId };
}

export function errorStatus(code: ErrorCode): number {
  return ERROR_CATALOG[code].status;
}
