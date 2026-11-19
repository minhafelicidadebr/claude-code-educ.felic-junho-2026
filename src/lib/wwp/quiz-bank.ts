/**
 * WWP · Banco de Quizzes Adaptativos (D1-QUIZ)
 * Estrutura: 3 níveis (foundation → applied → systems)
 * Cada questão: stem + 4 opções + explicação do certo/errado + evidência
 * Princípios: Retrieval Practice (Roediger & Karpicke) + Feedback Formativo (Hattie)
 */
import type { DriverSlug } from './drivers';

export type QuizLevel = 'foundation' | 'applied' | 'systems';

export type QuizQuestion = {
  id: string;
  level: QuizLevel;
  stem: string;
  options: string[];
  /** Index da opção correta */
  correct: number;
  /** Explicação por opção (mesmo tamanho de options) */
  rationale: string[];
  /** ID da evidência do catálogo (ExplainWhy) */
  evidenceId?: string;
  /** Mecanismo psicossocial em 1 frase (mostrado no feedback) */
  mechanism: string;
};

export type DriverQuiz = {
  driverSlug: DriverSlug;
  questions: QuizQuestion[];
};

export const WWP_QUIZ_BANK: DriverQuiz[] = [
  {
    driverSlug: 'management',
    questions: [
      {
        id: 'mgt-q1',
        level: 'foundation',
        stem: 'Qual a forma mais robusta de criar segurança psicológica em um time?',
        options: [
          'Premiar publicamente quem nunca erra',
          'O líder modela vulnerabilidade e admite os próprios erros primeiro',
          'Estabelecer metas mais agressivas para mostrar confiança',
          'Reuniões mensais 1:1 obrigatórias',
        ],
        correct: 1,
        rationale: [
          'Premiar acerto cria medo de errar — reduz reporte de problemas e inovação.',
          '✅ Edmondson (1999): segurança psicológica nasce quando o líder normaliza falar de erro sem punição.',
          'Metas mais agressivas sem suporte aumentam estresse, não confiança.',
          '1:1 ajuda, mas não substitui a modelagem cultural feita pela liderança em público.',
        ],
        evidenceId: 'EVD-MGT-EDMONDSON',
        mechanism: 'Líderes que admitem o próprio erro autorizam o time a fazer o mesmo.',
      },
      {
        id: 'mgt-q2',
        level: 'applied',
        stem: 'Numa retrospectiva onde ninguém aponta problemas reais, qual é a hipótese mais provável?',
        options: [
          'O time está performando perfeitamente',
          'Falta segurança psicológica — silêncio é sintoma, não saúde',
          'A retrospectiva está mal facilitada tecnicamente',
          'O time precisa de mais treinamento técnico',
        ],
        correct: 1,
        rationale: [
          'Silêncio universal raramente indica perfeição — indica medo ou desengajamento.',
          '✅ Silêncio sistemático é sinal-vermelho cultural. Investigue 1:1 antes de "consertar" o ritual.',
          'Pode contribuir, mas não é a causa-raiz mais comum.',
          'Treinamento técnico não destrava conversa difícil.',
        ],
        evidenceId: 'EVD-MGT-EDMONDSON',
        mechanism: 'Silêncio em retro = baixa segurança psicológica até prova em contrário.',
      },
      {
        id: 'mgt-q3',
        level: 'systems',
        stem: 'Você é gestor e percebe que pessoas só dão feedback honesto via canais privados. Qual intervenção sistêmica?',
        options: [
          'Punir quem usar canais privados — exigir transparência',
          'Criar rituais públicos de "erros que aprendi essa semana" começando por você',
          'Aumentar a frequência de avaliações 360',
          'Anunciar uma política de "tolerância zero" a feedback anônimo',
        ],
        correct: 1,
        rationale: [
          'Punir só consolida o canal escondido — atacaria sintoma.',
          '✅ Modelagem em público + ritual recorrente cria nova norma. Vulnerabilidade do líder é a chave.',
          '360 sem segurança vira teatro: as respostas seguem o medo.',
          '"Tolerância zero" amplifica o medo que causa o anonimato.',
        ],
        evidenceId: 'EVD-MGT-EDMONDSON',
        mechanism: 'Mude o ritual público antes de exigir mudança individual.',
      },
    ],
  },
  {
    driverSlug: 'stress',
    questions: [
      {
        id: 'str-q1',
        level: 'foundation',
        stem: 'Segundo o modelo Demand-Control de Karasek, alto estresse ocupacional combina:',
        options: [
          'Alta demanda + alto controle',
          'Alta demanda + baixo controle',
          'Baixa demanda + alto controle',
          'Baixa demanda + baixo controle',
        ],
        correct: 1,
        rationale: [
          'Alta demanda com controle gera "trabalho ativo" — desafiador, mas saudável.',
          '✅ A combinação tóxica é demanda alta sem autonomia — preditor de burnout e doença cardiovascular.',
          'Trabalho passivo: pouco crescimento, mas baixo estresse agudo.',
          'Trabalho de baixa pressão: tédio, mas não estresse crônico.',
        ],
        evidenceId: 'EVD-STRESS-KARASEK',
        mechanism: 'Estresse ocupacional não é só carga — é carga sem autonomia.',
      },
      {
        id: 'str-q2',
        level: 'applied',
        stem: 'Time relatando exaustão. Qual intervenção tem maior efeito comprovado?',
        options: [
          'Workshop individual de mindfulness',
          'Redesenhar processos para devolver controle e clareza ao time',
          'Bonificação por entrega no prazo',
          'Mais reuniões de alinhamento',
        ],
        correct: 1,
        rationale: [
          'Mindfulness ajuda, mas OMS (2022) prioriza intervenção organizacional sobre individual.',
          '✅ Atacar a fonte (Karasek + WHO 2022): redistribuir decisão e remover bloqueios estruturais.',
          'Bônus aumenta pressão sem mudar a fonte do estresse.',
          'Mais reunião costuma ser parte do problema, não solução.',
        ],
        evidenceId: 'EVD-ENERGY-WHO',
        mechanism: 'Intervenção sistêmica > individual quando a fonte é estrutural.',
      },
      {
        id: 'str-q3',
        level: 'systems',
        stem: 'Política de bem-estar mais coerente com a evidência atual:',
        options: [
          'Sala de descanso e fruta na cozinha',
          'Auditoria de carga + mapa de decisão por papel + revisão trimestral',
          'App de meditação pago para todos',
          'Sexta-feira sem reunião',
        ],
        correct: 1,
        rationale: [
          'Benefício superficial — não toca demanda nem controle.',
          '✅ Diagnóstico estrutural + redesign do trabalho é o que move COPSOQ a longo prazo.',
          'Útil como apoio, mas não substitui mudança organizacional.',
          'Bom paliativo, mas não muda fonte se carga ≠ tempo disponível.',
        ],
        evidenceId: 'EVD-ENERGY-WHO',
        mechanism: 'Bem-estar real é desenho do trabalho, não decoração.',
      },
    ],
  },
  {
    driverSlug: 'purpose',
    questions: [
      {
        id: 'pur-q1',
        level: 'foundation',
        stem: 'No modelo PERMA de Seligman, propósito (Meaning) refere-se a:',
        options: [
          'Sentir prazer no momento presente',
          'Servir a algo maior que você mesmo',
          'Atingir metas profissionais ambiciosas',
          'Ter relações próximas e saudáveis',
        ],
        correct: 1,
        rationale: [
          'Isso é Positive Emotion (P de PERMA), não Meaning.',
          '✅ Meaning = conexão com algo maior. Pilar central da florescência humana (Seligman, 2011).',
          'Isso é Achievement (A de PERMA).',
          'Isso é Relationships (R de PERMA).',
        ],
        evidenceId: 'TED-SELIGMAN',
        mechanism: 'Propósito é serviço a algo maior — não autorrealização individual.',
      },
      {
        id: 'pur-q2',
        level: 'applied',
        stem: 'Funcionário talentoso pedindo demissão sem razão clara. Hipótese mais provável?',
        options: [
          'Oferta salarial melhor em outro lugar',
          'Desconexão entre o trabalho diário e algo significativo',
          'Conflito com o gestor direto',
          'Cansaço temporário — basta férias',
        ],
        correct: 1,
        rationale: [
          'Pode ser fator, mas talento sai por sentido antes de salário em pesquisas atuais.',
          '✅ Crise de sentido aparece como "não sei mais por que faço isso". Investigue antes de oferecer aumento.',
          'Possível, mas não a hipótese principal sem dados.',
          'Férias mascaram, não resolvem crise de propósito.',
        ],
        evidenceId: 'TED-SELIGMAN',
        mechanism: 'Crise silenciosa de propósito é principal preditor de saída de alto desempenho.',
      },
    ],
  },
  {
    driverSlug: 'support',
    questions: [
      {
        id: 'sup-q1',
        level: 'foundation',
        stem: 'O Harvard Study (Waldinger) acompanhou pessoas por 80+ anos. Qual fator melhor previu saúde e bem-estar na velhice?',
        options: [
          'Renda acumulada',
          'Qualidade dos relacionamentos',
          'Nível de fama profissional',
          'Quantidade de exercícios',
        ],
        correct: 1,
        rationale: [
          'Renda importa até certo ponto, mas não foi o preditor mais forte.',
          '✅ Qualidade de vínculos previu saúde física, mental e longevidade — mais que renda ou status.',
          'Não correlacionou com bem-estar de longo prazo.',
          'Importa para saúde, mas não foi o fator nº 1.',
        ],
        evidenceId: 'TED-WALDINGER',
        mechanism: 'Vínculos de qualidade são infraestrutura biológica de saúde.',
      },
    ],
  },
  {
    driverSlug: 'achievement',
    questions: [
      {
        id: 'ach-q1',
        level: 'foundation',
        stem: 'Para entrar em "flow" (Csikszentmihalyi), o trabalho precisa ter:',
        options: [
          'Tarefas fáceis para evitar frustração',
          'Equilíbrio desafio/habilidade + feedback claro',
          'Recompensa material por cada etapa',
          'Trabalho em grupo grande',
        ],
        correct: 1,
        rationale: [
          'Tarefa fácil leva a tédio, não a flow.',
          '✅ Flow exige desafio um pouco acima da habilidade + feedback contínuo + meta clara.',
          'Recompensas externas reduzem motivação intrínseca (efeito de overjustification).',
          'Flow individual é mais comum que em grupo grande.',
        ],
        evidenceId: 'TED-CSIK',
        mechanism: 'Flow = desafio>habilidade em ~4-10%, com feedback rápido.',
      },
    ],
  },
  {
    driverSlug: 'learning',
    questions: [
      {
        id: 'learning-opportunity-1',
        level: 'applied',
        stem: 'Como apoiar docentes e pessoal de apoio a aprender um novo procedimento durante o trabalho?',
        options: [
          'Entregar o mesmo material a todos para estudar fora do expediente.',
          'Ouvir as necessidades, reservar tempo na jornada e praticar em uma tarefa real.',
          'Avaliar o aprendizado apenas pelo tempo de tela.',
          'Pedir que cada pessoa resolva sozinha as barreiras.',
        ],
        correct: 1,
        rationale: [
          'Verifique a pertinência do conteúdo e o tempo disponível para estudar.',
          'A formação pode partir das necessidades da equipe e ser testada na rotina.',
          'Tempo de tela indica participação. Praticar uma tarefa mostra o que foi aprendido.',
          'A organização pode remover barreiras de tempo, acesso e recursos.',
        ],
        evidenceId: 'WWP-2-0-LEARNING',
        mechanism: 'O capítulo de aprendizagem propõe oferecer oportunidades pertinentes e variadas. A aplicação escolar é uma adaptação autoral.',
      },
    ],
  },
];

/** Garante que todo driver tenha ao menos um conjunto fallback */
const FALLBACK_QUIZ: QuizQuestion[] = [
  {
    id: 'fallback-q1',
    level: 'foundation',
    stem: 'Como começar a investigar uma dificuldade recorrente no trabalho?',
    options: [
      'Aplicar o mesmo treinamento em todas as equipes.',
      'Conversar com quem realiza o trabalho e identificar a condição que pode ser mudada.',
      'Escolher uma solução somente pelo título de um driver.',
      'Tratar a situação apenas como uma questão individual.',
    ],
    correct: 1,
    rationale: [
      'Descubra primeiro quais condições e recursos são relevantes para aquela equipe.',
      'A escuta ajuda a identificar a condição de trabalho e a escolher o que acompanhar.',
      'O tema indica por onde investigar. A equipe precisa confirmar a situação concreta.',
      'Considere também tarefas, prazos, recursos e regras que a organização pode mudar.',
    ],
    evidenceId: 'WWP-2-0',
    mechanism: 'Medir, compreender a situação de trabalho e decidir em equipe o que vale testar.',
  },
];

export function getQuizForDriver(slug: DriverSlug): QuizQuestion[] {
  const found = WWP_QUIZ_BANK.find((q) => q.driverSlug === slug);
  return found?.questions ?? FALLBACK_QUIZ;
}
