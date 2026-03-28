// ============================================
// WORK WELLBEING PLAYBOOK — 12 DRIVERS DATA
// Based on Oxford & Indeed Work Wellbeing Playbook 2.0
// Gamification Economy: IFT (moeda de progresso pedagógico)
// ============================================

export interface WellbeingDriver {
  slug: string;
  name: string;
  namePt: string;
  tagline: string;
  icon: string;
  color: string;
  bgGradient: string;
  borderColor: string;
  description: string;
  keyInsight: string;
  practices: string[];
  metrics: string[];
  tedTalkId?: string;
}

export const WELLBEING_DRIVERS: WellbeingDriver[] = [
  {
    slug: 'management',
    name: 'Management',
    namePt: 'Gestão & Liderança',
    tagline: 'Gestão que sustenta pessoas e entrega.',
    icon: 'Crown',
    color: 'text-amber-400',
    bgGradient: 'from-amber-500/20 to-amber-600/5',
    borderColor: 'border-amber-500/30',
    description: 'Liderança transformacional que equilibra resultados e bem-estar. Gestores que inspiram, desenvolvem e protegem suas equipes criam ambientes onde o florescimento é possível.',
    keyInsight: 'Líderes que praticam escuta ativa e feedback construtivo aumentam o engajamento em até 67%.',
    practices: ['1-on-1 semanal com foco em bem-estar', 'Feedback apreciativo diário', 'Delegação com autonomia', 'Modelagem de comportamento saudável'],
    metrics: ['Taxa de retenção da equipe', 'Score de confiança do líder', 'Frequência de feedback'],
  },
  {
    slug: 'trust',
    name: 'Trust',
    namePt: 'Confiança',
    tagline: 'Confiança que libera voz e colaboração.',
    icon: 'ShieldCheck',
    color: 'text-sky-400',
    bgGradient: 'from-sky-500/20 to-sky-600/5',
    borderColor: 'border-sky-500/30',
    description: 'Segurança psicológica é o alicerce de times de alta performance. Quando as pessoas confiam, elas inovam, colaboram e se expressam sem medo.',
    keyInsight: 'Times com alta confiança têm 50% mais produtividade e 76% mais engajamento.',
    practices: ['Vulnerabilidade do líder', 'Transparência nas decisões', 'Tolerância ao erro construtivo', 'Canais seguros de escuta'],
    metrics: ['Índice de segurança psicológica', 'Taxa de sugestões/inovações', 'Abertura ao feedback'],
  },
  {
    slug: 'stress',
    name: 'Stress',
    namePt: 'Estresse & Carga',
    tagline: 'Reduzir causas-raiz do estresse no sistema.',
    icon: 'Activity',
    color: 'text-red-400',
    bgGradient: 'from-red-500/20 to-red-600/5',
    borderColor: 'border-red-500/30',
    description: 'Estresse crônico destrói saúde, criatividade e relações. A ciência mostra que intervenções sistêmicas superam abordagens individuais.',
    keyInsight: 'Reduzir sobrecarga em 20% aumenta a qualidade das entregas em 35%.',
    practices: ['Mapeamento de demandas vs. recursos', 'Pausas ativas programadas', 'Revisão de processos redundantes', 'Proteção do tempo de foco'],
    metrics: ['Score COPSOQ de exigências', 'Dias de afastamento', 'Percepção de carga'],
  },
  {
    slug: 'support',
    name: 'Support',
    namePt: 'Suporte & Recursos',
    tagline: 'Apoio real que vira desempenho sustentável.',
    icon: 'LifeBuoy',
    color: 'text-teal-400',
    bgGradient: 'from-teal-500/20 to-teal-600/5',
    borderColor: 'border-teal-500/30',
    description: 'Suporte organizacional não é luxo — é infraestrutura. Ferramentas, treinamento e apoio emocional são os pilares de equipes resilientes.',
    keyInsight: 'Colaboradores que percebem suporte adequado têm 3x mais probabilidade de permanecer na organização.',
    practices: ['Programa de mentoria', 'Acesso a recursos de saúde mental', 'Treinamento contínuo', 'Suporte entre pares'],
    metrics: ['Percepção de suporte organizacional', 'Utilização de recursos', 'NPS interno'],
  },
  {
    slug: 'energy',
    name: 'Energy',
    namePt: 'Energia & Recuperação',
    tagline: 'Recuperação como infraestrutura de performance.',
    icon: 'Zap',
    color: 'text-yellow-400',
    bgGradient: 'from-yellow-500/20 to-yellow-600/5',
    borderColor: 'border-yellow-500/30',
    description: 'Performance sustentável exige ciclos de energia e recuperação. Organizações que respeitam esses ciclos colhem resultados exponenciais.',
    keyInsight: 'Micro-pausas de 5 minutos a cada 90 minutos aumentam a produtividade em 16%.',
    practices: ['Respeito ao ritmo circadiano', 'Micro-pausas programadas', 'Incentivo à atividade física', 'Política de desconexão digital'],
    metrics: ['Nível de energia percebido', 'Qualidade do sono', 'Atividade física semanal'],
  },
  {
    slug: 'inclusion_belonging',
    name: 'Inclusion & Belonging',
    namePt: 'Inclusão & Pertencimento',
    tagline: 'Pertencer e ser valorizado por quem se é.',
    icon: 'Users',
    color: 'text-violet-400',
    bgGradient: 'from-violet-500/20 to-violet-600/5',
    borderColor: 'border-violet-500/30',
    description: 'Inclusão vai além de diversidade numérica. É criar culturas onde cada pessoa sente que sua identidade é valorizada e sua voz importa.',
    keyInsight: 'Ambientes inclusivos reduzem turnover em 50% e aumentam inovação em 20%.',
    practices: ['Linguagem inclusiva', 'Representatividade em decisões', 'Grupos de afinidade', 'Treinamento em vieses inconscientes'],
    metrics: ['Índice de pertencimento', 'Diversidade em posições de liderança', 'Participação em grupos'],
  },
  {
    slug: 'compensation',
    name: 'Compensation',
    namePt: 'Remuneração & Justiça',
    tagline: 'Justiça e governança de recompensas.',
    icon: 'Scale',
    color: 'text-emerald-400',
    bgGradient: 'from-emerald-500/20 to-emerald-600/5',
    borderColor: 'border-emerald-500/30',
    description: 'Percepção de justiça na remuneração é mais impactante que o valor absoluto. Transparência e equidade são os verdadeiros motores.',
    keyInsight: 'Percepção de justiça salarial impacta 4x mais o engajamento do que o valor absoluto.',
    practices: ['Transparência salarial', 'Revisão de equidade', 'Benefícios flexíveis', 'Reconhecimento não-monetário'],
    metrics: ['Percepção de justiça', 'Gap salarial por grupo', 'Satisfação com benefícios'],
  },
  {
    slug: 'flexibility',
    name: 'Flexibility',
    namePt: 'Flexibilidade',
    tagline: 'Controle de tempo e lugar, com equidade.',
    icon: 'Clock',
    color: 'text-cyan-400',
    bgGradient: 'from-cyan-500/20 to-cyan-600/5',
    borderColor: 'border-cyan-500/30',
    description: 'Flexibilidade é sobre autonomia e confiança. Quando as pessoas controlam seu tempo e espaço, a produtividade e o bem-estar florescem juntos.',
    keyInsight: 'Flexibilidade no trabalho reduz burnout em 33% e aumenta satisfação em 25%.',
    practices: ['Horários flexíveis', 'Trabalho híbrido com equidade', 'Foco em resultados, não presença', 'Respeito a fusos e ritmos'],
    metrics: ['Utilização de políticas flexíveis', 'Equidade de acesso', 'Satisfação com autonomia'],
  },
  {
    slug: 'learning',
    name: 'Learning',
    namePt: 'Aprendizagem',
    tagline: 'Aprender e transferir para o trabalho real.',
    icon: 'BookOpen',
    color: 'text-indigo-400',
    bgGradient: 'from-indigo-500/20 to-indigo-600/5',
    borderColor: 'border-indigo-500/30',
    description: 'Aprendizagem contínua é o motor do crescimento individual e organizacional. O desafio é transferir conhecimento para a prática real.',
    keyInsight: 'Apenas 12% do treinamento corporativo é transferido para a prática — design instrucional muda isso.',
    practices: ['Aprendizagem no fluxo de trabalho', 'Comunidades de prática', 'Feedback de aplicação', 'Curadoria de conteúdo'],
    metrics: ['Taxa de transferência', 'Horas de aprendizagem', 'Aplicação prática reportada'],
  },
  {
    slug: 'purpose',
    name: 'Purpose',
    namePt: 'Propósito & Sentido',
    tagline: 'Trabalho com significado e contribuição.',
    icon: 'Compass',
    color: 'text-orange-400',
    bgGradient: 'from-orange-500/20 to-orange-600/5',
    borderColor: 'border-orange-500/30',
    description: 'Propósito transforma trabalho em missão. Quando as pessoas veem o impacto do seu trabalho, a motivação intrínseca se torna inesgotável.',
    keyInsight: 'Colaboradores com senso de propósito têm 3x mais probabilidade de permanecer na organização.',
    practices: ['Conexão tarefa-impacto', 'Histórias de beneficiários', 'Alinhamento valores-missão', 'Voluntariado corporativo'],
    metrics: ['Senso de propósito', 'Alinhamento com valores', 'Impacto social percebido'],
  },
  {
    slug: 'appreciation',
    name: 'Appreciation',
    namePt: 'Apreciação & Reconhecimento',
    tagline: 'Reconhecimento justo que fortalece vínculos.',
    icon: 'Star',
    color: 'text-pink-400',
    bgGradient: 'from-pink-500/20 to-pink-600/5',
    borderColor: 'border-pink-500/30',
    description: 'Reconhecimento é um dos mais poderosos motores de engajamento. Pequenos gestos de apreciação têm impacto desproporcional na motivação.',
    keyInsight: 'Reconhecimento frequente aumenta produtividade em 14% e reduz turnover em 31%.',
    practices: ['Reconhecimento entre pares', 'Celebração de conquistas', 'Feedback positivo específico', 'Rituais de gratidão'],
    metrics: ['Frequência de reconhecimento', 'Satisfação com reconhecimento', 'Peer recognition score'],
  },
  {
    slug: 'achievement',
    name: 'Achievement',
    namePt: 'Realização',
    tagline: 'Metas, feedback e eficácia coletiva.',
    icon: 'Trophy',
    color: 'text-lime-400',
    bgGradient: 'from-lime-500/20 to-lime-600/5',
    borderColor: 'border-lime-500/30',
    description: 'Realização é sobre progresso visível e metas alcançáveis. O sentimento de "estou avançando" é um dos mais potentes ativadores de motivação.',
    keyInsight: 'O "princípio do progresso": pequenas vitórias diárias são o maior preditor de motivação.',
    practices: ['OKRs claros e alcançáveis', 'Celebração de marcos', 'Feedback de progresso', 'Autonomia nas metas'],
    metrics: ['Taxa de atingimento de metas', 'Senso de progresso', 'Eficácia coletiva percebida'],
  },
];

// IFT Economy rules
export const IFT_ECONOMY = {
  currency: 'IFT',
  currencyName: 'Índice de Florescimento no Trabalho',
  earnRules: [
    { action: 'Completar VideoLab', ift: 10, dailyLimit: 100 },
    { action: 'Passar no Quiz', ift: 8, dailyLimit: 80 },
    { action: 'Completar Flashcards', ift: 6, dailyLimit: 60 },
    { action: 'Simulador de Cenários', ift: 12, dailyLimit: 60 },
    { action: 'Construtor de Intervenção', ift: 15, dailyLimit: 45 },
    { action: 'Arena de Debate', ift: 12, dailyLimit: 45 },
    { action: 'Registrar Ação Real', ift: 10, dailyLimit: 50 },
  ],
  badges: [
    { name: 'Fundação', criteria: 'Complete 3 dinâmicas em 3 drivers diferentes', rarity: 'COMMON' as const },
    { name: 'Pensamento Sistêmico', criteria: 'Use Grafo + Explain-Why 10 vezes', rarity: 'RARE' as const },
    { name: 'Implementador(a)', criteria: 'Gere 3 PDFs + registre 3 ações', rarity: 'RARE' as const },
    { name: 'Curador(a) de Evidências', criteria: 'Verifique 10 links (admin)', rarity: 'EPIC' as const },
  ],
  motivationalPool: [
    'Pequenos passos, grandes sistemas.',
    'O que você mede e pratica, você melhora.',
    'Sem culpa — com ciência e método.',
    'Consistência vence intensidade.',
    'Seu bem-estar é infraestrutura de impacto.',
  ],
};

export const LEARNING_DYNAMICS = [
  { id: 'D1-QUIZ', name: 'Quiz Adaptativo', icon: 'Brain', description: 'Teste seus conhecimentos em 3 níveis de profundidade.' },
  { id: 'D2-FLASH', name: 'Flashcards', icon: 'Layers', description: 'Memorização espaçada para fixação de conceitos-chave.' },
  { id: 'D3-VIDEOLAB', name: 'VideoLab', icon: 'PlayCircle', description: 'Vídeos TED + quiz + prática integrada.' },
  { id: 'D4-EVIDENCE', name: 'Evidence Explorer', icon: 'FileSearch', description: 'Explore a base científica por driver.' },
  { id: 'D5-SIMULATOR', name: 'Simulador de Decisões', icon: 'GitBranch', description: 'Cenários de decisão com branching narrativo.' },
  { id: 'D6-CODESIGN', name: 'Estúdio de Co-design', icon: 'Palette', description: 'Construa intervenções customizadas.' },
  { id: 'D7-DEBATE', name: 'Arena de Debate', icon: 'MessageSquare', description: 'Debate socrático com mapeamento de argumentos.' },
];
