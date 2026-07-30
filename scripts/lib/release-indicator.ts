/**
 * Release indicator — Plano Master Plus, Onda 6E.
 *
 * GREEN/YELLOW/RED DERIVADO dos gates, nunca escolhido à mão. O brief é
 * explícito: "O estado deve ser derivado dos gates, não escolhido
 * manualmente sem justificativa."
 *
 * Módulo puro (sem I/O) para ser testável; quem executa os gates e
 * alimenta os resultados é `scripts/check-release-gate.ts`.
 */

export type GateKind = 'critical' | 'regression' | 'informative';
export type GateOutcome = 'pass' | 'fail' | 'skipped';
export type ReleaseState = 'GREEN' | 'YELLOW' | 'RED';

export interface GateResult {
  name: string;
  kind: GateKind;
  outcome: GateOutcome;
  detail?: string;
}

export interface ReleaseVerdict {
  state: ReleaseState;
  /** Pode promover (deploy/merge para release)? */
  promotable: boolean;
  reasons: string[];
}

/**
 * Regras:
 *   - qualquer gate CRÍTICO falhando  → RED (segurança, billing, tenant,
 *     migration parity, build, typecheck);
 *   - qualquer gate crítico PULADO    → RED. Pular um gate crítico é
 *     indistinguível de não ter o gate — foi exatamente assim que o
 *     typecheck "passou" por duas ondas sem verificar nada (DEC-015);
 *   - gate de REGRESSÃO falhando      → YELLOW (piorou a baseline, mas
 *     não é risco imediato de segurança/dinheiro);
 *   - gate INFORMATIVO                → nunca muda o estado (dívida
 *     histórica não pode bloquear indevidamente);
 *   - resto                           → GREEN.
 *
 * Só GREEN e YELLOW são promovíveis; RED nunca — é a trava que o brief
 * exige ("release gate RED impede promoção").
 */
export function evaluateRelease(gates: GateResult[]): ReleaseVerdict {
  const reasons: string[] = [];
  let hasCriticalProblem = false;
  let hasRegression = false;

  for (const g of gates) {
    if (g.kind === 'informative') continue;

    if (g.kind === 'critical') {
      if (g.outcome === 'fail') {
        hasCriticalProblem = true;
        reasons.push(`CRÍTICO falhou: ${g.name}${g.detail ? ` — ${g.detail}` : ''}`);
      } else if (g.outcome === 'skipped') {
        hasCriticalProblem = true;
        reasons.push(`CRÍTICO não executado: ${g.name} — gate pulado é indistinguível de gate ausente`);
      }
      continue;
    }

    // regression
    if (g.outcome === 'fail') {
      hasRegression = true;
      reasons.push(`Regressão: ${g.name}${g.detail ? ` — ${g.detail}` : ''}`);
    } else if (g.outcome === 'skipped') {
      hasRegression = true;
      reasons.push(`Regressão não verificada: ${g.name}`);
    }
  }

  if (hasCriticalProblem) return { state: 'RED', promotable: false, reasons };
  if (hasRegression) return { state: 'YELLOW', promotable: true, reasons };
  return { state: 'GREEN', promotable: true, reasons };
}

/**
 * Classificação dos gates deste repo. Muda o comportamento do CI e da
 * promoção — alterar exige decisão consciente, por isso vive aqui e não
 * espalhado no YAML.
 */
export const GATE_CATALOG: Record<string, GateKind> = {
  // Críticos: segurança, dinheiro, isolamento de tenant, integridade de
  // schema, e a capacidade de compilar/verificar o próprio código.
  typecheck: 'critical',
  'check-typecheck-gate': 'critical',
  'check-rls': 'critical',
  'check-claims': 'critical',
  'check-migration-parity': 'critical',
  'check-env': 'critical',
  // Onda 8A: higiene de ambientes. Crítico porque a falha dele significa
  // que uma barreira contra operar em produção sumiu do código.
  'check-env-hygiene': 'critical',
  build: 'critical',
  test: 'critical',
  // Regressão: não podem piorar a baseline, mas não são risco imediato.
  'check-any': 'regression',
  'check-hex': 'regression',
  coverage: 'regression',
  // Informativo: dívida histórica documentada, não bloqueia hoje.
  lint: 'informative',
};

export function classifyGate(name: string): GateKind {
  return GATE_CATALOG[name] ?? 'critical'; // desconhecido → crítico (fail-closed)
}
