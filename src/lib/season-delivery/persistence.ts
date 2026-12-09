// ============================================
// Mapeamento puro: estado da entrega na UI ↔ modelo persistido proposto
// (evidence_items + evidence_reviews). Ver DASHBOARD_TEMPORADA_ONDAS.md,
// "Menor contrato persistente proposto". Nenhuma escrita em banco aqui.
//
// Decisões refletidas:
// - Uma linha por entrega obrigatória é PROVISIONADA ao abrir a etapa
//   (status 'available'): o id nasce antes da primeira ação e não muda;
//   o denominador "obrigatórias" existe mesmo para quem não começou.
//   ('available' é PROPOSTO; evidence_items.status é texto sem CHECK.)
// - "Em leitura" = 'draft' sem texto; "rascunho" = 'draft' com texto.
// - Cada decisão do professor é uma linha append-only em evidence_reviews.
// ============================================

import type { SeasonStageId } from '@/lib/season-calendar';
import {
  transition,
  type Delivery,
  type DeliveryAction,
  type DeliveryHistoryEntry,
  type DeliveryState,
  type DemoRole,
  type Dependency,
  type RubricCriterion,
} from './delivery';

export type EvidenceStatus = 'available' | 'draft' | 'submitted' | 'in_review' | 'needs_revision' | 'approved';
export type ReviewDecision = 'in_review' | 'needs_revision' | 'approved';

export const SEASON_DELIVERY_SCOPE = 'season_delivery' as const;

/** Colunas de evidence_items usadas pela fatia (class_team_id, required e depends_on são PROPOSTAS). */
export interface EvidenceItemRow {
  id: string;
  user_id: string;
  school_id: string;
  class_team_id: string;
  season_id: string;
  scope_type: typeof SEASON_DELIVERY_SCOPE;
  /** `${stageId}:${deliverableId}`, ex.: 'S01:E01'. */
  scope_id: string;
  title: string;
  notes: string | null;
  status: EvidenceStatus;
  required: boolean;
  depends_on: string | null;
  submitted_at: string | null;
}

export interface EvidenceReviewRow {
  id: string;
  evidence_id: string;
  reviewer_id: string;
  decision: ReviewDecision;
  notes: string | null;
  rubric_snapshot: Record<string, number> | null;
  decided_at: string;
}

/** Linha + revisões + rótulo de exibição (o nome viria de uma projeção de perfil). */
export interface DeliveryRecord {
  item: EvidenceItemRow;
  reviews: EvidenceReviewRow[];
  studentLabel: string;
}

const UI_TO_STATUS: Record<DeliveryState, EvidenceStatus> = {
  disponivel: 'available',
  em_leitura: 'draft',
  rascunho: 'draft',
  enviada: 'submitted',
  em_revisao: 'in_review',
  ajuste_solicitado: 'needs_revision',
  aceita: 'approved',
};

export function toEvidenceStatus(state: DeliveryState): EvidenceStatus {
  return UI_TO_STATUS[state];
}

export function toUiState(status: EvidenceStatus, notes: string | null): DeliveryState {
  switch (status) {
    case 'available': return 'disponivel';
    case 'draft': return notes && notes.trim() ? 'rascunho' : 'em_leitura';
    case 'submitted': return 'enviada';
    case 'in_review': return 'em_revisao';
    case 'needs_revision': return 'ajuste_solicitado';
    case 'approved': return 'aceita';
  }
}

export function parseScopeId(scopeId: string): { stageId: SeasonStageId; deliverableId: string } {
  const [stageId, deliverableId] = scopeId.split(':');
  return { stageId: stageId as SeasonStageId, deliverableId };
}

const sortedReviews = (reviews: EvidenceReviewRow[]) =>
  [...reviews].sort((a, b) => a.decided_at.localeCompare(b.decided_at));

export function toUiDelivery(record: DeliveryRecord): Delivery {
  const { item } = record;
  const reviews = sortedReviews(record.reviews);
  const state = toUiState(item.status, item.notes);
  const lastAdjust = [...reviews].reverse().find(r => r.decision === 'needs_revision');
  const lastApproval = [...reviews].reverse().find(r => r.decision === 'approved');
  // Histórico persistido = decisões do professor (in_review parte de "enviada";
  // ajuste e aceite partem de "em revisão"). Envios do estudante: submitted_at.
  const history: DeliveryHistoryEntry[] = reviews.map(r => ({
    at: r.decided_at,
    by: 'PROFESSOR_MENTOR',
    from: r.decision === 'in_review' ? 'enviada' : 'em_revisao',
    to: toUiState(r.decision, null),
    ...(r.notes ? { note: r.notes } : {}),
  }));
  const { stageId, deliverableId } = parseScopeId(item.scope_id);
  return {
    id: item.id,
    stageId,
    deliverableId,
    title: item.title,
    studentLabel: record.studentLabel,
    required: item.required,
    dependsOn: item.depends_on,
    state,
    draft: item.notes ?? '',
    feedback: state === 'ajuste_solicitado' ? lastAdjust?.notes ?? null : null,
    rubric: state === 'aceita' ? lastApproval?.rubric_snapshot ?? null : null,
    history,
  };
}

const REVIEW_ACTIONS: Partial<Record<DeliveryAction['type'], ReviewDecision>> = {
  iniciar_revisao: 'in_review',
  pedir_ajuste: 'needs_revision',
  aceitar: 'approved',
};

export type ApplyResult =
  | { ok: true; record: DeliveryRecord; review: EvidenceReviewRow | null }
  | { ok: false; reason: string };

/**
 * Aplica a MESMA regra de transição da UI e devolve a linha atualizada e,
 * quando for decisão do professor, a nova linha de revisão (append-only).
 * É o contrato que os RPCs propostos precisam reproduzir no servidor.
 */
export function applyAction(
  record: DeliveryRecord,
  action: DeliveryAction,
  actor: { role: DemoRole; userId: string },
  now: Date,
  options: { dependencies?: Dependency[]; rubricCriteria?: RubricCriterion[]; newReviewId?: () => string } = {},
): ApplyResult {
  const result = transition(toUiDelivery(record), action, actor.role, now, options);
  if (!result.ok) return result;
  const next = result.delivery;
  const item: EvidenceItemRow = {
    ...record.item,
    status: toEvidenceStatus(next.state),
    notes: next.draft ? next.draft : null,
    submitted_at: action.type === 'enviar' ? now.toISOString() : record.item.submitted_at,
  };
  const decision = REVIEW_ACTIONS[action.type];
  const review: EvidenceReviewRow | null = decision
    ? {
        id: options.newReviewId?.() ?? `${record.item.id}-r${record.reviews.length + 1}`,
        evidence_id: record.item.id,
        reviewer_id: actor.userId,
        decision,
        notes: action.type === 'pedir_ajuste' ? action.feedback.trim() : null,
        rubric_snapshot: action.type === 'aceitar' ? { ...action.rubric } : null,
        decided_at: now.toISOString(),
      }
    : null;
  return { ok: true, record: { ...record, item, reviews: review ? [...record.reviews, review] : record.reviews }, review };
}
