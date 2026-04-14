// ============================================
// ADMIN SCOPES — Enterprise admin permissions
// JSON_11: ENTERPRISE_API_AND_INTEGRATIONS
// ============================================

import { Role } from '@/lib/types';

export interface AdminScope {
  role: Role;
  label: string;
  description: string;
  permissions: string[];
  dataScope: 'network' | 'organization' | 'school' | 'class' | 'self';
}

export const ADMIN_SCOPES: AdminScope[] = [
  {
    role: Role.ADMIN_REDE,
    label: 'Administrador da Rede',
    description: 'Acesso completo a toda a rede de escolas',
    permissions: [
      'manage_schools', 'manage_users', 'manage_seasons', 'manage_billing',
      'view_all_data', 'export_reports', 'manage_certification',
      'configure_ai', 'access_audit_log', 'manage_integrations',
      'view_analytics', 'manage_org', 'manage_compliance',
    ],
    dataScope: 'network',
  },
  {
    role: Role.GESTOR_ESCOLAR,
    label: 'Gestor Escolar',
    description: 'Gestão completa de uma unidade escolar',
    permissions: [
      'manage_school_users', 'manage_classes', 'view_school_data',
      'export_school_reports', 'approve_evidence', 'manage_school_profile',
      'invite_users', 'view_diagnostics', 'manage_embaixadoria',
      'view_school_analytics', 'award_certification',
    ],
    dataScope: 'school',
  },
  {
    role: Role.PROFESSOR_MENTOR,
    label: 'Professor Mentor',
    description: 'Acompanhamento pedagógico de turmas',
    permissions: [
      'view_class_data', 'approve_evidence', 'create_practices',
      'export_class_reports', 'manage_collective_missions',
      'view_student_progress', 'use_ai_tools', 'create_ods_project',
    ],
    dataScope: 'class',
  },
  {
    role: Role.LIDER_ESTUDANTIL,
    label: 'Líder Estudantil',
    description: 'Protagonismo e liderança de turma',
    permissions: [
      'view_class_data', 'submit_evidence', 'create_ods_project',
      'lead_collective_missions', 'use_ai_tools', 'manage_embaixadoria_content',
    ],
    dataScope: 'class',
  },
  {
    role: Role.ESTUDANTE,
    label: 'Estudante',
    description: 'Jornada individual de florescimento',
    permissions: [
      'view_own_data', 'complete_checkins', 'complete_missions',
      'use_ai_tools', 'take_diagnostics', 'view_store',
    ],
    dataScope: 'self',
  },
  {
    role: Role.FAMILIA,
    label: 'Família',
    description: 'Acompanhamento familiar do bem-estar',
    permissions: [
      'view_family_data', 'complete_family_missions', 'take_diagnostics',
    ],
    dataScope: 'self',
  },
  {
    role: Role.FUNCIONARIO,
    label: 'Funcionário',
    description: 'Colaborador da comunidade escolar',
    permissions: [
      'view_own_data', 'complete_checkins', 'take_diagnostics',
      'use_ai_tools', 'complete_missions',
    ],
    dataScope: 'self',
  },
  {
    role: Role.PARCEIRO,
    label: 'Parceiro',
    description: 'Organização parceira da rede',
    permissions: [
      'view_partner_data', 'create_events', 'view_analytics',
    ],
    dataScope: 'organization',
  },
];

export function getScopeForRole(role: Role): AdminScope | undefined {
  return ADMIN_SCOPES.find(s => s.role === role);
}

export function hasPermission(role: Role, permission: string): boolean {
  const scope = getScopeForRole(role);
  return scope?.permissions.includes(permission) || false;
}

export function getDataScope(role: Role): string {
  return getScopeForRole(role)?.dataScope || 'self';
}
