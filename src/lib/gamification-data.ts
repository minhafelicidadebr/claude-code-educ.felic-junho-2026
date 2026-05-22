import { Level, Badge, Mission } from './types';

// ============================================
// LEVELING SYSTEM
// ============================================
export const LEVELS: Level[] = [
  { level: 1, minXp: 0, title: 'Explorador Iniciante', color: 'text-slate-400' },
  { level: 2, minXp: 300, title: 'Aprendiz do Bem-Estar', color: 'text-blue-400' },
  { level: 3, minXp: 800, title: 'Guardião da Mente', color: 'text-indigo-400' },
  { level: 4, minXp: 1500, title: 'Embaixador da Felicidade', color: 'text-purple-400' },
  { level: 5, minXp: 2500, title: 'Mestre Jedi do Flow', color: 'text-amber-400' },
  { level: 6, minXp: 4000, title: 'Guardião do Florescimento', color: 'text-emerald-400' },
  { level: 7, minXp: 6000, title: 'Lenda da Rede', color: 'text-fuchsia-400' },
];

export const calculateLevel = (currentXp: number) => {
  const current = [...LEVELS].reverse().find(l => currentXp >= l.minXp) || LEVELS[0];
  const nextLevelIndex = LEVELS.findIndex(l => l.level === current.level) + 1;
  const next = LEVELS[nextLevelIndex] || null;

  let progress = 0;
  let toNext = 0;

  if (next) {
    const range = next.minXp - current.minXp;
    const gained = currentXp - current.minXp;
    progress = Math.min(100, Math.round((gained / range) * 100));
    toNext = next.minXp - currentXp;
  } else {
    progress = 100;
  }

  return { current, next, progress, toNext };
};

// ============================================
// BADGES (CONQUISTAS)
// ============================================
export const BADGES: Badge[] = [
  { id: 'first_checkin', name: 'Primeiro Check-in', description: 'Realizou seu primeiro check-in diário.', icon: 'Sparkles', rarity: 'COMMON', condition: 'checkins >= 1' },
  { id: 'b1', name: 'Primeiros Passos', description: 'Completou a primeira missão.', icon: 'Flag', rarity: 'COMMON', condition: 'missions >= 1' },
  { id: 'b2', name: 'Investigador', description: 'Finalizou o diagnóstico PERMA.', icon: 'Search', rarity: 'COMMON', condition: 'surveys >= 1' },
  { id: 'first_course', name: 'Estudante Dedicado', description: 'Completou seu primeiro conteúdo na Academia.', icon: 'GraduationCap', rarity: 'COMMON', condition: 'courses >= 1' },
  { id: 'b3', name: 'Social Connector', description: 'Realizou 3 missões de conexão social.', icon: 'Users', rarity: 'RARE', condition: 'social_missions >= 3' },
  { id: 'b4', name: 'Mente Blindada', description: 'Manteve uma sequência de 7 dias.', icon: 'Shield', rarity: 'EPIC', condition: 'streak >= 7' },
  { id: 'b5', name: 'Lenda da Escola', description: 'Top 1 contribuidor da turma no mês.', icon: 'Crown', rarity: 'LEGENDARY', condition: 'top_contributor' },
  { id: 'b6', name: 'Madrugador', description: '5 check-ins antes das 8h.', icon: 'Sunrise', rarity: 'RARE', condition: 'early_checkins >= 5' },
  { id: 'b7', name: 'Colecionador de Forças', description: 'Completou todas as ferramentas PERMA.', icon: 'Gem', rarity: 'EPIC', condition: 'all_perma_tools' },
];

// ============================================
// MISSIONS DATABASE
// ============================================
export const MISSIONS_DB: Mission[] = [
  {
    id: 'm1',
    title: 'Diário de Gratidão',
    description: 'Registre 3 momentos do dia pelos quais você é grato.',
    xp: 50,
    category: 'DAILY',
    permaFactor: 'P',
    difficulty: 'EASY',
    icon: 'Heart'
  },
  {
    id: 'm2',
    title: 'Conexão Genuína',
    description: 'Tenha uma conversa significativa com alguém hoje.',
    xp: 75,
    category: 'DAILY',
    permaFactor: 'R',
    difficulty: 'MEDIUM',
    icon: 'Users'
  },
  {
    id: 'm3',
    title: 'Estado de Flow',
    description: 'Dedique 30min a uma atividade que te absorve completamente.',
    xp: 80,
    category: 'DAILY',
    permaFactor: 'E',
    difficulty: 'MEDIUM',
    icon: 'Zap'
  },
  {
    id: 'm4',
    title: 'Ato de Gentileza',
    description: 'Faça algo gentil para alguém sem esperar nada em troca.',
    xp: 60,
    category: 'DAILY',
    permaFactor: 'M',
    difficulty: 'EASY',
    icon: 'HeartHandshake'
  },
  {
    id: 'm5',
    title: 'Micro-Vitória',
    description: 'Complete uma tarefa que você estava adiando.',
    xp: 70,
    category: 'DAILY',
    permaFactor: 'A',
    difficulty: 'MEDIUM',
    icon: 'Target'
  },
  {
    id: 'm6',
    title: 'Movimento Vital',
    description: 'Faça pelo menos 15 minutos de exercício físico.',
    xp: 65,
    category: 'DAILY',
    permaFactor: 'V',
    difficulty: 'EASY',
    icon: 'Activity'
  },
  {
    id: 'm7',
    title: 'Protocolo de Reconexão',
    description: 'Reconecte-se com um amigo que você não fala há tempo.',
    xp: 150,
    category: 'WEEKLY',
    permaFactor: 'R',
    difficulty: 'HARD',
    requiresProtocol: true,
    icon: 'Phone'
  },
  {
    id: 'm8',
    title: 'Carta de Gratidão',
    description: 'Escreva uma carta de agradecimento para alguém importante.',
    xp: 200,
    category: 'SPECIAL',
    permaFactor: 'P',
    difficulty: 'HARD',
    icon: 'Mail'
  },
  // ── 6 novas ações de aprendizagem (ciência da aprendizagem aplicada)
  {
    id: 'm9',
    title: 'Mapa de Forças VIA',
    description: 'Identifique uma das suas 5 forças VIA e use-a 3x hoje em situações diferentes.',
    xp: 90,
    category: 'DAILY',
    permaFactor: 'A',
    difficulty: 'MEDIUM',
    icon: 'Compass'
  },
  {
    id: 'm10',
    title: 'Savoring em 5 Sentidos',
    description: 'Saboreie uma refeição com plena atenção: visão, olfato, paladar, tato e audição.',
    xp: 55,
    category: 'DAILY',
    permaFactor: 'P',
    difficulty: 'EASY',
    icon: 'Sparkles'
  },
  {
    id: 'm11',
    title: 'Conversa Apreciativa',
    description: 'Pergunte a alguém: "Qual foi o melhor momento do seu dia?" e escute com plena presença.',
    xp: 70,
    category: 'DAILY',
    permaFactor: 'R',
    difficulty: 'EASY',
    icon: 'MessageCircle'
  },
  {
    id: 'm12',
    title: 'Desafio Deep Work',
    description: 'Realize 50 minutos ininterruptos de trabalho focado num tema desafiador (Newport).',
    xp: 120,
    category: 'WEEKLY',
    permaFactor: 'E',
    difficulty: 'HARD',
    icon: 'BrainCircuit'
  },
  {
    id: 'm13',
    title: 'Microvoluntariado',
    description: 'Dedique 20 minutos a uma causa coletiva ou ajude alguém da sua comunidade.',
    xp: 110,
    category: 'WEEKLY',
    permaFactor: 'M',
    difficulty: 'MEDIUM',
    icon: 'HeartHandshake'
  },
  {
    id: 'm14',
    title: 'Ritual de Sono Restaurador',
    description: 'Desligue telas 60 min antes de dormir e faça 5 min de respiração 4-7-8.',
    xp: 85,
    category: 'DAILY',
    permaFactor: 'V',
    difficulty: 'MEDIUM',
    icon: 'Moon'
  },
];

// ============================================
// PERMA FACTOR CONFIG
// ============================================
export const PERMA_CONFIG: Record<string, { label: string; color: string; bgColor: string; icon: string }> = {
  P: { label: 'Emoções Positivas', color: 'text-yellow-400', bgColor: 'bg-yellow-500/10', icon: 'Sun' },
  E: { label: 'Engajamento', color: 'text-orange-400', bgColor: 'bg-orange-500/10', icon: 'Zap' },
  R: { label: 'Relacionamentos', color: 'text-rose-400', bgColor: 'bg-rose-500/10', icon: 'Heart' },
  M: { label: 'Significado', color: 'text-emerald-400', bgColor: 'bg-emerald-500/10', icon: 'Target' },
  A: { label: 'Realização', color: 'text-blue-400', bgColor: 'bg-blue-500/10', icon: 'Trophy' },
  V: { label: 'Vitalidade', color: 'text-green-400', bgColor: 'bg-green-500/10', icon: 'Activity' },
};
