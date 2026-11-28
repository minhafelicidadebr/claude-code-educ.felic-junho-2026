import { Role } from '@/lib/types';

// Existing school navigation eligibility, shared by menu and direct URL guards.
// This is client navigation policy; school/class authorization still belongs to the server.
export const SCHOOL_ROUTE_PERMISSIONS = {
  '/diagnosticos': [Role.ESTUDANTE, Role.LIDER_ESTUDANTIL, Role.PROFESSOR_MENTOR, Role.GESTOR_ESCOLAR, Role.ADMIN_REDE, Role.FAMILIA, Role.FUNCIONARIO],
  '/ia-mentora': [Role.ESTUDANTE, Role.LIDER_ESTUDANTIL, Role.PROFESSOR_MENTOR, Role.FAMILIA],
  '/embaixadoria': [Role.ESTUDANTE, Role.LIDER_ESTUDANTIL, Role.PROFESSOR_MENTOR, Role.GESTOR_ESCOLAR, Role.ADMIN_REDE],
  '/projetos-ods': [Role.ESTUDANTE, Role.LIDER_ESTUDANTIL, Role.PROFESSOR_MENTOR, Role.GESTOR_ESCOLAR, Role.ADMIN_REDE],
  '/familia': [Role.FAMILIA, Role.PROFESSOR_MENTOR, Role.GESTOR_ESCOLAR, Role.ADMIN_REDE],
  '/loop-semanal': [Role.ESTUDANTE, Role.LIDER_ESTUDANTIL, Role.PROFESSOR_MENTOR],
  '/semana-tematica': [Role.PROFESSOR_MENTOR, Role.GESTOR_ESCOLAR, Role.ADMIN_REDE, Role.LIDER_ESTUDANTIL],
  '/turma': [Role.PROFESSOR_MENTOR, Role.GESTOR_ESCOLAR, Role.ADMIN_REDE, Role.ESTUDANTE, Role.LIDER_ESTUDANTIL],
} satisfies Record<string, Role[]>;

export type SchoolRoutePath = keyof typeof SCHOOL_ROUTE_PERMISSIONS;

export const ROUTE_PERMISSIONS: Record<string, Role[]> = {
  ...SCHOOL_ROUTE_PERMISSIONS,
  '/admin/usuarios':       [Role.ADMIN_REDE, Role.GESTOR_ESCOLAR],
  '/admin/temporadas':     [Role.ADMIN_REDE],
  '/admin/saude':          [Role.ADMIN_REDE],
  '/gestao-psicossocial':  [Role.GESTOR_ESCOLAR, Role.ADMIN_REDE, Role.PROFESSOR_MENTOR], // COPSOQ aggregated — Liga das Gestões only
  '/psychosocial-dashboard': [Role.GESTOR_ESCOLAR, Role.ADMIN_REDE, Role.PROFESSOR_MENTOR], // Compatibility alias for the aggregated dashboard
  '/mapa-territorial':     [Role.GESTOR_ESCOLAR, Role.ADMIN_REDE],
  '/certificacao':         [Role.GESTOR_ESCOLAR, Role.ADMIN_REDE],
  '/relatorios':           [Role.GESTOR_ESCOLAR, Role.ADMIN_REDE, Role.PROFESSOR_MENTOR],
  '/devolutivas':          [Role.PROFESSOR_MENTOR, Role.GESTOR_ESCOLAR, Role.ADMIN_REDE],
  '/reciclo':              [Role.ADMIN_REDE],
  '/painel-impacto':       [Role.GESTOR_ESCOLAR, Role.ADMIN_REDE, Role.PROFESSOR_MENTOR,
                             Role.ESTUDANTE, Role.LIDER_ESTUDANTIL],
};

export const ACTION_PERMISSIONS: Record<string, Role[]> = {
  view_network_dashboard:         [Role.ADMIN_REDE],
  view_school_dashboard:          [Role.ADMIN_REDE, Role.GESTOR_ESCOLAR],
  view_class_dashboard:           [Role.ADMIN_REDE, Role.GESTOR_ESCOLAR, Role.PROFESSOR_MENTOR],
  approve_evidence:               [Role.ADMIN_REDE, Role.GESTOR_ESCOLAR, Role.PROFESSOR_MENTOR],
  publish_best_practice:          [Role.ADMIN_REDE, Role.GESTOR_ESCOLAR],
  manage_certification:           [Role.ADMIN_REDE, Role.GESTOR_ESCOLAR],
  export_reports:                 [Role.ADMIN_REDE, Role.GESTOR_ESCOLAR, Role.PROFESSOR_MENTOR],
  manage_school_profile:          [Role.ADMIN_REDE, Role.GESTOR_ESCOLAR],
  create_ods_project:             [Role.ADMIN_REDE, Role.GESTOR_ESCOLAR, Role.PROFESSOR_MENTOR, Role.LIDER_ESTUDANTIL],
  review_embaixadoria:            [Role.ADMIN_REDE, Role.GESTOR_ESCOLAR, Role.PROFESSOR_MENTOR],
  view_psychosocial_risk:         [Role.ADMIN_REDE, Role.GESTOR_ESCOLAR],
  manage_seasons:                 [Role.ADMIN_REDE],
  access_audit_log:               [Role.ADMIN_REDE],
  award_certification:            [Role.ADMIN_REDE, Role.GESTOR_ESCOLAR],
};

/** Accepts a registered policy path, not an inferred resource/school scope. */
export function getRouteRoles(path: string): Role[] {
  return Object.prototype.hasOwnProperty.call(ROUTE_PERMISSIONS, path) ? ROUTE_PERMISSIONS[path] : [];
}

export function canAccessRoute(role: Role, path: string): boolean {
  return getRouteRoles(path).includes(role);
}

export function canPerformAction(role: Role, action: string): boolean {
  const allowed = ACTION_PERMISSIONS[action];
  return Object.prototype.hasOwnProperty.call(ACTION_PERMISSIONS, action) && allowed.includes(role);
}
