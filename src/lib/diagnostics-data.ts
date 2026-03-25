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

// FIB Escolar Questions (Índice de Felicidade Interna Bruta adaptado para escolas)
// Slug técnico mantido como 'fib-corp' para compatibilidade retroativa com diagnostic_results
export const FIB_QUESTIONS: DiagnosticQuestion[] = [
  // Bem-estar psicológico
  { id: 'fib_p1', text: 'Quão satisfeito(a) você está com sua vida de modo geral?', factor: 'P' },
  { id: 'fib_p2', text: 'Com que frequência você experimenta sentimentos de paz e calma?', factor: 'P' },
  { id: 'fib_p3', text: 'Você sente que sua vida tem equilíbrio entre trabalho e lazer?', factor: 'P' },
  { id: 'fib_p4', text: 'Com que frequência você se sente em harmonia consigo mesmo(a)?', factor: 'P' },
  { id: 'fib_p5', text: 'Com que frequência você consegue relaxar e aproveitar o momento presente?', factor: 'P' },
  
  // Engajamento e Produtividade
  { id: 'fib_e1', text: 'Com que frequência você se sente motivado(a) para estudar/trabalhar?', factor: 'E' },
  { id: 'fib_e2', text: 'Com que frequência você encontra interesse nas suas atividades diárias?', factor: 'E' },
  { id: 'fib_e3', text: 'Você sente que aprende coisas novas regularmente?', factor: 'E' },
  { id: 'fib_e4', text: 'Com que frequência você sente que usa bem seus talentos?', factor: 'E' },
  { id: 'fib_e5', text: 'Com que frequência você sente entusiasmo pelas suas atividades?', factor: 'E' },
  { id: 'fib_e6', text: 'Com que frequência você sente curiosidade por aprender?', factor: 'E' },
  
  // Relações e Comunidade
  { id: 'fib_r1', text: 'Você se sente parte de uma comunidade escolar acolhedora?', factor: 'R' },
  { id: 'fib_r2', text: 'Com que frequência você ajuda ou é ajudado(a) pelos colegas?', factor: 'R' },
  { id: 'fib_r3', text: 'Você confia nas pessoas ao seu redor na escola?', factor: 'R' },
  { id: 'fib_r4', text: 'Com que frequência você participa de atividades em grupo?', factor: 'R' },
  { id: 'fib_r5', text: 'Você sente que pertence ao seu grupo de amigos/turma?', factor: 'R' },
  { id: 'fib_r6', text: 'Com que frequência você se sente respeitado(a) pelos outros?', factor: 'R' },
  
  // Propósito e Valores
  { id: 'fib_m1', text: 'Você sente que sua educação te prepara para a vida?', factor: 'M' },
  { id: 'fib_m2', text: 'Com que frequência você reflete sobre seus valores pessoais?', factor: 'M' },
  { id: 'fib_m3', text: 'Você sente que pode expressar sua identidade livremente?', factor: 'M' },
  { id: 'fib_m4', text: 'Com que frequência você sente que está no caminho certo?', factor: 'M' },
  { id: 'fib_m5', text: 'Você sente que suas ações têm impacto positivo?', factor: 'M' },
  
  // Realização e Crescimento
  { id: 'fib_a1', text: 'Com que frequência você sente que está crescendo como pessoa?', factor: 'A' },
  { id: 'fib_a2', text: 'Você sente que está progredindo academicamente?', factor: 'A' },
  { id: 'fib_a3', text: 'Com que frequência você celebra suas conquistas?', factor: 'A' },
  { id: 'fib_a4', text: 'Você sente que tem autonomia sobre suas escolhas?', factor: 'A' },
  { id: 'fib_a5', text: 'Com que frequência você supera desafios?', factor: 'A' },
  
  // Vitalidade e Saúde
  { id: 'fib_v1', text: 'Com que frequência você pratica atividades físicas?', factor: 'V' },
  { id: 'fib_v2', text: 'Você se alimenta de forma saudável?', factor: 'V' },
  { id: 'fib_v3', text: 'Com que frequência você dorme bem?', factor: 'V' },
  { id: 'fib_v4', text: 'Você cuida da sua saúde mental regularmente?', factor: 'V' },
  { id: 'fib_v5', text: 'Com que frequência você se sente com energia durante o dia?', factor: 'V' },
];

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
    longDescription: 'O FIB (Felicidade Interna Bruta) Escolar é uma adaptação do índice criado pelo Butão para medir a qualidade de vida e bem-estar de forma holística. Esta versão foi adaptada para o contexto educacional brasileiro, avaliando dimensões como bem-estar psicológico, uso do tempo, vitalidade e comunidade.',
    duration: '12 min',
    xpReward: 500,
    icon: 'Brain',
    color: 'text-perma-e',
    bgColor: 'bg-perma-e/10',
    questions: FIB_QUESTIONS,
    scientificBasis: 'Adaptado do Gross National Happiness Index do Butão e validado para contextos educacionais.',
    reference: 'Centre for Bhutan Studies. Gross National Happiness Index.',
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
