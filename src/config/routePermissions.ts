import { Role } from '@/lib/types';

export const ROUTE_PERMISSIONS: Record<string, Role[]> = {
  '/admin/usuarios':       [Role.ADMIN_REDE, Role.GESTOR_ESCOLAR],
  '/admin/temporadas':     [Role.ADMIN_REDE],
  '/admin/saude':          [Role.ADMIN_REDE],
  '/gestao-psicossocial':  [Role.GESTOR_ESCOLAR, Role.ADMIN_REDE, Role.PROFESSOR_MENTOR], // COPSOQ aggregated — Liga das Gestões only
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

export function canAccessRoute(role: Role, path: string): boolean {
  const allowed = ROUTE_PERMISSIONS[path];
  return !allowed || allowed.includes(role);
}

export function canPerformAction(role: Role, action: string): boolean {
  const allowed = ACTION_PERMISSIONS[action];
  return !!allowed && allowed.includes(role);
}
