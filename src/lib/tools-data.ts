// ============================================
// FERRAMENTAS PERMA - COMPLETE TOOL DATA
// Interactive tools based on PERMA+V framework
// ============================================

export type ToolCategory = 'JOURNALING' | 'ASSESSMENT' | 'EXERCISE' | 'MEDITATION' | 'PLANNING' | 'REFLECTION';

export interface ToolStep {
  id: string;
  title: string;
  instruction: string;
  inputType: 'TEXT' | 'TEXTAREA' | 'SLIDER' | 'MULTI_SELECT' | 'SINGLE_SELECT' | 'RATING' | 'CHECKBOX_LIST';
  placeholder?: string;
  options?: string[];
  min?: number;
  max?: number;
  required?: boolean;
}

export interface ToolData {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  longDescription: string;
  permaFactor: 'P' | 'E' | 'R' | 'M' | 'A' | 'V';
  category: ToolCategory;
  duration: string;
  xpReward: number;
  icon: string;
  gradient: string;
  isNew?: boolean;
  isPremium?: boolean;
  steps: ToolStep[];
  benefits: string[];
  scienceNote: string;
  frequencyRecommendation: string;
}

// ============================================
// POSITIVE EMOTIONS (P) TOOLS
// ============================================

const GRATITUDE_JOURNAL: ToolData = {
  id: 'gratitude-journal',
  title: 'Diário de Gratidão',
  subtitle: 'O superpoder da apreciação',
  description: 'Registre 3 coisas boas do seu dia e fortaleça sua positividade.',
  longDescription: 'A prática diária de gratidão é uma das intervenções mais estudadas da psicologia positiva. Robert Emmons descobriu que apenas 3 semanas de prática aumentam a felicidade em 25%.',
  permaFactor: 'P',
  category: 'JOURNALING',
  duration: '5 min',
  xpReward: 50,
  icon: 'Heart',
  gradient: 'from-yellow-500 to-amber-600',
  benefits: [
    'Aumenta a felicidade em até 25%',
    'Melhora a qualidade do sono',
    'Fortalece o sistema imunológico',
    'Reduz sintomas de depressão'
  ],
  scienceNote: 'Estudos de Robert Emmons mostram que pessoas que praticam gratidão regularmente têm 25% mais felicidade, dormem melhor e são mais otimistas sobre o futuro.',
  frequencyRecommendation: 'Diariamente, preferencialmente antes de dormir',
  steps: [
    {
      id: 'grat-1',
      title: 'Primeira coisa boa',
      instruction: 'Qual foi a primeira coisa boa que aconteceu hoje? Pode ser pequena!',
      inputType: 'TEXTAREA',
      placeholder: 'Ex: Tomei um café delicioso pela manhã...',
      required: true
    },
    {
      id: 'grat-2',
      title: 'Segunda coisa boa',
      instruction: 'O que mais trouxe um sorriso ao seu rosto hoje?',
      inputType: 'TEXTAREA',
      placeholder: 'Ex: Recebi uma mensagem carinhosa de um amigo...',
      required: true
    },
    {
      id: 'grat-3',
      title: 'Terceira coisa boa',
      instruction: 'Pense em mais um momento positivo do seu dia.',
      inputType: 'TEXTAREA',
      placeholder: 'Ex: Vi um pôr do sol lindo voltando para casa...',
      required: true
    },
    {
      id: 'grat-4',
      title: 'Por quê aconteceu?',
      instruction: 'Escolha uma das coisas boas e reflita: por que isso aconteceu?',
      inputType: 'TEXTAREA',
      placeholder: 'Isso aconteceu porque...',
      required: false
    },
    {
      id: 'grat-5',
      title: 'Como você se sente?',
      instruction: 'Ao refletir sobre essas coisas boas, como está seu humor agora?',
      inputType: 'SLIDER',
      min: 1,
      max: 10,
      required: true
    }
  ]
};

const SAVORING_PRACTICE: ToolData = {
  id: 'savoring-practice',
  title: 'Prática de Savoring',
  subtitle: 'Amplifique seus momentos bons',
  description: 'Aprenda a extrair mais felicidade de cada experiência positiva.',
  longDescription: 'Savoring é a capacidade de gerar, intensificar e prolongar o prazer de experiências positivas. Fred Bryant demonstrou que essa habilidade pode ser treinada.',
  permaFactor: 'P',
  category: 'EXERCISE',
  duration: '8 min',
  xpReward: 65,
  icon: 'Sparkles',
  gradient: 'from-amber-500 to-yellow-400',
  isNew: true,
  benefits: [
    'Aumenta a duração das emoções positivas',
    'Cria memórias mais fortes',
    'Desenvolve presença no momento',
    'Combate a adaptação hedônica'
  ],
  scienceNote: 'Fred Bryant da Loyola University demonstrou que pessoas com alta capacidade de savoring têm níveis mais elevados de felicidade e satisfação com a vida.',
  frequencyRecommendation: '3-4 vezes por semana',
  steps: [
    {
      id: 'sav-1',
      title: 'Escolha um momento',
      instruction: 'Pense em um momento positivo recente (últimas 48h). O que aconteceu?',
      inputType: 'TEXTAREA',
      placeholder: 'Descreva o momento...',
      required: true
    },
    {
      id: 'sav-2',
      title: 'Detalhes visuais',
      instruction: 'Feche os olhos e visualize. O que você VIA nesse momento?',
      inputType: 'TEXTAREA',
      placeholder: 'Cores, formas, pessoas, ambiente...',
      required: true
    },
    {
      id: 'sav-3',
      title: 'Sons e sensações',
      instruction: 'Quais sons você ouvia? O que sentia no corpo?',
      inputType: 'TEXTAREA',
      placeholder: 'Sons, música, temperatura, sensações físicas...',
      required: true
    },
    {
      id: 'sav-4',
      title: 'Técnicas de amplificação',
      instruction: 'Quais técnicas você pode usar para amplificar esse momento?',
      inputType: 'CHECKBOX_LIST',
      options: [
        'Compartilhar com alguém',
        'Tirar uma foto mental',
        'Expressar fisicamente (sorrir)',
        'Agradecer por ter vivido isso',
        'Comparar com quando não tinha isso'
      ],
      required: true
    },
    {
      id: 'sav-5',
      title: 'Compromisso',
      instruction: 'Quando você praticará savoring novamente esta semana?',
      inputType: 'SINGLE_SELECT',
      options: ['Amanhã', 'Em 2 dias', 'No fim de semana', 'Próxima semana'],
      required: true
    }
  ]
};

const POSITIVITY_PORTFOLIO: ToolData = {
  id: 'positivity-portfolio',
  title: 'Portfólio de Positividade',
  subtitle: 'Seu baú de tesouros emocionais',
  description: 'Crie uma coleção de memórias, fotos e objetos que elevam seu humor.',
  longDescription: 'Um portfólio de positividade é uma coleção curada de itens que evocam emoções positivas. Pode incluir fotos, mensagens, conquistas, músicas e qualquer coisa que te faça sorrir.',
  permaFactor: 'P',
  category: 'REFLECTION',
  duration: '15 min',
  xpReward: 100,
  icon: 'FolderHeart',
  gradient: 'from-pink-500 to-rose-500',
  benefits: [
    'Cria um recurso de resiliência',
    'Facilita regulação emocional',
    'Fortalece memórias positivas',
    'Disponível em momentos difíceis'
  ],
  scienceNote: 'Pesquisas mostram que acessar memórias positivas ativa os mesmos circuitos de recompensa que vivê-las originalmente, funcionando como "banco emocional".',
  frequencyRecommendation: 'Adicionar itens semanalmente, acessar quando precisar',
  steps: [
    {
      id: 'port-1',
      title: 'Memória querida',
      instruction: 'Descreva uma memória especial que sempre te faz sorrir.',
      inputType: 'TEXTAREA',
      placeholder: 'Uma vez, quando eu era criança...',
      required: true
    },
    {
      id: 'port-2',
      title: 'Conquista orgulhosa',
      instruction: 'Qual conquista te enche de orgulho quando você lembra?',
      inputType: 'TEXTAREA',
      placeholder: 'Eu consegui...',
      required: true
    },
    {
      id: 'port-3',
      title: 'Pessoa especial',
      instruction: 'Quem é alguém que te faz sentir amado(a) e por quê?',
      inputType: 'TEXTAREA',
      placeholder: 'Essa pessoa é especial porque...',
      required: true
    },
    {
      id: 'port-4',
      title: 'Tipos de itens',
      instruction: 'Que tipos de itens você gostaria de adicionar ao seu portfólio?',
      inputType: 'CHECKBOX_LIST',
      options: [
        'Fotos de momentos felizes',
        'Mensagens carinhosas',
        'Certificados/conquistas',
        'Músicas que elevam',
        'Citações inspiradoras',
        'Objetos significativos'
      ],
      required: true
    },
    {
      id: 'port-5',
      title: 'Acesso de emergência',
      instruction: 'Em que situações você acessará seu portfólio?',
      inputType: 'CHECKBOX_LIST',
      options: [
        'Quando me sentir triste',
        'Quando estiver ansioso(a)',
        'Quando precisar de motivação',
        'Como ritual matinal',
        'Antes de dormir'
      ],
      required: true
    }
  ]
};

// ============================================
// ENGAGEMENT (E) TOOLS
// ============================================

const FLOW_FINDER: ToolData = {
  id: 'flow-finder',
  title: 'Detector de Flow',
  subtitle: 'Encontre suas experiências ótimas',
  description: 'Descubra quais atividades te colocam em estado de flow.',
  longDescription: 'O estado de flow é quando você está tão absorvido em uma atividade que perde a noção do tempo. Csikszentmihalyi descobriu que este é o estado de maior felicidade e performance.',
  permaFactor: 'E',
  category: 'ASSESSMENT',
  duration: '10 min',
  xpReward: 75,
  icon: 'Zap',
  gradient: 'from-orange-500 to-red-500',
  isNew: true,
  benefits: [
    'Identifica suas atividades ideais',
    'Aumenta engajamento diário',
    'Melhora performance',
    'Gera mais satisfação no trabalho/estudo'
  ],
  scienceNote: 'Mihaly Csikszentmihalyi passou décadas estudando o flow e descobriu que é o estado em que as pessoas se sentem mais vivas, produtivas e felizes.',
  frequencyRecommendation: 'Mensalmente para revisão',
  steps: [
    {
      id: 'flow-1',
      title: 'Perda de tempo',
      instruction: 'Liste 3 atividades em que você frequentemente perde a noção do tempo.',
      inputType: 'TEXTAREA',
      placeholder: '1. Quando estou...\n2. Quando faço...\n3. Quando pratico...',
      required: true
    },
    {
      id: 'flow-2',
      title: 'Desafio x Habilidade',
      instruction: 'Para sua atividade favorita, como é o equilíbrio desafio-habilidade?',
      inputType: 'SINGLE_SELECT',
      options: [
        'Muito fácil (tédio)',
        'Levemente fácil',
        'Equilibrado (flow!)',
        'Levemente difícil',
        'Muito difícil (ansiedade)'
      ],
      required: true
    },
    {
      id: 'flow-3',
      title: 'Características do flow',
      instruction: 'Quais dessas você experimenta durante suas atividades favoritas?',
      inputType: 'CHECKBOX_LIST',
      options: [
        'Perda da noção do tempo',
        'Concentração total',
        'Objetivos claros',
        'Feedback imediato',
        'Sensação de controle',
        'Perda da autoconsciência',
        'Fusão de ação e consciência'
      ],
      required: true
    },
    {
      id: 'flow-4',
      title: 'Frequência atual',
      instruction: 'Quantas vezes por semana você entra em flow?',
      inputType: 'SINGLE_SELECT',
      options: ['Nunca', '1-2 vezes', '3-4 vezes', '5+ vezes', 'Diariamente'],
      required: true
    },
    {
      id: 'flow-5',
      title: 'Plano de ação',
      instruction: 'Como você pode criar mais oportunidades de flow esta semana?',
      inputType: 'TEXTAREA',
      placeholder: 'Vou reservar tempo para... vou ajustar o desafio de... vou eliminar distrações quando...',
      required: true
    }
  ]
};

const STRENGTH_SPOTLIGHT: ToolData = {
  id: 'strength-spotlight',
  title: 'Holofote de Forças',
  subtitle: 'Use seus superpoderes diariamente',
  description: 'Identifique suas forças de caráter e aprenda a usá-las de novas formas.',
  longDescription: 'As 24 forças de caráter da VIA foram identificadas em estudos transculturais. Usar suas top forças de formas novas aumenta significativamente o bem-estar.',
  permaFactor: 'E',
  category: 'ASSESSMENT',
  duration: '12 min',
  xpReward: 90,
  icon: 'Lightbulb',
  gradient: 'from-amber-500 to-orange-500',
  benefits: [
    'Aumenta autoconhecimento',
    'Melhora performance autêntica',
    'Gera mais engajamento',
    'Fortalece identidade positiva'
  ],
  scienceNote: 'Usar suas forças de assinatura de formas novas por uma semana aumenta a felicidade e reduz sintomas depressivos por até 6 meses.',
  frequencyRecommendation: 'Semanalmente para novas aplicações',
  steps: [
    {
      id: 'str-1',
      title: 'Suas top forças',
      instruction: 'Quais você acredita serem suas 3 maiores forças?',
      inputType: 'CHECKBOX_LIST',
      options: [
        'Criatividade', 'Curiosidade', 'Mente aberta', 'Amor por aprender',
        'Sabedoria', 'Coragem', 'Perseverança', 'Autenticidade',
        'Entusiasmo', 'Amor', 'Bondade', 'Inteligência social',
        'Trabalho em equipe', 'Justiça', 'Liderança', 'Perdão',
        'Humildade', 'Prudência', 'Autocontrole', 'Apreciação da beleza',
        'Gratidão', 'Esperança', 'Humor', 'Espiritualidade'
      ],
      required: true
    },
    {
      id: 'str-2',
      title: 'Evidência',
      instruction: 'Pense em uma situação recente onde você usou sua força principal.',
      inputType: 'TEXTAREA',
      placeholder: 'Descreva a situação e como sua força apareceu...',
      required: true
    },
    {
      id: 'str-3',
      title: 'Uso no trabalho/escola',
      instruction: 'Como você pode usar sua força de forma nova no trabalho ou escola?',
      inputType: 'TEXTAREA',
      placeholder: 'Posso aplicar minha força de... fazendo...',
      required: true
    },
    {
      id: 'str-4',
      title: 'Uso nos relacionamentos',
      instruction: 'Como você pode usar sua força para melhorar um relacionamento?',
      inputType: 'TEXTAREA',
      placeholder: 'Com [pessoa], vou usar minha força de... para...',
      required: true
    },
    {
      id: 'str-5',
      title: 'Desafio da semana',
      instruction: 'Escolha uma forma específica de usar sua força esta semana.',
      inputType: 'TEXTAREA',
      placeholder: 'Esta semana, vou...',
      required: true
    }
  ]
};

// ============================================
// RELATIONSHIPS (R) TOOLS
// ============================================

const CONNECTION_RADAR: ToolData = {
  id: 'connection-radar',
  title: 'Radar de Conexões',
  subtitle: 'Mapeie sua rede de apoio',
  description: 'Mapeie sua rede de relacionamentos e identifique oportunidades de conexão.',
  longDescription: 'O maior preditor de felicidade é a qualidade dos relacionamentos. Este exercício te ajuda a visualizar sua rede social e identificar onde investir energia.',
  permaFactor: 'R',
  category: 'ASSESSMENT',
  duration: '15 min',
  xpReward: 100,
  icon: 'Users',
  gradient: 'from-rose-500 to-pink-600',
  benefits: [
    'Visualiza sua rede de apoio',
    'Identifica relacionamentos para nutrir',
    'Revela lacunas de conexão',
    'Direciona investimento social'
  ],
  scienceNote: 'O Harvard Study of Adult Development, com 85 anos de dados, concluiu que a qualidade dos relacionamentos é o maior preditor de saúde e felicidade na vida.',
  frequencyRecommendation: 'Trimestralmente',
  steps: [
    {
      id: 'conn-1',
      title: 'Círculo íntimo',
      instruction: 'Liste até 5 pessoas do seu círculo íntimo (as mais próximas).',
      inputType: 'TEXTAREA',
      placeholder: '1. [Nome]\n2. [Nome]\n3. [Nome]...',
      required: true
    },
    {
      id: 'conn-2',
      title: 'Qualidade das conexões',
      instruction: 'De 1 a 10, qual a qualidade média das suas relações íntimas?',
      inputType: 'SLIDER',
      min: 1,
      max: 10,
      required: true
    },
    {
      id: 'conn-3',
      title: 'Relacionamento a nutrir',
      instruction: 'Qual relacionamento você gostaria de fortalecer?',
      inputType: 'TEXTAREA',
      placeholder: 'Gostaria de me conectar mais com... porque...',
      required: true
    },
    {
      id: 'conn-4',
      title: 'Ação de conexão',
      instruction: 'Que ação concreta você pode tomar esta semana para nutrir esse relacionamento?',
      inputType: 'SINGLE_SELECT',
      options: [
        'Fazer uma ligação',
        'Mandar mensagem significativa',
        'Marcar um encontro presencial',
        'Fazer um ato de gentileza',
        'Escrever uma carta',
        'Ouvir com atenção plena'
      ],
      required: true
    },
    {
      id: 'conn-5',
      title: 'Novo relacionamento',
      instruction: 'Há alguém novo que você gostaria de conhecer melhor?',
      inputType: 'TEXTAREA',
      placeholder: 'Gostaria de conhecer melhor... O primeiro passo seria...',
      required: false
    }
  ]
};

const GRATITUDE_LETTER: ToolData = {
  id: 'gratitude-letter',
  title: 'Carta de Gratidão',
  subtitle: 'A intervenção mais poderosa',
  description: 'Escreva uma carta para alguém que impactou sua vida positivamente.',
  longDescription: 'Escrever e entregar uma carta de gratidão é uma das intervenções mais poderosas da psicologia positiva, com efeitos que duram meses.',
  permaFactor: 'R',
  category: 'EXERCISE',
  duration: '20 min',
  xpReward: 150,
  icon: 'Mail',
  gradient: 'from-pink-500 to-fuchsia-500',
  isPremium: true,
  benefits: [
    'Aumenta felicidade por meses',
    'Fortalece relacionamentos',
    'Reduz sintomas depressivos',
    'Cria memórias positivas mútuas'
  ],
  scienceNote: 'Martin Seligman descobriu que escrever e entregar pessoalmente uma carta de gratidão causa um aumento imediato e duradouro na felicidade.',
  frequencyRecommendation: 'Uma vez por mês para pessoas diferentes',
  steps: [
    {
      id: 'letter-1',
      title: 'Escolha o destinatário',
      instruction: 'Para quem você escreverá? Escolha alguém que impactou sua vida positivamente e que você nunca agradeceu adequadamente.',
      inputType: 'TEXT',
      placeholder: 'Nome da pessoa',
      required: true
    },
    {
      id: 'letter-2',
      title: 'O que essa pessoa fez?',
      instruction: 'Descreva especificamente o que essa pessoa fez ou faz por você.',
      inputType: 'TEXTAREA',
      placeholder: 'Você me ajudou quando... Você sempre...',
      required: true
    },
    {
      id: 'letter-3',
      title: 'Como afetou sua vida?',
      instruction: 'De que forma isso impactou sua vida? Como você seria diferente sem isso?',
      inputType: 'TEXTAREA',
      placeholder: 'Graças a você, eu...',
      required: true
    },
    {
      id: 'letter-4',
      title: 'Sua carta',
      instruction: 'Agora escreva a carta completa (300+ palavras idealmente). Seja específico e sincero.',
      inputType: 'TEXTAREA',
      placeholder: 'Querido(a) [Nome],\n\nEu escrevo esta carta porque...',
      required: true
    },
    {
      id: 'letter-5',
      title: 'Plano de entrega',
      instruction: 'Como e quando você entregará esta carta?',
      inputType: 'SINGLE_SELECT',
      options: [
        'Presencialmente esta semana',
        'Por videochamada',
        'Enviar por correio',
        'Ler por telefone',
        'Guardar para momento especial'
      ],
      required: true
    }
  ]
};

const ACTIVE_LISTENING: ToolData = {
  id: 'active-listening',
  title: 'Prática de Escuta Ativa',
  subtitle: 'A arte de realmente ouvir',
  description: 'Desenvolva habilidades de escuta empática em suas conversas.',
  longDescription: 'A maioria das pessoas não escuta para entender, escuta para responder. Escuta ativa é uma habilidade que pode ser treinada e que transforma relacionamentos.',
  permaFactor: 'R',
  category: 'EXERCISE',
  duration: '10 min',
  xpReward: 80,
  icon: 'Ear',
  gradient: 'from-violet-500 to-purple-600',
  benefits: [
    'Aprofunda conexões',
    'Reduz conflitos',
    'Faz outros se sentirem valorizados',
    'Melhora comunicação'
  ],
  scienceNote: 'Pesquisas mostram que sentir-se ouvido ativa os mesmos centros de recompensa no cérebro que receber dinheiro.',
  frequencyRecommendation: 'Diariamente em pelo menos uma conversa',
  steps: [
    {
      id: 'listen-1',
      title: 'Autoavaliação',
      instruction: 'Em conversas, você geralmente está pensando na sua resposta enquanto o outro fala?',
      inputType: 'SINGLE_SELECT',
      options: ['Sempre', 'Frequentemente', 'Às vezes', 'Raramente', 'Nunca'],
      required: true
    },
    {
      id: 'listen-2',
      title: 'Barreiras pessoais',
      instruction: 'O que te impede de escutar com atenção plena?',
      inputType: 'CHECKBOX_LIST',
      options: [
        'Distrações (celular)',
        'Pressa',
        'Querer resolver rápido',
        'Julgamento interno',
        'Desinteresse pelo assunto',
        'Preparar resposta'
      ],
      required: true
    },
    {
      id: 'listen-3',
      title: 'Técnicas para praticar',
      instruction: 'Quais técnicas você quer praticar na sua próxima conversa?',
      inputType: 'CHECKBOX_LIST',
      options: [
        'Guardar o celular completamente',
        'Fazer contato visual',
        'Refletir ("Então você está dizendo...")',
        'Validar emoções antes de aconselhar',
        'Fazer perguntas abertas',
        'Tolerar silêncios'
      ],
      required: true
    },
    {
      id: 'listen-4',
      title: 'Próxima conversa',
      instruction: 'Com quem você praticará escuta ativa esta semana?',
      inputType: 'TEXT',
      placeholder: 'Nome da pessoa',
      required: true
    },
    {
      id: 'listen-5',
      title: 'Lembrete pessoal',
      instruction: 'Crie uma frase-lembrete para antes da conversa.',
      inputType: 'TEXTAREA',
      placeholder: 'Ex: "Vou ouvir para entender, não para responder"',
      required: true
    }
  ]
};

// ============================================
// MEANING (M) TOOLS
// ============================================

const IKIGAI_CANVAS: ToolData = {
  id: 'ikigai-canvas',
  title: 'Canvas do Ikigai',
  subtitle: 'Encontre sua razão de ser',
  description: 'Explore a interseção entre paixão, missão, vocação e profissão.',
  longDescription: 'Ikigai é um conceito japonês que significa "razão de viver". Está na interseção do que você ama, no que é bom, no que o mundo precisa e no que pode ser pago.',
  permaFactor: 'M',
  category: 'REFLECTION',
  duration: '25 min',
  xpReward: 175,
  icon: 'Compass',
  gradient: 'from-emerald-500 to-teal-600',
  isPremium: true,
  benefits: [
    'Clarifica propósito de vida',
    'Alinha carreira com valores',
    'Aumenta motivação intrínseca',
    'Guia decisões importantes'
  ],
  scienceNote: 'Pesquisas em Okinawa, Japão, onde o conceito de Ikigai é central, mostram que ter um propósito claro está correlacionado com longevidade excepcional.',
  frequencyRecommendation: 'Anualmente ou em transições de vida',
  steps: [
    {
      id: 'iki-1',
      title: 'O que você AMA',
      instruction: 'O que te dá alegria? O que você faria mesmo se não fosse pago?',
      inputType: 'TEXTAREA',
      placeholder: 'Eu amo... Me perco em... Me faz feliz quando...',
      required: true
    },
    {
      id: 'iki-2',
      title: 'O que você faz BEM',
      instruction: 'Quais são seus talentos e habilidades? O que as pessoas elogiam em você?',
      inputType: 'TEXTAREA',
      placeholder: 'Sou bom(boa) em... Tenho facilidade para... As pessoas dizem que...',
      required: true
    },
    {
      id: 'iki-3',
      title: 'O que o mundo PRECISA',
      instruction: 'Que problemas do mundo te tocam? Como você gostaria de contribuir?',
      inputType: 'TEXTAREA',
      placeholder: 'O mundo precisa de... Eu gostaria de ajudar a resolver... Me incomoda quando...',
      required: true
    },
    {
      id: 'iki-4',
      title: 'O que pode ser PAGO',
      instruction: 'O que as pessoas/empresas pagariam você para fazer?',
      inputType: 'TEXTAREA',
      placeholder: 'Posso ser pago para... O mercado valoriza... Já ganhei dinheiro com...',
      required: true
    },
    {
      id: 'iki-5',
      title: 'Sua Interseção',
      instruction: 'Olhando para suas respostas, o que aparece na interseção das 4 áreas?',
      inputType: 'TEXTAREA',
      placeholder: 'Meu Ikigai pode ser... O que conecta tudo isso é...',
      required: true
    }
  ]
};

const VALUES_CLARIFICATION: ToolData = {
  id: 'values-clarification',
  title: 'Clarificação de Valores',
  subtitle: 'O que realmente importa para você',
  description: 'Identifique e priorize seus valores fundamentais de vida.',
  longDescription: 'Viver de acordo com seus valores é essencial para uma vida autêntica e significativa. Este exercício ajuda a identificar e priorizar o que é realmente importante para você.',
  permaFactor: 'M',
  category: 'REFLECTION',
  duration: '15 min',
  xpReward: 120,
  icon: 'Target',
  gradient: 'from-teal-500 to-cyan-500',
  benefits: [
    'Clarifica prioridades de vida',
    'Facilita decisões difíceis',
    'Aumenta autenticidade',
    'Alinha ações com valores'
  ],
  scienceNote: 'Pesquisas de Sheldon e Elliot mostram que perseguir metas alinhadas com valores pessoais leva a maior bem-estar que metas impostas externamente.',
  frequencyRecommendation: 'Anualmente ou quando sentir desalinhamento',
  steps: [
    {
      id: 'val-1',
      title: 'Top valores',
      instruction: 'Selecione seus 5 valores mais importantes (difícil escolher é esperado!).',
      inputType: 'CHECKBOX_LIST',
      options: [
        'Família', 'Liberdade', 'Segurança', 'Aventura', 'Criatividade',
        'Honestidade', 'Amor', 'Sucesso', 'Saúde', 'Conhecimento',
        'Amizade', 'Justiça', 'Fé/Espiritualidade', 'Natureza', 'Contribuição',
        'Autonomia', 'Reconhecimento', 'Diversão', 'Paz', 'Crescimento'
      ],
      required: true
    },
    {
      id: 'val-2',
      title: 'Hierarquia',
      instruction: 'Dos 5 que você escolheu, qual é o #1 inegociável?',
      inputType: 'TEXT',
      placeholder: 'Meu valor #1 é...',
      required: true
    },
    {
      id: 'val-3',
      title: 'Vida atual',
      instruction: 'De 1 a 10, quanto sua vida atual reflete seus valores principais?',
      inputType: 'SLIDER',
      min: 1,
      max: 10,
      required: true
    },
    {
      id: 'val-4',
      title: 'Desalinhamento',
      instruction: 'Onde está o maior desalinhamento entre seus valores e sua vida?',
      inputType: 'TEXTAREA',
      placeholder: 'Valorizo muito... mas minha vida atual não reflete isso porque...',
      required: true
    },
    {
      id: 'val-5',
      title: 'Realinhamento',
      instruction: 'Que pequena mudança você pode fazer esta semana para alinhar mais?',
      inputType: 'TEXTAREA',
      placeholder: 'Para viver mais de acordo com meu valor de..., vou...',
      required: true
    }
  ]
};

// ============================================
// ACCOMPLISHMENT (A) TOOLS
// ============================================

const SMART_GOALS: ToolData = {
  id: 'smart-goals',
  title: 'Metas SMART',
  subtitle: 'Objetivos que funcionam',
  description: 'Defina objetivos específicos, mensuráveis, alcançáveis, relevantes e temporais.',
  longDescription: 'Metas vagas raramente são alcançadas. O framework SMART garante que seus objetivos sejam claros, mensuráveis e acionáveis.',
  permaFactor: 'A',
  category: 'PLANNING',
  duration: '15 min',
  xpReward: 100,
  icon: 'Target',
  gradient: 'from-blue-500 to-indigo-600',
  benefits: [
    'Aumenta chances de realização',
    'Clarifica próximos passos',
    'Facilita medição de progresso',
    'Mantém motivação'
  ],
  scienceNote: 'Estudos de Locke e Latham demonstraram que metas específicas e desafiadoras levam a performance 90% melhor que metas vagas como "faça seu melhor".',
  frequencyRecommendation: 'Mensalmente para novas metas',
  steps: [
    {
      id: 'smart-1',
      title: 'Sua meta bruta',
      instruction: 'O que você quer alcançar? Escreva livremente, sem se preocupar com formato.',
      inputType: 'TEXTAREA',
      placeholder: 'Eu quero...',
      required: true
    },
    {
      id: 'smart-2',
      title: 'Específico (S)',
      instruction: 'O que EXATAMENTE você quer? Quem está envolvido? Onde?',
      inputType: 'TEXTAREA',
      placeholder: 'Especificamente, quero...',
      required: true
    },
    {
      id: 'smart-3',
      title: 'Mensurável (M)',
      instruction: 'Como você saberá que alcançou? Qual número ou indicador?',
      inputType: 'TEXTAREA',
      placeholder: 'Vou medir pelo/pela...',
      required: true
    },
    {
      id: 'smart-4',
      title: 'Alcançável (A)',
      instruction: 'É desafiador mas realista? Que recursos você precisa?',
      inputType: 'TEXTAREA',
      placeholder: 'É alcançável porque... Preciso de...',
      required: true
    },
    {
      id: 'smart-5',
      title: 'Relevante (R)',
      instruction: 'Por que isso importa? Como se conecta aos seus valores e vida?',
      inputType: 'TEXTAREA',
      placeholder: 'Isso é importante porque...',
      required: true
    },
    {
      id: 'smart-6',
      title: 'Temporal (T)',
      instruction: 'Qual o prazo? Quando você vai começar e terminar?',
      inputType: 'SINGLE_SELECT',
      options: ['Esta semana', 'Este mês', 'Em 3 meses', 'Em 6 meses', 'Este ano'],
      required: true
    }
  ]
};

const GRIT_BUILDER: ToolData = {
  id: 'grit-builder',
  title: 'Construtor de Grit',
  subtitle: 'Desenvolva perseverança',
  description: 'Avalie e fortaleça sua capacidade de persistir em metas de longo prazo.',
  longDescription: 'Grit - a combinação de paixão e perseverança - é mais preditivo de sucesso que QI ou talento. Esta ferramenta ajuda a desenvolver ambos componentes.',
  permaFactor: 'A',
  category: 'ASSESSMENT',
  duration: '12 min',
  xpReward: 90,
  icon: 'Flame',
  gradient: 'from-red-500 to-orange-500',
  isNew: true,
  benefits: [
    'Aumenta perseverança',
    'Desenvolve paixão duradoura',
    'Melhora resiliência',
    'Prediz sucesso de longo prazo'
  ],
  scienceNote: 'Angela Duckworth demonstrou que Grit prediz sucesso em West Point, Spelling Bee, vendas e educação - superando talento e inteligência.',
  frequencyRecommendation: 'Trimestralmente para acompanhar desenvolvimento',
  steps: [
    {
      id: 'grit-1',
      title: 'Autoavaliação de perseverança',
      instruction: 'De 1 a 10, quão bem você lida com obstáculos e reveses?',
      inputType: 'SLIDER',
      min: 1,
      max: 10,
      required: true
    },
    {
      id: 'grit-2',
      title: 'Consistência de interesses',
      instruction: 'Seus interesses tendem a ser consistentes ou você muda frequentemente?',
      inputType: 'SINGLE_SELECT',
      options: [
        'Muito consistentes (anos no mesmo interesse)',
        'Razoavelmente consistentes',
        'Moderado',
        'Mudo com frequência',
        'Mudo constantemente'
      ],
      required: true
    },
    {
      id: 'grit-3',
      title: 'Sua "coisa difícil"',
      instruction: 'Qual é uma "coisa difícil" que você está comprometido a fazer por pelo menos 1 ano?',
      inputType: 'TEXTAREA',
      placeholder: 'Estou comprometido(a) com...',
      required: true
    },
    {
      id: 'grit-4',
      title: 'Obstáculo atual',
      instruction: 'Qual o maior obstáculo no caminho dessa meta?',
      inputType: 'TEXTAREA',
      placeholder: 'O maior desafio é...',
      required: true
    },
    {
      id: 'grit-5',
      title: 'Estratégia de persistência',
      instruction: 'Como você vai persistir quando ficar difícil?',
      inputType: 'CHECKBOX_LIST',
      options: [
        'Lembrar do "porquê"',
        'Dividir em passos menores',
        'Buscar apoio de outros',
        'Celebrar pequenas vitórias',
        'Aceitar que dias ruins são normais',
        'Focar no progresso, não perfeição'
      ],
      required: true
    }
  ]
};

const WEEKLY_WINS: ToolData = {
  id: 'weekly-wins',
  title: 'Vitórias Semanais',
  subtitle: 'Celebre suas conquistas',
  description: 'Revise e celebre suas realizações da semana, grandes e pequenas.',
  longDescription: 'Tendemos a focar no que falta fazer, ignorando conquistas. Esta prática de revisão semanal constrói senso de competência e motivação.',
  permaFactor: 'A',
  category: 'REFLECTION',
  duration: '8 min',
  xpReward: 60,
  icon: 'Trophy',
  gradient: 'from-indigo-500 to-purple-500',
  benefits: [
    'Aumenta senso de competência',
    'Combate síndrome do impostor',
    'Motiva para próxima semana',
    'Documenta progresso'
  ],
  scienceNote: 'Teresa Amabile de Harvard descobriu que o maior motivador no trabalho é o senso de progresso - sentir que está avançando em trabalho significativo.',
  frequencyRecommendation: 'Semanalmente (domingo ou sexta)',
  steps: [
    {
      id: 'wins-1',
      title: 'Grande vitória',
      instruction: 'Qual foi sua maior conquista desta semana?',
      inputType: 'TEXTAREA',
      placeholder: 'Esta semana eu consegui...',
      required: true
    },
    {
      id: 'wins-2',
      title: 'Pequenas vitórias',
      instruction: 'Liste 3 pequenas vitórias que você pode estar minimizando.',
      inputType: 'TEXTAREA',
      placeholder: '1. ...\n2. ...\n3. ...',
      required: true
    },
    {
      id: 'wins-3',
      title: 'Desafio superado',
      instruction: 'Qual desafio você enfrentou e superou (mesmo parcialmente)?',
      inputType: 'TEXTAREA',
      placeholder: 'Enfrentei... e consegui...',
      required: true
    },
    {
      id: 'wins-4',
      title: 'Progresso em metas',
      instruction: 'Em que metas de longo prazo você avançou?',
      inputType: 'TEXTAREA',
      placeholder: 'Avancei em... fazendo...',
      required: false
    },
    {
      id: 'wins-5',
      title: 'Celebração',
      instruction: 'Como você vai se celebrar por essas vitórias?',
      inputType: 'SINGLE_SELECT',
      options: [
        'Contar para alguém',
        'Me dar um presente pequeno',
        'Fazer algo prazeroso',
        'Simplesmente reconhecer mentalmente',
        'Anotar no meu diário'
      ],
      required: true
    }
  ]
};

// ============================================
// VITALITY (V) TOOLS
// ============================================

const ENERGY_AUDIT: ToolData = {
  id: 'energy-audit',
  title: 'Auditoria de Energia',
  subtitle: 'Otimize seu combustível',
  description: 'Analise seus hábitos de sono, exercício e nutrição.',
  longDescription: 'Seu corpo é a fundação da sua mente. Esta auditoria ajuda a identificar como seus hábitos físicos afetam seu bem-estar mental e performance.',
  permaFactor: 'V',
  category: 'ASSESSMENT',
  duration: '10 min',
  xpReward: 75,
  icon: 'Activity',
  gradient: 'from-green-500 to-emerald-500',
  benefits: [
    'Identifica drenos de energia',
    'Otimiza hábitos físicos',
    'Melhora sono e exercício',
    'Aumenta vitalidade geral'
  ],
  scienceNote: 'Matthew Walker demonstrou que sono afeta praticamente toda função cognitiva e emocional. Exercício regular tem efeitos comparáveis a antidepressivos.',
  frequencyRecommendation: 'Mensalmente',
  steps: [
    {
      id: 'energy-1',
      title: 'Sono',
      instruction: 'Quantas horas você dormiu em média esta semana?',
      inputType: 'SINGLE_SELECT',
      options: ['Menos de 5h', '5-6h', '6-7h', '7-8h', '8-9h', 'Mais de 9h'],
      required: true
    },
    {
      id: 'energy-2',
      title: 'Qualidade do sono',
      instruction: 'De 1 a 10, qual a qualidade do seu sono?',
      inputType: 'SLIDER',
      min: 1,
      max: 10,
      required: true
    },
    {
      id: 'energy-3',
      title: 'Exercício',
      instruction: 'Quantos minutos de exercício você fez esta semana?',
      inputType: 'SINGLE_SELECT',
      options: ['0 min', '1-30 min', '30-60 min', '60-150 min', '150-300 min', 'Mais de 300 min'],
      required: true
    },
    {
      id: 'energy-4',
      title: 'Alimentação',
      instruction: 'De 1 a 10, quão saudável foi sua alimentação?',
      inputType: 'SLIDER',
      min: 1,
      max: 10,
      required: true
    },
    {
      id: 'energy-5',
      title: 'Área prioritária',
      instruction: 'Qual área precisa de mais atenção?',
      inputType: 'SINGLE_SELECT',
      options: ['Sono', 'Exercício', 'Nutrição', 'Hidratação', 'Pausas/Descanso'],
      required: true
    },
    {
      id: 'energy-6',
      title: 'Micro-mudança',
      instruction: 'Qual pequena mudança você fará esta semana?',
      inputType: 'TEXTAREA',
      placeholder: 'Vou...',
      required: true
    }
  ]
};

const SLEEP_HYGIENE: ToolData = {
  id: 'sleep-hygiene',
  title: 'Protocolo do Sono',
  subtitle: 'Otimize suas noites',
  description: 'Avalie e melhore sua higiene do sono para noites mais reparadoras.',
  longDescription: 'O sono é provavelmente a intervenção de saúde mais negligenciada. Este protocolo te ajuda a implementar as melhores práticas baseadas em ciência.',
  permaFactor: 'V',
  category: 'ASSESSMENT',
  duration: '8 min',
  xpReward: 65,
  icon: 'Moon',
  gradient: 'from-indigo-600 to-purple-700',
  benefits: [
    'Melhora qualidade do sono',
    'Aumenta energia diurna',
    'Fortalece sistema imunológico',
    'Melhora humor e cognição'
  ],
  scienceNote: 'Dormir menos de 6h por noite está associado a aumento de 12% na mortalidade. A qualidade é tão importante quanto a quantidade.',
  frequencyRecommendation: 'Semanalmente por 1 mês, depois mensalmente',
  steps: [
    {
      id: 'sleep-1',
      title: 'Horário atual',
      instruction: 'Seu horário de dormir é consistente (variando menos de 1h)?',
      inputType: 'SINGLE_SELECT',
      options: ['Sim, muito consistente', 'Razoavelmente', 'Varia bastante', 'Completamente inconsistente'],
      required: true
    },
    {
      id: 'sleep-2',
      title: 'Ambiente',
      instruction: 'Quais destes estão presentes no seu quarto?',
      inputType: 'CHECKBOX_LIST',
      options: [
        'Escuridão total',
        'Temperatura fresca (18-20°C)',
        'Silêncio ou ruído branco',
        'Colchão confortável',
        'Sem eletrônicos visíveis'
      ],
      required: true
    },
    {
      id: 'sleep-3',
      title: 'Hábitos noturnos',
      instruction: 'Quais destes você faz nas 2h antes de dormir?',
      inputType: 'CHECKBOX_LIST',
      options: [
        'Usa celular/computador',
        'Assiste TV',
        'Come refeição pesada',
        'Bebe cafeína',
        'Bebe álcool',
        'Exercício intenso'
      ],
      required: true
    },
    {
      id: 'sleep-4',
      title: 'Ritual noturno',
      instruction: 'Você tem um ritual de desaceleração antes de dormir?',
      inputType: 'SINGLE_SELECT',
      options: ['Sim, sempre', 'Às vezes', 'Raramente', 'Nunca'],
      required: true
    },
    {
      id: 'sleep-5',
      title: 'Mudança prioritária',
      instruction: 'Qual mudança mais impactaria seu sono?',
      inputType: 'TEXTAREA',
      placeholder: 'A mudança mais importante seria...',
      required: true
    }
  ]
};

const MOVEMENT_SNACKS: ToolData = {
  id: 'movement-snacks',
  title: 'Snacks de Movimento',
  subtitle: 'Exercício em micro-doses',
  description: 'Incorpore pequenas doses de movimento ao longo do dia.',
  longDescription: '"Snacks de movimento" são pequenas rajadas de atividade física distribuídas ao longo do dia. Pesquisas mostram que são tão efetivos quanto sessões longas.',
  permaFactor: 'V',
  category: 'EXERCISE',
  duration: '5 min',
  xpReward: 45,
  icon: 'Dumbbell',
  gradient: 'from-lime-500 to-green-500',
  isNew: true,
  benefits: [
    'Quebra o sedentarismo',
    'Aumenta energia',
    'Melhora foco e cognição',
    'Não requer tempo dedicado'
  ],
  scienceNote: 'Estudos mostram que interromper longos períodos sentado com apenas 2 minutos de caminhada a cada hora melhora metabolismo e humor.',
  frequencyRecommendation: 'Múltiplas vezes ao dia',
  steps: [
    {
      id: 'move-1',
      title: 'Padrão atual',
      instruction: 'Quanto tempo você passa sentado(a) sem levantar?',
      inputType: 'SINGLE_SELECT',
      options: ['Menos de 30 min', '30-60 min', '1-2 horas', '2-4 horas', 'Mais de 4 horas'],
      required: true
    },
    {
      id: 'move-2',
      title: 'Snacks favoritos',
      instruction: 'Quais movimentos rápidos você gosta ou poderia fazer?',
      inputType: 'CHECKBOX_LIST',
      options: [
        'Caminhada breve',
        'Alongamento',
        'Agachamentos',
        'Subir escadas',
        'Polichinelos',
        'Dança',
        'Flexões',
        'Respiração profunda + movimentos'
      ],
      required: true
    },
    {
      id: 'move-3',
      title: 'Gatilhos',
      instruction: 'Quando você pode inserir snacks de movimento?',
      inputType: 'CHECKBOX_LIST',
      options: [
        'Entre reuniões/aulas',
        'Ao levantar da mesa',
        'Esperando água ferver/comida esquentar',
        'Durante ligações (de pé)',
        'Ao acordar',
        'Antes das refeições'
      ],
      required: true
    },
    {
      id: 'move-4',
      title: 'Lembrete',
      instruction: 'Como você vai se lembrar de fazer snacks de movimento?',
      inputType: 'SINGLE_SELECT',
      options: [
        'Alarme a cada hora',
        'Aplicativo de pausa',
        'Associar a atividades existentes',
        'Post-it na mesa',
        'Garrafa de água pequena (forçar levantar)'
      ],
      required: true
    },
    {
      id: 'move-5',
      title: 'Meta da semana',
      instruction: 'Quantos snacks de movimento você quer fazer por dia?',
      inputType: 'SINGLE_SELECT',
      options: ['3 por dia', '5 por dia', '8 por dia', '10+ por dia'],
      required: true
    }
  ]
};

// ============================================
// ALL TOOLS EXPORT
// ============================================

export const ALL_TOOLS: ToolData[] = [
  // P - Emoções Positivas
  GRATITUDE_JOURNAL,
  SAVORING_PRACTICE,
  POSITIVITY_PORTFOLIO,
  
  // E - Engajamento
  FLOW_FINDER,
  STRENGTH_SPOTLIGHT,
  
  // R - Relacionamentos
  CONNECTION_RADAR,
  GRATITUDE_LETTER,
  ACTIVE_LISTENING,
  
  // M - Significado
  IKIGAI_CANVAS,
  VALUES_CLARIFICATION,
  
  // A - Realização
  SMART_GOALS,
  GRIT_BUILDER,
  WEEKLY_WINS,
  
  // V - Vitalidade
  ENERGY_AUDIT,
  SLEEP_HYGIENE,
  MOVEMENT_SNACKS
];

// Helper functions
export const getToolById = (id: string): ToolData | undefined => 
  ALL_TOOLS.find(tool => tool.id === id);

export const getToolsByPillar = (pillar: 'P' | 'E' | 'R' | 'M' | 'A' | 'V'): ToolData[] => 
  ALL_TOOLS.filter(tool => tool.permaFactor === pillar);

export const getNewTools = (): ToolData[] => 
  ALL_TOOLS.filter(tool => tool.isNew);

export const getPremiumTools = (): ToolData[] => 
  ALL_TOOLS.filter(tool => tool.isPremium);

export const getToolsByCategory = (category: ToolCategory): ToolData[] =>
  ALL_TOOLS.filter(tool => tool.category === category);
