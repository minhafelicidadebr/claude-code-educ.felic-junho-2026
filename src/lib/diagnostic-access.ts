// ============================================
// DIAGNOSTIC ACCESS POLICY — Persona × Instrument Segmentation
// Framework: Liga das Turmas (estudantes + famílias) vs Liga das Gestões (docentes + staff)
// COPSOQ II is OCCUPATIONAL ONLY — never for students or families
// ============================================

import { Role } from '@/lib/types';

export type DiagnosticLeague = 'turmas' | 'gestoes';

export interface SurveyAccessRule {
  surveyId: string;
  allowedRoles: Role[];
  blockedRoles: Role[];
  league: DiagnosticLeague;
  /** If true, results can only be seen individually (private devolutiva) */
  individualOnly: boolean;
  /** Minimum N for aggregated dashboard display (privacy/LGPD) */
  minNForAggregation: number;
}

// ── Canonical access map: surveyId → who can take it ──
export const SURVEY_ACCESS_RULES: Record<string, SurveyAccessRule> = {
  'perma-pro': {
    surveyId: 'perma-pro',
    allowedRoles: [
      Role.ESTUDANTE, Role.LIDER_ESTUDANTIL,
      Role.PROFESSOR_MENTOR, Role.GESTOR_ESCOLAR,
      Role.ADMIN_REDE, Role.FUNCIONARIO,
    ],
    blockedRoles: [Role.PARCEIRO],
    league: 'turmas',
    individualOnly: false,
    minNForAggregation: 5,
  },
  'fib-corp': {
    surveyId: 'fib-corp',
    allowedRoles: [
      Role.ESTUDANTE, Role.LIDER_ESTUDANTIL,
      Role.FAMILIA,
    ],
    blockedRoles: [
      Role.PROFESSOR_MENTOR, Role.GESTOR_ESCOLAR,
      Role.ADMIN_REDE, Role.FUNCIONARIO, Role.PARCEIRO,
    ],
    league: 'turmas',
    individualOnly: false,
    minNForAggregation: 5,
  },
  'via-strengths': {
    surveyId: 'via-strengths',
    allowedRoles: [
      Role.ESTUDANTE, Role.LIDER_ESTUDANTIL,
      Role.PROFESSOR_MENTOR, Role.GESTOR_ESCOLAR,
      Role.ADMIN_REDE, Role.FUNCIONARIO,
    ],
    blockedRoles: [Role.PARCEIRO],
    league: 'turmas',
    individualOnly: false,
    minNForAggregation: 5,
  },
  'copsoq-iii': {
    surveyId: 'copsoq-iii',
    allowedRoles: [
      Role.PROFESSOR_MENTOR, Role.GESTOR_ESCOLAR,
      Role.ADMIN_REDE, Role.FUNCIONARIO,
    ],
    blockedRoles: [
      Role.ESTUDANTE, Role.LIDER_ESTUDANTIL,
      Role.FAMILIA, Role.PARCEIRO,
    ],
    league: 'gestoes',
    individualOnly: false,
    minNForAggregation: 5,
  },
  // COPSOQ II short/medium estavam SEM regra — o fallback permissivo deixava
  // estudantes abrirem instrumento ocupacional (achado de auditoria 2026-06-10).
  'copsoq-ii-short': {
    surveyId: 'copsoq-ii-short',
    allowedRoles: [
      Role.PROFESSOR_MENTOR, Role.GESTOR_ESCOLAR,
      Role.ADMIN_REDE, Role.FUNCIONARIO,
    ],
    blockedRoles: [
      Role.ESTUDANTE, Role.LIDER_ESTUDANTIL,
      Role.FAMILIA, Role.PARCEIRO,
    ],
    league: 'gestoes',
    individualOnly: false,
    minNForAggregation: 5,
  },
  'copsoq-ii-medium': {
    surveyId: 'copsoq-ii-medium',
    allowedRoles: [
      Role.PROFESSOR_MENTOR, Role.GESTOR_ESCOLAR,
      Role.ADMIN_REDE, Role.FUNCIONARIO,
    ],
    blockedRoles: [
      Role.ESTUDANTE, Role.LIDER_ESTUDANTIL,
      Role.FAMILIA, Role.PARCEIRO,
    ],
    league: 'gestoes',
    individualOnly: false,
    minNForAggregation: 5,
  },
  'familia-bem-estar': {
    surveyId: 'familia-bem-estar',
    allowedRoles: [Role.FAMILIA],
    blockedRoles: [
      Role.ESTUDANTE, Role.LIDER_ESTUDANTIL,
      Role.PROFESSOR_MENTOR, Role.GESTOR_ESCOLAR,
      Role.ADMIN_REDE, Role.FUNCIONARIO, Role.PARCEIRO,
    ],
    league: 'turmas',
    individualOnly: true,
    minNForAggregation: 10,
  },
};

/**
 * Check if a role can access a specific survey.
 *
 * Defesa em profundidade para surveys SEM regra cadastrada:
 * - qualquer id "copsoq*" é ocupacional por definição → bloqueado para a
 *   liga das turmas (estudantes, líderes, famílias), mesmo sem regra;
 * - demais surveys desconhecidos: bloqueados para menores/famílias
 *   (fail-closed para a população vulnerável), liberados para staff
 *   (não quebra fluxos administrativos).
 */
export function canAccessSurvey(role: Role, surveyId: string): boolean {
  const rule = SURVEY_ACCESS_RULES[surveyId];
  if (!rule) return getRoleLeague(role) !== 'turmas';
  return rule.allowedRoles.includes(role);
}

/**
 * Filter a list of survey IDs to only those allowed for the given role
 */
export function filterSurveysForRole(role: Role, surveyIds: string[]): string[] {
  return surveyIds.filter(id => canAccessSurvey(role, id));
}

/**
 * Get the league for a given role
 */
export function getRoleLeague(role: Role): DiagnosticLeague {
  switch (role) {
    case Role.ESTUDANTE:
    case Role.LIDER_ESTUDANTIL:
    case Role.FAMILIA:
      return 'turmas';
    case Role.PROFESSOR_MENTOR:
    case Role.GESTOR_ESCOLAR:
    case Role.ADMIN_REDE:
    case Role.FUNCIONARIO:
      return 'gestoes';
    default:
      return 'turmas';
  }
}

/**
 * Check if aggregated data can be shown (minimum N respondents for privacy)
 */
export function canShowAggregated(surveyId: string, respondentCount: number): boolean {
  const rule = SURVEY_ACCESS_RULES[surveyId];
  if (!rule) return respondentCount >= 5;
  return respondentCount >= rule.minNForAggregation;
}

/**
 * Get human-readable label for why a survey is blocked
 */
export function getBlockedReason(role: Role, surveyId: string): string | null {
  if (canAccessSurvey(role, surveyId)) return null;

  if (surveyId.toLowerCase().startsWith('copsoq')) {
    return 'O COPSOQ II é um instrumento ocupacional destinado a docentes, gestores e funcionários.';
  }
  if (surveyId === 'familia-bem-estar') {
    return 'Este questionário é exclusivo para responsáveis/famílias.';
  }
  if (surveyId === 'fib-corp') {
    return 'O FIB Escolar é destinado a estudantes e famílias.';
  }
  return 'Este instrumento não está disponível para o seu perfil.';
}
