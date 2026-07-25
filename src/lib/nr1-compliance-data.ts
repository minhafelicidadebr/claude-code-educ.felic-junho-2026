// ============================================
// NR-1 COMPLIANCE DATA — Riscos Psicossociais
// Based on Manual MTE 2026 (GRO) + PulsoLab Motors
// ============================================

export interface NR1Motor {
  id: number;
  exigencia: string;
  titulo: string;
  subtitulo: string;
  motorNome: string;
  motorSlug: string;
  icon: string;
  color: string;
  bgColor: string;
  borderColor: string;
  comoAtende: string;
  funcionalidades: string[];
}

export const NR1_MOTORS: NR1Motor[] = [
  {
    id: 1,
    exigencia: 'NR-1',
    titulo: 'Identificação de Perigos',
    subtitulo: 'COPSOQ II com governança e confidencialidade agregada',
    motorNome: 'Motor Mensurar',
    motorSlug: 'mensurar',
    icon: 'Radar',
    color: 'text-amber-400',
    bgColor: 'bg-amber-500/10',
    borderColor: 'border-amber-500/30',
    comoAtende: 'A NR-1 exige que a organização identifique perigos e fatores de risco no ambiente de trabalho, incluindo riscos psicossociais. O motor Mensurar operacionaliza essa exigência através do COPSOQ II (Versão Portuguesa, Silva et al., 2011) — instrumento validado internacionalmente e referenciado pelo Guia MTE NR-1 — com tratamento confidencial das respostas, agregação estatística com célula mínima (N≥5) que protege contra reidentificação individual, governança de campanha e leitura estritamente organizacional (nunca individual).',
    funcionalidades: [
      'Questionário COPSOQ II — Versão Curta (41) e Média (76 itens), Silva et al. (2011)',
      'Confidencialidade rigorosa com agregação estatística e célula mínima configurável (N≥5) que impede reidentificação individual',
      '8 domínios e 26 subescalas psicossociais mapeadas cientificamente',
      'Segmentação por unidade, área, cargo e turno',
      'Evidência de participação dos trabalhadores registrada',
    ],
  },
  {
    id: 2,
    exigencia: 'NR-1',
    titulo: 'Avaliação de Riscos',
    subtitulo: 'Scoring, bandas de risco e grafo causal',
    motorNome: 'Motor Entender',
    motorSlug: 'entender',
    icon: 'BarChart3',
    color: 'text-sky-400',
    bgColor: 'bg-sky-500/10',
    borderColor: 'border-sky-500/30',
    comoAtende: 'A avaliação de riscos ocupacionais (GRO) requer classificação e priorização. O motor Entender converte os dados brutos do COPSOQ II em inteligência executiva: scores por dimensão (Semáforo de Tercis), bandas de risco semafóricas, segmentação por área crítica e grafo de dependências causais — tudo sem exposição individual.',
    funcionalidades: [
      'Scores de 0-100 por dimensão com bandas de risco (alto/moderado/baixo)',
      'Modelo fatorial pragmático com 6 fatores agregados',
      'Grafo de dependências entre drivers e mecanismos causais',
      'Filtros com regras de célula mínima para proteger identidades',
      'Cartões de insight executivo com explicações contextuais',
    ],
  },
  {
    id: 3,
    exigencia: 'NR-1',
    titulo: 'Medidas de Prevenção',
    subtitulo: 'Backlog priorizado com ILI e KPIs',
    motorNome: 'Motor Transformar',
    motorSlug: 'transformar',
    icon: 'Zap',
    color: 'text-emerald-400',
    bgColor: 'bg-emerald-500/10',
    borderColor: 'border-emerald-500/30',
    comoAtende: 'A NR-1 exige medidas de prevenção implementadas com acompanhamento. O motor Transformar gera um backlog priorizado cientificamente, com índice ILI que pondera risco, impacto, urgência, viabilidade e evidência. Cada intervenção tem dono, prazo, KPI e critério de revisão — tudo rastreável.',
    funcionalidades: [
      'Backlog de intervenções com cálculo ILI (Risco × Impacto × Urgência × Viabilidade × Evidência)',
      'Responsáveis, prazos e workflow de aprovação',
      'KPIs de processo e de resultado por intervenção',
      'Evidências vinculadas e critério de revisão',
      'Rastreabilidade completa para auditoria',
    ],
  },
  {
    id: 4,
    exigencia: 'NR-1',
    titulo: 'Capacitação e Treinamento',
    subtitulo: '12 drivers com trilhas gamificadas e IA tutora',
    motorNome: 'Motor Educar',
    motorSlug: 'educar',
    icon: 'GraduationCap',
    color: 'text-violet-400',
    bgColor: 'bg-violet-500/10',
    borderColor: 'border-violet-500/30',
    comoAtende: 'A NR-1 determina capacitação dos trabalhadores sobre riscos e medidas de prevenção. O motor Educar vai além do compliance mínimo: estrutura aprendizagem baseada nos 12 drivers do Work Wellbeing Playbook, com trilhas gamificadas, IA tutora e métricas de transferência para a prática.',
    funcionalidades: [
      '12 drivers do Work Wellbeing Playbook (Oxford & Indeed)',
      'Trilhas para gestores e colaboradores com gamificação',
      '10 dinâmicas de aprendizagem (quiz, flashcards, simulador, debate)',
      'Chatbot IA por driver com protocolo anti-alucinação',
      'Métricas de adoção, transferência e engajamento',
    ],
  },
  {
    id: 5,
    exigencia: 'NR-1',
    titulo: 'Acompanhamento e Revisão',
    subtitulo: 'Relatórios trimestrais e catálogo documental',
    motorNome: 'Motor Governar',
    motorSlug: 'governar',
    icon: 'FileCheck',
    color: 'text-orange-400',
    bgColor: 'bg-orange-500/10',
    borderColor: 'border-orange-500/30',
    comoAtende: 'A NR-1 exige acompanhamento, revisão e documentação do processo de gerenciamento de riscos. O motor Governar gera relatórios trimestrais completos, catálogo de evidências, matriz de pendências e planejamento do próximo ciclo — garantindo prontidão documental permanente.',
    funcionalidades: [
      'Relatórios trimestrais com 12 seções (Q1→Q4)',
      'Checklist NR-1/GRO/PGR com status de conformidade',
      'Catálogo de evidências documentais auditáveis',
      'Comparativo baseline vs pós-intervenção',
      'Ciclo contínuo de re-medição e melhoria',
    ],
  },
];

export const TRANSPARENCY_NOTE = 'O PulsoLab não garante conformidade automática. Entregamos prontidão documental, governança, rastreabilidade e suporte à decisão que fortalece sua defensabilidade técnica.';

// Operational Journey (Jornada Operacional)
export interface JourneyActor {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
}

export const JOURNEY_ACTORS: JourneyActor[] = [
  { id: 'rh', name: 'RH / Bem-Estar', description: 'Administrador da plataforma e do ciclo completo', icon: 'Building2', color: 'text-amber-400' },
  { id: 'gestor', name: 'Gestor de Equipe', description: 'Líder que analisa dados e implementa ações', icon: 'UserCog', color: 'text-sky-400' },
  { id: 'colaborador', name: 'Colaborador', description: 'Respondente da pesquisa e beneficiário', icon: 'User', color: 'text-emerald-400' },
  { id: 'consultor', name: 'Consultor SST', description: 'Especialista em governança e compliance', icon: 'Shield', color: 'text-violet-400' },
];

export interface JourneyPhase {
  id: number;
  name: string;
  motorTag: string;
  motorColor: string;
  stepsCount: number;
  steps: string[];
  linkLabel: string;
}

export const JOURNEY_PHASES: JourneyPhase[] = [
  {
    id: 1,
    name: 'Preparação',
    motorTag: 'Governar',
    motorColor: 'bg-orange-500/20 text-orange-400',
    stepsCount: 5,
    steps: [
      'Contratação do plano SaaS e onboarding na plataforma',
      'Cadastro da organização, unidades e segmentos',
      'Definição da célula mínima de agregação (N≥5) e parâmetros de proteção contra reidentificação',
      'Comunicação institucional pré-pesquisa (modelo disponível)',
      'Alinhamento com CIPA e jurídico sobre LGPD',
    ],
    linkLabel: 'Ir para Governar',
  },
  {
    id: 2,
    name: 'Mensurar',
    motorTag: 'Mensurar',
    motorColor: 'bg-amber-500/20 text-amber-400',
    stepsCount: 5,
    steps: [
      'Criação da campanha COPSOQ II com datas e metas',
      'Envio de convites com link único por token',
      'Monitoramento de taxa de resposta em tempo real',
      'Envio de lembretes automáticos (sem pressão)',
      'Encerramento e congelamento do lote de dados',
    ],
    linkLabel: 'Ir para Mensurar',
  },
  {
    id: 3,
    name: 'Entender',
    motorTag: 'Entender',
    motorColor: 'bg-sky-500/20 text-sky-400',
    stepsCount: 5,
    steps: [
      'Análise do dashboard com 8 domínios e 26 subescalas COPSOQ II',
      'Identificação de zonas críticas e dimensões favoráveis',
      'Drill-down por unidade organizacional',
      'Comparação com benchmarks do setor',
      'Geração do relatório executivo para diretoria',
    ],
    linkLabel: 'Ir para Entender',
  },
  {
    id: 4,
    name: 'Transformar',
    motorTag: 'Transformar',
    motorColor: 'bg-emerald-500/20 text-emerald-400',
    stepsCount: 5,
    steps: [
      'Priorização de intervenções pelo ILI (Intervention Lever Index)',
      'Designação de responsáveis e prazos',
      'Acompanhamento do backlog de intervenções',
      'Upload de evidências de execução',
      'Validação de KPIs de processo e resultado',
    ],
    linkLabel: 'Ir para Transformar',
  },
  {
    id: 5,
    name: 'Educar',
    motorTag: 'Educar',
    motorColor: 'bg-violet-500/20 text-violet-400',
    stepsCount: 4,
    steps: [
      'Ativação das trilhas de aprendizagem para gestores',
      'Monitoramento de engajamento e progresso',
      'Disponibilização de cursos de bem-estar para colaboradores',
      'Análise de XP e badges por equipe',
    ],
    linkLabel: 'Ir para Educar',
  },
  {
    id: 6,
    name: 'Governar',
    motorTag: 'Governar',
    motorColor: 'bg-orange-500/20 text-orange-400',
    stepsCount: 5,
    steps: [
      'Geração do relatório NR-1 / GRO / PGR',
      'Validação do checklist de conformidade',
      'Montagem do catálogo documental',
      'Planejamento do próximo ciclo (Q2)',
      'Re-medição para evolução temporal',
    ],
    linkLabel: 'Ir para Governar',
  },
];

export const NR1_FUNDAMENTATION = 'Este roadmap segue a lógica do GRO (Gerenciamento de Riscos Ocupacionais): identificação de perigos → avaliação de riscos → classificação → plano de ação → acompanhamento → revisão. A plataforma automatiza cada etapa com rastreabilidade auditável, garantindo defensabilidade técnica conforme os itens 1.5.3 a 1.5.6 da NR-1.';
