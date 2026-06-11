/**
 * MÁQUINA DE ESTADOS DO PLANO DE AÇÃO NR-1 (ciclo GRO aplicado).
 *
 * Por que existe: a persistência (`useNR1ActionPlans` + tabelas `nr1_action_plans`)
 * armazena o plano, mas nem o banco nem o hook impunham transições legais. Sem
 * esta guarda, uma ação clínica (`requiresHumanValidation`) podia ir de `backlog`
 * direto a `concluida` — sem evidência, sem validador. Isso descaracteriza o ciclo
 * GRO: avaliar → planejar → executar → **evidenciar → revisar** → reavaliar.
 *
 * Esta camada é PURA e testável. O hook a chama antes de persistir; a UI a usa
 * para mostrar só os botões de transição válidos (UX-004: nunca oferecer uma ação
 * que o sistema vai recusar).
 *
 * Invariantes codificados (de docs/ai · contrato NR-1):
 *  [NR1-002] Nenhum plano avança sem responsável (ownerRole).
 *  [NR1-003] Nenhuma conclusão de ação que exige validação humana sem evidência validada.
 *  [GRO]     Nenhum salto de estado — o ciclo passa por evidenciação antes de concluir.
 *
 * [Guia MTE 2026 · NR-1 §1.5 · ISO 45003]
 */

import type { ActionStatus } from './actionPlanMock';

/** Adjacência legal: de cada estado, para quais estados é permitido transicionar. */
export const LEGAL_TRANSITIONS: Record<ActionStatus, ActionStatus[]> = {
  backlog: ['planejada'],
  planejada: ['em_andamento', 'backlog'],
  em_andamento: ['evidenciada', 'planejada'],
  evidenciada: ['concluida', 'em_andamento'],
  concluida: ['em_andamento'], // reabertura é permitida (reavaliação pode reprovar)
};

/** Contexto mínimo necessário para avaliar uma transição — sem acoplar ao banco. */
export interface TransitionContext {
  requiresHumanValidation: boolean;
  ownerRole: string;
  evidences: ReadonlyArray<{ validatedByRole?: string }>;
}

export interface TransitionResult {
  allowed: boolean;
  /** Motivo legível para a UI quando bloqueado (UX-004). */
  reason?: string;
  /** Invariante que bloqueou — para trilha de auditoria (NR1-008). */
  invariant?: string;
}

const OK: TransitionResult = { allowed: true };

/** Estados em que a ação está "viva" e exige responsável definido. */
const REQUIRES_OWNER: ReadonlySet<ActionStatus> = new Set<ActionStatus>([
  'planejada',
  'em_andamento',
  'evidenciada',
  'concluida',
]);

/**
 * Decide se uma transição de estado é permitida sob as regras NR-1.
 * Função pura: mesma entrada → mesma saída, sem efeitos colaterais.
 */
export function canTransition(
  from: ActionStatus,
  to: ActionStatus,
  ctx: TransitionContext,
): TransitionResult {
  if (from === to) {
    return { allowed: false, reason: 'A ação já está neste estado.', invariant: 'GRO-NOOP' };
  }

  // 1. A transição precisa estar no grafo legal (sem saltos de estado).
  if (!LEGAL_TRANSITIONS[from]?.includes(to)) {
    return {
      allowed: false,
      reason: `Transição inválida: "${from}" → "${to}". O ciclo GRO não permite pular etapas.`,
      invariant: 'GRO-SEQUENCE',
    };
  }

  // 2. [NR1-002] Estado vivo exige responsável definido.
  if (REQUIRES_OWNER.has(to) && ctx.ownerRole.trim().length === 0) {
    return {
      allowed: false,
      reason: 'Defina o responsável (papel funcional) antes de avançar a ação.',
      invariant: 'NR1-002',
    };
  }

  // 3. Evidenciar exige ao menos uma evidência anexada.
  if (to === 'evidenciada' && ctx.evidences.length === 0) {
    return {
      allowed: false,
      reason: 'Anexe ao menos uma evidência antes de enviar para validação.',
      invariant: 'GRO-EVIDENCE',
    };
  }

  // 4. [NR1-003] Concluir ação que exige validação humana só com evidência validada
  //    por papel habilitado (quem assinou a revisão).
  if (to === 'concluida' && ctx.requiresHumanValidation) {
    const hasValidatedEvidence = ctx.evidences.some(
      (e) => typeof e.validatedByRole === 'string' && e.validatedByRole.trim().length > 0,
    );
    if (!hasValidatedEvidence) {
      return {
        allowed: false,
        reason:
          'Esta ação exige revisão humana: registre a evidência validada por papel habilitado antes de concluir.',
        invariant: 'NR1-003',
      };
    }
  }

  return OK;
}

/**
 * Lista os próximos estados válidos a partir do atual, dado o contexto.
 * A UI usa isto para renderizar apenas botões de transição que vão passar.
 */
export function nextStatuses(from: ActionStatus, ctx: TransitionContext): ActionStatus[] {
  return (LEGAL_TRANSITIONS[from] ?? []).filter((to) => canTransition(from, to, ctx).allowed);
}

/** Estado terminal "saudável" do ciclo (concluída e validada). */
export function isTerminal(status: ActionStatus): boolean {
  return status === 'concluida';
}

/**
 * Conveniência: a ação está pronta para auditoria de conformidade?
 * (concluída E — se exigia — com evidência validada). Usada em relatórios de prontidão.
 */
export function isAuditReady(status: ActionStatus, ctx: TransitionContext): boolean {
  if (status !== 'concluida') return false;
  if (!ctx.requiresHumanValidation) return true;
  return ctx.evidences.some(
    (e) => typeof e.validatedByRole === 'string' && e.validatedByRole.trim().length > 0,
  );
}
