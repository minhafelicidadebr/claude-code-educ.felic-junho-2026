// ============================================
// VIA CHARACTER STRENGTHS — Inventário de Forças de Caráter
// Baseado em: Peterson & Seligman (2004). Character Strengths and Virtues.
// Adaptação adolescentes: D'Azevedo, L. S. C. (Dissertação)
// McGrath, R. E. (2019). Technical report: The VIA Assessment Suite for Adults.
// Park, N., & Peterson, C. (2006). Moral competence and character strengths among adolescents.
// ============================================

export interface ViaVirtue {
  id: string;
  name: string;
  description: string;
  color: string;
  bgColor: string;
  icon: string;
  strengths: ViaStrength[];
}

export interface ViaStrength {
  id: string;
  name: string;
  description: string;
  virtue: string;
}

export interface ViaQuestion {
  id: string;
  text: string;
  strengthId: string;
  virtueId: string;
  reverse?: boolean;
  // These are needed to match the interface expected by DiagnosticChatbot
  factor?: string;
  dimension?: string;
}

// 6 Virtudes e 24 Forças de Caráter (Peterson & Seligman, 2004)
export const VIA_VIRTUES: ViaVirtue[] = [
  {
    id: 'sabedoria',
    name: 'Sabedoria e Conhecimento',
    description: 'Forças cognitivas que envolvem a busca e o uso do conhecimento.',
    color: 'text-blue-400',
    bgColor: 'bg-blue-500/10',
    icon: 'BookOpen',
    strengths: [
      { id: 'curiosidade', name: 'Curiosidade', description: 'Interesse em explorar e descobrir coisas novas.', virtue: 'sabedoria' },
      { id: 'amor_aprendizado', name: 'Amor ao Aprendizado', description: 'Dominar novas habilidades e corpos de conhecimento.', virtue: 'sabedoria' },
      { id: 'pensamento_critico', name: 'Pensamento Crítico', description: 'Pensar sobre as coisas e examiná-las de todos os lados.', virtue: 'sabedoria' },
      { id: 'criatividade', name: 'Criatividade', description: 'Ter ideias originais e encontrar formas produtivas de fazer coisas.', virtue: 'sabedoria' },
      { id: 'perspectiva', name: 'Perspectiva', description: 'Ser capaz de dar conselhos sábios aos outros.', virtue: 'sabedoria' },
    ],
  },
  {
    id: 'coragem',
    name: 'Coragem',
    description: 'Forças emocionais que envolvem a vontade de alcançar objetivos diante de oposição.',
    color: 'text-red-400',
    bgColor: 'bg-red-500/10',
    icon: 'Shield',
    strengths: [
      { id: 'bravura', name: 'Bravura', description: 'Não se retrair diante de ameaças, desafios ou dor.', virtue: 'coragem' },
      { id: 'perseveranca', name: 'Perseverança', description: 'Terminar o que começa; persistir em uma ação apesar de obstáculos.', virtue: 'coragem' },
      { id: 'honestidade', name: 'Honestidade', description: 'Ser autêntico e sincero; assumir responsabilidade por suas ações.', virtue: 'coragem' },
      { id: 'vitalidade', name: 'Vitalidade', description: 'Abordar a vida com energia e entusiasmo.', virtue: 'coragem' },
    ],
  },
  {
    id: 'humanidade',
    name: 'Humanidade',
    description: 'Forças interpessoais que envolvem cuidar e se aproximar dos outros.',
    color: 'text-pink-400',
    bgColor: 'bg-pink-500/10',
    icon: 'Heart',
    strengths: [
      { id: 'amor', name: 'Amor', description: 'Valorizar relações próximas com os outros.', virtue: 'humanidade' },
      { id: 'bondade', name: 'Bondade', description: 'Fazer favores e boas ações para os outros.', virtue: 'humanidade' },
      { id: 'inteligencia_social', name: 'Inteligência Social', description: 'Ter consciência dos sentimentos dos outros e de si mesmo.', virtue: 'humanidade' },
    ],
  },
  {
    id: 'justica',
    name: 'Justiça',
    description: 'Forças cívicas que fundamentam uma vida comunitária saudável.',
    color: 'text-amber-400',
    bgColor: 'bg-amber-500/10',
    icon: 'Scale',
    strengths: [
      { id: 'trabalho_equipe', name: 'Trabalho em Equipe', description: 'Trabalhar bem como membro de um grupo.', virtue: 'justica' },
      { id: 'imparcialidade', name: 'Imparcialidade', description: 'Tratar todas as pessoas com igualdade e justiça.', virtue: 'justica' },
      { id: 'lideranca', name: 'Liderança', description: 'Organizar atividades e garantir que aconteçam.', virtue: 'justica' },
    ],
  },
  {
    id: 'temperanca',
    name: 'Temperança',
    description: 'Forças que protegem contra os excessos.',
    color: 'text-teal-400',
    bgColor: 'bg-teal-500/10',
    icon: 'Anchor',
    strengths: [
      { id: 'perdao', name: 'Perdão', description: 'Perdoar aqueles que erraram; dar segundas chances.', virtue: 'temperanca' },
      { id: 'humildade', name: 'Humildade', description: 'Deixar suas realizações falarem por si; não se considerar especial.', virtue: 'temperanca' },
      { id: 'prudencia', name: 'Prudência', description: 'Ser cuidadoso com suas escolhas; não assumir riscos desnecessários.', virtue: 'temperanca' },
      { id: 'autocontrole', name: 'Autocontrole', description: 'Regular o que sente e faz; ter disciplina.', virtue: 'temperanca' },
    ],
  },
  {
    id: 'transcendencia',
    name: 'Transcendência',
    description: 'Forças que criam conexão com o universo maior e fornecem significado.',
    color: 'text-purple-400',
    bgColor: 'bg-purple-500/10',
    icon: 'Star',
    strengths: [
      { id: 'apreciacao_beleza', name: 'Apreciação da Beleza', description: 'Perceber e apreciar a beleza e a excelência.', virtue: 'transcendencia' },
      { id: 'gratidao', name: 'Gratidão', description: 'Estar ciente e grato pelas coisas boas que acontecem.', virtue: 'transcendencia' },
      { id: 'esperanca', name: 'Esperança', description: 'Esperar o melhor do futuro e trabalhar para alcançá-lo.', virtue: 'transcendencia' },
      { id: 'humor', name: 'Humor', description: 'Gostar de rir e brincar; trazer sorrisos aos outros.', virtue: 'transcendencia' },
      { id: 'espiritualidade', name: 'Espiritualidade', description: 'Ter crenças coerentes sobre um propósito maior e o significado da vida.', virtue: 'transcendencia' },
    ],
  },
];

// 24 questões — uma por força de caráter (adaptadas para adolescentes)
// Baseado no VIA-Youth Survey (Park & Peterson, 2006) e D'Azevedo (Dissertação)
export const VIA_QUESTIONS: ViaQuestion[] = [
  // Sabedoria
  { id: 'via_cur', text: 'Sou uma pessoa curiosa que adora explorar e descobrir coisas novas.', strengthId: 'curiosidade', virtueId: 'sabedoria', dimension: 'Sabedoria' },
  { id: 'via_apr', text: 'Fico empolgado(a) quando tenho a oportunidade de aprender algo novo.', strengthId: 'amor_aprendizado', virtueId: 'sabedoria', dimension: 'Sabedoria' },
  { id: 'via_pen', text: 'Costumo pensar nas coisas por vários ângulos antes de tomar uma decisão.', strengthId: 'pensamento_critico', virtueId: 'sabedoria', dimension: 'Sabedoria' },
  { id: 'via_cri', text: 'Tenho facilidade para ter ideias originais e encontrar soluções criativas.', strengthId: 'criatividade', virtueId: 'sabedoria', dimension: 'Sabedoria' },
  { id: 'via_per', text: 'Meus amigos costumam me procurar quando precisam de um conselho.', strengthId: 'perspectiva', virtueId: 'sabedoria', dimension: 'Sabedoria' },

  // Coragem
  { id: 'via_bra', text: 'Defendo aquilo em que acredito, mesmo quando outros discordam.', strengthId: 'bravura', virtueId: 'coragem', dimension: 'Coragem' },
  { id: 'via_prs', text: 'Quando começo algo, vou até o fim mesmo quando fica difícil.', strengthId: 'perseveranca', virtueId: 'coragem', dimension: 'Coragem' },
  { id: 'via_hon', text: 'Sou sincero(a) e autêntico(a) — digo o que penso e assumo meus erros.', strengthId: 'honestidade', virtueId: 'coragem', dimension: 'Coragem' },
  { id: 'via_vit', text: 'Tenho muita energia e encaro a vida com entusiasmo.', strengthId: 'vitalidade', virtueId: 'coragem', dimension: 'Coragem' },

  // Humanidade
  { id: 'via_amo', text: 'Tenho relações próximas e significativas com pessoas que amo.', strengthId: 'amor', virtueId: 'humanidade', dimension: 'Humanidade' },
  { id: 'via_bon', text: 'Gosto de ajudar os outros, mesmo quando não ganho nada com isso.', strengthId: 'bondade', virtueId: 'humanidade', dimension: 'Humanidade' },
  { id: 'via_int', text: 'Percebo facilmente como as outras pessoas estão se sentindo.', strengthId: 'inteligencia_social', virtueId: 'humanidade', dimension: 'Humanidade' },

  // Justiça
  { id: 'via_equ', text: 'Trabalho bem em equipe e faço minha parte pelo grupo.', strengthId: 'trabalho_equipe', virtueId: 'justica', dimension: 'Justiça' },
  { id: 'via_imp', text: 'Trato todas as pessoas com igualdade, sem favoritismo.', strengthId: 'imparcialidade', virtueId: 'justica', dimension: 'Justiça' },
  { id: 'via_lid', text: 'Costumo organizar e motivar as pessoas para alcançar um objetivo.', strengthId: 'lideranca', virtueId: 'justica', dimension: 'Justiça' },

  // Temperança
  { id: 'via_prd', text: 'Consigo perdoar as pessoas que me magoaram.', strengthId: 'perdao', virtueId: 'temperanca', dimension: 'Temperança' },
  { id: 'via_hum', text: 'Sou humilde — não preciso ser o centro das atenções.', strengthId: 'humildade', virtueId: 'temperanca', dimension: 'Temperança' },
  { id: 'via_pru', text: 'Penso nas consequências antes de agir.', strengthId: 'prudencia', virtueId: 'temperanca', dimension: 'Temperança' },
  { id: 'via_aut', text: 'Consigo controlar meus impulsos e emoções quando necessário.', strengthId: 'autocontrole', virtueId: 'temperanca', dimension: 'Temperança' },

  // Transcendência
  { id: 'via_bel', text: 'Fico encantado(a) com a beleza da natureza, da arte ou da música.', strengthId: 'apreciacao_beleza', virtueId: 'transcendencia', dimension: 'Transcendência' },
  { id: 'via_gra', text: 'Sou grato(a) pelas coisas boas da minha vida e faço questão de reconhecê-las.', strengthId: 'gratidao', virtueId: 'transcendencia', dimension: 'Transcendência' },
  { id: 'via_esp', text: 'Tenho esperança no futuro e acredito que coisas boas estão por vir.', strengthId: 'esperanca', virtueId: 'transcendencia', dimension: 'Transcendência' },
  { id: 'via_hmo', text: 'Gosto de rir e de fazer os outros rirem.', strengthId: 'humor', virtueId: 'transcendencia', dimension: 'Transcendência' },
  { id: 'via_espi', text: 'Sinto que minha vida tem um propósito maior e que faço parte de algo significativo.', strengthId: 'espiritualidade', virtueId: 'transcendencia', dimension: 'Transcendência' },
];

// Calculate VIA scores by virtue
export const calculateViaScores = (answers: Record<string, number>): Record<string, number> => {
  const virtueScores: Record<string, number[]> = {};

  VIA_QUESTIONS.forEach((q) => {
    if (answers[q.id] !== undefined) {
      if (!virtueScores[q.virtueId]) virtueScores[q.virtueId] = [];
      virtueScores[q.virtueId].push(q.reverse ? 6 - answers[q.id] : answers[q.id]);
    }
  });

  const scores: Record<string, number> = {};
  Object.entries(virtueScores).forEach(([virtue, vals]) => {
    scores[virtue] = vals.length > 0 ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;
  });

  return scores;
};

// Get top strengths from answers
export const getTopStrengths = (answers: Record<string, number>, count = 5): ViaQuestion[] => {
  return VIA_QUESTIONS
    .filter(q => answers[q.id] !== undefined)
    .sort((a, b) => (answers[b.id] || 0) - (answers[a.id] || 0))
    .slice(0, count);
};

// Scientific references
export const VIA_REFERENCES = {
  main: "Peterson, C., & Seligman, M. E. P. (2004). Character Strengths and Virtues: A Handbook and Classification. APA Press / Oxford University Press.",
  youth: "Park, N., & Peterson, C. (2006). Moral competence and character strengths among adolescents. Journal of Adolescence, 29(6), 891-909.",
  technical: "McGrath, R. E. (2019). Technical report: The VIA Assessment Suite for Adults. VIA Institute on Character.",
  adaptation: "D'Azevedo, L. S. C. Adaptação do VIA para adolescentes brasileiros (Dissertação).",
};
