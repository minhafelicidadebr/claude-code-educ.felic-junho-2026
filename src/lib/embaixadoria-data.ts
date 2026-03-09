// ============================================
// EMBAIXADORIA DATA - PERMA+V Modules
// Ambassador program module definitions
// ============================================

export interface PermaModule {
  id: string;
  letter: string;
  name: string;
  fullName: string;
  description: string;
  color: string;
  bgColor: string;
  borderColor: string;
  icon: string;
  scientificBasis: string;
  keyPractices: string[];
  tedTalk?: {
    title: string;
    speaker: string;
    url: string;
  };
  contentTemplates: {
    guide: string;
    challenge: string;
    quiz: string;
  };
}

export const PERMA_MODULES: PermaModule[] = [
  {
    id: 'P',
    letter: 'P',
    name: 'Emoções Positivas',
    fullName: 'Positive Emotions',
    description: 'Cultivar experiências de alegria, gratidão, serenidade, interesse, esperança, orgulho, diversão, inspiração, admiração e amor.',
    color: 'text-perma-p',
    bgColor: 'bg-perma-p/10',
    borderColor: 'border-perma-p/30',
    icon: 'Heart',
    scientificBasis: 'Barbara Fredrickson demonstrou que emoções positivas ampliam nosso repertório de pensamentos e ações (teoria da ampliação e construção), construindo recursos duradouros para o futuro.',
    keyPractices: [
      'Diário de Gratidão (3 coisas boas)',
      'Savoring - Saborear momentos positivos',
      'Prática de Bondade Amorosa (Loving-Kindness)',
      'Coleção de Momentos Positivos',
    ],
    tedTalk: {
      title: 'The Happiness Advantage',
      speaker: 'Shawn Achor',
      url: 'https://www.ted.com/talks/shawn_achor_the_happy_secret_to_better_work',
    },
    contentTemplates: {
      guide: 'Crie um guia sobre como cultivar emoções positivas no dia a dia escolar. Inclua pelo menos 3 práticas validadas cientificamente.',
      challenge: 'Desenvolva um desafio de 7 dias para aumentar as emoções positivas na turma.',
      quiz: 'Elabore um quiz interativo sobre o conceito de emoções positivas e a teoria de Barbara Fredrickson.',
    },
  },
  {
    id: 'E',
    letter: 'E',
    name: 'Engajamento',
    fullName: 'Engagement (Flow)',
    description: 'Estado de absorção completa em atividades que desafiam nossas habilidades no ponto ideal entre tédio e ansiedade.',
    color: 'text-perma-e',
    bgColor: 'bg-perma-e/10',
    borderColor: 'border-perma-e/30',
    icon: 'Zap',
    scientificBasis: 'Mihaly Csikszentmihalyi descobriu que o "flow" - estado de engajamento total - está correlacionado com maior satisfação com a vida e performance excepcional.',
    keyPractices: [
      'Identificar atividades que geram Flow',
      'Mapear Forças de Caráter (VIA)',
      'Criar desafios no nível certo de dificuldade',
      'Praticar atenção plena durante atividades',
    ],
    tedTalk: {
      title: 'Flow, the secret to happiness',
      speaker: 'Mihaly Csikszentmihalyi',
      url: 'https://www.ted.com/talks/mihaly_csikszentmihalyi_flow_the_secret_to_happiness',
    },
    contentTemplates: {
      guide: 'Crie um guia sobre como encontrar e cultivar estados de Flow nos estudos e atividades.',
      challenge: 'Desenvolva um desafio para mapear e aumentar momentos de engajamento na semana.',
      quiz: 'Elabore um quiz sobre Flow e o equilíbrio entre habilidades e desafios.',
    },
  },
  {
    id: 'R',
    letter: 'R',
    name: 'Relacionamentos',
    fullName: 'Relationships',
    description: 'Conexões genuínas e significativas com outras pessoas, incluindo família, amigos, comunidade e redes de apoio.',
    color: 'text-perma-r',
    bgColor: 'bg-perma-r/10',
    borderColor: 'border-perma-r/30',
    icon: 'Users',
    scientificBasis: 'O Estudo de Harvard sobre Desenvolvimento Adulto (75+ anos) concluiu que relacionamentos de qualidade são o principal preditor de felicidade e longevidade.',
    keyPractices: [
      'Resposta Ativa e Construtiva (ACR)',
      'Prática de Escuta Ativa',
      'Expressões de Gratidão Relacional',
      'Atos de Gentileza Aleatória',
    ],
    tedTalk: {
      title: 'What makes a good life?',
      speaker: 'Robert Waldinger',
      url: 'https://www.ted.com/talks/robert_waldinger_what_makes_a_good_life_lessons_from_the_longest_study_on_happiness',
    },
    contentTemplates: {
      guide: 'Crie um guia sobre como fortalecer conexões significativas na escola e comunidade.',
      challenge: 'Desenvolva um desafio de atos de gentileza e conexão para a turma.',
      quiz: 'Elabore um quiz sobre a importância dos relacionamentos para o bem-estar.',
    },
  },
  {
    id: 'M',
    letter: 'M',
    name: 'Significado',
    fullName: 'Meaning',
    description: 'Senso de propósito e pertencimento a algo maior que nós mesmos, seja causa, comunidade, fé ou legado.',
    color: 'text-perma-m',
    bgColor: 'bg-perma-m/10',
    borderColor: 'border-perma-m/30',
    icon: 'Compass',
    scientificBasis: 'Viktor Frankl demonstrou que o senso de significado é essencial para a resiliência humana. Pesquisas de Michael Steger confirmam que pessoas com alto senso de propósito têm melhor saúde mental e física.',
    keyPractices: [
      'Identificar valores pessoais',
      'Conectar ações diárias a propósitos maiores',
      'Contribuir para causas além de si mesmo',
      'Praticar narrativa de vida com significado',
    ],
    tedTalk: {
      title: 'There\'s more to life than being happy',
      speaker: 'Emily Esfahani Smith',
      url: 'https://www.ted.com/talks/emily_esfahani_smith_there_s_more_to_life_than_being_happy',
    },
    contentTemplates: {
      guide: 'Crie um guia sobre como descobrir e cultivar senso de propósito na vida escolar.',
      challenge: 'Desenvolva um desafio de contribuição para a comunidade com reflexão sobre significado.',
      quiz: 'Elabore um quiz sobre propósito, valores e significado na vida.',
    },
  },
  {
    id: 'A',
    letter: 'A',
    name: 'Realização',
    fullName: 'Accomplishment',
    description: 'Busca de maestria, competência e conquistas significativas que geram sensação de progresso e eficácia.',
    color: 'text-perma-a',
    bgColor: 'bg-perma-a/10',
    borderColor: 'border-perma-a/30',
    icon: 'Trophy',
    scientificBasis: 'Carol Dweck demonstrou que uma mentalidade de crescimento (growth mindset) aumenta resiliência e realização. Angela Duckworth provou que "grit" (persistência + paixão) prediz sucesso melhor que QI.',
    keyPractices: [
      'Definir metas SMART significativas',
      'Celebrar pequenas vitórias',
      'Desenvolver mentalidade de crescimento',
      'Praticar persistência com propósito (Grit)',
    ],
    tedTalk: {
      title: 'Grit: The power of passion and perseverance',
      speaker: 'Angela Lee Duckworth',
      url: 'https://www.ted.com/talks/angela_lee_duckworth_grit_the_power_of_passion_and_perseverance',
    },
    contentTemplates: {
      guide: 'Crie um guia sobre como desenvolver grit e mentalidade de crescimento.',
      challenge: 'Desenvolva um desafio de metas progressivas com celebração de conquistas.',
      quiz: 'Elabore um quiz sobre mentalidade fixa vs. crescimento e persistência.',
    },
  },
  {
    id: 'V',
    letter: 'V',
    name: 'Vitalidade',
    fullName: 'Vitality',
    description: 'Energia física, saúde e bem-estar corporal como fundamento para todos os outros pilares do florescimento.',
    color: 'text-perma-v',
    bgColor: 'bg-perma-v/10',
    borderColor: 'border-perma-v/30',
    icon: 'Activity',
    scientificBasis: 'John Ratey demonstrou que exercício é "milagroso" para saúde mental. Matthew Walker provou que sono adequado é essencial para aprendizado, memória e regulação emocional.',
    keyPractices: [
      'Movimento diário (30 min mínimo)',
      'Higiene do sono (7-9 horas)',
      'Alimentação consciente',
      'Pausas ativas durante estudos',
    ],
    tedTalk: {
      title: 'Sleep is your superpower',
      speaker: 'Matt Walker',
      url: 'https://www.ted.com/talks/matt_walker_sleep_is_your_superpower',
    },
    contentTemplates: {
      guide: 'Crie um guia sobre como manter energia e vitalidade durante o ano letivo.',
      challenge: 'Desenvolva um desafio de 7 dias de hábitos de vitalidade.',
      quiz: 'Elabore um quiz sobre sono, exercício e nutrição para estudantes.',
    },
  },
];

export const CONTENT_TYPES = [
  { id: 'guide', label: 'Guia Prático', icon: 'BookOpen', xp: 200 },
  { id: 'challenge', label: 'Desafio de 7 Dias', icon: 'Target', xp: 250 },
  { id: 'video_script', label: 'Roteiro de Vídeo', icon: 'Video', xp: 300 },
  { id: 'infographic', label: 'Infográfico', icon: 'Image', xp: 180 },
  { id: 'quiz', label: 'Quiz Interativo', icon: 'HelpCircle', xp: 150 },
];

export const getModuleById = (id: string): PermaModule | undefined => {
  return PERMA_MODULES.find(m => m.id === id);
};

export const getRandomAvailableModule = (usedModules: string[]): PermaModule | null => {
  const available = PERMA_MODULES.filter(m => !usedModules.includes(m.id));
  if (available.length === 0) return null;
  return available[Math.floor(Math.random() * available.length)];
};
