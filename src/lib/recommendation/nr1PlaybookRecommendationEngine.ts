/**
 * MOTOR DETERMINÍSTICO DE RECOMENDAÇÃO NR-1 × PLAYBOOK
 * (Fase B.3 / NR-1 Wellbeing OS)
 *
 * Pure function — sem IA, sem chamadas de rede, 100% testável.
 * Recebe scores agregados COPSOQ + contexto e devolve o plano que o
 * Centro de Comando NR-1 deve apresentar.
 *
 * **Por que determinístico primeiro?**
 *  - Explicável (cada recomendação tem score visível)
 *  - Auditável (mesma entrada → mesma saída)
 *  - Sem custo de IA, sem latência, funciona offline
 *  - IA generativa entrará em V2 só para gerar a *narrativa* sobre o plano
 */

import {
  getCanonicalMatrix,
  getCanonicalRowsByDriver,
  type CanonicalMatrixRow,
} from '@/lib/nr1/copsoqPlaybookNr1Matrix';
import { PLAYBOOK_DRIVERS } from '@/lib/driver-copsoq-nr1-map';

// ─── Inputs ──────────────────────────────────────────────────────

export interface AggregatedCopsoqInput {
  /** id da subescala COPSOQ */
  subscale: string;
  /** média 0-100 do grupo (já agregada N≥5 server-side) */
  avgScore: number;
  /** quantidade de respondentes */
  respondents: number;
}

export interface RecommendationContext {
  /** papel funcional do usuário consultando o motor */
  role:
    | 'gestor_escolar'
    | 'admin_rede'
    | 'professor_mentor'
    | 'funcionario'
    | 'estudante'
    | 'familia';
  schoolId: string;
  /** trilhas de aprendizagem já concluídas (para evitar repetição) */
  completedTrails?: string[];
  /** ações já em andamento (para deduplicar) */
  existingActionIds?: string[];
}

// ─── Outputs ─────────────────────────────────────────────────────

export interface DriverPriority {
  driverId: number;
  driverSlug: string;
  driverName: string;
  /** 0-100 — prioridade composta (risco × cobertura × peso) */
  priorityScore: number;
  /** subescalas COPSOQ que sustentam essa priorização */
  drivingSubscales: Array<{ subscale: string; subscaleName: string; avgScore: number; weight: number }>;
  /** explicação curta — auditável */
  rationale: string;
}

export interface RecommendedTrail {
  trailSlug: string;
  driverId: number;
  reason: string;
}

export interface RecommendedAction {
  id: string;
  driverId: number;
  subscale: string;
  title: string;
  description: string;
  expectedEvidence: string;
  requiresHumanValidation: boolean;
  /** prioridade herdada do driver pai */
  priority: number;
}

export interface HumanValidationFlag {
  subscale: string;
  reason: string;
  suggestedRoles: string[];
}

export interface NR1Recommendation {
  topDrivers: DriverPriority[];                 // Top 3
  recommendedTrails: RecommendedTrail[];        // 1-2 por driver
  pedagogicalTools: Array<{ tool: string; driverIds: number[] }>;
  recommendedActions: RecommendedAction[];      // até 6
  expectedEvidence: Array<{ actionId: string; evidence: string }>;
  humanValidationFlags: HumanValidationFlag[];
  generatedAt: string;
  /** versão do motor — bump em mudanças de fórmula */
  engineVersion: string;
}

// ─── Constants ──────────────────────────────────────────────────

const ENGINE_VERSION = '1.0.0';
const TOP_DRIVERS_COUNT = 3;
const MAX_ACTIONS = 6;

/**
 * Calcula o "risk score" de uma subescala (0-100).
 * Para subescalas onde alta pontuação = risco (ex: burnout), usa o score direto.
 * Para subescalas onde baixa pontuação = risco (ex: liderança), inverte.
 */
function subscaleRiskScore(input: AggregatedCopsoqInput, row: CanonicalMatrixRow): number {
  const score = Math.max(0, Math.min(100, input.avgScore));
  return row.direction === 'high_is_risk' ? score : 100 - score;
}

// ─── Engine ──────────────────────────────────────────────────────

export function computeNR1Recommendation(
  aggregatedScores: AggregatedCopsoqInput[],
  context: RecommendationContext,
): NR1Recommendation {
  const matrix = getCanonicalMatrix();
  const completedTrails = new Set(context.completedTrails ?? []);
  const existingActionIds = new Set(context.existingActionIds ?? []);

  // 1) Calcular prioridade por driver
  const driverScores = new Map<number, DriverPriority>();

  for (const score of aggregatedScores) {
    const row = matrix.find((r) => r.subscale === score.subscale);
    if (!row) continue;
    const risk = subscaleRiskScore(score, row);

    // Distribui o risco entre primary + secondary com pesos da matriz
    const distributions = [
      { driver: row.primaryDriver, weight: row.primaryDriver.weight },
      ...row.secondaryDrivers.map((d) => ({ driver: d, weight: d.weight })),
    ];

    for (const { driver, weight } of distributions) {
      const existing = driverScores.get(driver.id);
      const contribution = risk * weight;
      if (existing) {
        existing.priorityScore += contribution;
        existing.drivingSubscales.push({
          subscale: score.subscale,
          subscaleName: row.subscaleName,
          avgScore: score.avgScore,
          weight,
        });
      } else {
        driverScores.set(driver.id, {
          driverId: driver.id,
          driverSlug: driver.slug,
          driverName: driver.name,
          priorityScore: contribution,
          drivingSubscales: [
            { subscale: score.subscale, subscaleName: row.subscaleName, avgScore: score.avgScore, weight },
          ],
          rationale: '',
        });
      }
    }
  }

  // Normaliza para 0-100 e ordena
  const allDrivers = Array.from(driverScores.values()).map((d) => ({
    ...d,
    priorityScore: Math.round(Math.min(100, d.priorityScore)),
  }));
  allDrivers.sort((a, b) => b.priorityScore - a.priorityScore);

  const topDrivers = allDrivers.slice(0, TOP_DRIVERS_COUNT).map((d) => ({
    ...d,
    rationale: buildRationale(d),
  }));

  // 2) Trilhas recomendadas (1 por driver top, dedup com concluídas)
  const recommendedTrails: RecommendedTrail[] = topDrivers
    .map((d) => ({
      trailSlug: `trilha-${d.driverSlug}`,
      driverId: d.driverId,
      reason: `Driver "${d.driverName}" com prioridade ${d.priorityScore}/100 nesta janela.`,
    }))
    .filter((t) => !completedTrails.has(t.trailSlug));

  // 3) Ferramentas pedagógicas — agrupa por tool
  const toolMap = new Map<string, Set<number>>();
  for (const d of topDrivers) {
    const rows = getCanonicalRowsByDriver(d.driverId);
    for (const r of rows) {
      const set = toolMap.get(r.pedagogicalTool) ?? new Set();
      set.add(d.driverId);
      toolMap.set(r.pedagogicalTool, set);
    }
  }
  const pedagogicalTools = Array.from(toolMap.entries()).map(([tool, ids]) => ({
    tool,
    driverIds: Array.from(ids),
  }));

  // 4) Ações + evidências — pega as N maiores subescalas dos top drivers
  const actionCandidates = topDrivers.flatMap((d) =>
    d.drivingSubscales.map((s) => {
      const row = matrix.find((r) => r.subscale === s.subscale)!;
      return { driver: d, subscale: s, row };
    }),
  );
  // ordena por (risk × weight) desc
  actionCandidates.sort((a, b) => {
    const ra = a.subscale.avgScore * a.subscale.weight;
    const rb = b.subscale.avgScore * b.subscale.weight;
    return rb - ra;
  });

  const seenActionIds = new Set<string>();
  const recommendedActions: RecommendedAction[] = [];
  for (const c of actionCandidates) {
    const actionId = `act:${c.row.subscale}`;
    if (seenActionIds.has(actionId) || existingActionIds.has(actionId)) continue;
    seenActionIds.add(actionId);
    recommendedActions.push({
      id: actionId,
      driverId: c.driver.driverId,
      subscale: c.row.subscale,
      title: `${c.row.subscaleName} — ${c.row.preventiveAction.split('(')[0].trim()}`,
      description: c.row.preventiveAction,
      expectedEvidence: c.row.expectedEvidence,
      requiresHumanValidation: c.row.requiresHumanValidation,
      priority: c.driver.priorityScore,
    });
    if (recommendedActions.length >= MAX_ACTIONS) break;
  }

  // 5) Evidências esperadas (linkadas às ações)
  const expectedEvidence = recommendedActions.map((a) => ({
    actionId: a.id,
    evidence: a.expectedEvidence,
  }));

  // 6) Flags de validação humana — qualquer subescala sensível com risco>=50
  const humanValidationFlags: HumanValidationFlag[] = aggregatedScores
    .map((s) => {
      const row = matrix.find((r) => r.subscale === s.subscale);
      if (!row || !row.requiresHumanValidation) return null;
      const risk = subscaleRiskScore(s, row);
      if (risk < 50) return null;
      return {
        subscale: s.subscale,
        reason: `Subescala "${row.subscaleName}" com risco ${Math.round(risk)}/100 exige revisão por profissional habilitado antes de ações automáticas.`,
        suggestedRoles: ['SESMT', 'Médico do trabalho', 'Psicólogo organizacional'],
      };
    })
    .filter((x): x is HumanValidationFlag => x !== null);

  return {
    topDrivers,
    recommendedTrails,
    pedagogicalTools,
    recommendedActions,
    expectedEvidence,
    humanValidationFlags,
    generatedAt: new Date().toISOString(),
    engineVersion: ENGINE_VERSION,
  };
}

function buildRationale(d: DriverPriority): string {
  const top2 = d.drivingSubscales
    .slice()
    .sort((a, b) => b.avgScore * b.weight - a.avgScore * a.weight)
    .slice(0, 2)
    .map((s) => `${s.subscaleName} (peso ${s.weight.toFixed(1)})`);
  return `Priorização baseada em: ${top2.join(' + ')}.`;
}

/** Helper para listar todos os drivers com seus metadados (para UI). */
export function listAllDrivers() {
  return PLAYBOOK_DRIVERS.map(({ id, slug, name, color, bgColor, icon, description }) => ({
    id,
    slug,
    name,
    color,
    bgColor,
    icon,
    description,
  }));
}
