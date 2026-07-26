/**
 * Health checks — Plano Master Plus, Onda 6C.
 *
 * Módulo PURO (sem rede/Deno): decide o VEREDITO a partir de resultados
 * de dependência já coletados, e serializa uma resposta pública segura.
 * A coleta em si (que faz I/O) fica na edge function.
 *
 * Por que separar liveness de readiness: um serviço pode estar VIVO
 * (processo responde) e NÃO PRONTO (banco fora, migration faltando,
 * catálogo de planos ausente). Um orquestrador que reinicia por
 * readiness negativa entraria em loop de restart sem resolver nada —
 * são perguntas diferentes, com respostas diferentes.
 *
 * Já existe `sre-health-check` no repo: é um monitor AGENDADO que faz
 * ping em 17 funções e grava histórico em sre_function_health/sla_records.
 * Este módulo NÃO o substitui — ele responde "o serviço está apto a
 * receber tráfego AGORA?", que é outra pergunta.
 */

export type DependencyStatus = 'ok' | 'degraded' | 'down' | 'skipped';

/** Se a dependência é obrigatória para SERVIR tráfego. */
export type Criticality = 'required' | 'optional';

export interface DependencyResult {
  name: string;
  status: DependencyStatus;
  criticality: Criticality;
  latencyMs?: number;
  /**
   * Detalhe técnico — NUNCA vai para a resposta pública. Existe só para
   * o log estruturado interno (mensagem de erro, nome de tabela, SQL).
   */
  detail?: string;
}

export type Verdict = 'healthy' | 'degraded' | 'unhealthy';

export interface HealthReport {
  liveness: 'alive';
  readiness: Verdict;
  dependencies: DependencyResult[];
}

/**
 * Readiness agregada:
 *   - qualquer dependência REQUIRED em `down` → unhealthy (não receber tráfego);
 *   - qualquer required `degraded`, ou optional `down` → degraded (serve, com ressalva);
 *   - resto → healthy.
 * `skipped` (ex.: provedor sem credencial configurada neste ambiente)
 * nunca derruba o veredito — ausência de configuração não é falha de
 * runtime, e tratá-la como falha deixaria staging permanentemente vermelho.
 */
export function evaluateReadiness(deps: DependencyResult[]): Verdict {
  let degraded = false;
  for (const d of deps) {
    if (d.status === 'skipped' || d.status === 'ok') continue;
    if (d.criticality === 'required' && d.status === 'down') return 'unhealthy';
    degraded = true;
  }
  return degraded ? 'degraded' : 'healthy';
}

export function buildHealthReport(deps: DependencyResult[]): HealthReport {
  return { liveness: 'alive', readiness: evaluateReadiness(deps), dependencies: deps };
}

/** HTTP: só `unhealthy` devolve 503 — degradado ainda serve tráfego. */
export function healthHttpStatus(verdict: Verdict): number {
  return verdict === 'unhealthy' ? 503 : 200;
}

export interface PublicHealthBody {
  status: Verdict;
  liveness: 'alive';
  checks: Array<{ name: string; status: DependencyStatus }>;
}

/**
 * Corpo PÚBLICO. Deliberadamente pobre: nome da dependência + status,
 * nada mais. Sem versão, sem nome de tabela, sem mensagem SQL, sem
 * latência (que ajuda a inferir topologia), sem detalhe de erro.
 *
 * Um health check público é um alvo de reconhecimento: cada campo extra
 * é informação de graça para quem está mapeando a infraestrutura.
 */
export function toPublicHealthBody(report: HealthReport): PublicHealthBody {
  return {
    status: report.readiness,
    liveness: report.liveness,
    checks: report.dependencies.map((d) => ({ name: d.name, status: d.status })),
  };
}

/** Nomes de dependência estáveis — usados no corpo público e nas métricas. */
export const DEPENDENCY = {
  DATABASE: 'database',
  MIGRATIONS: 'migrations',
  CRITICAL_FUNCTIONS: 'critical_functions',
  PLAN_CATALOG: 'plan_catalog',
  ENV_CONFIG: 'env_config',
  PAYMENT_PROVIDER: 'payment_provider',
  AI_PROVIDER: 'ai_provider',
} as const;

/**
 * Funções de banco cuja AUSÊNCIA quebra fluxo crítico de negócio. Se uma
 * sumir (migration não aplicada, rollback parcial), o serviço não está
 * pronto — mesmo com o banco respondendo.
 */
export const CRITICAL_DB_FUNCTIONS = [
  'is_admin',
  'get_user_school_id',
  'get_subscription_summary',
  'check_feature_access',
  'get_school_seat_usage',
  'compute_purchase_quote',
  'transition_subscription_status',
  'get_onboarding_progress',
] as const;
