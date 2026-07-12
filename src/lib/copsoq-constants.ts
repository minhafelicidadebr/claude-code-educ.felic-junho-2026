/**
 * COPSOQ II — Constantes canônicas de instrumento
 * Fonte única de verdade para survey_id em todo o app.
 *
 * Referências:
 *   [COPSOQ-PT §3] Manual COPSOQ — Versão Portuguesa (Silva et al., 2011)
 *   [COPSOQ-PT §5.2] Tercis e bandas de risco
 *   [docs/ai/super-prompt-nr1-wellbeing-master-v3.md]
 *
 * REGRA #3 (anti-alucinação): nunca usar survey_id hardcoded fora deste arquivo.
 *
 * @author Comitê Interdisciplinar v3.0
 */

export const COPSOQ_SURVEY_IDS = {
  /** Versão Curta — 41 itens, 26 subescalas. Padrão para triagem rápida. */
  CURTA: 'copsoq-ii-short',
  /** Versão Média — 76 itens, 29 subescalas. EM CURADORIA (registry.available=false). */
  MEDIA: 'copsoq-ii-medium',
  /** Versão Longa — 119 itens, 35 subescalas. Pesquisa científica. */
  LONGA: 'copsoq-ii-long',
} as const;

export type CopsoqSurveyId = (typeof COPSOQ_SURVEY_IDS)[keyof typeof COPSOQ_SURVEY_IDS];

/** Lista para queries `IN` no Supabase. */
export const ALL_COPSOQ_SURVEY_IDS: CopsoqSurveyId[] = [
  COPSOQ_SURVEY_IDS.CURTA,
  COPSOQ_SURVEY_IDS.MEDIA,
  COPSOQ_SURVEY_IDS.LONGA,
];

/** Verifica se um survey_id pertence à família COPSOQ II. */
export const isCopsoqSurvey = (surveyId: string | null | undefined): surveyId is CopsoqSurveyId =>
  !!surveyId && (ALL_COPSOQ_SURVEY_IDS as string[]).includes(surveyId);

export const COPSOQ_REFERENCE = {
  citation: 'Silva, C., et al. (2011). Manual COPSOQ II — Versão Portuguesa.',
  doi: 'PTDC/SAU-ESA/66163/2006 (FCT)',
  manual: 'docs/rag/copsoq-ii-manual-pt.md',
  domains: 8,
  subscalesShort: 26,
  subscalesMedium: 29,
  subscalesLong: 35,
} as const;

/** Pontos de corte oficiais [COPSOQ-PT §5.2]. */
export const COPSOQ_TERCIS = {
  green: { min: 1.0, max: 2.33, label: 'Favorável', emoji: '🟢' },
  yellow: { min: 2.34, max: 3.66, label: 'Intermédio', emoji: '🟡' },
  red: { min: 3.67, max: 5.0, label: 'Crítico', emoji: '🔴' },
} as const;

/**
 * Classifica média de subescala em tercil.
 * Para subescalas de RECURSO (direction='resource'), invertemos antes:
 *   score_invertido = 6 - mean
 */
export function classifyTercil(mean: number, isResource: boolean): 'green' | 'yellow' | 'red' {
  const v = isResource ? 6 - mean : mean;
  if (v <= COPSOQ_TERCIS.green.max) return 'green';
  if (v <= COPSOQ_TERCIS.yellow.max) return 'yellow';
  return 'red';
}

/** Limite mínimo de respondentes para divulgação agregada (LGPD). */
export const ANONYMIZATION_MIN_N = 5;
