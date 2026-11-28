// ============================================
// Regra única de transição da entrega da temporada (estudante ↔ professor ↔ gestão)
// Modelo puro, sem rede nem banco. Fluxo de 02_Caderno §2 (proposto):
// disponível → em leitura → rascunho → enviada → em revisão →
//   ajuste solicitado → rascunho → … | aceita.
// Uma única função de transição é usada pelas três vistas.
// NÃO usar com season_tasks reais: T4 (policies sem escopo de escola) bloqueia.
// ============================================

import type { SeasonStageId } from '@/lib/season-calendar';

export type DemoRole = 'ESTUDANTE' | 'PROFESSOR_MENTOR' | 'GESTOR_ESCOLAR';

export type DeliveryState =
  | 'disponivel'
  | 'em_leitura'
  | 'rascunho'
  | 'enviada'
  | 'em_revisao'
  | 'ajuste_solicitado'
  | 'aceita';

export const DELIVERY_STATE_LABEL: Record<DeliveryState, string> = {
  disponivel: 'Disponível',
  em_leitura: 'Em leitura',
  rascunho: 'Rascunho',
  enviada: 'Enviada',
  em_revisao: 'Em revisão',
  ajuste_solicitado: 'Ajuste solicitado',
  aceita: 'Aceita',
};

export type DeliveryAction =
  | { type: 'iniciar_leitura' }
  | { type: 'salvar_rascunho'; text: string }
  | { type: 'enviar' }
  | { type: 'iniciar_revisao' }
  | { type: 'pedir_ajuste'; feedback: string }
  | { type: 'aceitar'; rubric: Record<string, number> };

export interface RubricCriterion {
  key: string;
  label: string;
}

export interface DeliveryHistoryEntry {
  at: string;
  by: DemoRole;
  from: DeliveryState;
  to: DeliveryState;
  note?: string;
}

export interface Delivery {
  id: string;
  stageId: SeasonStageId;
  deliverableId: string; // E01, E02…
  title: string;
  studentLabel: string;
  required: boolean;
  /** Dependência que precisa estar resolvida antes de iniciar (ex.: devolutiva autorizada). */
  dependsOn: string | null;
  state: DeliveryState;
  draft: string;
  feedback: string | null;
  rubric: Record<string, number> | null;
  history: DeliveryHistoryEntry[];
}

export interface Dependency {
  id: string;
  label: string;
  owner: DemoRole;
  resolved: boolean;
}

/** Rubrica breve (R1 adaptada, proposta): 0–3; aceite exige mínimo em todos os critérios. */
export const RUBRIC_MIN_LEVEL = 2;

const ALLOWED: Record<DeliveryAction['type'], { role: DemoRole; from: DeliveryState[]; to: DeliveryState }> = {
  iniciar_leitura: { role: 'ESTUDANTE', from: ['disponivel'], to: 'em_leitura' },
  salvar_rascunho: { role: 'ESTUDANTE', from: ['em_leitura', 'rascunho', 'ajuste_solicitado'], to: 'rascunho' },
  enviar: { role: 'ESTUDANTE', from: ['rascunho'], to: 'enviada' },
  iniciar_revisao: { role: 'PROFESSOR_MENTOR', from: ['enviada'], to: 'em_revisao' },
  pedir_ajuste: { role: 'PROFESSOR_MENTOR', from: ['em_revisao'], to: 'ajuste_solicitado' },
  aceitar: { role: 'PROFESSOR_MENTOR', from: ['em_revisao'], to: 'aceita' },
};

export type TransitionResult = { ok: true; delivery: Delivery } | { ok: false; reason: string };

export function canTransition(
  delivery: Delivery,
  type: DeliveryAction['type'],
  actor: DemoRole,
  dependencies: Dependency[] = [],
): string | null {
  const rule = ALLOWED[type];
  if (rule.role !== actor) return 'Este perfil não executa esta ação.';
  if (!rule.from.includes(delivery.state)) return `Ação indisponível no estado "${DELIVERY_STATE_LABEL[delivery.state]}".`;
  if (type === 'iniciar_leitura' && delivery.dependsOn) {
    const dep = dependencies.find(d => d.id === delivery.dependsOn);
    if (!dep?.resolved) return `Aguardando: ${dep?.label ?? 'dependência'}.`;
  }
  return null;
}

export function transition(
  delivery: Delivery,
  action: DeliveryAction,
  actor: DemoRole,
  now: Date,
  options: { dependencies?: Dependency[]; rubricCriteria?: RubricCriterion[] } = {},
): TransitionResult {
  const blocked = canTransition(delivery, action.type, actor, options.dependencies);
  if (blocked) return { ok: false, reason: blocked };

  const next: Delivery = { ...delivery, history: delivery.history };
  let note: string | undefined;

  switch (action.type) {
    case 'salvar_rascunho':
      if (!action.text.trim()) return { ok: false, reason: 'Escreva o rascunho antes de salvar.' };
      next.draft = action.text.trim();
      break;
    case 'enviar':
      if (!delivery.draft.trim()) return { ok: false, reason: 'Não há rascunho para enviar.' };
      break;
    case 'pedir_ajuste':
      if (!action.feedback.trim()) return { ok: false, reason: 'Escreva um retorno que diga o que ajustar.' };
      next.feedback = action.feedback.trim();
      note = next.feedback;
      break;
    case 'aceitar': {
      const criteria = options.rubricCriteria ?? [];
      const missing = criteria.filter(c => !(c.key in action.rubric));
      if (missing.length) return { ok: false, reason: `Avalie todos os critérios: ${missing.map(m => m.label).join(', ')}.` };
      const below = criteria.filter(c => action.rubric[c.key] < RUBRIC_MIN_LEVEL);
      if (below.length) return { ok: false, reason: `Abaixo do nível de aceite: ${below.map(b => b.label).join(', ')}. Peça ajuste.` };
      next.rubric = { ...action.rubric };
      next.feedback = null;
      break;
    }
    default:
      break;
  }

  const to = ALLOWED[action.type].to;
  next.state = to;
  next.history = [...delivery.history, { at: now.toISOString(), by: actor, from: delivery.state, to, ...(note ? { note } : {}) }];
  return { ok: true, delivery: next };
}

/** Ações que a vista do perfil pode oferecer agora (mesma regra da transição). */
export function availableActions(delivery: Delivery, actor: DemoRole, dependencies: Dependency[] = []): DeliveryAction['type'][] {
  return (Object.keys(ALLOWED) as DeliveryAction['type'][]).filter(t => canTransition(delivery, t, actor, dependencies) === null);
}
