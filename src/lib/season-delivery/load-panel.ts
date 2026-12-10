// ============================================
// Painel por perfil a partir da porta do repositório.
// Junta list + listDependencies (já escopados ao ator pelo repositório)
// e deriva o ProfilePanel. Serve ao adaptador em memória (demo/testes)
// e ao futuro adaptador Supabase sem mudar a tela.
// ============================================

import { deriveProfilePanel, type ProfilePanel } from './next-action';
import type { DeliveryActor, SeasonDeliveryRepository } from './repository';

export interface LoadedProfilePanel {
  panel: ProfilePanel;
  /**
   * Dependências não resolvidas no escopo do ator. `null` para estudante:
   * o painel dele não mostra esse indicador (ver DASHBOARD_POR_PERFIL.md).
   */
  openDependencies: number | null;
}

export async function loadProfilePanel(
  repo: SeasonDeliveryRepository,
  actor: DeliveryActor,
  seasonId: string,
): Promise<LoadedProfilePanel> {
  const [deliveries, dependencies] = await Promise.all([
    repo.list(actor, seasonId),
    repo.listDependencies(actor, seasonId),
  ]);
  const panel = deriveProfilePanel(actor.role, deliveries, dependencies);
  const openDependencies = actor.role === 'ESTUDANTE' ? null : dependencies.filter((d) => !d.resolved).length;
  return { panel, openDependencies };
}
