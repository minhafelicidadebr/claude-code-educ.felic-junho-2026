// ============================================
// BEM-ESTAR TV - ECOSSISTEMA TED DATA
// Netflix da Psicologia Positiva
// ============================================

export interface TEDVideo {
  id: string;
  title: string;
  speaker: string;
  duration: string; // in minutes
  youtubeId: string;
  tedSlug?: string; // TED embed slug for native embed
  thumbnail: string;
  summary: string;
  keyInsight: string;
  lote: number;
  categories: ('Neurociência' | 'Paradoxos' | 'P' | 'E' | 'R' | 'M' | 'A' | 'V')[];
  quiz: QuizQuestion[];
  practice: Practice;
  xpReward: {
    watch: number;
    quiz: number;
    practice: number;
  };
}

export interface QuizQuestion {
  question: string;
  choices: string[];
  correctIndex: number;
  hint: string;
  explanation: string;
}

export interface Practice {
  title: string;
  duration: string;
  steps: string[];
  evidencePrompt: string;
  xp: number;
}

// Labels e textos de interface
export const TV_LABELS = {
  cta_watch_now: 'Assistir Agora',
  cta_my_list: 'Minha Lista',
  cta_done_go_quiz: 'Já assisti! Ir para o Quiz',
  cta_check_answers: 'Verificar Respostas',
  cta_accept_practice: 'Aceito o Desafio (+150 XP)',
  cta_close: 'Fechar',
  captions_tip: {
    title: 'Dica de Ouro',
    body: 'Para legendas em Português: clique no ícone CC ou na engrenagem do player e selecione Legendas > Português (Brasil).'
  },
  feedback: {
    correct: 'Boa! Você acertou. +XP no cofre.',
    incorrect: 'Quase! Dica liberada — tenta de novo.',
    unlock_hint: 'Dica desbloqueada',
    perfect_bonus: 'Perfeito! Bônus de acerto total.'
  },
  safety: {
    privacy: 'Privacidade por design: evidências sem exposição e sempre com alternativa sem câmera.',
    wellbeing: 'Se algo ficar pesado, faça uma pausa. Você pode escolher práticas leves e seguras.'
  }
};

// Database completa de vídeos TED
export const TED_VIDEOS: TEDVideo[] = [
  {
    id: 'TED-001',
    title: 'A Nova Era da Psicologia Positiva',
    speaker: 'Martin Seligman',
    duration: '23',
    youtubeId: 'e0LbwEVnfJA',
    tedSlug: 'martin_seligman_the_new_era_of_positive_psychology',
    thumbnail: 'https://img.youtube.com/vi/e0LbwEVnfJA/maxresdefault.jpg',
    summary: 'O pai da Psicologia Positiva propõe que a psicologia deve estudar a força, não apenas a doença. Ele apresenta os três caminhos: Vida Agradável, Vida Engajada e Vida Significativa.',
    keyInsight: 'Bem-estar é competência: pode ser treinado com práticas pequenas e consistentes.',
    lote: 1,
    categories: ['Neurociência', 'P', 'E', 'M'],
    xpReward: { watch: 100, quiz: 150, practice: 150 },
    quiz: [
      {
        question: 'Qual é a virada central proposta pela psicologia positiva?',
        choices: [
          'Ignorar problemas e focar só no positivo',
          'Estudar e ampliar forças e florescimento',
          'Substituir educação por motivação',
          'Trocar ciência por opiniões pessoais'
        ],
        correctIndex: 1,
        hint: 'A palavra-chave é "florescer" com evidência.',
        explanation: 'A proposta é complementar: reduzir sofrimento e também cultivar capacidades humanas mensuráveis.'
      },
      {
        question: 'Qual combinação mais se aproxima de uma "vida boa" no enfoque do vídeo?',
        choices: [
          'Consumo + status',
          'Engajamento + significado + realização',
          'Ausência total de estresse',
          'Competição constante'
        ],
        correctIndex: 1,
        hint: 'Não é sobre "ter mais", é sobre "viver melhor".',
        explanation: 'A vida boa integra envolvimento, propósito e conquistas sustentáveis ao longo do tempo.'
      },
      {
        question: 'Qual ação é mais alinhada com o modelo (treino de capacidade)?',
        choices: [
          'Comparar notas com colegas diariamente',
          'Registrar 1 força usada bem hoje e repetir amanhã',
          'Evitar qualquer erro para não frustrar',
          'Esperar motivação cair do céu'
        ],
        correctIndex: 1,
        hint: 'Pequeno + repetível + baseado em força.',
        explanation: 'O treino funciona quando vira hábito: micro-ações consistentes, com reflexão curta.'
      }
    ],
    practice: {
      title: 'Força do Dia',
      duration: '3 min',
      steps: [
        'Escolha 1 força (ex.: curiosidade, gentileza, perseverança).',
        'Use essa força em uma ação pequena hoje.',
        'Registre: o que fiz, como me senti, o que melhorou.'
      ],
      evidencePrompt: 'Escreva 2–3 linhas sobre a força escolhida e a ação (sem nomes).',
      xp: 150
    }
  },
  {
    id: 'TED-002',
    title: 'Flow: O Segredo da Felicidade',
    speaker: 'Mihaly Csikszentmihalyi',
    duration: '18',
    youtubeId: 'fXIeFJCqsPs',
    tedSlug: 'mihaly_csikszentmihalyi_flow_the_secret_to_happiness',
    thumbnail: 'https://img.youtube.com/vi/fXIeFJCqsPs/maxresdefault.jpg',
    summary: 'Flow é foco profundo quando desafio e habilidade se equilibram. O vídeo mostra como ajustar tarefa e distrações para transformar esforço em engajamento.',
    keyInsight: 'Flow não é sorte: é design do desafio + atenção protegida.',
    lote: 1,
    categories: ['Neurociência', 'E'],
    xpReward: { watch: 100, quiz: 150, practice: 150 },
    quiz: [
      {
        question: 'O que caracteriza o estado de flow?',
        choices: [
          'Tédio e baixa energia',
          'Ansiedade por desafio alto demais',
          'Imersão com desafio na medida certa',
          'Multitarefa e interrupções frequentes'
        ],
        correctIndex: 2,
        hint: 'Flow = foco + desafio compatível.',
        explanation: 'Flow surge quando a tarefa exige, mas é possível: atenção fica estável e o tempo "passa rápido".'
      },
      {
        question: 'Para sair do tédio e chegar perto do flow, o melhor ajuste costuma ser:',
        choices: [
          'Aumentar levemente o desafio',
          'Diminuir a tarefa até ficar fácil demais',
          'Abrir redes sociais para "esquentar"',
          'Esperar ficar inspirado'
        ],
        correctIndex: 0,
        hint: 'Suba um degrau no desafio.',
        explanation: 'Tédio indica desafio baixo. Um aumento pequeno cria meta clara e engajamento.'
      },
      {
        question: 'Qual cenário mais favorece flow em sala/estudo?',
        choices: [
          'Meta específica + tempo curto + distrações minimizadas',
          'Sem meta, apenas "ver no que dá"',
          'Interromper a cada minuto para checar mensagens',
          'Fazer 4 tarefas ao mesmo tempo'
        ],
        correctIndex: 0,
        hint: 'Flow precisa de foco protegido.',
        explanation: 'Definir meta e tempo cria contorno. Reduzir distrações mantém a atenção no trilho.'
      }
    ],
    practice: {
      title: 'Bloco de Flow',
      duration: '7 min',
      steps: [
        'Escolha 1 tarefa que exija foco (estudo, leitura, escrita).',
        'Defina meta clara: "Vou fazer X em 7 min".',
        'Desligue notificações e comece imediatamente.',
        'Ao final, registre seu nível de foco (1-5).'
      ],
      evidencePrompt: 'Informe desafio/foco (1–5) e 1 frase do que ajudou.',
      xp: 150
    }
  },
  {
    id: 'TED-003',
    title: 'O Que Faz uma Vida Boa?',
    speaker: 'Robert Waldinger',
    duration: '12',
    youtubeId: '8KkKuTCFvzI',
    tedSlug: 'robert_waldinger_what_makes_a_good_life_lessons_from_the_longest_study_on_happiness',
    thumbnail: 'https://img.youtube.com/vi/8KkKuTCFvzI/maxresdefault.jpg',
    summary: 'O estudo mais longo sobre felicidade aponta vínculos de qualidade como proteção de saúde e bem-estar. Conexões consistentes valem mais que performance isolada.',
    keyInsight: 'Relacionamentos confiáveis são infraestrutura do bem-estar.',
    lote: 1,
    categories: ['Neurociência', 'R'],
    xpReward: { watch: 100, quiz: 150, practice: 150 },
    quiz: [
      {
        question: 'Segundo a mensagem central, o que melhor prediz bem-estar ao longo do tempo?',
        choices: [
          'Fama',
          'Relacionamentos de qualidade',
          'Notas perfeitas',
          'Evitar conflitos sempre'
        ],
        correctIndex: 1,
        hint: 'Pense em laços, não em likes.',
        explanation: 'Vínculos consistentes e confiáveis protegem saúde mental e física.'
      },
      {
        question: 'Qual micro-ação fortalece vínculo com baixa fricção?',
        choices: [
          'Esperar o outro adivinhar',
          'Enviar um agradecimento específico',
          'Ganhar toda discussão',
          'Sumir para evitar desconforto'
        ],
        correctIndex: 1,
        hint: 'Específico > genérico.',
        explanation: 'Apreço específico aumenta confiança porque mostra atenção e reconhecimento real.'
      },
      {
        question: 'Qual frase traduz melhor o uso pedagógico do insight?',
        choices: [
          'Conexão é "extra", o importante é conteúdo',
          'Conexão é parte do aprendizado: regula energia e cooperação',
          'Conexão só importa fora da escola',
          'Conexão atrapalha disciplina'
        ],
        correctIndex: 1,
        hint: 'Clima regula aprendizagem.',
        explanation: 'Ambiente seguro e vínculos elevam engajamento, persistência e colaboração.'
      }
    ],
    practice: {
      title: 'Mensagem de Conexão',
      duration: '5 min',
      steps: [
        'Escolha 1 pessoa (colega, docente, familiar).',
        'Envie: "Notei X, isso ajudou Y. Obrigado(a)." (sem ironia, bem direto).',
        'Se preferir, faça presencialmente em 20 segundos.'
      ],
      evidencePrompt: 'Cole a mensagem sem nomes OU descreva a ação em 2 linhas.',
      xp: 150
    }
  },
  {
    id: 'TED-004',
    title: 'A Surpreendente Ciência da Felicidade',
    speaker: 'Dan Gilbert',
    duration: '21',
    youtubeId: '4q1dgn_C0AU',
    tedSlug: 'dan_gilbert_the_surprising_science_of_happiness',
    thumbnail: 'https://img.youtube.com/vi/4q1dgn_C0AU/maxresdefault.jpg',
    summary: 'A mente erra ao prever o que vai nos fazer felizes e subestima nossa adaptação. O vídeo ajuda a construir escolhas melhores com menos ilusão e mais consciência.',
    keyInsight: 'Você pode treinar perspectiva e decisão sem esperar condições perfeitas.',
    lote: 1,
    categories: ['Paradoxos', 'P'],
    xpReward: { watch: 100, quiz: 150, practice: 150 },
    quiz: [
      {
        question: 'Qual erro comum sobre felicidade o vídeo destaca?',
        choices: [
          'A felicidade é fixa e não muda',
          'Sempre prevemos corretamente o que nos fará felizes',
          'Só genética importa',
          'Só dinheiro importa'
        ],
        correctIndex: 1,
        hint: 'A falha está em prever o futuro.',
        explanation: 'A previsão afetiva falha: exageramos impactos e ignoramos adaptação.'
      },
      {
        question: 'O que o vídeo sugere como antídoto prático para previsões ruins?',
        choices: [
          'Decidir tudo por impulso',
          'Testar em pequena escala e ajustar',
          'Esperar certeza absoluta',
          'Evitar mudar de ideia'
        ],
        correctIndex: 1,
        hint: 'Pequeno e ajustável.',
        explanation: 'Testes rápidos ajudam a calibrar expectativas com realidade.'
      },
      {
        question: 'O que é "felicidade sintética" segundo o vídeo?',
        choices: [
          'Felicidade falsa e ruim',
          'Capacidade de criar bem-estar mesmo sem condições ideais',
          'Felicidade por compras',
          'Ignorar problemas'
        ],
        correctIndex: 1,
        hint: 'É real, não é fake.',
        explanation: 'Podemos construir satisfação genuína com o que temos, não apenas com o que queremos.'
      }
    ],
    practice: {
      title: 'Teste Rápido',
      duration: '6 min',
      steps: [
        'Escolha 1 coisa que você acha que vai te fazer bem (ex.: caminhar, conversar, organizar).',
        'Teste por 6 minutos (timer).',
        'Registre: energia antes/depois (0–10) e 1 insight.'
      ],
      evidencePrompt: 'Escreva energia antes/depois (0–10) e 1 frase do insight.',
      xp: 150
    }
  },
  {
    id: 'TED-005',
    title: 'O Poder da Vulnerabilidade',
    speaker: 'Brené Brown',
    duration: '20',
    youtubeId: 'iCvmsMzlF7o',
    tedSlug: 'brene_brown_the_power_of_vulnerability',
    thumbnail: 'https://img.youtube.com/vi/iCvmsMzlF7o/maxresdefault.jpg',
    summary: 'Vulnerabilidade é componente de coragem e conexão — com limites e segurança. Evitar sentir pode reduzir também alegria e pertencimento.',
    keyInsight: 'Coragem é aparecer com segurança: honestidade + limites.',
    lote: 2,
    categories: ['Paradoxos', 'R'],
    xpReward: { watch: 100, quiz: 150, practice: 150 },
    quiz: [
      {
        question: 'O vídeo sugere que vulnerabilidade é:',
        choices: [
          'Fraqueza',
          'Componente de coragem e conexão',
          'Exposição sem limites',
          'Coisa para evitar sempre'
        ],
        correctIndex: 1,
        hint: 'Vulnerabilidade = risco com propósito, não show.',
        explanation: 'É abrir espaço para conexão de forma segura, sem perder limites.'
      },
      {
        question: 'O que acontece quando tentamos "anestesiar" emoções difíceis?',
        choices: [
          'Só as ruins somem',
          'Também diminuímos alegria e pertencimento',
          'Viramos mais produtivos automaticamente',
          'Nada muda'
        ],
        correctIndex: 1,
        hint: 'Não dá para desligar só um lado.',
        explanation: 'Evitar sentir reduz também emoções positivas e a sensação de vínculo.'
      },
      {
        question: 'Qual exemplo é mais saudável e compatível com escola?',
        choices: [
          'Compartilhar tudo com qualquer pessoa',
          'Pedir ajuda a alguém confiável com uma frase clara',
          'Fingir que está tudo bem sempre',
          'Expor colegas para "ser real"'
        ],
        correctIndex: 1,
        hint: 'Segurança + clareza + confiança.',
        explanation: 'Vulnerabilidade saudável exige escolha de contexto e linguagem respeitosa.'
      }
    ],
    practice: {
      title: 'Pedido Claro',
      duration: '3 min',
      steps: [
        'Escolha um contexto seguro e uma pessoa confiável.',
        'Escreva uma frase: "Eu estou com X. Você pode me ajudar com Y?"',
        'Use a frase ou guarde como rascunho para quando precisar.'
      ],
      evidencePrompt: 'Registre a frase (sem nomes) ou descreva como foi.',
      xp: 150
    }
  },
  {
    id: 'TED-006',
    title: 'O Novo Discurso da Felicidade',
    speaker: 'Shawn Achor',
    duration: '12',
    youtubeId: 'fLJsdqxnZb0',
    tedSlug: 'shawn_achor_the_happy_secret_to_better_work',
    thumbnail: 'https://img.youtube.com/vi/fLJsdqxnZb0/maxresdefault.jpg',
    summary: 'Shawn Achor argumenta que treinamos nosso cérebro ao contrário: "Se eu tiver sucesso, serei feliz". A ciência prova o oposto.',
    keyInsight: 'Apenas 10% da sua felicidade a longo prazo é prevista pelo mundo externo. 90% é prevista pela forma como seu cérebro processa o mundo.',
    lote: 2,
    categories: ['Neurociência', 'P', 'A'],
    xpReward: { watch: 100, quiz: 150, practice: 150 },
    quiz: [
      {
        question: 'Qual a ordem correta segundo Shawn Achor?',
        choices: [
          'Sucesso primeiro, depois felicidade',
          'Felicidade primeiro, depois sucesso',
          'As duas coisas não estão conectadas',
          'Trabalhar duro garante felicidade'
        ],
        correctIndex: 1,
        hint: 'A fórmula está invertida.',
        explanation: 'O cérebro funciona melhor quando está positivo, gerando mais sucesso.'
      },
      {
        question: 'Segundo o vídeo, quanto do seu sucesso é predito pelo seu QI?',
        choices: ['100%', '75%', '25%', '0%'],
        correctIndex: 2,
        hint: 'É menos do que parece.',
        explanation: 'Apenas 25% do sucesso é previsto pelo QI. 75% depende de otimismo, apoio social e capacidade de ver estresse como desafio.'
      },
      {
        question: 'Qual prática Shawn recomenda por 21 dias?',
        choices: [
          'Trabalhar mais horas',
          'Escrever 3 gratidões novas por dia',
          'Evitar emoções negativas',
          'Competir com colegas'
        ],
        correctIndex: 1,
        hint: '21 dias re-treina o cérebro.',
        explanation: 'A prática de gratidão treina o cérebro a escanear o positivo primeiro.'
      }
    ],
    practice: {
      title: 'Desafio de 21 Dias',
      duration: '5 min',
      steps: [
        '3 Gratidões Novas: Escreva 3 coisas novas e específicas pelas quais é grato.',
        'Diário (1 experiência positiva): Descreva uma experiência positiva das últimas 24h.',
        'Exercício Físico: Faça algum movimento hoje.',
        'Meditação: 2 minutos de respiração consciente.',
        'Ato Aleatório de Bondade: Envie um elogio/agradecimento para alguém.'
      ],
      evidencePrompt: 'Marque qual dos 5 hábitos você praticou hoje e descreva brevemente.',
      xp: 150
    }
  },
  {
    id: 'TED-007',
    title: 'Os Hábitos da Felicidade',
    speaker: 'Matthieu Ricard',
    duration: '20',
    youtubeId: 'vbLEf4HR74E',
    tedSlug: 'matthieu_ricard_the_habits_of_happiness',
    thumbnail: 'https://img.youtube.com/vi/vbLEf4HR74E/maxresdefault.jpg',
    summary: 'Meditação e treino de atenção podem estar associados a mudanças em áreas ligadas a memória e regulação emocional. O foco é prática pequena e consistente.',
    keyInsight: 'Atenção é treinável — e isso muda como você reage ao dia.',
    lote: 2,
    categories: ['Neurociência', 'P', 'E'],
    xpReward: { watch: 100, quiz: 150, practice: 150 },
    quiz: [
      {
        question: 'O ponto mais prático do vídeo sobre meditação é:',
        choices: [
          'Só funciona com horas por dia',
          'Funciona melhor como treino curto e consistente',
          'É só para pessoas calmas',
          'Substitui qualquer outro cuidado'
        ],
        correctIndex: 1,
        hint: 'Consistência > intensidade.',
        explanation: 'Pequenas práticas diárias têm mais impacto que sessões longas esporádicas.'
      },
      {
        question: 'Qual habilidade a prática trabalha diretamente?',
        choices: [
          'Atenção e retorno ao foco',
          'Memorizar textos longos de uma vez',
          'Nunca sentir estresse',
          'Evitar emoções'
        ],
        correctIndex: 0,
        hint: 'Voltar ao foco é o músculo.',
        explanation: 'O treino é notar distração e retornar com gentileza: isso regula resposta ao estresse.'
      },
      {
        question: 'Em ambiente escolar, a aplicação mais realista é:',
        choices: [
          'Silêncio total por 40 minutos',
          'Pausa de 60–90 segundos antes de começar',
          'Proibir sentimentos',
          'Exigir performance imediata'
        ],
        correctIndex: 1,
        hint: 'Micro-pausa funciona melhor.',
        explanation: 'Pequenas pausas reduzem ativação e melhoram prontidão para aprender.'
      }
    ],
    practice: {
      title: '1 Minuto de Foco',
      duration: '1-2 min',
      steps: [
        'Sente confortável, postura neutra.',
        'Respire contando 4 para inspirar e 4 para expirar (2 ciclos).',
        'Quando a mente fugir, volte para a respiração sem brigar.'
      ],
      evidencePrompt: 'Escreva: "Fiz 1 min" + 1 palavra do estado (ex.: calmo, agitado, ok).',
      xp: 150
    }
  },
  {
    id: 'TED-008',
    title: 'Sua Linguagem Corporal Molda Quem Você É',
    speaker: 'Amy Cuddy',
    duration: '21',
    youtubeId: 'Ks-_Mh1QhMc',
    tedSlug: 'amy_cuddy_your_body_language_may_shape_who_you_are',
    thumbnail: 'https://img.youtube.com/vi/Ks-_Mh1QhMc/maxresdefault.jpg',
    summary: 'Linguagem corporal influencia como você se sente e se posiciona. Ajustes simples podem reduzir nervosismo e aumentar presença em situações sociais.',
    keyInsight: 'Postura é uma alavanca rápida para confiança situacional.',
    lote: 2,
    categories: ['Neurociência', 'A'],
    xpReward: { watch: 100, quiz: 150, practice: 150 },
    quiz: [
      {
        question: 'O que o vídeo sugere sobre postura e estado interno?',
        choices: [
          'Não tem relação',
          'Pode influenciar sensação de segurança e presença',
          'Só afeta atletas',
          'Serve para manipular pessoas'
        ],
        correctIndex: 1,
        hint: 'Corpo e mente conversam.',
        explanation: 'Mudanças corporais podem influenciar emoções e comportamento em situações de pressão.'
      },
      {
        question: 'Qual uso é mais ético no contexto escolar?',
        choices: [
          'Usar para dominar colegas',
          'Usar para apresentar trabalho com menos ansiedade',
          'Usar para humilhar',
          'Usar para esconder erros'
        ],
        correctIndex: 1,
        hint: 'É sobre autorregulação, não poder sobre o outro.',
        explanation: 'O objetivo é reduzir tensão e melhorar comunicação, mantendo respeito.'
      },
      {
        question: 'Qual micro-rotina combina com a ideia do vídeo?',
        choices: [
          'Postura aberta por 30–60s antes de uma apresentação',
          'Evitar falar em público para sempre',
          'Acelerar respiração para "dar energia"',
          'Fazer piada com a própria insegurança'
        ],
        correctIndex: 0,
        hint: 'Curto e antes do desafio.',
        explanation: 'Pré-rotinas reduzem ativação e aumentam sensação de controle.'
      }
    ],
    practice: {
      title: 'Postura de Presença',
      duration: '2 min',
      steps: [
        'Antes de uma tarefa difícil, fique de pé por 30–60s com postura aberta.',
        'Respire lento por 3 ciclos.',
        'Entre na tarefa com uma frase curta: "Eu consigo começar".'
      ],
      evidencePrompt: 'Escreva o contexto e como se sentiu (0–10 confiança antes/depois).',
      xp: 150
    }
  },
  {
    id: 'TED-009',
    title: 'O Poder do Hábito',
    speaker: 'Charles Duhigg',
    duration: '12',
    youtubeId: 'OMbsGBlpP30',
    tedSlug: 'charles_duhigg_the_power_of_habit',
    thumbnail: 'https://img.youtube.com/vi/OMbsGBlpP30/maxresdefault.jpg',
    summary: 'Hábitos seguem um ciclo (gatilho → rotina → recompensa). Entender o ciclo permite redesenhar comportamentos sem depender de força de vontade infinita.',
    keyInsight: 'Você muda hábito mudando o design do ciclo, não a culpa.',
    lote: 3,
    categories: ['Neurociência', 'E', 'A'],
    xpReward: { watch: 100, quiz: 150, practice: 150 },
    quiz: [
      {
        question: 'Qual é a estrutura básica do hábito?',
        choices: [
          'Talento → sorte → sucesso',
          'Gatilho → rotina → recompensa',
          'Desejo → dinheiro → fama',
          'Motivação → perfeição → resultado'
        ],
        correctIndex: 1,
        hint: 'Três partes, repetidas.',
        explanation: 'O ciclo do hábito ajuda a identificar onde ajustar: gatilho, rotina ou recompensa.'
      },
      {
        question: 'Para mudar um hábito, uma estratégia eficaz é:',
        choices: [
          'Trocar a rotina mantendo um gatilho parecido',
          'Esperar vontade aparecer',
          'Punir-se quando falhar',
          'Mudar tudo ao mesmo tempo'
        ],
        correctIndex: 0,
        hint: 'Mantenha uma peça, troque outra.',
        explanation: 'Trocar a rotina com o mesmo gatilho torna a mudança mais viável e rápida.'
      },
      {
        question: 'No contexto do app, o que é um "gatilho" bem desenhado?',
        choices: [
          'Missão diária com horário e lembrete leve',
          'Meta vaga sem prazo',
          'Um susto aleatório',
          'Uma cobrança pública'
        ],
        correctIndex: 0,
        hint: 'Gatilho bom é previsível e gentil.',
        explanation: 'Rotina se fixa com consistência e baixa fricção — não com exposição.'
      }
    ],
    practice: {
      title: 'Mapa do Hábito',
      duration: '6 min',
      steps: [
        'Escolha 1 hábito que você quer criar (ex.: 1 min de foco).',
        'Defina: gatilho (quando?), rotina (o que?) e recompensa (como celebrar?).',
        'Teste hoje uma vez.'
      ],
      evidencePrompt: 'Escreva Gatilho / Rotina / Recompensa em 3 linhas.',
      xp: 150
    }
  },
  {
    id: 'TED-010',
    title: 'Como Fazer do Estresse Seu Amigo',
    speaker: 'Kelly McGonigal',
    duration: '14',
    youtubeId: 'RcGyVTAoXEU',
    tedSlug: 'kelly_mcgonigal_how_to_make_stress_your_friend',
    thumbnail: 'https://img.youtube.com/vi/RcGyVTAoXEU/maxresdefault.jpg',
    summary: 'Estresse pode ser reinterpretado como sinal de importância e preparação. Mudar a narrativa interna pode melhorar resposta fisiológica e ação.',
    keyInsight: 'Você não elimina estresse: você aprende a usá-lo com inteligência.',
    lote: 3,
    categories: ['Neurociência', 'A', 'V'],
    xpReward: { watch: 100, quiz: 150, practice: 150 },
    quiz: [
      {
        question: 'Qual mudança de mentalidade o vídeo propõe sobre estresse?',
        choices: [
          'Estresse é sempre destrutivo',
          'Estresse pode ser útil quando interpretado como energia para agir',
          'Estresse deve ser ignorado',
          'Estresse some com força de vontade'
        ],
        correctIndex: 1,
        hint: 'Reenquadrar = mudar o significado.',
        explanation: 'A interpretação influencia comportamento e escolhas: "isso importa" pode virar foco.'
      },
      {
        question: 'Qual frase é um reenquadramento eficaz antes de uma prova/apresentação?',
        choices: [
          'Vou falhar, certeza',
          'Meu corpo está me preparando; vou começar pelo primeiro passo',
          'Preciso não sentir nada',
          'Se eu errar, acabou'
        ],
        correctIndex: 1,
        hint: 'Preparação + primeiro passo.',
        explanation: 'Reenquadrar reduz pânico e aumenta agência: ação pequena abre caminho.'
      },
      {
        question: 'Qual prática ajuda a regular estresse em 60 segundos?',
        choices: [
          'Respiração lenta e frase de preparo',
          'Acelerar mais ainda',
          'Reclamar com alguém',
          'Evitar a situação'
        ],
        correctIndex: 0,
        hint: 'Regular + direcionar.',
        explanation: 'Respiração lenta ativa sistema de calma; frase dá direção.'
      }
    ],
    practice: {
      title: 'Reenquadramento do Estresse',
      duration: '4 min',
      steps: [
        'Escolha 1 situação que te dá nervoso hoje.',
        'Escreva: "Isso importa porque…" (1 frase).',
        'Defina 1 primeiro passo de 2 minutos.',
        'Faça agora.'
      ],
      evidencePrompt: 'Registre a frase e o primeiro passo (sem detalhes pessoais).',
      xp: 150
    }
  },
  {
    id: 'TED-011',
    title: 'O Paradoxo da Escolha',
    speaker: 'Barry Schwartz',
    duration: '19',
    youtubeId: 'VO6XEQIsCoM',
    tedSlug: 'barry_schwartz_the_paradox_of_choice',
    thumbnail: 'https://img.youtube.com/vi/VO6XEQIsCoM/maxresdefault.jpg',
    summary: 'Mais opções nem sempre significam mais liberdade: podem gerar paralisia e arrependimento. O vídeo ensina a simplificar escolhas com critérios claros.',
    keyInsight: 'Menos escolhas, melhor decisão: critério > catálogo infinito.',
    lote: 3,
    categories: ['Paradoxos', 'A'],
    xpReward: { watch: 100, quiz: 150, practice: 150 },
    quiz: [
      {
        question: 'Qual efeito negativo de muitas opções o vídeo destaca?',
        choices: [
          'Melhora automática da satisfação',
          'Paralisia e arrependimento',
          'Mais foco',
          'Mais gratidão'
        ],
        correctIndex: 1,
        hint: 'Excesso gera travamento.',
        explanation: 'Muitas opções aumentam custo mental e a sensação de "poderia ter sido melhor".'
      },
      {
        question: 'Uma estratégia para reduzir paralisia é:',
        choices: [
          'Abrir mais 20 opções',
          'Definir 2–3 critérios e escolher rápido',
          'Perguntar para todo mundo',
          'Esperar a opção perfeita'
        ],
        correctIndex: 1,
        hint: 'Critérios fecham o funil.',
        explanation: 'Critérios limitam o espaço de decisão e tornam a escolha executável.'
      },
      {
        question: 'Qual frase representa o princípio de "satisficer" (bom o suficiente)?',
        choices: [
          'Só vale se for perfeito',
          'Escolho o que atende meus critérios e sigo em frente',
          'Vou escolher e trocar toda hora',
          'Vou esperar mais opções'
        ],
        correctIndex: 1,
        hint: 'Executar é parte da felicidade.',
        explanation: 'Boa decisão é a que você consegue viver e construir — não a imaginária perfeita.'
      }
    ],
    practice: {
      title: 'Escolha com 3 Critérios',
      duration: '5 min',
      steps: [
        'Escolha 1 decisão pequena (ex.: atividade, estudo, lazer).',
        'Defina 3 critérios (ex.: tempo, energia, utilidade).',
        'Escolha a primeira opção que atende e execute por 10 min.'
      ],
      evidencePrompt: 'Liste seus 3 critérios e a escolha feita.',
      xp: 150
    }
  },
  {
    id: 'TED-012',
    title: 'A Armadilha da Felicidade',
    speaker: 'Russ Harris',
    duration: '14',
    youtubeId: 'GnSHpBRLJrQ',
    tedSlug: 'russ_harris_the_reality_slap',
    thumbnail: 'https://img.youtube.com/vi/GnSHpBRLJrQ/maxresdefault.jpg',
    summary: 'Buscar felicidade como meta rígida pode virar armadilha. O vídeo propõe flexibilidade psicológica: aceitar emoções e agir por valores.',
    keyInsight: 'Bem-estar cresce quando você age por valores, não por perfeição emocional.',
    lote: 3,
    categories: ['Paradoxos', 'M'],
    xpReward: { watch: 100, quiz: 150, practice: 150 },
    quiz: [
      {
        question: 'A "armadilha da felicidade" se parece com:',
        choices: [
          'Aceitar emoções e seguir',
          'Exigir sentir-se bem o tempo todo',
          'Ser gentil consigo',
          'Definir valores'
        ],
        correctIndex: 1,
        hint: 'A armadilha é a exigência.',
        explanation: 'A exigência de felicidade constante aumenta frustração e evita ação útil.'
      },
      {
        question: 'Qual é uma resposta mais saudável para pensamentos difíceis?',
        choices: [
          'Brigar com o pensamento',
          'Notar o pensamento e escolher uma ação por valor',
          'Fingir que não existe',
          'Desistir da tarefa'
        ],
        correctIndex: 1,
        hint: 'Notar e escolher é o núcleo.',
        explanation: 'Flexibilidade é observar a mente e ainda agir no que importa.'
      },
      {
        question: 'Em sala, flexibilidade psicológica significa:',
        choices: [
          'Nunca sentir ansiedade',
          'Sentir ansiedade e mesmo assim começar pelo primeiro passo',
          'Ignorar colegas',
          'Exigir perfeição'
        ],
        correctIndex: 1,
        hint: 'Sentir + agir.',
        explanation: 'O objetivo é reduzir evitamento: emoção vem e vai, ação constrói.'
      }
    ],
    practice: {
      title: 'Ação por Valor',
      duration: '6 min',
      steps: [
        'Escolha 1 valor (ex.: aprender, ajudar, coragem).',
        'Escreva 1 pensamento difícil que apareceu hoje.',
        'Complete: "Mesmo com isso, eu posso…" e faça 1 ação de 5 min.'
      ],
      evidencePrompt: 'Registre valor + ação (sem expor detalhes pessoais).',
      xp: 150
    }
  },
  {
    id: 'TED-013',
    title: 'Quer Ser Feliz? Seja Grato',
    speaker: 'David Steindl-Rast',
    duration: '14',
    youtubeId: 'UtBsl3j0YRQ',
    tedSlug: 'david_steindl_rast_want_to_be_happy_be_grateful',
    thumbnail: 'https://img.youtube.com/vi/UtBsl3j0YRQ/maxresdefault.jpg',
    summary: 'Gratidão é uma forma de atenção: treinar o olhar para o que funciona muda humor e relações. O vídeo enfatiza prática simples e repetível.',
    keyInsight: 'O que você treina na atenção, vira seu "mundo percebido".',
    lote: 4,
    categories: ['P', 'R'],
    xpReward: { watch: 100, quiz: 150, practice: 150 },
    quiz: [
      {
        question: 'Qual é o mecanismo central da gratidão no vídeo?',
        choices: [
          'Negar problemas',
          'Treinar atenção para reconhecer valor e apoio',
          'Comparar-se com quem tem menos',
          'Fingir alegria'
        ],
        correctIndex: 1,
        hint: 'Gratidão = atenção treinada.',
        explanation: 'Você aprende a perceber o que sustenta você e os outros — isso muda clima e escolhas.'
      },
      {
        question: 'Qual prática é mais consistente com a proposta?',
        choices: [
          'Listar 3 coisas novas e específicas por dia',
          'Repetir a mesma frase sempre',
          'Esperar momentos grandiosos',
          'Só agradecer quando ganhar algo'
        ],
        correctIndex: 0,
        hint: 'Novo + específico.',
        explanation: 'A novidade mantém o cérebro atento; o específico ancora a memória.'
      },
      {
        question: 'Como conectar gratidão com relações?',
        choices: [
          'Guardar para si',
          'Agradecer diretamente a pessoa com frase específica',
          'Publicar nas redes sempre',
          'Exigir reciprocidade'
        ],
        correctIndex: 1,
        hint: 'Direto + claro.',
        explanation: 'Apreço expresso fortalece vínculo e aumenta cooperação.'
      }
    ],
    practice: {
      title: '3 Gratidões Novas',
      duration: '3 min',
      steps: [
        'Escreva 3 coisas boas de hoje (novas e específicas).',
        'Para 1 delas, escreva: "isso aconteceu porque…".',
        'Se quiser, agradeça alguém em 1 mensagem.'
      ],
      evidencePrompt: 'Registre 3 itens (sem nomes) + 1 causa provável.',
      xp: 150
    }
  },
  {
    id: 'TED-014',
    title: 'Você Está Adiando o Resto da Sua Vida?',
    speaker: 'Dan Ariely',
    duration: '17',
    youtubeId: 'sxjT-pGVrTA',
    tedSlug: 'dan_ariely_what_makes_us_feel_good_about_our_work',
    thumbnail: 'https://img.youtube.com/vi/sxjT-pGVrTA/maxresdefault.jpg',
    summary: 'Decisões humanas não são totalmente racionais: vieses e atalhos mentais influenciam escolhas. O vídeo ajuda a desenhar escolhas melhores com menos autoengano.',
    keyInsight: 'Melhorar decisão é criar "trilhos" — não confiar só na vontade.',
    lote: 4,
    categories: ['Neurociência', 'A'],
    xpReward: { watch: 100, quiz: 150, practice: 150 },
    quiz: [
      {
        question: 'O vídeo mostra que decisões ruins geralmente vêm de:',
        choices: [
          'Falta de inteligência',
          'Vieses e atalhos mentais',
          'Destino',
          'Sorte ruim eterna'
        ],
        correctIndex: 1,
        hint: 'O cérebro economiza energia.',
        explanation: 'Atalhos mentais são úteis, mas geram erros previsíveis. Entender isso permite corrigir.'
      },
      {
        question: 'Uma forma prática de reduzir viés é:',
        choices: [
          'Decidir sempre no impulso',
          'Criar um checklist de decisão',
          'Evitar pensar',
          'Copiar todo mundo'
        ],
        correctIndex: 1,
        hint: 'Checklist reduz erro repetido.',
        explanation: 'Checklists externalizam critérios e reduzem decisões automáticas ruins.'
      },
      {
        question: 'Qual pergunta é um bom "freio" antes de uma escolha importante?',
        choices: [
          'O que vai me dar mais like?',
          'O que eu vou querer que meu eu de amanhã agradeça?',
          'O que é mais dramático?',
          'O que evita qualquer esforço?'
        ],
        correctIndex: 1,
        hint: 'Converse com seu "eu futuro".',
        explanation: 'A pergunta cria perspectiva temporal e reduz imediatismo.'
      }
    ],
    practice: {
      title: 'Checklist de Decisão',
      duration: '5 min',
      steps: [
        'Escolha 1 decisão pequena (ex.: estudar agora ou depois).',
        'Escreva 3 critérios: tempo, benefício, custo.',
        'Escolha e execute 10 minutos.',
        'Reflita: o critério funcionou?'
      ],
      evidencePrompt: 'Registre seus 3 critérios + decisão tomada.',
      xp: 150
    }
  },
  {
    id: 'TED-015',
    title: 'O Quebra-Cabeça da Motivação',
    speaker: 'Dan Pink',
    duration: '18',
    youtubeId: 'rrkrvAUbU9Y',
    tedSlug: 'dan_pink_the_puzzle_of_motivation',
    thumbnail: 'https://img.youtube.com/vi/rrkrvAUbU9Y/maxresdefault.jpg',
    summary: 'Motivação sustentável cresce com autonomia, maestria e propósito. Recompensas externas podem funcionar no curto prazo, mas enfraquecer o longo prazo.',
    keyInsight: 'Motivação forte é design de contexto: autonomia + progresso + sentido.',
    lote: 4,
    categories: ['Neurociência', 'E', 'M'],
    xpReward: { watch: 100, quiz: 150, practice: 150 },
    quiz: [
      {
        question: 'Quais são os 3 motores de motivação destacados no vídeo?',
        choices: [
          'Fama, dinheiro, poder',
          'Autonomia, maestria e propósito',
          'Pressão, medo, cobrança',
          'Sorte, talento, destino'
        ],
        correctIndex: 1,
        hint: 'A/M/P = trio clássico.',
        explanation: 'Autonomia (escolha), maestria (melhora) e propósito (significado) sustentam o esforço.'
      },
      {
        question: 'Qual exemplo aumenta autonomia no estudo?',
        choices: [
          'Escolher a ordem das tarefas (com meta clara)',
          'Ser proibido de escolher qualquer coisa',
          'Estudar sem saber por quê',
          'Comparar-se com todos'
        ],
        correctIndex: 0,
        hint: 'Autonomia = escolha com estrutura.',
        explanation: 'Escolher caminho dentro de uma meta aumenta adesão e sensação de controle.'
      },
      {
        question: 'O que mais reforça maestria?',
        choices: [
          'Feedback construtivo e progresso visível',
          'Perfeição exigida desde o início',
          'Críticas vagas',
          'Comparação com os melhores'
        ],
        correctIndex: 0,
        hint: 'Ver progresso sustenta esforço.',
        explanation: 'Maestria cresce com feedback claro e percepção de avanço — não com perfeição inicial.'
      }
    ],
    practice: {
      title: 'Mapa AMP',
      duration: '6 min',
      steps: [
        'Autonomia: escolha 1 tarefa e defina como você vai começar (2 min).',
        'Maestria: defina 1 micro-meta melhorável (ex.: 5 linhas).',
        'Propósito: escreva "isso importa porque…" (1 frase).',
        'Execute por 10 min.'
      ],
      evidencePrompt: 'Registre A/M/P em 3 linhas.',
      xp: 150
    }
  },
  {
    id: 'TED-016',
    title: 'Agilidade Emocional',
    speaker: 'Susan David',
    duration: '16',
    youtubeId: 'NDQ1Mi5I4rg',
    tedSlug: 'susan_david_the_gift_and_power_of_emotional_courage',
    thumbnail: 'https://img.youtube.com/vi/NDQ1Mi5I4rg/maxresdefault.jpg',
    summary: 'Agilidade emocional é encarar emoções com coragem e clareza. O vídeo ensina a nomear, aceitar e escolher ações alinhadas a valores.',
    keyInsight: 'Nomear emoção reduz força; escolher valor aumenta direção.',
    lote: 5,
    categories: ['Neurociência', 'P', 'M'],
    xpReward: { watch: 100, quiz: 150, practice: 150 },
    quiz: [
      {
        question: 'Agilidade emocional significa:',
        choices: [
          'Nunca sentir emoções difíceis',
          'Sentir, nomear e escolher ação por valor',
          'Reprimir e seguir',
          'Explodir para aliviar'
        ],
        correctIndex: 1,
        hint: 'Sentir + escolher = agilidade.',
        explanation: 'Agilidade é responder com intenção, não com piloto automático.'
      },
      {
        question: 'Qual frase é um exemplo de nomeação útil?',
        choices: [
          'Sou um fracasso',
          'Estou sentindo ansiedade agora',
          'Nada presta',
          'Vou sumir'
        ],
        correctIndex: 1,
        hint: 'Separar emoção de identidade.',
        explanation: '"Estou sentindo" cria distância saudável entre você e a emoção.'
      },
      {
        question: 'Por que nomear emoções ajuda?',
        choices: [
          'Faz a emoção sumir instantaneamente',
          'Reduz intensidade e abre espaço para escolha',
          'Prova que você é racional',
          'Impressiona os outros'
        ],
        correctIndex: 1,
        hint: 'Nome = regulação.',
        explanation: 'Nomear ativa córtex pré-frontal e reduz ativação da amígdala.'
      }
    ],
    practice: {
      title: 'Nomear e Escolher',
      duration: '5 min',
      steps: [
        'Escreva: "Estou sentindo…" (1 palavra).',
        'Escreva: "Isso faz sentido porque…" (1 frase).',
        'Escolha 1 valor (ex.: respeito, coragem).',
        'Faça 1 ação pequena por esse valor (3 min).'
      ],
      evidencePrompt: 'Registre emoção + valor + ação (sem nomes).',
      xp: 150
    }
  },
  {
    id: 'TED-017',
    title: 'Ouvindo a Vergonha',
    speaker: 'Brené Brown',
    duration: '20',
    youtubeId: 'psN1DORYYV0',
    tedSlug: 'brene_brown_listening_to_shame',
    thumbnail: 'https://img.youtube.com/vi/psN1DORYYV0/maxresdefault.jpg',
    summary: 'Vergonha cresce no silêncio e diminui com empatia e linguagem clara. O vídeo mostra como reconhecer vergonha sem se definir por ela.',
    keyInsight: 'Empatia é antídoto: vergonha não precisa dirigir sua história.',
    lote: 5,
    categories: ['R', 'M'],
    xpReward: { watch: 100, quiz: 150, practice: 150 },
    quiz: [
      {
        question: 'O que costuma fortalecer vergonha?',
        choices: [
          'Empatia e conversa segura',
          'Silêncio e isolamento',
          'Humor respeitoso',
          'Pedir ajuda'
        ],
        correctIndex: 1,
        hint: 'Vergonha adora o escuro.',
        explanation: 'Isolamento mantém vergonha ativa. Conexão segura reduz impacto.'
      },
      {
        question: 'Qual abordagem é mais útil quando erro acontece?',
        choices: [
          '"Eu sou ruim"',
          '"Eu errei, posso reparar e aprender"',
          '"Vou sumir"',
          '"Vou culpar alguém"'
        ],
        correctIndex: 1,
        hint: 'Separar ação de identidade.',
        explanation: 'Ajudar a separar "fiz algo" de "sou algo" reduz vergonha e aumenta aprendizagem.'
      },
      {
        question: 'Qual é um sinal de coragem no contexto do vídeo?',
        choices: [
          'Expor alguém para "resolver"',
          'Compartilhar com alguém confiável e pedir apoio',
          'Fingir que nada aconteceu',
          'Atacar antes de ser atacado'
        ],
        correctIndex: 1,
        hint: 'Confiança + limites.',
        explanation: 'Coragem = falar com segurança, não espetáculo. Empatia e limites sustentam reparo.'
      }
    ],
    practice: {
      title: 'Reparo em 2 Frases',
      duration: '4 min',
      steps: [
        'Escreva 1 erro pequeno (sem nomes).',
        'Frase 1: "Eu errei em…" (concreto).',
        'Frase 2: "Eu posso reparar fazendo…" (ação pequena).'
      ],
      evidencePrompt: 'Registre as 2 frases (sem identificar pessoas).',
      xp: 150
    }
  },
  {
    id: 'TED-018',
    title: 'Resiliência: Como Superar Adversidades',
    speaker: 'Lucy Hone',
    duration: '16',
    youtubeId: 'NWH8N-BvhAw',
    tedSlug: 'lucy_hone_the_three_secrets_of_resilient_people',
    thumbnail: 'https://img.youtube.com/vi/NWH8N-BvhAw/maxresdefault.jpg',
    summary: 'Resiliência não é "ser forte o tempo todo": é foco no que controla, significado e prática diária de perspectiva. O vídeo traz princípios simples para seguir em frente.',
    keyInsight: 'Resiliência é um conjunto de escolhas repetidas, não um talento raro.',
    lote: 5,
    categories: ['A', 'M', 'V'],
    xpReward: { watch: 100, quiz: 150, practice: 150 },
    quiz: [
      {
        question: 'Um princípio clássico de resiliência é:',
        choices: [
          'Focar no que você não controla',
          'Focar no que você pode influenciar',
          'Esperar ajuda externa sempre',
          'Nunca pedir ajuda'
        ],
        correctIndex: 1,
        hint: 'Controle direciona energia.',
        explanation: 'Ação dentro do círculo de controle reduz paralisia e aumenta esperança.'
      },
      {
        question: 'Qual atitude fortalece resiliência no dia a dia?',
        choices: [
          'Catastrofizar',
          'Buscar sentido e micro-ação',
          'Comparar-se sempre',
          'Se isolar'
        ],
        correctIndex: 1,
        hint: 'Sentido + ação pequena.',
        explanation: 'Micro-ações evitam paralisia e constroem esperança funcional.'
      },
      {
        question: 'Qual frase ajuda a sair do travamento?',
        choices: [
          '"Nada adianta"',
          '"Qual é o próximo passo de 2 minutos?"',
          '"Vou esperar passar"',
          '"Vou resolver tudo agora"'
        ],
        correctIndex: 1,
        hint: 'Pequeno é poderoso.',
        explanation: 'O passo de 2 minutos reinicia movimento e reduz ansiedade por perfeição.'
      }
    ],
    practice: {
      title: 'Próximo Passo',
      duration: '3 min',
      steps: [
        'Escreva 1 problema em 5 palavras.',
        'Escreva 1 coisa sob seu controle agora.',
        'Faça 1 passo de 2 min (mensagem, rascunho, organização).'
      ],
      evidencePrompt: 'Registre problema + passo (sem detalhes sensíveis).',
      xp: 150
    }
  },
  {
    id: 'TED-019',
    title: 'O Poder de Acreditar Que Você Pode Melhorar',
    speaker: 'Carol Dweck',
    duration: '10',
    youtubeId: '_X0mgOOSpLU',
    tedSlug: 'carol_dweck_the_power_of_believing_that_you_can_improve',
    thumbnail: 'https://img.youtube.com/vi/_X0mgOOSpLU/maxresdefault.jpg',
    summary: 'Mentalidade de crescimento: habilidades se desenvolvem com prática, estratégia e feedback. O vídeo muda "sou assim" para "ainda estou aprendendo".',
    keyInsight: '"Ainda" é uma palavra que abre futuro.',
    lote: 6,
    categories: ['Neurociência', 'A', 'E'],
    xpReward: { watch: 100, quiz: 150, practice: 150 },
    quiz: [
      {
        question: 'Mentalidade de crescimento significa:',
        choices: [
          'Talento é tudo',
          'Habilidade melhora com prática e estratégia',
          'Erro é fracasso',
          'Não preciso me esforçar'
        ],
        correctIndex: 1,
        hint: 'Prática + estratégia = melhora.',
        explanation: 'A crença de que você pode melhorar aumenta persistência e aprendizado.'
      },
      {
        question: 'Qual palavra-chave do vídeo transforma "não consigo" em esperança?',
        choices: [
          '"Nunca"',
          '"Ainda"',
          '"Impossível"',
          '"Perfeito"'
        ],
        correctIndex: 1,
        hint: '"Ainda" muda tudo.',
        explanation: '"Ainda não consigo" reconhece o progresso como processo, não estado fixo.'
      },
      {
        question: 'Como aplicar mentalidade de crescimento em sala?',
        choices: [
          'Elogiar "você é inteligente"',
          'Elogiar "você se esforçou e tentou estratégias novas"',
          'Ignorar erros',
          'Comparar com o melhor da turma'
        ],
        correctIndex: 1,
        hint: 'Processo > traço.',
        explanation: 'Elogiar esforço e estratégia fortalece persistência; elogiar traço fixo pode limitar.'
      }
    ],
    practice: {
      title: 'Ainda + Estratégia',
      duration: '4 min',
      steps: [
        'Escolha 1 coisa que você "ainda não" faz bem.',
        'Escreva: "Ainda não consigo…, mas posso tentar…".',
        'Defina 1 micro-estratégia nova.',
        'Teste por 5 minutos.'
      ],
      evidencePrompt: 'Registre o "ainda não" + a estratégia testada.',
      xp: 150
    }
  },
  {
    id: 'TED-020',
    title: 'Tente Algo Novo por 30 Dias',
    speaker: 'Matt Cutts',
    duration: '3',
    youtubeId: 'UNP03fDSj1U',
    tedSlug: 'matt_cutts_try_something_new_for_30_days',
    thumbnail: 'https://img.youtube.com/vi/UNP03fDSj1U/maxresdefault.jpg',
    summary: 'Experimentos de 30 dias são viáveis e reveladores: você testa, aprende e decide continuar ou não. O foco é ação pequena e sustentável.',
    keyInsight: '30 dias é tempo suficiente para testar e decidir.',
    lote: 6,
    categories: ['A', 'E'],
    xpReward: { watch: 100, quiz: 75, practice: 150 },
    quiz: [
      {
        question: 'O vídeo propõe desafios de 30 dias porque:',
        choices: [
          'São muito longos e difíceis',
          'São tempo suficiente para testar sem compromisso eterno',
          'Garantem perfeição',
          'Funcionam sem esforço'
        ],
        correctIndex: 1,
        hint: 'Teste, não contrato.',
        explanation: '30 dias criam estrutura sem pressão de "para sempre".'
      },
      {
        question: 'Qual é a melhor forma de começar?',
        choices: [
          'Meta enorme e complexa',
          'Ação pequena e clara, todo dia',
          'Esperar motivação',
          'Fazer só quando sobrar tempo'
        ],
        correctIndex: 1,
        hint: 'Pequeno + diário.',
        explanation: 'Consistência supera intensidade: pequeno e todo dia constrói hábito.'
      }
    ],
    practice: {
      title: 'Desafio 30 Dias',
      duration: '3 min',
      steps: [
        'Escolha 1 coisa pequena para fazer por 30 dias.',
        'Escreva: "Vou [ação] todos os dias por 30 dias".',
        'Comece hoje com o dia 1.'
      ],
      evidencePrompt: 'Registre sua escolha e marque "Dia 1 feito".',
      xp: 150
    }
  }
];

// Função helper para obter vídeo destaque (primeiro do lote 1)
export const getFeaturedVideo = (): TEDVideo => {
  return TED_VIDEOS.find(v => v.id === 'TED-001') || TED_VIDEOS[0];
};

// Função helper para filtrar por categoria
export const filterByCategory = (category: string): TEDVideo[] => {
  if (category === 'Todos') return TED_VIDEOS;
  return TED_VIDEOS.filter(v => 
    (v.categories as readonly string[]).includes(category) || 
    v.lote.toString() === category.replace('Lote ', '')
  );
};

// Função helper para calcular XP total de um vídeo
export const getTotalXP = (video: TEDVideo): number => {
  return video.xpReward.watch + video.xpReward.quiz + video.xpReward.practice;
};
