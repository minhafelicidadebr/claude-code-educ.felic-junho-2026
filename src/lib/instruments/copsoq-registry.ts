/**
 * COPSOQ II — Registry canônico de instrumentos
 * Fonte única de verdade para versões, escalas, elegibilidade e regras de uso.
 * Integra com `copsoq-constants.ts` (survey_ids) e `copsoq2-data.ts` (perguntas).
 */

export const MIN_CELL_SIZE = 5;

export type CopsoqVersion = 'short' | 'medium' | 'long';

export interface CopsoqInstrumentConfig {
  instrumentId: 'copsoq-ii';
  version: CopsoqVersion;
  label: string;
  itemCount: number;
  estimatedMinutes: number;
  scale: { min: number; max: number; labels: string[] };
  eligibleAudiences: string[];
  feedsNR1: boolean;
  minCellSize: number;
  requiresTechnicalReview: boolean;
  individualFeedbackAllowed: boolean;
  disclaimer: string;
}

const BASE_SCALE = {
  min: 1,
  max: 5,
  labels: ['Nunca', 'Raramente', 'Às vezes', 'Frequentemente', 'Sempre'],
};

const BASE_DISCLAIMER =
  'Instrumento de apoio à avaliação coletiva de fatores psicossociais relacionados ao trabalho. Não constitui diagnóstico clínico individual e não substitui análise de responsável técnico.';

export const COPSOQ_INSTRUMENTS: Record<CopsoqVersion, CopsoqInstrumentConfig> = {
  short: {
    instrumentId: 'copsoq-ii',
    version: 'short',
    label: 'COPSOQ II — Versão Curta',
    itemCount: 41,
    estimatedMinutes: 10,
    scale: BASE_SCALE,
    eligibleAudiences: ['worker', 'employee', 'teacher', 'staff'],
    feedsNR1: true,
    minCellSize: MIN_CELL_SIZE,
    requiresTechnicalReview: true,
    individualFeedbackAllowed: false,
    disclaimer: BASE_DISCLAIMER,
  },
  medium: {
    instrumentId: 'copsoq-ii',
    version: 'medium',
    label: 'COPSOQ II — Versão Média',
    itemCount: 76,
    estimatedMinutes: 18,
    scale: BASE_SCALE,
    eligibleAudiences: ['worker', 'employee', 'teacher', 'staff'],
    feedsNR1: true,
    minCellSize: MIN_CELL_SIZE,
    requiresTechnicalReview: true,
    individualFeedbackAllowed: false,
    disclaimer: BASE_DISCLAIMER,
  },
  long: {
    instrumentId: 'copsoq-ii',
    version: 'long',
    label: 'COPSOQ II — Versão Longa',
    itemCount: 119,
    estimatedMinutes: 30,
    scale: BASE_SCALE,
    eligibleAudiences: ['worker', 'employee', 'teacher', 'staff'],
    feedsNR1: true,
    minCellSize: MIN_CELL_SIZE,
    requiresTechnicalReview: true,
    individualFeedbackAllowed: false,
    disclaimer: BASE_DISCLAIMER,
  },
};

export function normalizeCopsoqVersion(input: string): CopsoqVersion {
  const v = (input ?? '').toLowerCase();
  if (['curta', 'short', 'copsoq-ii-short'].includes(v)) return 'short';
  if (['media', 'média', 'medium', 'copsoq-ii-medium'].includes(v)) return 'medium';
  if (['longa', 'long', 'copsoq-ii-long'].includes(v)) return 'long';
  return 'short';
}
