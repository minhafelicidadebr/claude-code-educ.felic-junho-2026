// ============================================
// PERMA+V DIAGNOSTIC QUESTIONNAIRES
// Based on the PERMA-Profiler by Butler & Kern (2016)
// ============================================

export type PermaFactor = 'P' | 'E' | 'R' | 'M' | 'A' | 'V';

export interface DiagnosticQuestion {
  id: string;
  text: string;
  factor: PermaFactor;
  reverse?: boolean; // For reverse-scored items
}

export interface DiagnosticResult {
  id: string;
  surveyId: string;
  date: string;
  scores: Record<PermaFactor, number>;
  overallScore: number;
  answers: Record<string, number>;
  timeSpent: number; // in seconds
}

export interface Survey {
  id: string;
  title: string;
  description: string;
  longDescription: string;
  duration: string;
  xpReward: number;
  icon: string;
  color: string;
  bgColor: string;
  questions: DiagnosticQuestion[];
  scientificBasis: string;
  reference: string;
}

// PERMA+V Profiler Questions - Based on validated research
export const PERMA_PROFILER_QUESTIONS: DiagnosticQuestion[] = [
  // P - Positive Emotions (4 questions)
  { id: 'p1', text: 'Com que frequência você se sente alegre e animado(a)?', factor: 'P' },
  { id: 'p2', text: 'Com que frequência você se sente satisfeito(a) com sua vida?', factor: 'P' },
  { id: 'p3', text: 'Com que frequência você experimenta emoções positivas durante o dia?', factor: 'P' },
  { id: 'p4', text: 'Com que frequência você se sente otimista em relação ao futuro?', factor: 'P' },

  // E - Engagement (4 questions)
  { id: 'e1', text: 'Com que frequência você fica tão envolvido(a) em atividades que perde a noção do tempo?', factor: 'E' },
  { id: 'e2', text: 'Com que frequência você encontra atividades que te desafiam positivamente?', factor: 'E' },
  { id: 'e3', text: 'Com que frequência você se sente completamente absorvido(a) pelo que está fazendo?', factor: 'E' },
  { id: 'e4', text: 'Com que frequência você entra em estado de "flow" (concentração total)?', factor: 'E' },

  // R - Relationships (4 questions)
  { id: 'r1', text: 'Com que frequência você se sente apoiado(a) por pessoas importantes na sua vida?', factor: 'R' },
  { id: 'r2', text: 'Com que frequência você tem interações sociais significativas?', factor: 'R' },
  { id: 'r3', text: 'Com que frequência você sente que pode contar com alguém quando precisa?', factor: 'R' },
  { id: 'r4', text: 'Com que frequência você se sente conectado(a) com as pessoas ao seu redor?', factor: 'R' },

  // M - Meaning (4 questions)
  { id: 'm1', text: 'Com que frequência você sente que sua vida tem propósito e significado?', factor: 'M' },
  { id: 'm2', text: 'Com que frequência você sente que está contribuindo para algo maior que você?', factor: 'M' },
  { id: 'm3', text: 'Com que frequência você sente clareza sobre o que é realmente importante?', factor: 'M' },
  { id: 'm4', text: 'Com que frequência você sente que suas ações fazem diferença?', factor: 'M' },

  // A - Accomplishment (4 questions)
  { id: 'a1', text: 'Com que frequência você alcança as metas que estabelece para si mesmo(a)?', factor: 'A' },
  { id: 'a2', text: 'Com que frequência você se sente capaz de lidar com suas responsabilidades?', factor: 'A' },
  { id: 'a3', text: 'Com que frequência você progride em direção aos seus objetivos?', factor: 'A' },
  { id: 'a4', text: 'Com que frequência você sente orgulho do que conseguiu realizar?', factor: 'A' },

  // V - Vitality (4 questions)
  { id: 'v1', text: 'Com que frequência você se sente fisicamente energizado(a)?', factor: 'V' },
  { id: 'v2', text: 'Com que frequência você cuida bem da sua saúde física?', factor: 'V' },
  { id: 'v3', text: 'Com que frequência você dorme bem e acorda descansado(a)?', factor: 'V' },
  { id: 'v4', text: 'Com que frequência você pratica atividades físicas?', factor: 'V' },
];

// FIB Escolar — agora usa dados reais do FIB-T (Furtado, 2020) em src/lib/fib-escolar-data.ts
// Legacy export mantido para compatibilidade com o SurveyTaker tradicional
import { FIB_ESCOLAR_QUESTIONS } from './fib-escolar-data';

export const FIB_QUESTIONS: DiagnosticQuestion[] = FIB_ESCOLAR_QUESTIONS.map(q => ({
  id: q.id,
  text: q.text,
  factor: (q.factor === 'padrao_vida' ? 'A' : q.factor === 'bem_estar' ? 'P' : 'R') as PermaFactor,
}));

// Survey definitions
export const SURVEYS_DATA: Survey[] = [
  {
    id: 'perma-pro',
    title: 'PERMA+V Profiler',
    description: 'Mapeie seu bem-estar nos 6 pilares da psicologia positiva.',
    longDescription: 'O PERMA+V Profiler é uma avaliação científica baseada no modelo de bem-estar desenvolvido pelo Dr. Martin Seligman. Este instrumento mede seis dimensões fundamentais do florescimento humano: Emoções Positivas, Engajamento, Relacionamentos, Significado, Realização e Vitalidade.',
    duration: '8 min',
    xpReward: 400,
    icon: 'Heart',
    color: 'text-primary',
    bgColor: 'bg-primary/10',
    questions: PERMA_PROFILER_QUESTIONS,
    scientificBasis: 'Baseado no modelo PERMA de Martin Seligman (2011) e no PERMA-Profiler validado por Butler & Kern (2016).',
    reference: 'Butler, J., & Kern, M. L. (2016). The PERMA-Profiler: A brief multidimensional measure of flourishing.',
  },
  {
    id: 'fib-corp',
    title: 'FIB Escolar',
    description: 'Índice de Felicidade Interna Bruta adaptado para o contexto escolar.',
    longDescription: 'O FIB Escolar é baseado no instrumento FIB-T de Furtado (2020), adaptado do índice do Butão. Mede 3 fatores — Padrão de Vida, Bem-Estar e Satisfação com a Escola — organizados em 9 domínios. Escala de 0 a 4.',
    duration: '12 min',
    xpReward: 500,
    icon: 'Brain',
    color: 'text-perma-e',
    bgColor: 'bg-perma-e/10',
    questions: FIB_QUESTIONS,
    scientificBasis: 'Baseado no FIB-T de Furtado (2020), adaptado do Gross National Happiness Index do Butão.',
    reference: 'Furtado, C. A. (2020). FIB-T: Felicidade Interna Bruta do Trabalhador.',
  },
  {
    id: 'copsoq-ii-short',
    title: 'COPSOQ II · Versão Curta',
    description: 'Triagem de riscos psicossociais (NR-1) — 41 itens, ~12 min.',
    longDescription: 'Versão Curta do COPSOQ II Português (Silva et al., 2011), com 41 itens cobrindo 8 domínios: exigências, organização do trabalho, relações sociais e liderança, interface trabalho-indivíduo, valores, personalidade, saúde e comportamentos ofensivos. Indicada para triagem rápida e diagnóstico inicial alinhado à NR-1 (GRO/PGR).',
    duration: '12 min',
    xpReward: 600,
    icon: 'ShieldCheck',
    color: 'text-emerald-500',
    bgColor: 'bg-emerald-500/10',
    questions: [], // populado dinamicamente a partir de src/lib/copsoq2-data.ts
    scientificBasis: 'COPSOQ II (Copenhagen Psychosocial Questionnaire) — Versão Portuguesa adaptada por Silva, C. F. et al. (2011), FCT PTDC/SAU-ESA/66163/2006.',
    reference: 'Silva, C. et al. (2011). Manual COPSOQ II Portugal. Curado em docs/rag/copsoq-ii-manual-pt.md.',
  },
  {
    id: 'copsoq-ii-medium',
    title: 'COPSOQ II · Versão Média',
    description: 'Diagnóstico organizacional completo para PGR (NR-1) — 76 itens.',
    longDescription: 'Versão Média do COPSOQ II Português, recomendada para o Programa de Gerenciamento de Riscos (PGR) e para construção do Inventário de Riscos Psicossociais sob a NR-1. Cobre 26 subescalas com maior granularidade. Disponível nos planos Pro e Rede.',
    duration: '20 min',
    xpReward: 900,
    icon: 'ClipboardList',
    color: 'text-cyan-600',
    bgColor: 'bg-cyan-500/10',
    questions: [], // populado dinamicamente a partir de src/lib/copsoq2-data.ts
    scientificBasis: 'COPSOQ II — Versão Média (medium). Recomendada pela ANACT, EU-OSHA e referenciada no Guia MTE NR-1 2026 como instrumento válido de avaliação.',
    reference: 'Silva, C. et al. (2011); MTE/SIT (2026). Guia de Aplicação do Capítulo 1.5 da NR-1. Curados em docs/rag/.',
  },
];

// Score interpretation
export interface ScoreInterpretation {
  range: [number, number];
  level: 'low' | 'moderate' | 'high' | 'flourishing';
  label: string;
  color: string;
  bgColor: string;
  description: string;
  recommendations: string[];
}

export const SCORE_INTERPRETATIONS: ScoreInterpretation[] = [
  {
    range: [1, 2.5],
    level: 'low',
    label: 'Em Desenvolvimento',
    color: 'text-red-500',
    bgColor: 'bg-red-500/20',
    description: 'Esta dimensão precisa de atenção especial. Há oportunidades significativas de crescimento.',
    recommendations: [
      'Procure conversar com um mentor ou profissional de apoio',
      'Comece com pequenas práticas diárias focadas nesta área',
      'Explore recursos da Academia sobre este tema',
    ],
  },
  {
    range: [2.5, 3.5],
    level: 'moderate',
    label: 'Moderado',
    color: 'text-yellow-500',
    bgColor: 'bg-yellow-500/20',
    description: 'Você está em um caminho intermediário. Pequenos ajustes podem trazer grandes resultados.',
    recommendations: [
      'Identifique práticas que funcionam e seja consistente',
      'Experimente novas ferramentas PERMA desta categoria',
      'Estabeleça metas semanais específicas',
    ],
  },
  {
    range: [3.5, 4.5],
    level: 'high',
    label: 'Desenvolvido',
    color: 'text-green-500',
    bgColor: 'bg-green-500/20',
    description: 'Você está indo muito bem! Continue cultivando estas práticas.',
    recommendations: [
      'Mantenha suas práticas atuais',
      'Considere ajudar outros nesta área',
      'Explore níveis mais avançados de desafio',
    ],
  },
  {
    range: [4.5, 5],
    level: 'flourishing',
    label: 'Florescendo',
    color: 'text-emerald-500',
    bgColor: 'bg-emerald-500/20',
    description: 'Excelente! Você está florescendo nesta dimensão do bem-estar.',
    recommendations: [
      'Você é um modelo nesta área - inspire outros!',
      'Documente suas práticas para compartilhar',
      'Explore conexões entre esta força e outras áreas',
    ],
  },
];

export const getScoreInterpretation = (score: number): ScoreInterpretation => {
  return SCORE_INTERPRETATIONS.find(
    (interp) => score >= interp.range[0] && score <= interp.range[1]
  ) || SCORE_INTERPRETATIONS[0];
};

// Factor details for reports
export const FACTOR_DETAILS: Record<PermaFactor, {
  name: string;
  fullName: string;
  description: string;
  icon: string;
  color: string;
  bgColor: string;
  tips: string[];
}> = {
  P: {
    name: 'Emoções Positivas',
    fullName: 'Positive Emotions',
    description: 'A capacidade de experimentar alegria, gratidão, esperança e outras emoções positivas no dia a dia.',
    icon: 'Sun',
    color: 'text-perma-p',
    bgColor: 'bg-perma-p/20',
    tips: [
      'Pratique a gratidão diariamente',
      'Saboreie momentos positivos',
      'Cultive o otimismo realista',
    ],
  },
  E: {
    name: 'Engajamento',
    fullName: 'Engagement',
    description: 'O estado de flow e imersão total em atividades que desafiam e desenvolvem suas habilidades.',
    icon: 'Zap',
    color: 'text-perma-e',
    bgColor: 'bg-perma-e/20',
    tips: [
      'Identifique atividades que te absorvem',
      'Busque desafios adequados ao seu nível',
      'Pratique atenção plena',
    ],
  },
  R: {
    name: 'Relacionamentos',
    fullName: 'Relationships',
    description: 'Conexões positivas e significativas com outras pessoas que proporcionam apoio e pertencimento.',
    icon: 'Heart',
    color: 'text-perma-r',
    bgColor: 'bg-perma-r/20',
    tips: [
      'Invista em relacionamentos de qualidade',
      'Pratique escuta ativa',
      'Demonstre gratidão às pessoas importantes',
    ],
  },
  M: {
    name: 'Significado',
    fullName: 'Meaning',
    description: 'O senso de propósito e a percepção de que a vida tem sentido e contribui para algo maior.',
    icon: 'Target',
    color: 'text-perma-m',
    bgColor: 'bg-perma-m/20',
    tips: [
      'Reflita sobre seus valores pessoais',
      'Conecte ações diárias a um propósito maior',
      'Contribua para causas que você acredita',
    ],
  },
  A: {
    name: 'Realização',
    fullName: 'Accomplishment',
    description: 'O progresso em direção a metas, a sensação de competência e o orgulho pelas conquistas.',
    icon: 'Trophy',
    color: 'text-perma-a',
    bgColor: 'bg-perma-a/20',
    tips: [
      'Estabeleça metas claras e alcançáveis',
      'Celebre pequenas vitórias',
      'Desenvolva persistência e resiliência',
    ],
  },
  V: {
    name: 'Vitalidade',
    fullName: 'Vitality',
    description: 'Energia física, saúde e cuidado com o corpo que sustentam todas as outras dimensões do bem-estar.',
    icon: 'Activity',
    color: 'text-perma-v',
    bgColor: 'bg-perma-v/20',
    tips: [
      'Priorize sono de qualidade',
      'Mantenha atividade física regular',
      'Cuide da alimentação e hidratação',
    ],
  },
};

// Calculate scores from answers
export const calculateScores = (
  answers: Record<string, number>,
  questions: DiagnosticQuestion[]
): { scores: Record<PermaFactor, number>; overallScore: number } => {
  const factorScores: Record<PermaFactor, number[]> = {
    P: [], E: [], R: [], M: [], A: [], V: [],
  };

  questions.forEach((q) => {
    if (answers[q.id] !== undefined) {
      const score = q.reverse ? 6 - answers[q.id] : answers[q.id];
      factorScores[q.factor].push(score);
    }
  });

  const scores: Record<PermaFactor, number> = {
    P: 0, E: 0, R: 0, M: 0, A: 0, V: 0,
  };

  (Object.keys(factorScores) as PermaFactor[]).forEach((factor) => {
    const factorAnswers = factorScores[factor];
    if (factorAnswers.length > 0) {
      scores[factor] = factorAnswers.reduce((a, b) => a + b, 0) / factorAnswers.length;
    }
  });

  const allScores = Object.values(scores).filter((s) => s > 0);
  const overallScore = allScores.length > 0
    ? allScores.reduce((a, b) => a + b, 0) / allScores.length
    : 0;

  return { scores, overallScore };
};
