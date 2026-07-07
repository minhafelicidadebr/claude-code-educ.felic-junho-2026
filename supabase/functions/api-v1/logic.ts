/**
 * Lógica pura do gateway api-v1 — SEM imports Deno-specific (npm:, URLs),
 * de propósito: é isso que permite testar com vitest (Node/Bun) em vez
 * de precisar de um runtime Deno só para validar rate limit e escopos.
 * index.ts importa daqui; nunca duplique esta lógica lá.
 */

/** Janela de rate limit truncada ao minuto (token bucket fixo-por-janela). */
export function currentMinuteWindow(now = new Date()): string {
  const d = new Date(now);
  d.setUTCSeconds(0, 0);
  return d.toISOString();
}

export interface ApiKeyScopesShape {
  scopes: unknown;
}

/** api_keys.scopes é Json — normalmente um array simples, mas
 * AdminApiKeys.tsx já defende contra a forma legada { scopes: [...] }
 * (ver comentário lá). Mantemos a mesma tolerância aqui. */
export function keyScopes(row: ApiKeyScopesShape): string[] {
  if (Array.isArray(row.scopes)) return row.scopes as string[];
  if (
    row.scopes &&
    typeof row.scopes === "object" &&
    Array.isArray((row.scopes as { scopes?: unknown }).scopes)
  ) {
    return (row.scopes as { scopes: string[] }).scopes;
  }
  return [];
}

export interface ApiKeyValidityShape {
  revoked_at: string | null;
  expires_at: string | null;
}

export function isKeyValid(row: ApiKeyValidityShape, now = new Date()): boolean {
  if (row.revoked_at) return false;
  if (row.expires_at && new Date(row.expires_at) <= now) return false;
  return true;
}

/** Cabeçalhos X-RateLimit-* — mesma fórmula usada no handler real. */
export function rateLimitHeaders(limit: number, currentCount: number, window: string): Record<string, string> {
  return {
    "X-RateLimit-Limit": String(limit),
    "X-RateLimit-Remaining": String(Math.max(0, limit - currentCount - 1)),
    "X-RateLimit-Reset": String(Math.floor((new Date(window).getTime() + 60_000) / 1000)),
  };
}

export type ErrorCode =
  | "unauthorized"
  | "forbidden_scope"
  | "rate_limited"
  | "not_found"
  | "validation_error"
  | "internal";

export function errorBody(code: ErrorCode, message: string, docUrl: string, extra?: Record<string, unknown>) {
  return { error: { code, message, doc_url: docUrl, ...extra } };
}

/** Extrai o path relativo (/v1/...) tanto de invocação via
 * /functions/v1/api-v1/v1/x quanto de teste local direto em /v1/x. */
export function extractPath(pathname: string): string {
  return pathname.replace(/^.*\/api-v1/, "") || pathname;
}

export function matchCredentialVerifyPath(path: string): string | null {
  const m = /^\/v1\/credentials\/([^/]+)\/verify$/.exec(path);
  return m ? m[1] : null;
}
