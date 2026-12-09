// ============================================
// Próxima ação por perfil no Dashboard da Temporada.
// Puro: recebe o que o repositório já devolve ao ator (list/listDependencies)
// e escolhe UMA ação primária, mais os indicadores do painel.
// Respeita a regra única de transição via availableActions.
// ============================================

import {
  availableActions,
  type Delivery,
  type DeliveryState,
  type DemoRole,
  type Dependency,
} from './delivery';

export type NextActionKind =
  | 'ajustar_entrega'
  | 'continuar_rascunho'
  | 'continuar_leitura'
  | 'iniciar_entrega'
  | 'aguardar_dependencia'
  | 'aguardar_revisao'
  | 'revisar_entrega'
  | 'continuar_revisao'
  | 'resolver_dependencia'
  | 'acompanhar_escola'
  | 'nada_pendente';

export interface NextAction {
  kind: NextActionKind;
  title: string;
  detail: string;
  deliveryId?: string;
  dependencyId?: string;
}

export type StateCounts = Record<DeliveryState, number>;

export interface ProfilePanel {
  role: DemoRole;
  next: NextAction;
  counts: StateCounts;
  total: number;
  /** Entregas obrigatórias aceitas / obrigatórias totais (0–1); null se não houver obrigatórias. */
  requiredProgress: number | null;
}

const EMPTY_COUNTS: StateCounts = {
  disponivel: 0, em_leitura: 0, rascunho: 0, enviada: 0, em_revisao: 0, ajuste_solicitado: 0, aceita: 0,
};

const entregas = (n: number, singular: string, plural: string) => `${n} ${n === 1 ? singular : plural}`;

/** Obrigatórias primeiro, depois ordem de entrega (E01, E02…). */
function byPriority(a: Delivery, b: Delivery): number {
  if (a.required !== b.required) return a.required ? -1 : 1;
  return a.deliverableId.localeCompare(b.deliverableId, 'pt-BR', { numeric: true });
}

function first(deliveries: Delivery[], state: DeliveryState): Delivery | undefined {
  return deliveries.filter(d => d.state === state).sort(byPriority)[0];
}

function canDo(d: Delivery, role: DemoRole, deps: Dependency[], action: ReturnType<typeof availableActions>[number]) {
  return availableActions(d, role, deps).includes(action);
}

function studentNext(deliveries: Delivery[], deps: Dependency[]): NextAction {
  const adjust = first(deliveries, 'ajuste_solicitado');
  if (adjust) return { kind: 'ajustar_entrega', title: `Ajustar "${adjust.title}"`, detail: adjust.feedback ?? 'O mentor pediu um ajuste.', deliveryId: adjust.id };
  const draft = first(deliveries, 'rascunho');
  if (draft) return { kind: 'continuar_rascunho', title: `Continuar "${draft.title}"`, detail: 'Seu rascunho está salvo. Termine e envie.', deliveryId: draft.id };
  const reading = first(deliveries, 'em_leitura');
  if (reading) return { kind: 'continuar_leitura', title: `Continuar "${reading.title}"`, detail: 'Termine a leitura e comece o rascunho.', deliveryId: reading.id };
  const available = deliveries.filter(d => d.state === 'disponivel').sort(byPriority);
  const startable = available.find(d => canDo(d, 'ESTUDANTE', deps, 'iniciar_leitura'));
  if (startable) return { kind: 'iniciar_entrega', title: `Começar "${startable.title}"`, detail: startable.required ? 'Entrega obrigatória desta etapa.' : 'Entrega opcional desta etapa.', deliveryId: startable.id };
  const blocked = available[0];
  if (blocked) {
    const dep = deps.find(x => x.id === blocked.dependsOn);
    return { kind: 'aguardar_dependencia', title: `"${blocked.title}" ainda não abriu`, detail: dep ? `Aguardando: ${dep.label}.` : 'Aguardando liberação da escola.', deliveryId: blocked.id, dependencyId: dep?.id };
  }
  if (deliveries.some(d => d.state === 'enviada' || d.state === 'em_revisao')) {
    return { kind: 'aguardar_revisao', title: 'Entregas em revisão', detail: 'Seu mentor vai revisar. Você será avisado.' };
  }
  return { kind: 'nada_pendente', title: 'Tudo em dia nesta etapa', detail: 'Nenhuma entrega pendente.' };
}

function mentorNext(deliveries: Delivery[], deps: Dependency[]): NextAction {
  const reviewing = first(deliveries, 'em_revisao');
  if (reviewing) return { kind: 'continuar_revisao', title: `Concluir revisão de ${reviewing.studentLabel}`, detail: `"${reviewing.title}": aceite ou peça ajuste.`, deliveryId: reviewing.id };
  const sent = deliveries.filter(d => d.state === 'enviada').sort(byPriority).find(d => canDo(d, 'PROFESSOR_MENTOR', deps, 'iniciar_revisao'));
  if (sent) {
    const waiting = deliveries.filter(d => d.state === 'enviada').length;
    return { kind: 'revisar_entrega', title: `Revisar entrega de ${sent.studentLabel}`, detail: waiting > 1 ? `${entregas(waiting, 'entrega aguarda', 'entregas aguardam')} revisão.` : `"${sent.title}" aguarda revisão.`, deliveryId: sent.id };
  }
  const mine = deps.find(d => !d.resolved && d.owner === 'PROFESSOR_MENTOR');
  if (mine) return { kind: 'resolver_dependencia', title: mine.label, detail: 'Os estudantes dependem disto para avançar.', dependencyId: mine.id };
  const open = deliveries.filter(d => d.state !== 'aceita').length;
  if (open > 0) return { kind: 'acompanhar_escola', title: 'Acompanhar a turma', detail: `${entregas(open, 'entrega', 'entregas')} em andamento com os estudantes.` };
  return { kind: 'nada_pendente', title: 'Turma em dia', detail: 'Nenhuma revisão pendente.' };
}

function managerNext(deliveries: Delivery[], deps: Dependency[]): NextAction {
  const mine = deps.find(d => !d.resolved && d.owner === 'GESTOR_ESCOLAR');
  if (mine) {
    const waiting = deliveries.filter(d => d.dependsOn === mine.id && d.state === 'disponivel').length;
    return { kind: 'resolver_dependencia', title: mine.label, detail: waiting > 0 ? `${entregas(waiting, 'entrega aguarda', 'entregas aguardam')} esta liberação.` : 'Libere para a etapa seguir.', dependencyId: mine.id };
  }
  const pendingReview = deliveries.filter(d => d.state === 'enviada' || d.state === 'em_revisao').length;
  if (pendingReview > 0) return { kind: 'acompanhar_escola', title: 'Acompanhar revisões', detail: `${entregas(pendingReview, 'entrega aguarda', 'entregas aguardam')} os mentores.` };
  if (deliveries.length > 0 && deliveries.every(d => d.state === 'aceita')) return { kind: 'nada_pendente', title: 'Etapa concluída na escola', detail: 'Todas as entregas foram aceitas.' };
  return { kind: 'acompanhar_escola', title: 'Acompanhar a etapa', detail: `${entregas(deliveries.length, 'entrega', 'entregas')} na escola.` };
}

export function countStates(deliveries: Delivery[]): StateCounts {
  const counts: StateCounts = { ...EMPTY_COUNTS };
  for (const d of deliveries) counts[d.state] += 1;
  return counts;
}

export function deriveProfilePanel(role: DemoRole, deliveries: Delivery[], dependencies: Dependency[]): ProfilePanel {
  const next =
    role === 'ESTUDANTE' ? studentNext(deliveries, dependencies)
    : role === 'PROFESSOR_MENTOR' ? mentorNext(deliveries, dependencies)
    : managerNext(deliveries, dependencies);
  const required = deliveries.filter(d => d.required);
  return {
    role,
    next,
    counts: countStates(deliveries),
    total: deliveries.length,
    requiredProgress: required.length === 0 ? null : required.filter(d => d.state === 'aceita').length / required.length,
  };
}
