/**
 * WWP · Economia gamificada IFT (anti-toxicity)
 * Espelha data/gamification_economy.json do JSON v1.1.0
 * Princípio: aprendizagem sustentável > extração de tempo
 */

export type EarnAction =
  | 'EARN-VIDEO' | 'EARN-QUIZ' | 'EARN-FLASH'
  | 'EARN-SCENARIO' | 'EARN-BUILDER' | 'EARN-DEBATE'
  | 'EARN-ACTIONLOG' | 'EARN-PDF' | 'EARN-EXPLAIN-WHY';

export type EarnRule = {
  id: EarnAction;
  action: string;
  rewardIft: number;
  capPerDay: number;
  /** Frase pedagógica mostrada no toast */
  toastPt: string;
};

export const WWP_EARN_RULES: Record<EarnAction, EarnRule> = {
  'EARN-VIDEO':       { id: 'EARN-VIDEO',       action: 'complete_video_lab',          rewardIft: 10, capPerDay: 100, toastPt: 'IFT +10! Você transformou conteúdo em ação.' },
  'EARN-QUIZ':        { id: 'EARN-QUIZ',        action: 'pass_quiz',                   rewardIft: 8,  capPerDay: 80,  toastPt: 'IFT +8! Recuperar é aprender.' },
  'EARN-FLASH':       { id: 'EARN-FLASH',       action: 'complete_flashcard_set',      rewardIft: 6,  capPerDay: 60,  toastPt: 'IFT +6! Repetição espaçada faz a memória durar.' },
  'EARN-SCENARIO':    { id: 'EARN-SCENARIO',    action: 'complete_scenario_lab',       rewardIft: 12, capPerDay: 60,  toastPt: 'IFT +12! Decisões praticadas, vieses revelados.' },
  'EARN-BUILDER':     { id: 'EARN-BUILDER',     action: 'submit_intervention_builder', rewardIft: 15, capPerDay: 45,  toastPt: 'IFT +15! Você desenhou uma intervenção sistêmica.' },
  'EARN-DEBATE':      { id: 'EARN-DEBATE',      action: 'complete_debate_map',         rewardIft: 12, capPerDay: 45,  toastPt: 'IFT +12! Pensamento crítico em movimento.' },
  'EARN-ACTIONLOG':   { id: 'EARN-ACTIONLOG',   action: 'log_real_world_action',       rewardIft: 10, capPerDay: 50,  toastPt: 'IFT +10! Ação real registrada — bem-estar é prática.' },
  'EARN-PDF':         { id: 'EARN-PDF',         action: 'generate_pdf',                rewardIft: 10, capPerDay: 30,  toastPt: 'IFT +10! Plano em mãos, mudança em curso.' },
  'EARN-EXPLAIN-WHY': { id: 'EARN-EXPLAIN-WHY', action: 'view_explain_why',            rewardIft: 2,  capPerDay: 30,  toastPt: 'IFT +2! Entender o porquê multiplica o aprendizado.' },
};

export type WWPBadge = {
  id: string;
  name: string;
  criteria: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  iconName: string;
};

export const WWP_BADGES: WWPBadge[] = [
  { id: 'BDG-FOUNDATION',         name: 'Fundação',                 criteria: '3 dinâmicas em 3 drivers diferentes',              rarity: 'common',    iconName: 'Sparkles' },
  { id: 'BDG-SYSTEMTHINKER',      name: 'Pensamento Sistêmico',     criteria: 'Usar Explain-Why 10 vezes',                        rarity: 'rare',      iconName: 'Network' },
  { id: 'BDG-IMPLEMENTER',        name: 'Implementador(a)',         criteria: '3 PDFs gerados + 3 ações registradas',             rarity: 'rare',      iconName: 'Hammer' },
  { id: 'BDG-CULTURE',            name: 'Cultura Viva',             criteria: '2 PDFs poéticos + 2 reflexões',                    rarity: 'epic',      iconName: 'Feather' },
  { id: 'BDG-KNOWLEDGE_CURATOR',  name: 'Curador(a) de Evidências', criteria: 'Verificar 10 links (admin)',                       rarity: 'epic',      iconName: 'BookMarked' },
  { id: 'BDG-MASTER',             name: 'Mestre(a) WWP',            criteria: 'Completar todas as 9 dinâmicas em 6+ drivers',     rarity: 'legendary', iconName: 'Crown' },
];

export const WWP_MOTIVATION_POOL = [
  'Pequenos passos, grandes sistemas.',
  'O que você pratica com método, você muda com segurança.',
  'Sem culpa — com ciência e desenho do trabalho.',
  'Consistência vence intensidade.',
  'Bem-estar é infraestrutura de impacto.',
  'Aprender o porquê é metade do caminho para mudar.',
];

export const WWP_ANTI_TOXICITY = {
  noIndividualLeaderboards: true,
  noPublicShaming: true,
  optInCohort: true,
  privacyFirst: true,
} as const;
