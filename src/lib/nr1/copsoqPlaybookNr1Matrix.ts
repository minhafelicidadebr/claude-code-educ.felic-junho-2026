/**
 * MATRIZ CANÔNICA — COPSOQ × Playbook × NR-1 (Fase B.2 / NR-1 Wellbeing OS)
 *
 * **Adapter, não destruidor.** Une as duas matrizes existentes
 * (`copsoq-playbook-matrix.ts` e `driver-copsoq-nr1-map.ts`) em uma
 * forma única, sem renomear nem remover nada do que já existe.
 *
 * Cada linha contém os 9 campos exigidos pelo plano NR-1:
 *  1. subescala COPSOQ
 *  2. direção interpretativa (high_is_risk | low_is_risk)
 *  3. fator psicossocial NR-1 (FRPRT)
 *  4. driver Playbook primário
 *  5. drivers secundários
 *  6. ferramenta pedagógica sugerida
 *  7. ação preventiva sugerida
 *  8. evidência esperada
 *  9. flag de validação humana necessária
 *
 * Use sempre `getCanonicalRow(subscale)` e `getCanonicalMatrix()` em código novo.
 * Os módulos antigos seguem funcionando — eles são as fontes de verdade.
 */

import {
  COPSOQ_DRIVER_NR1_MATRIX,
  PLAYBOOK_DRIVERS,
  type MatrixNode,
  type FRPRTCategory,
  getMatrixNode,
} from '@/lib/driver-copsoq-nr1-map';

export type CopsoqDirection = 'high_is_risk' | 'low_is_risk';

/** Subescalas em que pontuação ALTA representa risco psicossocial. */
const HIGH_IS_RISK = new Set<string>([
  'quantitative_demands',
  'work_pace',
  'cognitive_demands',
  'emotional_demands',
  'role_conflicts',
  'insecurity',
  'work_family',
  'burnout',
  'stress',
  'depressive',
]);

/** Ferramentas pedagógicas disponíveis no app, mapeadas por categoria FRPRT. */
const TOOL_BY_CATEGORY: Record<FRPRTCategory, string> = {
  sobrecarga: 'micro-acoes',     // MicroActionForge
  autonomia: 'co-design',        // CoDesignStudio
  relacional: 'circulos',        // /circulos-restaurativos
  reconhecimento: 'pratica',     // /praticas
  organizacao: 'trilha-90d',     // PdfPlanForge
  resultado: 'video-lab',        // VideoLab + relatório
};

/** Subescalas que sempre exigem revisão humana antes de gerar plano. */
const HUMAN_VALIDATION_REQUIRED = new Set<string>([
  'burnout',
  'depressive',
  'stress',
  'insecurity',
  'work_family',
]);

export interface CanonicalMatrixRow {
  subscale: string;
  subscaleName: string;
  direction: CopsoqDirection;
  nr1Factor: string;
  nr1Category: FRPRTCategory;
  primaryDriver: { id: number; slug: string; name: string; weight: number };
  secondaryDrivers: Array<{ id: number; slug: string; name: string; weight: number }>;
  pedagogicalTool: string;
  preventiveAction: string;
  expectedEvidence: string;
  requiresHumanValidation: boolean;
  /** Sugestão pedagógica curta para o usuário (vinda do mapa antigo). */
  questSuggestion: string;
}

function buildRow(node: MatrixNode): CanonicalMatrixRow {
  const sortedDrivers = [...node.drivers].sort((a, b) => b.weight - a.weight);
  const primary = sortedDrivers[0];
  const primaryDriver = PLAYBOOK_DRIVERS.find((d) => d.id === primary.driverId);

  const secondaries = sortedDrivers.slice(1).map((d) => {
    const meta = PLAYBOOK_DRIVERS.find((p) => p.id === d.driverId);
    return {
      id: d.driverId,
      slug: meta?.slug ?? `driver-${d.driverId}`,
      name: meta?.name ?? 'Driver',
      weight: d.weight,
    };
  });

  return {
    subscale: node.copsoqSubscale,
    subscaleName: node.copsoqName,
    direction: HIGH_IS_RISK.has(node.copsoqSubscale) ? 'high_is_risk' : 'low_is_risk',
    nr1Factor: node.frprtNR1,
    nr1Category: node.frprtCategory,
    primaryDriver: {
      id: primary.driverId,
      slug: primaryDriver?.slug ?? `driver-${primary.driverId}`,
      name: primaryDriver?.name ?? 'Driver',
      weight: primary.weight,
    },
    secondaryDrivers: secondaries,
    pedagogicalTool: TOOL_BY_CATEGORY[node.frprtCategory],
    preventiveAction: node.interventionSuggestion,
    expectedEvidence: deriveExpectedEvidence(node),
    requiresHumanValidation: HUMAN_VALIDATION_REQUIRED.has(node.copsoqSubscale),
    questSuggestion: node.questSuggestion,
  };
}

/** Heurística simples para "evidência esperada" — deriva do tipo de intervenção. */
function deriveExpectedEvidence(node: MatrixNode): string {
  const intervention = node.interventionSuggestion.toLowerCase();
  if (intervention.includes('treinamento') || intervention.includes('workshop'))
    return 'Lista de presença + relato qualitativo + pré/pós COPSOQ na subescala';
  if (intervention.includes('reunião') || intervention.includes('fórum') || intervention.includes('mediação'))
    return 'Ata da reunião + acordos firmados + acompanhamento em 30/60/90 dias';
  if (intervention.includes('política') || intervention.includes('comitê'))
    return 'Documento institucional publicado + comunicado oficial + revisão semestral';
  if (intervention.includes('programa'))
    return 'Plano formal aprovado + cronograma + indicador de adesão';
  if (intervention.includes('plano de desenvolvimento') || intervention.includes('mentoria'))
    return 'Plano individual assinado + check-ins periódicos + autoavaliação trimestral';
  return 'Registro datado da ação + evidência fotográfica/documental + comparativo COPSOQ';
}

/** Linha canônica para uma subescala. */
export function getCanonicalRow(subscale: string): CanonicalMatrixRow | undefined {
  const node = getMatrixNode(subscale);
  return node ? buildRow(node) : undefined;
}

/** Matriz completa — útil para tabelas de governança e relatórios. */
export function getCanonicalMatrix(): CanonicalMatrixRow[] {
  return COPSOQ_DRIVER_NR1_MATRIX.map(buildRow);
}

/** Linhas filtradas por driver Playbook (para o motor de recomendação). */
export function getCanonicalRowsByDriver(driverId: number): CanonicalMatrixRow[] {
  return getCanonicalMatrix().filter(
    (r) => r.primaryDriver.id === driverId || r.secondaryDrivers.some((s) => s.id === driverId),
  );
}

/** Linhas filtradas por categoria NR-1 (para o Centro de Comando). */
export function getCanonicalRowsByNr1Category(category: FRPRTCategory): CanonicalMatrixRow[] {
  return getCanonicalMatrix().filter((r) => r.nr1Category === category);
}
