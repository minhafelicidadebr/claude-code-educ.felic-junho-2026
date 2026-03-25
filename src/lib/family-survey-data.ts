// ============================================
// QUESTIONÁRIO BREVE DE BEM-ESTAR FAMILIAR
// Instrumento exclusivo para personas do tipo FAMILIA
// Mede percepção da escola, engajamento familiar e bem-estar
// ============================================

import type { PermaFactor } from './diagnostics-data';

export interface FamilySurveyQuestion {
  id: string;
  text: string;
  dimension: 'percepcao_escola' | 'engajamento' | 'bem_estar' | 'comunicacao' | 'seguranca';
  factor: PermaFactor; // Maps to PERMA for unified scoring
}

export const FAMILY_SURVEY_QUESTIONS: FamilySurveyQuestion[] = [
  // Percepção da Escola (R - Relacionamentos)
  {
    id: 'fam_pe_1',
    text: 'Você sente que a escola acolhe bem sua família?',
    dimension: 'percepcao_escola',
    factor: 'R',
  },
  {
    id: 'fam_pe_2',
    text: 'Você percebe que a escola se preocupa com o bem-estar dos estudantes?',
    dimension: 'percepcao_escola',
    factor: 'R',
  },
  {
    id: 'fam_pe_3',
    text: 'Você se sente respeitado(a) pela equipe escolar?',
    dimension: 'percepcao_escola',
    factor: 'R',
  },

  // Engajamento Familiar (E - Engajamento)
  {
    id: 'fam_en_1',
    text: 'Você participa das atividades e reuniões da escola?',
    dimension: 'engajamento',
    factor: 'E',
  },
  {
    id: 'fam_en_2',
    text: 'Você conversa com seu(sua) filho(a) sobre o que acontece na escola?',
    dimension: 'engajamento',
    factor: 'E',
  },
  {
    id: 'fam_en_3',
    text: 'Você sente que pode contribuir com sugestões para a escola?',
    dimension: 'engajamento',
    factor: 'E',
  },

  // Bem-estar em Casa (P - Emoções Positivas)
  {
    id: 'fam_be_1',
    text: 'Como está o clima emocional na sua casa nos últimos dias?',
    dimension: 'bem_estar',
    factor: 'P',
  },
  {
    id: 'fam_be_2',
    text: 'Você consegue dedicar momentos de qualidade em família?',
    dimension: 'bem_estar',
    factor: 'P',
  },
  {
    id: 'fam_be_3',
    text: 'Você se sente satisfeito(a) com a rotina familiar?',
    dimension: 'bem_estar',
    factor: 'P',
  },

  // Comunicação (M - Significado)
  {
    id: 'fam_co_1',
    text: 'A escola comunica de forma clara o que espera da família?',
    dimension: 'comunicacao',
    factor: 'M',
  },
  {
    id: 'fam_co_2',
    text: 'Você sabe como acompanhar o progresso escolar do(a) seu(sua) filho(a)?',
    dimension: 'comunicacao',
    factor: 'M',
  },

  // Segurança e Confiança (V - Vitalidade)
  {
    id: 'fam_se_1',
    text: 'Você confia que seu(sua) filho(a) está seguro(a) na escola?',
    dimension: 'seguranca',
    factor: 'V',
  },
  {
    id: 'fam_se_2',
    text: 'Você sente que a escola prepara seu(sua) filho(a) para a vida?',
    dimension: 'seguranca',
    factor: 'V',
  },
];

export const FAMILY_SURVEY = {
  id: 'familia-bem-estar',
  title: 'Bem-Estar Familiar',
  description: 'Questionário breve sobre percepção da escola, engajamento e bem-estar familiar.',
  longDescription: 'Este questionário foi desenhado para que as famílias compartilhem sua percepção sobre o acolhimento escolar, o engajamento familiar e o bem-estar em casa. Suas respostas são confidenciais e ajudam a escola a melhorar.',
  duration: '~3 min',
  xpReward: 200,
  icon: 'HeartHandshake',
  color: 'text-perma-r',
  bgColor: 'bg-perma-r/10',
  questions: FAMILY_SURVEY_QUESTIONS,
  scientificBasis: 'Baseado em frameworks de engajamento familiar (Epstein, 2002) e percepção de clima escolar adaptados ao contexto brasileiro.',
  reference: 'Epstein, J. L. (2002). School, Family, and Community Partnerships.',
};

export const FAMILY_DIMENSIONS = {
  percepcao_escola: {
    name: 'Percepção da Escola',
    shortName: 'Escola',
    description: 'Como a família percebe o acolhimento e a qualidade da escola.',
    color: 'text-perma-r',
    bgColor: 'bg-perma-r/20',
  },
  engajamento: {
    name: 'Engajamento Familiar',
    shortName: 'Engajamento',
    description: 'Nível de participação e envolvimento da família na vida escolar.',
    color: 'text-perma-e',
    bgColor: 'bg-perma-e/20',
  },
  bem_estar: {
    name: 'Bem-Estar em Casa',
    shortName: 'Bem-Estar',
    description: 'Clima emocional e qualidade de vida na rotina familiar.',
    color: 'text-perma-p',
    bgColor: 'bg-perma-p/20',
  },
  comunicacao: {
    name: 'Comunicação Escola-Família',
    shortName: 'Comunicação',
    description: 'Clareza e efetividade da comunicação entre escola e família.',
    color: 'text-perma-m',
    bgColor: 'bg-perma-m/20',
  },
  seguranca: {
    name: 'Segurança e Confiança',
    shortName: 'Segurança',
    description: 'Confiança da família na segurança e preparo oferecidos pela escola.',
    color: 'text-perma-v',
    bgColor: 'bg-perma-v/20',
  },
};
