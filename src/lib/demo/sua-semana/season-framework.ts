import contract from '../../../../docs/game-felicidade/execucao-2026-09-18/13_Contrato_da_Temporada.json';
import { getDemoCatalogStage } from './weekly-catalog';

export type FrameworkRole = keyof (typeof contract.weeks)[number]['actions'];

export const FRAMEWORK_ROLES = contract.roles;
export const FRAMEWORK_VERSION = contract.document_version;

function isFrameworkRole(role: string): role is FrameworkRole {
  return FRAMEWORK_ROLES.some(profile => profile.key === role);
}

export function getFrameworkJourney(role: string) {
  if (!isFrameworkRole(role)) return [];

  return contract.weeks.map(stage => {
    const demoStage = getDemoCatalogStage(stage.id);
    return {
      id: stage.id,
      title: stage.title,
      phase: stage.phase,
      objective: stage.objective,
      milestone: stage.deliverable_id,
      deliverable: stage.deliverable,
      action: stage.actions[role],
      hasDemoActivity: demoStage !== undefined && Object.prototype.hasOwnProperty.call(demoStage.roles, role),
    };
  });
}
