/**
 * Guard de ambiente fail-closed compartilhado — Plano Master Plus, Onda 2.
 *
 * Não confia em NENHUM sinal isolado (nem NODE_ENV, nem uma flag
 * auto-declarada como SEED_TARGET=staging ou E2E_ALLOW_WRITES=true —
 * ambas continuam existindo como camada adicional em cada consumidor,
 * mas não bastam sozinhas). Combina 4 indicadores independentes:
 *
 *   1. Project ref extraído de VITE_SUPABASE_URL não pode ser o de produção
 *      (blocklist do único ref conhecido — mesma referência que já existia
 *      em scripts/seed-aurora/00-guard.ts, agora compartilhada).
 *   2. Esse mesmo project ref precisa estar numa ALLOWLIST explícita
 *      (NON_PRODUCTION_PROJECT_REFS, csv) — não basta "não ser produção",
 *      precisa ser um projeto conhecido e registrado como seguro. Enquanto
 *      nenhum projeto de staging existir, a allowlist fica vazia e o guard
 *      bloqueia por padrão (fail-closed real, não fail-open por omissão).
 *   3. VITE_PRODUCT_MODE precisa ser explicitamente "demo" (ou o modo que o
 *      caller exigir) — nunca "production", nunca ausente.
 *   4. Callers específicos (seed, e2e) impõem suas próprias flags extras
 *      por cima disto (SEED_TARGET, E2E_ALLOW_WRITES) — este módulo é a
 *      base comum, não substitui a checagem local de cada um.
 *
 * Ausência, inconsistência ou ambiguidade em qualquer sinal = bloqueio.
 */

// Mesmo ref hardcoded em scripts/seed-aurora/00-guard.ts — fonte única
// seria melhor, mas os dois arquivos servem consumidores diferentes
// (seed vs guard genérico) e este valor é crítico o suficiente pra
// justificar redundância explícita em vez de uma dependência cruzada.
const PRODUCTION_PROJECT_REF = 'kyiovirzsjhltxyhwakf';

export interface NonProductionCheckOptions {
  /** Modo de produto exigido — default "demo" (seed/E2E são sempre demo). */
  requireProductMode?: 'demo' | 'pilot';
}

export interface NonProductionCheckResult {
  ok: boolean;
  reasons: string[];
  projectRef: string | null;
}

function extractProjectRef(url: string | undefined): string | null {
  if (!url) return null;
  const m = url.match(/^https:\/\/([a-z0-9]+)\.supabase\.co/i);
  return m ? m[1]!.toLowerCase() : null;
}

function getAllowlist(): string[] {
  const raw = process.env.NON_PRODUCTION_PROJECT_REFS ?? '';
  return raw.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
}

export function checkNonProductionEnvironment(
  opts: NonProductionCheckOptions = {},
): NonProductionCheckResult {
  const reasons: string[] = [];
  const url = process.env.VITE_SUPABASE_URL;
  const ref = extractProjectRef(url);
  const allowlist = getAllowlist();
  const requiredMode = opts.requireProductMode ?? 'demo';
  const productMode = String(process.env.VITE_PRODUCT_MODE ?? '').toLowerCase().trim();

  if (!url) {
    reasons.push('VITE_SUPABASE_URL ausente.');
  } else if (!ref) {
    reasons.push(`VITE_SUPABASE_URL em formato inesperado (não bate com *.supabase.co): "${url}".`);
  } else if (ref === PRODUCTION_PROJECT_REF) {
    reasons.push(`VITE_SUPABASE_URL aponta para o projeto de PRODUÇÃO conhecido (${PRODUCTION_PROJECT_REF}).`);
  }

  if (allowlist.length === 0) {
    reasons.push(
      'NON_PRODUCTION_PROJECT_REFS não configurado — nenhum projeto foi explicitamente ' +
        'reconhecido como staging/dev ainda (ver EXTERNAL_ACTIONS.md).',
    );
  } else if (ref && !allowlist.includes(ref)) {
    reasons.push(`Project ref "${ref}" não está na allowlist NON_PRODUCTION_PROJECT_REFS.`);
  }

  if (productMode !== requiredMode) {
    reasons.push(
      `VITE_PRODUCT_MODE precisa ser "${requiredMode}" (atual: ${JSON.stringify(process.env.VITE_PRODUCT_MODE ?? null)}).`,
    );
  }

  return { ok: reasons.length === 0, reasons, projectRef: ref };
}

/** Lança com mensagem clara (todas as razões) se o ambiente não for verificavelmente não-produtivo. */
export function assertNonProductionEnvironment(context: string, opts: NonProductionCheckOptions = {}): void {
  const result = checkNonProductionEnvironment(opts);
  if (!result.ok) {
    throw new Error(
      `[assert-non-production] ABORTADO (${context}): ambiente não reconhecido como ` +
        `não-produtivo de forma inequívoca.\n` +
        result.reasons.map((r) => `  - ${r}`).join('\n') +
        `\n  Configure NON_PRODUCTION_PROJECT_REFS e VITE_PRODUCT_MODE=demo explicitamente ` +
        `para um projeto de staging/dev real (ver docs/engineering/environments.md).`,
    );
  }
}
