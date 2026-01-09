// ============================================
// LOJA DE RECOMPENSAS - STORE DATA
// ============================================

export type ItemCategory = 'AVATAR' | 'THEME' | 'BADGE' | 'POWERUP';
export type ItemRarity = 'COMMON' | 'RARE' | 'EPIC' | 'LEGENDARY';

export interface StoreItem {
  id: string;
  name: string;
  description: string;
  category: ItemCategory;
  rarity: ItemRarity;
  price: number;
  icon: string;
  preview?: string;
  permaFactor?: 'P' | 'E' | 'R' | 'M' | 'A' | 'V';
  unlockCondition?: string;
  limited?: boolean;
  discount?: number;
}

export interface AvatarItem extends StoreItem {
  category: 'AVATAR';
  variant: string;
  gradient: string;
}

export interface ThemeItem extends StoreItem {
  category: 'THEME';
  primaryColor: string;
  accentColor: string;
  backgroundPattern: string;
}

export interface BadgeItem extends StoreItem {
  category: 'BADGE';
  effect: string;
}

// ============================================
// AVATARES PREMIUM
// ============================================
export const AVATARS: AvatarItem[] = [
  {
    id: 'avatar-phoenix',
    name: 'Fênix Renascida',
    description: 'Simboliza a capacidade de se reinventar através dos desafios',
    category: 'AVATAR',
    rarity: 'LEGENDARY',
    price: 500,
    icon: 'Bird',
    variant: 'phoenix',
    gradient: 'from-orange-500 via-red-500 to-yellow-500',
    permaFactor: 'A',
  },
  {
    id: 'avatar-lotus',
    name: 'Lótus Iluminada',
    description: 'A flor que nasce do lodo e floresce na luz',
    category: 'AVATAR',
    rarity: 'EPIC',
    price: 350,
    icon: 'Flower2',
    variant: 'lotus',
    gradient: 'from-pink-400 via-purple-500 to-indigo-500',
    permaFactor: 'P',
  },
  {
    id: 'avatar-wolf',
    name: 'Lobo Guardião',
    description: 'Protetor da alcateia, símbolo de conexão e lealdade',
    category: 'AVATAR',
    rarity: 'EPIC',
    price: 350,
    icon: 'Dog',
    variant: 'wolf',
    gradient: 'from-slate-400 via-blue-500 to-indigo-600',
    permaFactor: 'R',
  },
  {
    id: 'avatar-tree',
    name: 'Árvore Ancestral',
    description: 'Raízes profundas, galhos que alcançam o céu',
    category: 'AVATAR',
    rarity: 'RARE',
    price: 200,
    icon: 'TreeDeciduous',
    variant: 'tree',
    gradient: 'from-green-400 via-emerald-500 to-teal-500',
    permaFactor: 'M',
  },
  {
    id: 'avatar-star',
    name: 'Estrela Guia',
    description: 'Brilha no escuro, iluminando o caminho de outros',
    category: 'AVATAR',
    rarity: 'RARE',
    price: 200,
    icon: 'Star',
    variant: 'star',
    gradient: 'from-yellow-300 via-amber-400 to-orange-500',
    permaFactor: 'E',
  },
  {
    id: 'avatar-wave',
    name: 'Onda Vital',
    description: 'Flui com a energia do oceano e a força da natureza',
    category: 'AVATAR',
    rarity: 'RARE',
    price: 200,
    icon: 'Waves',
    variant: 'wave',
    gradient: 'from-cyan-400 via-blue-500 to-indigo-500',
    permaFactor: 'V',
  },
  {
    id: 'avatar-sun',
    name: 'Sol Radiante',
    description: 'Irradia calor, alegria e positividade',
    category: 'AVATAR',
    rarity: 'COMMON',
    price: 100,
    icon: 'Sun',
    variant: 'sun',
    gradient: 'from-yellow-400 via-orange-400 to-red-400',
    permaFactor: 'P',
  },
  {
    id: 'avatar-moon',
    name: 'Lua Serena',
    description: 'Reflexão, calma e mistério da noite',
    category: 'AVATAR',
    rarity: 'COMMON',
    price: 100,
    icon: 'Moon',
    variant: 'moon',
    gradient: 'from-indigo-300 via-purple-400 to-slate-500',
    permaFactor: 'E',
  },
];

// ============================================
// TEMAS EXCLUSIVOS
// ============================================
export const THEMES: ThemeItem[] = [
  {
    id: 'theme-aurora',
    name: 'Aurora Boreal',
    description: 'Cores mágicas do céu polar que dançam na escuridão',
    category: 'THEME',
    rarity: 'LEGENDARY',
    price: 750,
    icon: 'Sparkles',
    primaryColor: '#06b6d4',
    accentColor: '#8b5cf6',
    backgroundPattern: 'aurora',
    limited: true,
  },
  {
    id: 'theme-sunset',
    name: 'Pôr do Sol Dourado',
    description: 'Tons quentes que acalmam a alma ao fim do dia',
    category: 'THEME',
    rarity: 'EPIC',
    price: 450,
    icon: 'Sunset',
    primaryColor: '#f97316',
    accentColor: '#fbbf24',
    backgroundPattern: 'sunset',
    permaFactor: 'P',
  },
  {
    id: 'theme-forest',
    name: 'Floresta Encantada',
    description: 'A magia e a paz das florestas antigas',
    category: 'THEME',
    rarity: 'EPIC',
    price: 450,
    icon: 'Trees',
    primaryColor: '#22c55e',
    accentColor: '#14b8a6',
    backgroundPattern: 'forest',
    permaFactor: 'V',
  },
  {
    id: 'theme-ocean',
    name: 'Oceano Profundo',
    description: 'A vastidão azul que inspira contemplação',
    category: 'THEME',
    rarity: 'RARE',
    price: 300,
    icon: 'Anchor',
    primaryColor: '#0ea5e9',
    accentColor: '#06b6d4',
    backgroundPattern: 'ocean',
    permaFactor: 'E',
  },
  {
    id: 'theme-cosmos',
    name: 'Cosmos Infinito',
    description: 'Galáxias, estrelas e a imensidão do universo',
    category: 'THEME',
    rarity: 'RARE',
    price: 300,
    icon: 'Orbit',
    primaryColor: '#8b5cf6',
    accentColor: '#ec4899',
    backgroundPattern: 'cosmos',
    permaFactor: 'M',
  },
  {
    id: 'theme-cherry',
    name: 'Sakura em Flor',
    description: 'A delicadeza das cerejeiras japonesas',
    category: 'THEME',
    rarity: 'COMMON',
    price: 150,
    icon: 'Cherry',
    primaryColor: '#f472b6',
    accentColor: '#fb7185',
    backgroundPattern: 'cherry',
    permaFactor: 'R',
  },
];

// ============================================
// BADGES EXCLUSIVOS
// ============================================
export const EXCLUSIVE_BADGES: BadgeItem[] = [
  {
    id: 'badge-zen-master',
    name: 'Mestre Zen',
    description: 'Dominou as artes do bem-estar e da paz interior',
    category: 'BADGE',
    rarity: 'LEGENDARY',
    price: 1000,
    icon: 'Crown',
    effect: 'Brilho dourado especial no perfil',
    unlockCondition: 'Complete todas as ferramentas PERMA',
  },
  {
    id: 'badge-happiness-guru',
    name: 'Guru da Felicidade',
    description: 'Ilumina o caminho para outros encontrarem alegria',
    category: 'BADGE',
    rarity: 'LEGENDARY',
    price: 800,
    icon: 'Gem',
    effect: 'Aura especial em todas as interações',
    permaFactor: 'P',
  },
  {
    id: 'badge-flow-artist',
    name: 'Artista do Flow',
    description: 'Encontra o estado de flow em qualquer atividade',
    category: 'BADGE',
    rarity: 'EPIC',
    price: 400,
    icon: 'Zap',
    effect: 'Partículas de energia ao redor do avatar',
    permaFactor: 'E',
  },
  {
    id: 'badge-heart-connector',
    name: 'Conector de Corações',
    description: 'Cria pontes entre pessoas e fortalece vínculos',
    category: 'BADGE',
    rarity: 'EPIC',
    price: 400,
    icon: 'Heart',
    effect: 'Corações animados no perfil',
    permaFactor: 'R',
  },
  {
    id: 'badge-purpose-finder',
    name: 'Descobridor de Propósito',
    description: 'Encontrou seu ikigai e vive com significado',
    category: 'BADGE',
    rarity: 'EPIC',
    price: 400,
    icon: 'Compass',
    effect: 'Bússola animada ao lado do nome',
    permaFactor: 'M',
  },
  {
    id: 'badge-goal-crusher',
    name: 'Destruidor de Metas',
    description: 'Nenhum objetivo é grande demais para conquistar',
    category: 'BADGE',
    rarity: 'RARE',
    price: 250,
    icon: 'Target',
    effect: 'Selo de conquista no perfil',
    permaFactor: 'A',
  },
  {
    id: 'badge-vitality-champion',
    name: 'Campeão da Vitalidade',
    description: 'Corpo e mente em perfeita harmonia',
    category: 'BADGE',
    rarity: 'RARE',
    price: 250,
    icon: 'Activity',
    effect: 'Pulso de energia ao redor do avatar',
    permaFactor: 'V',
  },
  {
    id: 'badge-early-bird',
    name: 'Madrugador Dedicado',
    description: 'Aproveita o amanhecer para crescer',
    category: 'BADGE',
    rarity: 'COMMON',
    price: 100,
    icon: 'Sunrise',
    effect: 'Raios de sol no perfil',
  },
  {
    id: 'badge-night-owl',
    name: 'Coruja Noturna',
    description: 'A quietude da noite inspira sua jornada',
    category: 'BADGE',
    rarity: 'COMMON',
    price: 100,
    icon: 'Moon',
    effect: 'Estrelas brilhantes ao redor',
  },
];

// ============================================
// POWER-UPS (Boost temporários)
// ============================================
export const POWERUPS: StoreItem[] = [
  {
    id: 'powerup-xp-boost',
    name: 'Boost de XP 2x',
    description: 'Dobra todo XP ganho por 24 horas',
    category: 'POWERUP',
    rarity: 'EPIC',
    price: 200,
    icon: 'Rocket',
    limited: true,
  },
  {
    id: 'powerup-streak-shield',
    name: 'Escudo de Streak',
    description: 'Protege sua sequência por 1 dia perdido',
    category: 'POWERUP',
    rarity: 'RARE',
    price: 150,
    icon: 'Shield',
  },
  {
    id: 'powerup-coin-magnet',
    name: 'Ímã de Moedas',
    description: '+50% moedas por atividades por 24h',
    category: 'POWERUP',
    rarity: 'RARE',
    price: 100,
    icon: 'Magnet',
  },
];

// ============================================
// HELPERS
// ============================================
export const ALL_STORE_ITEMS: StoreItem[] = [
  ...AVATARS,
  ...THEMES,
  ...EXCLUSIVE_BADGES,
  ...POWERUPS,
];

export const RARITY_CONFIG: Record<ItemRarity, { label: string; color: string; bgColor: string; borderColor: string; glow: string }> = {
  COMMON: {
    label: 'Comum',
    color: 'text-slate-400',
    bgColor: 'bg-slate-500/20',
    borderColor: 'border-slate-500/30',
    glow: '',
  },
  RARE: {
    label: 'Raro',
    color: 'text-blue-400',
    bgColor: 'bg-blue-500/20',
    borderColor: 'border-blue-500/40',
    glow: 'shadow-[0_0_15px_rgba(59,130,246,0.3)]',
  },
  EPIC: {
    label: 'Épico',
    color: 'text-purple-400',
    bgColor: 'bg-purple-500/20',
    borderColor: 'border-purple-500/50',
    glow: 'shadow-[0_0_20px_rgba(168,85,247,0.4)]',
  },
  LEGENDARY: {
    label: 'Lendário',
    color: 'text-amber-400',
    bgColor: 'bg-gradient-to-br from-amber-500/30 via-orange-500/20 to-yellow-500/30',
    borderColor: 'border-amber-500/60',
    glow: 'shadow-[0_0_30px_rgba(245,158,11,0.5)]',
  },
};

export const CATEGORY_CONFIG: Record<ItemCategory, { label: string; icon: string; description: string }> = {
  AVATAR: {
    label: 'Avatares',
    icon: 'User',
    description: 'Personalize sua identidade visual',
  },
  THEME: {
    label: 'Temas',
    icon: 'Palette',
    description: 'Transforme a aparência do app',
  },
  BADGE: {
    label: 'Badges',
    icon: 'Award',
    description: 'Conquistas exclusivas para exibir',
  },
  POWERUP: {
    label: 'Power-ups',
    icon: 'Zap',
    description: 'Boost temporários para acelerar',
  },
};
