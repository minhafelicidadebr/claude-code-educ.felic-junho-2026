// ============================================
// Adaptador de SERVIDOR do SeasonDeliveryRepository — PREPARADO, NÃO LIGADO.
//
// Segue o contrato de docs/security/season-delivery-gate-proposal.sql
// (proposta NÃO aplicada): leituras via RLS de evidence_items /
// evidence_reviews / season_delivery_dependencies; escritas SÓ por RPC
// SECURITY DEFINER com concorrência otimista (p_expected_status).
//
// O acesso ao banco entra por uma porta injetada (SeasonDeliveryGateway), para
// que este arquivo seja testável sem Supabase e para que nenhuma tela passe a
// depender dele antes do gate T5/T4 e da homologação em banco isolado.
// Nenhuma tela importa este módulo; ligá-lo é decisão da Fase 4 (persistência).
// ============================================

import type { Delivery, DeliveryAction, Dependency } from './delivery';
import { toUiDelivery, type DeliveryRecord, type EvidenceStatus, type ReviewDecision } from './persistence';
import type { DeliveryActor, RepoResult, SeasonDeliveryRepository } from './repository';

/** Erro no formato do PostgREST: RAISE EXCEPTION '<chave>' USING ERRCODE = '<sqlstate>'. */
export interface GatewayError {
  code?: string | null;
  message?: string | null;
}

export type GatewayResult<T> = { data: T; error: null } | { data: null; error: GatewayError };

export type StudentRpcAction = 'start' | 'save_draft' | 'submit';

/**
 * Porta mínima para o banco. A implementação real (supabase-js) só deve ser
 * escrita quando as tabelas/RPCs existirem; o servidor deriva o ator de
 * auth.uid() — nada aqui envia papel, escola ou turma.
 */
export interface SeasonDeliveryGateway {
  listRecords(seasonId: string): Promise<GatewayResult<DeliveryRecord[]>>;
  getRecord(evidenceId: string): Promise<GatewayResult<DeliveryRecord | null>>;
  listDependencies(seasonId: string): Promise<GatewayResult<Dependency[]>>;
  /** public.season_delivery_student_action(p_evidence_id, p_action, p_expected_status, p_text) */
  studentAction(args: {
    p_evidence_id: string;
    p_action: StudentRpcAction;
    p_expected_status: EvidenceStatus;
    p_text: string | null;
  }): Promise<GatewayResult<unknown>>;
  /** public.review_season_delivery(p_evidence_id, p_decision, p_expected_status, p_notes, p_rubric) */
  review(args: {
    p_evidence_id: string;
    p_decision: ReviewDecision;
    p_expected_status: EvidenceStatus;
    p_notes: string | null;
    p_rubric: Record<string, number> | null;
  }): Promise<GatewayResult<unknown>>;
  /** public.authorize_season_dependency(p_dependency_id) */
  authorizeDependency(dependencyId: string): Promise<GatewayResult<Dependency>>;
}

const NOT_FOUND = 'Entrega não encontrada ou fora do seu escopo.';
const DEP_NOT_FOUND = 'Dependência não encontrada ou fora do seu escopo.';
const GENERIC = 'Não foi possível concluir agora. Tente novamente em instantes.';

/** Chaves levantadas pelos RPCs propostos → mensagem para a pessoa. */
export const RPC_ERROR_MESSAGES: Record<string, string> = {
  not_authenticated: 'Sua sessão expirou. Entre novamente para continuar.',
  not_found_or_out_of_scope: NOT_FOUND,
  invalid_input: 'Revise o conteúdo: há um campo vazio ou longo demais.',
  invalid_transition: 'Esta ação não está disponível no estado atual da entrega.',
  season_inactive: 'A temporada não está ativa no momento.',
  stale_state: 'A entrega mudou enquanto você estava nela. Atualize a página e tente de novo.',
  dependency_pending: 'Esta etapa aguarda uma autorização da gestão da escola.',
  rubric_not_configured: 'A rubrica desta entrega ainda não foi configurada pela escola.',
  rubric_incomplete_or_below_min: 'Para aceitar, todos os critérios da rubrica precisam atingir o nível mínimo.',
  already_resolved: 'Esta dependência já foi autorizada.',
};

/** Fallback por SQLSTATE quando a mensagem não traz uma chave conhecida. */
const SQLSTATE_FALLBACK: Record<string, string> = {
  '42501': NOT_FOUND,
  '40001': RPC_ERROR_MESSAGES.stale_state,
  '22023': RPC_ERROR_MESSAGES.invalid_input,
  PGRST301: RPC_ERROR_MESSAGES.not_authenticated,
};

/** Nunca repassa texto cru do banco para a interface. */
export function friendlyRpcError(error: GatewayError | null | undefined, fallback = GENERIC): string {
  const key = (error?.message ?? '').trim();
  if (key && RPC_ERROR_MESSAGES[key]) return RPC_ERROR_MESSAGES[key];
  const code = error?.code ?? '';
  return SQLSTATE_FALLBACK[code] ?? fallback;
}

type RpcCall =
  | { kind: 'student'; action: StudentRpcAction; text: string | null }
  | { kind: 'review'; decision: ReviewDecision; notes: string | null; rubric: Record<string, number> | null };

/** Ação da UI → RPC proposto. Mantém o texto como digitado; o servidor valida. */
export function toRpcCall(action: DeliveryAction): RpcCall {
  switch (action.type) {
    case 'iniciar_leitura': return { kind: 'student', action: 'start', text: null };
    case 'salvar_rascunho': return { kind: 'student', action: 'save_draft', text: action.text };
    case 'enviar': return { kind: 'student', action: 'submit', text: null };
    case 'iniciar_revisao': return { kind: 'review', decision: 'in_review', notes: null, rubric: null };
    case 'pedir_ajuste': return { kind: 'review', decision: 'needs_revision', notes: action.feedback.trim(), rubric: null };
    case 'aceitar': return { kind: 'review', decision: 'approved', notes: null, rubric: { ...action.rubric } };
  }
}

/** Defesa em profundidade: gestão acompanha estado, não conteúdo — mesmo se o banco devolver. */
function forActor(actor: DeliveryActor, d: Delivery): Delivery {
  return actor.role === 'GESTOR_ESCOLAR' ? { ...d, draft: '', feedback: null, rubric: null, history: [] } : d;
}

export class RpcSeasonDeliveryRepository implements SeasonDeliveryRepository {
  constructor(private readonly gateway: SeasonDeliveryGateway) {}

  async list(actor: DeliveryActor, seasonId: string): Promise<Delivery[]> {
    const res = await this.gateway.listRecords(seasonId);
    if (res.error) throw new Error(friendlyRpcError(res.error));
    return res.data.map(r => forActor(actor, toUiDelivery(r)));
  }

  async apply(actor: DeliveryActor, deliveryId: string, action: DeliveryAction): Promise<RepoResult<Delivery>> {
    const current = await this.gateway.getRecord(deliveryId);
    if (current.error) return { ok: false, reason: friendlyRpcError(current.error) };
    if (!current.data) return { ok: false, reason: NOT_FOUND };
    const expected = current.data.item.status;

    const call = toRpcCall(action);
    const written = call.kind === 'student'
      ? await this.gateway.studentAction({
          p_evidence_id: deliveryId, p_action: call.action, p_expected_status: expected, p_text: call.text,
        })
      : await this.gateway.review({
          p_evidence_id: deliveryId, p_decision: call.decision, p_expected_status: expected,
          p_notes: call.notes, p_rubric: call.rubric,
        });
    if (written.error) return { ok: false, reason: friendlyRpcError(written.error) };

    // Relê para devolver o estado do servidor (inclui a revisão append-only).
    const after = await this.gateway.getRecord(deliveryId);
    if (after.error || !after.data) return { ok: false, reason: friendlyRpcError(after.error, NOT_FOUND) };
    return { ok: true, value: forActor(actor, toUiDelivery(after.data)) };
  }

  async listDependencies(_actor: DeliveryActor, seasonId: string): Promise<Dependency[]> {
    const res = await this.gateway.listDependencies(seasonId);
    if (res.error) throw new Error(friendlyRpcError(res.error));
    return res.data;
  }

  async resolveDependency(_actor: DeliveryActor, dependencyId: string): Promise<RepoResult<Dependency>> {
    const res = await this.gateway.authorizeDependency(dependencyId);
    if (res.error) {
      const outOfScope = res.error.message === 'not_found_or_out_of_scope' || res.error.code === '42501';
      return { ok: false, reason: outOfScope ? DEP_NOT_FOUND : friendlyRpcError(res.error) };
    }
    return { ok: true, value: res.data };
  }
}
