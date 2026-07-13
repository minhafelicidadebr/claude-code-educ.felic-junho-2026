// ============================================
// GAME DA FELICIDADE - SEASON & NARRATIVE DATA
// Temporada "Brasília Viva – A Rede que Conecta"
// ============================================

export interface SeasonChapter {
  number: number;
  title: string;
  phase: 'mensurar' | 'educar' | 'transformar' | 'evoluir';
  weeks: string;
  antagonist: string;
  arcEmocional: string;
  description: string;
  missionHint: string;
  phraseCombat: string;
}

export interface TeamLevel {
  level: number;
  title: string;
  minXp: number;
  power?: string;
}

export const SEASON_CHAPTERS: SeasonChapter[] = [
  {
    number: 0,
    title: 'O Chamado',
    phase: 'mensurar',
    weeks: 'Preparação',
    antagonist: 'O Silêncio',
    arcEmocional: 'Curiosidade → Esperança',
    description: 'A Rede está se formando e sua escola foi escolhida para ser um dos primeiros nós. A Desconexão tenta manter tudo no escuro.',
    missionHint: 'Cerimônia de Lançamento: Escolha o Nome de Nó da sua escola.',
    phraseCombat: 'Juntos, somos a Game da Felicidade!',
  },
  {
    number: 1,
    title: 'O Espelho da Rede',
    phase: 'mensurar',
    weeks: 'Semana 1',
    antagonist: 'O Ruído',
    arcEmocional: 'Vulnerabilidade → Coragem → Clareza',
    description: 'Cada turma completa os diagnósticos. A Desconexão tenta impedir que a escola se veja — gera resistência e medo.',
    missionHint: 'Complete o diagnóstico PERMA+V e ajude sua turma a alcançar 80% de adesão.',
    phraseCombat: 'Pausar não é parar. É cuidar.',
  },
  {
    number: 2,
    title: 'A Revelação',
    phase: 'mensurar',
    weeks: 'Semana 2',
    antagonist: 'O Desânimo',
    arcEmocional: 'Choque → Aceitação → Determinação',
    description: 'As devolutivas chegam. O Desânimo sussurra: "É tarde demais, não adianta". Mas a escola identifica 3 prioridades.',
    missionHint: 'Participe da Roda de Diálogo sobre os dados da turma.',
    phraseCombat: 'Cada passo conta. Nenhum esforço é perdido.',
  },
  {
    number: 3,
    title: 'A Academia da Rede',
    phase: 'educar',
    weeks: 'Semana 3',
    antagonist: 'A Comparação',
    arcEmocional: 'Incerteza → Curiosidade → Compromisso',
    description: 'Todas as turmas acessam a Trilha Âncora. O sorteio de Embaixadorias acontece — cada turma recebe 1 módulo para aprofundar.',
    missionHint: 'Aceite sua Embaixadoria e assine o Pacto de Cooperação.',
    phraseCombat: 'Minha escola tem forças únicas. Não preciso ser outra.',
  },
  {
    number: 4,
    title: 'Os Embaixadores se Preparam',
    phase: 'educar',
    weeks: 'Semana 4',
    antagonist: 'A Autocrítica Destrutiva',
    arcEmocional: 'Insegurança → Criatividade → Orgulho',
    description: 'Turmas embaixadoras mergulham em seus módulos e produzem conteúdos autorais com apoio da IA Mentora.',
    missionHint: 'Produza o conteúdo principal, guia e desafio prático da sua Embaixadoria.',
    phraseCombat: 'Feito é melhor que perfeito.',
  },
  {
    number: 5,
    title: 'A Difusão',
    phase: 'educar',
    weeks: 'Semana 5',
    antagonist: 'A Fadiga',
    arcEmocional: 'Cansaço → Descoberta → Gratidão',
    description: 'Turmas embaixadoras disseminam seus módulos. A Fadiga tenta fazer parecer "só mais um trabalho".',
    missionHint: 'Consuma conteúdo de 3 embaixadores e execute 1 prática de cada.',
    phraseCombat: 'Descanso é resistência.',
  },
  {
    number: 6,
    title: 'A Comunidade Ativada',
    phase: 'educar',
    weeks: 'Semana 6',
    antagonist: 'A Desconfiança',
    arcEmocional: 'Hesitação → Abertura → Pertencimento',
    description: 'Missões especiais ativam famílias, funcionários e parceiros do território.',
    missionHint: 'Lance o Desafio Família 7 Dias e a Semana do Reconhecimento.',
    phraseCombat: 'A escola não está sozinha. O território está aqui.',
  },
  {
    number: 7,
    title: 'Do Dado ao Projeto',
    phase: 'transformar',
    weeks: 'Semana 7',
    antagonist: 'A Paralisia',
    arcEmocional: 'Confusão → Foco → Esperança ativa',
    description: 'Com base no Mapa de Vitalidade, cada escola escolhe projetos ODS prioritários.',
    missionHint: 'Preencha a Ficha de Projeto ODS e obtenha aprovação da Comissão.',
    phraseCombat: 'Pequenas ações, grande impacto.',
  },
  {
    number: 8,
    title: 'Mãos à Obra',
    phase: 'transformar',
    weeks: 'Semana 8',
    antagonist: 'O Imprevisto',
    arcEmocional: 'Tensão → Adaptação → Celebração',
    description: 'Sprint de execução! Turmas, professores, gestão e parceiros atuam coordenadamente nos projetos ODS.',
    missionHint: 'Execute seu projeto com evidências: checklists, fotos e relatos.',
    phraseCombat: 'Conflito faz parte. Violência, não.',
  },
  {
    number: 9,
    title: 'Impacto Visível',
    phase: 'transformar',
    weeks: 'Semana 9',
    antagonist: 'A Invisibilidade',
    arcEmocional: 'Exaustão → Validação → Inspiração',
    description: 'Projetos geram resultados mensuráveis. A Vitrine de Boas Práticas é publicada.',
    missionHint: 'Documente os resultados e compartilhe na Vitrine da Rede.',
    phraseCombat: 'Justiça começa com acesso.',
  },
  {
    number: 10,
    title: 'A Reavaliação',
    phase: 'evoluir',
    weeks: 'Semana 10',
    antagonist: 'A Dúvida',
    arcEmocional: 'Ansiedade → Alívio → Orgulho realista',
    description: 'Escola faz reavaliação, compara com baseline e identifica progressos.',
    missionHint: 'Complete a reavaliação e compare com seu diagnóstico inicial.',
    phraseCombat: 'O que cresce, se mede. O que se mede, se governa.',
  },
  {
    number: 11,
    title: 'O Conselho da Rede',
    phase: 'evoluir',
    weeks: 'Encerramento',
    antagonist: 'A Inveja',
    arcEmocional: 'Comparação → Admiração → Solidariedade',
    description: 'Todas as escolas compartilham aprendizados. Cada escola apresenta 1 boa prática.',
    missionHint: 'Prepare a apresentação da boa prática da sua escola.',
    phraseCombat: 'Juntos, somos a Game da Felicidade.',
  },
  {
    number: 12,
    title: 'A Conexão Permanece',
    phase: 'evoluir',
    weeks: 'Fechamento',
    antagonist: 'A Impermanência',
    arcEmocional: 'Nostalgia → Gratidão → Renovação',
    description: 'Certificação, selo, ritual de gratidão. A Rede não é temporária — é infraestrutura permanente.',
    missionHint: 'Participe da Cerimônia de Certificação e renove o compromisso.',
    phraseCombat: 'Conhecimento que transforma vira prática que liberta.',
  },
];

export const TEAM_LEVELS: TeamLevel[] = [
  { level: 1, title: 'Nó Iniciante', minXp: 0 },
  { level: 2, title: 'Nó Desperto', minXp: 500 },
  { level: 3, title: 'Nó Aprendiz', minXp: 1200 },
  { level: 4, title: 'Nó Praticante', minXp: 2500 },
  { level: 5, title: 'Nó Articulador', minXp: 4000, power: 'Propor tema de Semana Temática' },
  { level: 6, title: 'Nó Transformador', minXp: 6000 },
  { level: 7, title: 'Nó Mentor', minXp: 8500, power: 'Convidar parceiro do território' },
  { level: 8, title: 'Nó Guardião', minXp: 12000, power: 'Propor novo ritual escolar' },
  { level: 9, title: 'Nó Referência', minXp: 16000 },
  { level: 10, title: 'Nó Irradiante', minXp: 21000, power: 'Criar missão autoral para toda a escola' },
];

export const calculateTeamLevel = (xp: number) => {
  const current = [...TEAM_LEVELS].reverse().find(l => xp >= l.minXp) || TEAM_LEVELS[0];
  const nextIdx = TEAM_LEVELS.findIndex(l => l.level === current.level) + 1;
  const next = TEAM_LEVELS[nextIdx] || null;

  let progress = 0;
  let toNext = 0;
  if (next) {
    const range = next.minXp - current.minXp;
    const gained = xp - current.minXp;
    progress = Math.min(100, Math.round((gained / range) * 100));
    toNext = next.minXp - xp;
  } else {
    progress = 100;
  }
  return { current, next, progress, toNext };
};

export const PHASE_CONFIG: Record<string, { label: string; color: string; icon: string; slogan: string }> = {
  mensurar: { 
    label: 'Mensurar', 
    color: 'text-perma-a', 
    icon: 'Search',
    slogan: 'Para cuidar, é preciso enxergar.',
  },
  educar: { 
    label: 'Educar', 
    color: 'text-perma-e', 
    icon: 'GraduationCap',
    slogan: 'Conhecimento que transforma vira prática que liberta.',
  },
  transformar: { 
    label: 'Transformar', 
    color: 'text-perma-m', 
    icon: 'Rocket',
    slogan: 'Pequenas ações, grande impacto.',
  },
  evoluir: { 
    label: 'Evoluir', 
    color: 'text-perma-v', 
    icon: 'TrendingUp',
    slogan: 'O que cresce, se mede. O que se mede, se governa.',
  },
};
