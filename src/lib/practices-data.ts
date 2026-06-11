// ============================================
// CATÁLOGO DE PRÁTICAS - 12 MÓDULOS PERMA+V
// Rede do Bem-Estar — Missão Escola Viva
// ============================================

export type PermaFactor = 'P' | 'E' | 'R' | 'M' | 'A' | 'V';
export type PracticeDifficulty = 'EASY' | 'MEDIUM' | 'HARD';

export interface Practice {
  id: string;
  moduleId: string;
  title: string;
  description: string;
  instructions: string[];
  duration: string; // e.g. "5 min", "15 min"
  permaFactor: PermaFactor;
  difficulty: PracticeDifficulty;
  xpReward: number;
  evidenceType: 'reflection' | 'checklist' | 'photo' | 'text';
  evidencePrompt: string;
  icon: string;
  tags: string[];
  weekSuggested?: number; // 1-10
  /**
   * Citação científica obrigatória (autor + ano). Toda prática declara a
   * evidência que a fundamenta — contrato Ciência da Felicidade [FELICIDADE-001].
   * Tornado obrigatório em 2026-06-11: o tipo agora força cobertura, e o
   * teste practices-science valida que a citação é real (padrão autor+ano).
   */
  scienceNote: string;
}

export interface PracticeModule {
  id: string;
  name: string;
  shortName: string;
  description: string;
  permaFactor: PermaFactor;
  icon: string;
  color: string; // semantic token reference
  practices: Practice[];
}

// ============================================
// 12 MÓDULOS COM 30+ PRÁTICAS
// ============================================

export const PRACTICE_MODULES: PracticeModule[] = [
  // ── MÓDULO 1: EMOÇÕES POSITIVAS (P) ──
  {
    id: 'mod-emocoes',
    name: 'Emoções Positivas',
    shortName: 'Emoções',
    description: 'Cultive alegria, gratidão e esperança no dia-a-dia escolar.',
    permaFactor: 'P',
    icon: 'Smile',
    color: 'perma-p',
    practices: [
      {
        id: 'p-gratidao-3',
        moduleId: 'mod-emocoes',
        title: '3 Gratidões do Dia',
        description: 'Registre 3 coisas pelas quais você é grato hoje. A gratidão ativa o circuito de recompensa cerebral.',
        instructions: [
          'Pare por 2 minutos e respire fundo 3 vezes.',
          'Pense em 3 coisas boas que aconteceram hoje, por menores que sejam.',
          'Escreva cada uma com detalhes: o que aconteceu, como se sentiu.',
          'Releia e sinta a gratidão novamente.'
        ],
        duration: '5 min',
        permaFactor: 'P',
        difficulty: 'EASY',
        xpReward: 80,
        evidenceType: 'text',
        evidencePrompt: 'Escreva suas 3 gratidões do dia:',
        icon: 'Heart',
        tags: ['gratidão', 'reflexão', 'diário'],
        weekSuggested: 1,
        scienceNote: 'Emmons & McCullough (2003) demonstraram que a prática de gratidão aumenta o bem-estar em 25%.'
      },
      {
        id: 'p-saborear',
        moduleId: 'mod-emocoes',
        title: 'Saborear o Momento',
        description: 'Pratique o "savoring" — a arte de prolongar experiências positivas conscientemente.',
        instructions: [
          'Escolha um momento agradável do dia (uma refeição, conversa, paisagem).',
          'Foque todos os sentidos nesse momento por 2 minutos.',
          'Mentalize os detalhes: cores, sons, sensações, emoções.',
          'Compartilhe essa experiência com alguém.'
        ],
        duration: '5 min',
        permaFactor: 'P',
        difficulty: 'EASY',
        xpReward: 80,
        evidenceType: 'reflection',
        evidencePrompt: 'Descreva o momento que você saboreou hoje:',
        icon: 'Sun',
        tags: ['savoring', 'mindfulness', 'presença'],
        weekSuggested: 2,
        scienceNote: 'Fred Bryant (2003) mostrou que saborear experiências positivas amplifica a felicidade de forma duradoura.'
      },
      {
        id: 'p-atos-gentileza',
        moduleId: 'mod-emocoes',
        title: 'Atos Aleatórios de Gentileza',
        description: 'Realize 3 atos de gentileza inesperados hoje. A bondade gera ondas de positividade.',
        instructions: [
          'Planeje 3 pequenos atos de gentileza para hoje.',
          'Podem ser simples: segurar a porta, elogiar, ajudar com material.',
          'Realize cada ato de forma genuína, sem esperar nada em troca.',
          'No final do dia, registre como cada ato fez VOCÊ se sentir.'
        ],
        duration: '10 min',
        permaFactor: 'P',
        difficulty: 'MEDIUM',
        xpReward: 120,
        evidenceType: 'checklist',
        evidencePrompt: 'Descreva os 3 atos de gentileza que realizou:',
        icon: 'Handshake',
        tags: ['gentileza', 'altruísmo', 'conexão'],
        weekSuggested: 3,
        scienceNote: 'Lyubomirsky (2005): praticar atos de gentileza aumenta significativamente o bem-estar subjetivo.'
      },
    ],
  },

  // ── MÓDULO 2: ENGAJAMENTO / FLOW (E) ──
  {
    id: 'mod-engajamento',
    name: 'Engajamento & Flow',
    shortName: 'Flow',
    description: 'Descubra e cultive estados de fluxo — imersão total no que faz.',
    permaFactor: 'E',
    icon: 'Zap',
    color: 'perma-e',
    practices: [
      {
        id: 'e-flow-map',
        moduleId: 'mod-engajamento',
        title: 'Mapa do Meu Flow',
        description: 'Identifique as atividades que mais te colocam em estado de fluxo.',
        instructions: [
          'Liste 5 atividades que faz na escola ou em casa.',
          'Para cada uma, avalie de 1 a 5: nível de concentração e prazer.',
          'Identifique as que pontuaram 4+ em ambos — essas são suas atividades de flow.',
          'Planeje fazer pelo menos 1 atividade de flow amanhã.'
        ],
        duration: '10 min',
        permaFactor: 'E',
        difficulty: 'EASY',
        xpReward: 100,
        evidenceType: 'text',
        evidencePrompt: 'Liste suas atividades de flow e os scores:',
        icon: 'Target',
        tags: ['flow', 'autoconhecimento', 'forças'],
        weekSuggested: 2,
        scienceNote: 'Csikszentmihalyi (1990): o estado de flow é o pico do engajamento humano.'
      },
      {
        id: 'e-pomodoro-flow',
        moduleId: 'mod-engajamento',
        title: 'Pomodoro de Flow',
        description: 'Use a técnica Pomodoro adaptada para maximizar o estado de fluxo nos estudos.',
        instructions: [
          'Escolha uma tarefa desafiadora mas possível.',
          'Configure um timer de 25 minutos.',
          'Elimine distrações: celular no silencioso, aba única.',
          'Trabalhe com foco total. Após o timer, descanse 5 min.',
          'Avalie: De 1 a 5, quão "dentro" da tarefa você ficou?'
        ],
        duration: '30 min',
        permaFactor: 'E',
        difficulty: 'MEDIUM',
        xpReward: 150,
        evidenceType: 'reflection',
        evidencePrompt: 'Qual tarefa fez? Qual seu nível de flow (1-5)?',
        icon: 'Timer',
        tags: ['pomodoro', 'foco', 'produtividade'],
        weekSuggested: 4,
        scienceNote: 'A eliminação de distrações é pré-requisito para o flow (Csikszentmihalyi, 1997).'
      },
    ],
  },

  // ── MÓDULO 3: RELACIONAMENTOS (R) ──
  {
    id: 'mod-relacoes',
    name: 'Relacionamentos Positivos',
    shortName: 'Relações',
    description: 'Fortaleça vínculos e construa uma rede de apoio genuína.',
    permaFactor: 'R',
    icon: 'Users',
    color: 'perma-r',
    practices: [
      {
        id: 'r-escuta-ativa',
        moduleId: 'mod-relacoes',
        title: 'Escuta Ativa Profunda',
        description: 'Pratique escuta ativa com um colega — sem interromper, sem julgar.',
        instructions: [
          'Convide um colega para conversar por 5 minutos.',
          'Enquanto ele fala, apenas ESCUTE — sem interromper.',
          'Faça contato visual, acene, mostre que está presente.',
          'Quando terminar, resuma o que entendeu e pergunte se está certo.',
          'Troque os papéis.'
        ],
        duration: '15 min',
        permaFactor: 'R',
        difficulty: 'MEDIUM',
        xpReward: 120,
        evidenceType: 'reflection',
        evidencePrompt: 'Como foi a experiência de escuta ativa? O que aprendeu?',
        icon: 'Ear',
        tags: ['escuta', 'empatia', 'comunicação'],
        weekSuggested: 3,
        scienceNote: 'Reis et al. (2010): respostas ativas e construtivas fortalecem significativamente os relacionamentos.'
      },
      {
        id: 'r-carta-apreciacao',
        moduleId: 'mod-relacoes',
        title: 'Carta de Apreciação',
        description: 'Escreva uma carta de gratidão para alguém importante na sua vida.',
        instructions: [
          'Pense em alguém que impactou positivamente sua vida.',
          'Escreva uma carta detalhando por que é grato(a) a essa pessoa.',
          'Seja específico: mencione momentos, qualidades, impacto.',
          'Se possível, entregue a carta pessoalmente e leia em voz alta.'
        ],
        duration: '20 min',
        permaFactor: 'R',
        difficulty: 'HARD',
        xpReward: 200,
        evidenceType: 'text',
        evidencePrompt: 'Escreva o rascunho da sua carta de apreciação:',
        icon: 'Mail',
        tags: ['gratidão', 'carta', 'relacionamento'],
        weekSuggested: 5,
        scienceNote: 'Seligman (2005): a visita de gratidão é uma das intervenções mais poderosas da psicologia positiva.'
      },
    ],
  },

  // ── MÓDULO 4: SIGNIFICADO / PROPÓSITO (M) ──
  {
    id: 'mod-significado',
    name: 'Significado & Propósito',
    shortName: 'Propósito',
    description: 'Conecte-se com algo maior que você — descubra seu porquê.',
    permaFactor: 'M',
    icon: 'Compass',
    color: 'perma-m',
    practices: [
      {
        id: 'm-ikigai',
        moduleId: 'mod-significado',
        title: 'Meu Ikigai Escolar',
        description: 'Encontre a interseção entre o que ama, o que faz bem, o que o mundo precisa e o que pode oferecer.',
        instructions: [
          'Desenhe 4 círculos sobrepostos (tipo diagrama de Venn).',
          'Preencha: O que amo | O que faço bem | O que o mundo precisa | O que posso oferecer à escola.',
          'Identifique as interseções.',
          'Escreva uma frase: "Meu propósito na escola é..."'
        ],
        duration: '15 min',
        permaFactor: 'M',
        difficulty: 'MEDIUM',
        xpReward: 150,
        evidenceType: 'text',
        evidencePrompt: 'Complete: "Meu propósito na escola é..."',
        icon: 'Sparkles',
        tags: ['ikigai', 'propósito', 'autoconhecimento'],
        weekSuggested: 4,
        scienceNote: 'Steger (2012): o significado na vida é preditor de bem-estar psicológico e resiliência.'
      },
      {
        id: 'm-legado',
        moduleId: 'mod-significado',
        title: 'Meu Legado na Escola',
        description: 'Reflita sobre qual marca positiva você quer deixar na escola.',
        instructions: [
          'Imagine que é o último dia de aula do ano.',
          'O que seus colegas diriam sobre você? E seus professores?',
          'Escreva 3 coisas que gostaria que lembrassem sobre você.',
          'Escolha 1 ação concreta para começar a construir esse legado essa semana.'
        ],
        duration: '10 min',
        permaFactor: 'M',
        difficulty: 'MEDIUM',
        xpReward: 130,
        evidenceType: 'reflection',
        evidencePrompt: 'Qual legado quer deixar e que ação vai tomar?',
        icon: 'Flag',
        tags: ['legado', 'propósito', 'visão'],
        weekSuggested: 6,
        scienceNote: 'Grant & Wade-Benzoni (2009): a consciência do próprio legado fortalece a motivação prosocial e o senso de propósito no trabalho.'
      },
    ],
  },

  // ── MÓDULO 5: REALIZAÇÃO (A) ──
  {
    id: 'mod-realizacao',
    name: 'Realização & Metas',
    shortName: 'Metas',
    description: 'Defina metas, celebre conquistas e desenvolva mentalidade de crescimento.',
    permaFactor: 'A',
    icon: 'Trophy',
    color: 'perma-a',
    practices: [
      {
        id: 'a-smart-semanal',
        moduleId: 'mod-realizacao',
        title: 'Meta SMART da Semana',
        description: 'Defina uma meta Específica, Mensurável, Atingível, Relevante e Temporal.',
        instructions: [
          'Escolha 1 objetivo para esta semana.',
          'Torne-o SMART: Específico (o quê), Mensurável (quanto), Atingível (é possível?), Relevante (por quê importa), Temporal (até quando).',
          'Escreva a meta completa.',
          'Divida em 3 micro-passos diários.',
          'Revisit no final da semana.'
        ],
        duration: '10 min',
        permaFactor: 'A',
        difficulty: 'EASY',
        xpReward: 100,
        evidenceType: 'text',
        evidencePrompt: 'Qual sua meta SMART da semana e os 3 micro-passos?',
        icon: 'Target',
        tags: ['metas', 'SMART', 'planejamento'],
        weekSuggested: 1,
        scienceNote: 'Locke & Latham (2002): metas específicas e desafiadoras aumentam performance em 20-25%.'
      },
      {
        id: 'a-vitorias-diarias',
        moduleId: 'mod-realizacao',
        title: 'Diário de 3 Vitórias',
        description: 'Registre 3 pequenas vitórias do dia — celebrar progressos ativa a dopamina.',
        instructions: [
          'No final do dia, pare e reflita.',
          'Identifique 3 coisas que conseguiu fazer hoje — por menores que sejam.',
          'Escreva cada uma celebrando o esforço, não só o resultado.',
          'Dê a si mesmo um "parabéns mental" por cada uma.'
        ],
        duration: '5 min',
        permaFactor: 'A',
        difficulty: 'EASY',
        xpReward: 80,
        evidenceType: 'text',
        evidencePrompt: 'Quais foram suas 3 vitórias de hoje?',
        icon: 'Star',
        tags: ['vitórias', 'celebração', 'progresso'],
        weekSuggested: 2,
        scienceNote: 'Amabile & Kramer (2011): o "princípio do progresso" — registrar pequenas vitórias diárias é o maior motivador do desempenho e do bem-estar.'
      },
    ],
  },

  // ── MÓDULO 6: VITALIDADE (V) ──
  {
    id: 'mod-vitalidade',
    name: 'Vitalidade & Corpo',
    shortName: 'Vitalidade',
    description: 'Cuide do corpo para nutrir a mente — sono, movimento e respiração.',
    permaFactor: 'V',
    icon: 'Activity',
    color: 'perma-v',
    practices: [
      {
        id: 'v-respiracao-478',
        moduleId: 'mod-vitalidade',
        title: 'Respiração 4-7-8',
        description: 'Técnica de respiração que ativa o sistema nervoso parassimpático e reduz ansiedade.',
        instructions: [
          'Sente-se confortavelmente com a coluna ereta.',
          'Inspire pelo nariz contando até 4.',
          'Segure a respiração contando até 7.',
          'Expire pela boca contando até 8.',
          'Repita o ciclo 4 vezes.',
          'Observe como se sente depois.'
        ],
        duration: '3 min',
        permaFactor: 'V',
        difficulty: 'EASY',
        xpReward: 60,
        evidenceType: 'reflection',
        evidencePrompt: 'Como se sentiu antes e depois da respiração?',
        icon: 'Wind',
        tags: ['respiração', 'calma', 'ansiedade'],
        weekSuggested: 1,
        scienceNote: 'A respiração 4-7-8 reduz cortisol e ativa o nervo vago (Weil, 2015).'
      },
      {
        id: 'v-pausa-ativa',
        moduleId: 'mod-vitalidade',
        title: 'Pausa Ativa de 5 Minutos',
        description: 'Micro-exercícios para reativar corpo e mente durante as aulas.',
        instructions: [
          '1 min: Espreguice como um gato — estique todos os membros.',
          '1 min: 10 agachamentos suaves.',
          '1 min: Gire os ombros para frente e para trás.',
          '1 min: Equilibre-se em um pé só (30s cada).',
          '1 min: Respiração profunda com os olhos fechados.'
        ],
        duration: '5 min',
        permaFactor: 'V',
        difficulty: 'EASY',
        xpReward: 70,
        evidenceType: 'checklist',
        evidencePrompt: 'Marque os exercícios que completou:',
        icon: 'Dumbbell',
        tags: ['movimento', 'pausa', 'energia'],
        weekSuggested: 1,
        scienceNote: 'Albulescu et al. (2022): meta-análise mostra que micro-pausas restauram energia e reduzem a fadiga ao longo do expediente.'
      },
      {
        id: 'v-higiene-sono',
        moduleId: 'mod-vitalidade',
        title: 'Check-up do Sono',
        description: 'Avalie e melhore seus hábitos de sono com este protocolo simples.',
        instructions: [
          'Anote a que horas dormiu e acordou nos últimos 3 dias.',
          'Avalie a qualidade (1-5) de cada noite.',
          'Identifique padrões: tela antes de dormir? Cafeína? Horário irregular?',
          'Escolha 1 hábito para melhorar esta semana.',
          'Registre o resultado após 3 dias.'
        ],
        duration: '10 min',
        permaFactor: 'V',
        difficulty: 'MEDIUM',
        xpReward: 120,
        evidenceType: 'text',
        evidencePrompt: 'Quais padrões identificou e qual hábito vai melhorar?',
        icon: 'Moon',
        tags: ['sono', 'saúde', 'hábitos'],
        weekSuggested: 3,
        scienceNote: 'Walker (2017): sono de qualidade é o pilar nº1 da saúde mental e cognitiva.'
      },
    ],
  },

  // ── MÓDULO 7: MINDFULNESS ──
  {
    id: 'mod-mindfulness',
    name: 'Mindfulness & Presença',
    shortName: 'Mindfulness',
    description: 'Treine a atenção plena para reduzir estresse e aumentar clareza mental.',
    permaFactor: 'P',
    icon: 'Eye',
    color: 'perma-p',
    practices: [
      {
        id: 'mind-body-scan',
        moduleId: 'mod-mindfulness',
        title: 'Body Scan de 5 Minutos',
        description: 'Escaneie seu corpo da cabeça aos pés, notando sensações sem julgamento.',
        instructions: [
          'Sente-se ou deite confortavelmente. Feche os olhos.',
          'Comece pelo topo da cabeça. Note qualquer sensação.',
          'Desça lentamente: rosto, pescoço, ombros, braços, mãos.',
          'Continue: peito, abdômen, quadris, pernas, pés.',
          'Se encontrar tensão, respire para essa região.',
          'Abra os olhos lentamente.'
        ],
        duration: '5 min',
        permaFactor: 'P',
        difficulty: 'EASY',
        xpReward: 80,
        evidenceType: 'reflection',
        evidencePrompt: 'Onde encontrou mais tensão? Como se sentiu depois?',
        icon: 'Scan',
        tags: ['mindfulness', 'body scan', 'relaxamento'],
        weekSuggested: 2,
        scienceNote: 'Kabat-Zinn (1990): mindfulness reduz sintomas de ansiedade e depressão em 40-60%.'
      },
    ],
  },

  // ── MÓDULO 8: FORÇAS DE CARÁTER ──
  {
    id: 'mod-forcas',
    name: 'Forças de Caráter',
    shortName: 'Forças',
    description: 'Descubra e use suas forças pessoais para florescer.',
    permaFactor: 'E',
    icon: 'Shield',
    color: 'perma-e',
    practices: [
      {
        id: 'f-top5-forcas',
        moduleId: 'mod-forcas',
        title: 'Minhas Top 5 Forças',
        description: 'Identifique suas 5 forças de caráter principais e planeje usá-las mais.',
        instructions: [
          'Reflita: Em que atividades você se sente mais energizado e natural?',
          'Revise a lista das 24 Forças VIA (Criatividade, Curiosidade, Coragem, Bondade, etc.).',
          'Escolha suas Top 5.',
          'Para cada uma, escreva um exemplo recente de quando a usou.',
          'Planeje usar 1 força de forma nova amanhã.'
        ],
        duration: '15 min',
        permaFactor: 'E',
        difficulty: 'MEDIUM',
        xpReward: 150,
        evidenceType: 'text',
        evidencePrompt: 'Liste suas Top 5 forças e como usará 1 delas amanhã:',
        icon: 'Gem',
        tags: ['VIA', 'forças', 'autoconhecimento'],
        weekSuggested: 3,
        scienceNote: 'Peterson & Seligman (2004): usar forças de caráter aumenta engajamento e satisfação com a vida.'
      },
    ],
  },

  // ── MÓDULO 9: RESILIÊNCIA ──
  {
    id: 'mod-resiliencia',
    name: 'Resiliência & Grit',
    shortName: 'Resiliência',
    description: 'Desenvolva a capacidade de se recuperar de adversidades e persistir.',
    permaFactor: 'A',
    icon: 'Mountain',
    color: 'perma-a',
    practices: [
      {
        id: 'res-reframe',
        moduleId: 'mod-resiliencia',
        title: 'Reenquadramento Cognitivo',
        description: 'Transforme pensamentos negativos em perspectivas mais equilibradas.',
        instructions: [
          'Identifique um pensamento negativo recorrente (ex: "Não sou bom nisso").',
          'Questione: Isso é 100% verdade? Que evidências tenho contra?',
          'Crie uma versão mais equilibrada (ex: "Estou aprendendo e posso melhorar").',
          'Escreva a versão antiga e a nova lado a lado.',
          'Pratique usar a nova versão durante o dia.'
        ],
        duration: '10 min',
        permaFactor: 'A',
        difficulty: 'MEDIUM',
        xpReward: 130,
        evidenceType: 'text',
        evidencePrompt: 'Pensamento original vs. reenquadrado:',
        icon: 'RefreshCcw',
        tags: ['cognitivo', 'resiliência', 'pensamento'],
        weekSuggested: 5,
        scienceNote: 'Beck (1979) e Seligman (2006): reenquadramento é base da terapia cognitiva e do otimismo aprendido.'
      },
    ],
  },

  // ── MÓDULO 10: CRIATIVIDADE ──
  {
    id: 'mod-criatividade',
    name: 'Criatividade & Inovação',
    shortName: 'Criatividade',
    description: 'Libere sua criatividade para resolver problemas e criar soluções.',
    permaFactor: 'E',
    icon: 'Lightbulb',
    color: 'perma-e',
    practices: [
      {
        id: 'c-brainstorm-maluco',
        moduleId: 'mod-criatividade',
        title: 'Brainstorm das Ideias Malucas',
        description: 'Gere 10 ideias em 5 minutos — quanto mais malucas, melhor!',
        instructions: [
          'Escolha um problema ou desafio real da escola.',
          'Configure um timer de 5 minutos.',
          'Escreva 10+ ideias — SEM FILTRAR. Quantidade > Qualidade.',
          'Inclua ideias absurdas, impossíveis, engraçadas.',
          'Revise: alguma ideia "maluca" tem um núcleo útil?'
        ],
        duration: '10 min',
        permaFactor: 'E',
        difficulty: 'EASY',
        xpReward: 100,
        evidenceType: 'text',
        evidencePrompt: 'Qual o desafio escolhido? Liste suas 10 ideias:',
        icon: 'Sparkles',
        tags: ['brainstorm', 'criatividade', 'inovação'],
        weekSuggested: 6,
        scienceNote: 'Osborn (1953): separar geração de avaliação de ideias aumenta criatividade em 3x.'
      },
    ],
  },

  // ── MÓDULO 11: EMPATIA & COMPAIXÃO ──
  {
    id: 'mod-empatia',
    name: 'Empatia & Compaixão',
    shortName: 'Empatia',
    description: 'Desenvolva empatia genuína e compaixão por si e pelos outros.',
    permaFactor: 'R',
    icon: 'HeartHandshake',
    color: 'perma-r',
    practices: [
      {
        id: 'emp-loving-kindness',
        moduleId: 'mod-empatia',
        title: 'Meditação Loving-Kindness',
        description: 'Envie desejos de bem-estar para si, para alguém querido e para alguém difícil.',
        instructions: [
          'Sente-se confortavelmente. Feche os olhos.',
          'Repita mentalmente para SI: "Que eu seja feliz. Que eu esteja em paz. Que eu esteja bem."',
          'Agora pense em alguém que AMA e repita os desejos para essa pessoa.',
          'Agora pense em alguém NEUTRO (porteiro, vendedor) e faça o mesmo.',
          'Por fim, pense em alguém DIFÍCIL e tente enviar os mesmos desejos.',
          'Observe como se sente.'
        ],
        duration: '10 min',
        permaFactor: 'R',
        difficulty: 'HARD',
        xpReward: 180,
        evidenceType: 'reflection',
        evidencePrompt: 'Como foi a experiência? Alguma pessoa foi mais difícil?',
        icon: 'Heart',
        tags: ['meditação', 'compaixão', 'loving-kindness'],
        weekSuggested: 7,
        scienceNote: 'Fredrickson (2008): loving-kindness gera espiral ascendente de emoções positivas e conexão social.'
      },
    ],
  },

  // ── MÓDULO 12: LIDERANÇA POSITIVA ──
  {
    id: 'mod-lideranca',
    name: 'Liderança Positiva',
    shortName: 'Liderança',
    description: 'Desenvolva liderança servidora — inspire pelo exemplo.',
    permaFactor: 'M',
    icon: 'Crown',
    color: 'perma-m',
    practices: [
      {
        id: 'lid-feedback-positivo',
        moduleId: 'mod-lideranca',
        title: 'Feedback Construtivo Positivo',
        description: 'Pratique dar feedback que reconhece e constrói.',
        instructions: [
          'Escolha 1 colega para dar feedback hoje.',
          'Use a fórmula: "Percebi que você [comportamento específico]. Isso [impacto positivo]. Parabéns!"',
          'Se houver algo a melhorar, use: "Uma sugestão para ficar ainda melhor: [sugestão específica]."',
          'Registre a reação da pessoa e como você se sentiu.'
        ],
        duration: '10 min',
        permaFactor: 'M',
        difficulty: 'MEDIUM',
        xpReward: 130,
        evidenceType: 'reflection',
        evidencePrompt: 'Qual feedback deu? Como a pessoa reagiu?',
        icon: 'MessageCircle',
        tags: ['feedback', 'liderança', 'comunicação'],
        weekSuggested: 8,
        scienceNote: 'Losada (2004): proporção ideal de feedback positivo/negativo é 3:1 para equipes de alta performance.'
      },
    ],
  },
];

// ============================================
// HELPERS
// ============================================

export function getAllPractices(): Practice[] {
  return PRACTICE_MODULES.flatMap(m => m.practices);
}

export function getPracticeById(id: string): Practice | undefined {
  return getAllPractices().find(p => p.id === id);
}

export function getModuleById(id: string): PracticeModule | undefined {
  return PRACTICE_MODULES.find(m => m.id === id);
}

export function getPracticesByFactor(factor: PermaFactor): Practice[] {
  return getAllPractices().filter(p => p.permaFactor === factor);
}

export function getPracticesByDifficulty(difficulty: PracticeDifficulty): Practice[] {
  return getAllPractices().filter(p => p.difficulty === difficulty);
}

export const DIFFICULTY_CONFIG: Record<PracticeDifficulty, { label: string; color: string; xpMultiplier: number }> = {
  EASY: { label: 'Fácil', color: 'text-green-400', xpMultiplier: 1 },
  MEDIUM: { label: 'Moderado', color: 'text-yellow-400', xpMultiplier: 1.5 },
  HARD: { label: 'Desafiador', color: 'text-red-400', xpMultiplier: 2 },
};

export const PERMA_FACTOR_CONFIG: Record<PermaFactor, { label: string; fullName: string; color: string }> = {
  P: { label: 'P', fullName: 'Emoções Positivas', color: 'text-[hsl(var(--perma-p))]' },
  E: { label: 'E', fullName: 'Engajamento', color: 'text-[hsl(var(--perma-e))]' },
  R: { label: 'R', fullName: 'Relacionamentos', color: 'text-[hsl(var(--perma-r))]' },
  M: { label: 'M', fullName: 'Significado', color: 'text-[hsl(var(--perma-m))]' },
  A: { label: 'A', fullName: 'Realização', color: 'text-[hsl(var(--perma-a))]' },
  V: { label: 'V', fullName: 'Vitalidade', color: 'text-[hsl(var(--perma-v))]' },
};
