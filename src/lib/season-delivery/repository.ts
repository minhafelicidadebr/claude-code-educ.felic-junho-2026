// ============================================
// Porta do repositório da entrega da temporada.
// Telas dependem SÓ desta interface. Adaptadores:
// - memory-repository.ts — demonstração e testes (implementado);
// - Supabase — NÃO implementado: depende do gate T5/T4a–d e do aceite em
//   banco isolado (ver DASHBOARD_TEMPORADA_ONDAS.md, "Parecer revisável").
// ============================================

import type { Delivery, DeliveryAction, Dependency, DemoRole } from './delivery';
import type { EvidenceItemRow, EvidenceReviewRow, EvidenceStatus, ReviewDecision } from './persistence';

/**
 * Quem age. No servidor, estes campos NÃO viriam do cliente: seriam
 * derivados de auth.uid() e de vínculos confirmados (escola/turma).
 */
export interface DeliveryActor {
  userId: string;
  role: DemoRole;
  schoolId: string;
  /** Turmas em que o ator é mentor (professor) ou membro (estudante). */
  classTeamIds: string[];
}

export type RepoResult<T> = { ok: true; value: T } | { ok: false; reason: string };

export interface SeasonDeliveryRepository {
  /**
   * Entregas visíveis ao ator na temporada.
   * Estudante: as próprias. Professor: das turmas em que é mentor.
   * Gestão: da própria escola, SEM conteúdo (rascunho, retorno e rubrica removidos).
   */
  list(actor: DeliveryActor, seasonId: string): Promise<Delivery[]>;
  /** Aplica uma ação pela regra única de transição. Fora do escopo → recusa. */
  apply(actor: DeliveryActor, deliveryId: string, action: DeliveryAction): Promise<RepoResult<Delivery>>;
  listDependencies(actor: DeliveryActor, seasonId: string): Promise<Dependency[]>;
  /** Somente o dono da dependência (gestão da mesma escola). */
  resolveDependency(actor: DeliveryActor, dependencyId: string): Promise<RepoResult<Dependency>>;
}

/**
 * Contrato PROPOSTO dos RPCs do adaptador Supabase (SECURITY DEFINER,
 * search_path = ''). Sem implementação; existe para que a revisão do
 * parecer e o futuro adaptador partam dos mesmos tipos.
 */
export interface ProposedSeasonDeliveryRpcs {
  season_delivery_start: { args: { p_evidence_id: string }; returns: EvidenceItemRow };
  season_delivery_save_draft: { args: { p_evidence_id: string; p_text: string }; returns: EvidenceItemRow };
  season_delivery_submit: { args: { p_evidence_id: string }; returns: EvidenceItemRow };
  review_season_delivery: {
    args: { p_evidence_id: string; p_decision: ReviewDecision; p_notes: string | null; p_rubric: Record<string, number> | null };
    returns: EvidenceReviewRow;
  };
  /** Agregado da gestão: contagens por estado, sem texto. */
  season_delivery_counts: { args: { p_season_id: string; p_scope_id: string }; returns: { status: EvidenceStatus; count: number }[] };
  authorize_season_dependency: { args: { p_dependency_id: string }; returns: { id: string; resolved: boolean } };
}
