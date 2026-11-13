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
import { resolveSupabaseDestination } from '../../src/integrations/supabase/config';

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
  let parsed: URL;
  try { parsed = new URL(url); } catch { return null; }
  if (parsed.protocol !== 'https:' || parsed.port || parsed.username || parsed.password || parsed.pathname !== '/' || parsed.search || parsed.hash) return null;
  const m = parsed.hostname.match(/^([a-z0-9]+)\.supabase\.co$/i);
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

  try { resolveSupabaseDestination(process.env); }
  catch (error) { reasons.push((error as Error).message); }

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

// ══════════════════════════════════════════════════════════════════════
// Onda 8A — defesa em profundidade para operações DESTRUTIVAS
// ══════════════════════════════════════════════════════════════════════

/**
 * Classificação explícita do ambiente. `unknown` NUNCA é tratado como
 * seguro — ausência/conflito/ambiguidade de sinal é negação, não default
 * permissivo. Produção é recusada por código, não por confirmação extra.
 */
export type EnvironmentClass = 'production' | 'staging-allowlisted' | 'unknown';

export function classifyEnvironment(): { klass: EnvironmentClass; projectRef: string | null; reasons: string[] } {
  const reasons: string[] = [];
  const url = process.env.VITE_SUPABASE_URL;
  const ref = extractProjectRef(url);
  const allowlist = getAllowlist();

  if (ref === PRODUCTION_PROJECT_REF) {
    return { klass: 'production', projectRef: ref, reasons: ['project ref é o de PRODUÇÃO conhecido'] };
  }
  if (!url) reasons.push('VITE_SUPABASE_URL ausente');
  else if (!ref) reasons.push('VITE_SUPABASE_URL em formato inesperado');
  if (allowlist.length === 0) reasons.push('NON_PRODUCTION_PROJECT_REFS vazio');
  else if (ref && !allowlist.includes(ref)) reasons.push(`ref "${ref}" fora da allowlist`);

  if (reasons.length > 0) return { klass: 'unknown', projectRef: ref, reasons };
  return { klass: 'staging-allowlisted', projectRef: ref, reasons: [] };
}

/**
 * Classificação da credencial disponível, por NOME de variável — nunca
 * lê nem imprime valor. Serve pra recusar operação privilegiada num
 * ambiente que sequer deveria ter credencial privilegiada carregada.
 */
export type CredentialClass = 'PUBLIC_ONLY' | 'PRIVILEGED_PRESENT' | 'UNKNOWN';

const PRIVILEGED_ENV_NAMES = [
  'SUPABASE_SERVICE_ROLE_KEY',
  'SUPABASE_DB_PASSWORD',
  'SUPABASE_ACCESS_TOKEN',
  'MERCADO_PAGO_ACCESS_TOKEN',
  'MERCADO_PAGO_WEBHOOK_SECRET',
  'DATABASE_URL',
] as const;

export function classifyCredentials(env: NodeJS.ProcessEnv = process.env): {
  klass: CredentialClass;
  privilegedNames: string[];
} {
  const privilegedNames = PRIVILEGED_ENV_NAMES.filter((n) => {
    const v = env[n];
    return typeof v === 'string' && v.trim().length > 0;
  });
  if (privilegedNames.length > 0) return { klass: 'PRIVILEGED_PRESENT', privilegedNames };
  const hasPublic = Boolean(env.VITE_SUPABASE_URL);
  return { klass: hasPublic ? 'PUBLIC_ONLY' : 'UNKNOWN', privilegedNames: [] };
}

export interface DestructiveOptions {
  /** Já validado pelo caller a partir de `--commit`. Sem isto, é dry-run. */
  commit: boolean;
  /**
   * Para operações de MAIOR impacto: exige que o caller informe qual
   * project ref ele ESPERA operar (via env CONFIRM_PROJECT_REF), e que
   * bata exatamente com o ref realmente carregado. Impede rodar o
   * comando certo contra o projeto errado.
   */
  requireRefConfirmation?: boolean;
  requireProductMode?: 'demo' | 'pilot';
}

/**
 * Porta única para qualquer operação que apague/anonimize/altere em
 * lote. Exige SIMULTANEAMENTE (nenhuma barreira sozinha basta):
 *   1. ambiente classificado como staging allowlisted (produção e
 *      unknown são recusados por código);
 *   2. o guard multi-sinal completo (inclui VITE_PRODUCT_MODE);
 *   3. flag `--commit` explícita;
 *   4. opcionalmente, confirmação do project ref esperado.
 */
export function assertDestructiveOperationAllowed(context: string, opts: DestructiveOptions): void {
  const { klass, projectRef, reasons } = classifyEnvironment();

  if (klass === 'production') {
    throw new Error(
      `[assert-non-production] DENY — PRODUCTION (${context}): operação destrutiva é ` +
        `proibida por código contra o projeto de produção. Não existe flag que libere isto.`,
    );
  }
  if (klass === 'unknown') {
    throw new Error(
      `[assert-non-production] DENY — UNKNOWN ENVIRONMENT (${context}): ambiente não ` +
        `classificável com segurança.\n` + reasons.map((r) => `  - ${r}`).join('\n'),
    );
  }

  // Camada 2: o guard multi-sinal completo (product mode etc.).
  assertNonProductionEnvironment(context, { requireProductMode: opts.requireProductMode });

  // Camada 3: intenção explícita.
  if (!opts.commit) {
    throw new Error(
      `[assert-non-production] ABORTADO (${context}): operação destrutiva exige --commit explícito.`,
    );
  }

  // Camada 4: o alvo é o que o operador acha que é.
  if (opts.requireRefConfirmation) {
    const confirmed = String(process.env.CONFIRM_PROJECT_REF ?? '').trim().toLowerCase();
    if (!confirmed) {
      throw new Error(
        `[assert-non-production] ABORTADO (${context}): esta operação exige ` +
          `CONFIRM_PROJECT_REF=<ref-esperado> para confirmar o alvo.`,
      );
    }
    if (confirmed !== projectRef) {
      throw new Error(
        `[assert-non-production] ABORTADO (${context}): CONFIRM_PROJECT_REF não bate com o ` +
          `project ref carregado. Você pode estar apontando para o projeto errado.`,
      );
    }
  }
}
