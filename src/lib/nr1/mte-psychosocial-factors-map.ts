/**
 * Mapeamento fatores psicossociais ↔ dimensões COPSOQ II.
 * Uso como evidência de apoio ao GRO/PGR (NR-1). NÃO afirma causalidade automática.
 */

export interface PsychosocialFactorMap {
  id: string;
  label: string;
  description: string;
  copsoqDimensions: string[];
  interpretation: 'indicator' | 'supporting_evidence';
  requiresTechnicalReview: boolean;
}

export const MTE_PSYCHOSOCIAL_FACTORS_MAP: PsychosocialFactorMap[] = [
  {
    id: 'work_overload',
    label: 'Sobrecarga de trabalho',
    description: 'Indícios relacionados a exigências quantitativas, ritmo e intensidade.',
    copsoqDimensions: ['quantitative_demands', 'work_pace'],
    interpretation: 'supporting_evidence',
    requiresTechnicalReview: true,
  },
  {
    id: 'low_autonomy',
    label: 'Baixa autonomia',
    description: 'Indícios sobre influência, controle e margem de decisão.',
    copsoqDimensions: ['influence', 'development'],
    interpretation: 'supporting_evidence',
    requiresTechnicalReview: true,
  },
  {
    id: 'role_conflict',
    label: 'Conflito ou baixa clareza de papel',
    description: 'Clareza de função, conflitos de papel e previsibilidade.',
    copsoqDimensions: ['role_clarity', 'role_conflicts', 'predictability'],
    interpretation: 'supporting_evidence',
    requiresTechnicalReview: true,
  },
  {
    id: 'low_support',
    label: 'Baixo apoio social e organizacional',
    description: 'Apoio de superiores, colegas e comunidade social no trabalho.',
    copsoqDimensions: ['social_support_sup', 'social_support_col'],
    interpretation: 'supporting_evidence',
    requiresTechnicalReview: true,
  },
  {
    id: 'low_recognition',
    label: 'Baixo reconhecimento',
    description: 'Recompensas, reconhecimento, justiça e respeito.',
    copsoqDimensions: ['rewards'],
    interpretation: 'supporting_evidence',
    requiresTechnicalReview: true,
  },
  {
    id: 'poor_relationships',
    label: 'Relações socioprofissionais frágeis',
    description: 'Confiança vertical/horizontal e qualidade das relações.',
    copsoqDimensions: ['vertical_trust'],
    interpretation: 'supporting_evidence',
    requiresTechnicalReview: true,
  },
  {
    id: 'offensive_behaviors',
    label: 'Comportamentos ofensivos no trabalho',
    description: 'Exposição a hostilidade, ofensas ou situações críticas.',
    copsoqDimensions: ['offensive_behaviors'],
    interpretation: 'supporting_evidence',
    requiresTechnicalReview: true,
  },
];
