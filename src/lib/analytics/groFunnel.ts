/**
 * Mapeamento Roteiro GRO → eventos de marco do funil (lógica pura).
 *
 * Cada passo concluído do ciclo GRO emite UM evento de marco — derivado de
 * dado real (não de clique). O funil `gro_cycle` (FunnelCard, usuários
 * distintos) mede quão longe as escolas chegam: org → campanha → k≥5 →
 * riscos → ações → documento.
 */
import { ANALYTICS_EVENTS } from './events';
import type { GroStep } from '@/lib/nr1/gro-roadmap';

/** Passo do roteiro → evento de marco do funil. */
export const GRO_STEP_EVENT: Record<string, string> = {
  org: ANALYTICS_EVENTS.GRO_ORG_READY,
  campaign: ANALYTICS_EVENTS.GRO_CAMPAIGN_CREATED,
  listen: ANALYTICS_EVENTS.GRO_LISTENING_K5,
  risk: ANALYTICS_EVENTS.GRO_RISK_MAPPED,
  actions: ANALYTICS_EVENTS.GRO_ACTION_DEFINED,
  document: ANALYTICS_EVENTS.GRO_DOCUMENT_GENERATED,
};

/**
 * Eventos de marco a emitir para o estado atual: um por passo CONCLUÍDO.
 * Idempotência (não duplicar por sessão) é responsabilidade do emissor
 * (useProductAnalytics deduplica por usuário+evento).
 */
export function groMilestoneEvents(steps: ReadonlyArray<GroStep>): string[] {
  return steps
    .filter((s) => s.status === 'done')
    .map((s) => GRO_STEP_EVENT[s.id])
    .filter((e): e is string => Boolean(e));
}
