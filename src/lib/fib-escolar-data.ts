// ============================================
// FIB ESCOLAR — Felicidade Interna Bruta adaptada para Estudantes
// Baseado em FURTADO, C. A. (2020). FIB-T.
// 9 Domínios agrupados em 3 Fatores.
// Escala: 0 (Discordo totalmente) a 4 (Concordo totalmente)
// ============================================

export type FibFactor = 'padrao_vida' | 'bem_estar' | 'satisfacao_escola';

export interface FibQuestion {
  id: string;
  text: string;
  factor: FibFactor;
  domain: string;
}

export const FIB_SCALE_OPTIONS = [
  { value: 0, label: 'Discordo totalmente', color: 'bg-red-500', emoji: '😔' },
  { value: 1, label: 'Discordo', color: 'bg-orange-500', emoji: '😕' },
  { value: 2, label: 'Nem concordo nem discordo', color: 'bg-yellow-500', emoji: '😐' },
  { value: 3, label: 'Concordo parcialmente', color: 'bg-emerald-500', emoji: '😊' },
  { value: 4, label: 'Concordo totalmente', color: 'bg-green-500', emoji: '🌟' },
];

// ── FATOR 1: PADRÃO DE VIDA (Domínios: Padrão de Vida, Educação e Cultura) ──
// Adaptado de contexto laboral para contexto estudantil
export const FIB_ESCOLAR_QUESTIONS: FibQuestion[] = [
  // Fator 1 — Padrão de Vida (12 itens)
  { id: 'fib_pv1', text: 'Minha família tem condições de vida que me permitem estudar com tranquilidade.', factor: 'padrao_vida', domain: 'Padrão de Vida' },
  { id: 'fib_pv2', text: 'Nos últimos 12 meses experimentei realização pessoal.', factor: 'padrao_vida', domain: 'Padrão de Vida' },
  { id: 'fib_pv3', text: 'Nos últimos 12 meses assisti a filmes, séries ou documentários que me fizeram refletir.', factor: 'padrao_vida', domain: 'Cultura' },
  { id: 'fib_pv4', text: 'Consigo planejar objetivos de médio e longo prazo para minha vida.', factor: 'padrao_vida', domain: 'Padrão de Vida' },
  { id: 'fib_pv5', text: 'Nos últimos 12 meses fiz ao menos uma viagem de lazer com família ou amigos.', factor: 'padrao_vida', domain: 'Cultura' },
  { id: 'fib_pv6', text: 'Tenho acesso aos materiais e recursos necessários para meus estudos.', factor: 'padrao_vida', domain: 'Padrão de Vida' },
  { id: 'fib_pv7', text: 'Nos últimos 12 meses realizei atividades voluntárias ou de ajuda comunitária.', factor: 'padrao_vida', domain: 'Educação' },
  { id: 'fib_pv8', text: 'Nos últimos 12 meses li livros por prazer ou curiosidade.', factor: 'padrao_vida', domain: 'Educação' },
  { id: 'fib_pv9', text: 'Nos últimos 12 meses participei de eventos culturais (shows, festas, exposições).', factor: 'padrao_vida', domain: 'Cultura' },
  { id: 'fib_pv10', text: 'Nos últimos 12 meses visitei museus, exposições ou espaços culturais.', factor: 'padrao_vida', domain: 'Cultura' },
  { id: 'fib_pv11', text: 'Nos últimos 12 meses participei de cursos, oficinas ou atividades de desenvolvimento pessoal.', factor: 'padrao_vida', domain: 'Educação' },
  { id: 'fib_pv12', text: 'Estou engajado(a) em algum tipo de aprendizado além da escola (curso, idioma, esporte etc.).', factor: 'padrao_vida', domain: 'Educação' },

  // Fator 2 — Bem-Estar (12 itens)
  { id: 'fib_be1', text: 'Considero-me uma pessoa feliz.', factor: 'bem_estar', domain: 'Bem-Estar Emocional' },
  { id: 'fib_be2', text: 'Minhas horas de sono são suficientes para meu descanso.', factor: 'bem_estar', domain: 'Saúde' },
  { id: 'fib_be3', text: 'Na minha rotina, experimento mais emoções positivas do que negativas.', factor: 'bem_estar', domain: 'Bem-Estar Emocional' },
  { id: 'fib_be4', text: 'Consigo organizar meu tempo entre estudos, lazer e descanso.', factor: 'bem_estar', domain: 'Uso do Tempo' },
  { id: 'fib_be5', text: 'Estou satisfeito(a) com minha saúde emocional.', factor: 'bem_estar', domain: 'Bem-Estar Emocional' },
  { id: 'fib_be6', text: 'Considero que cuido bem da minha saúde física.', factor: 'bem_estar', domain: 'Saúde' },
  { id: 'fib_be7', text: 'Minha rotina prevê tempo para estar com amigos e família.', factor: 'bem_estar', domain: 'Vitalidade Comunitária' },
  { id: 'fib_be8', text: 'Tenho práticas de cuidado com o meio ambiente (economia de água, reciclagem etc.).', factor: 'bem_estar', domain: 'Meio Ambiente' },
  { id: 'fib_be9', text: 'O estresse não compromete meu bem-estar no dia a dia.', factor: 'bem_estar', domain: 'Bem-Estar Emocional' },
  { id: 'fib_be10', text: 'Pratico atividades físicas regularmente.', factor: 'bem_estar', domain: 'Saúde' },
  { id: 'fib_be11', text: 'Nos últimos 12 meses estive saudável na maior parte do tempo.', factor: 'bem_estar', domain: 'Saúde' },
  { id: 'fib_be12', text: 'Sinto que tenho um propósito maior na minha vida.', factor: 'bem_estar', domain: 'Bem-Estar Emocional' },

  // Fator 3 — Satisfação com a Escola (8 itens)
  { id: 'fib_se1', text: 'Minha escola valoriza o respeito e a ética entre todos.', factor: 'satisfacao_escola', domain: 'Governança' },
  { id: 'fib_se2', text: 'Confio nos professores e gestores da minha escola.', factor: 'satisfacao_escola', domain: 'Governança' },
  { id: 'fib_se3', text: 'Sinto que tenho uma rede de apoio (amigos, professores, família) caso enfrente um problema.', factor: 'satisfacao_escola', domain: 'Vitalidade Comunitária' },
  { id: 'fib_se4', text: 'Estou satisfeito(a) com as oportunidades de aprendizagem oferecidas pela escola.', factor: 'satisfacao_escola', domain: 'Educação' },
  { id: 'fib_se5', text: 'A escola é flexível quando preciso lidar com situações pessoais importantes.', factor: 'satisfacao_escola', domain: 'Governança' },
  { id: 'fib_se6', text: 'A comunicação na minha escola é clara e eficaz.', factor: 'satisfacao_escola', domain: 'Governança' },
  { id: 'fib_se7', text: 'Os gestores e professores compartilham planos, metas e conquistas da escola.', factor: 'satisfacao_escola', domain: 'Governança' },
  { id: 'fib_se8', text: 'Sinto que tenho liberdade para expressar minhas opiniões na escola.', factor: 'satisfacao_escola', domain: 'Governança' },
];

// Factor details for reports
export const FIB_FACTOR_DETAILS: Record<FibFactor, {
  name: string;
  shortName: string;
  description: string;
  icon: string;
  color: string;
  bgColor: string;
  domains: string[];
  tips: string[];
}> = {
  padrao_vida: {
    name: 'Padrão de Vida',
    shortName: 'Padrão',
    description: 'Abrange condições materiais, acesso à educação, cultura e oportunidades de desenvolvimento pessoal.',
    icon: 'TrendingUp',
    color: 'text-amber-500',
    bgColor: 'bg-amber-500/20',
    domains: ['Padrão de Vida', 'Educação', 'Cultura'],
    tips: [
      'Explore atividades culturais gratuitas na sua cidade',
      'Crie um plano de leitura com temas que te interessam',
      'Participe de projetos voluntários na escola ou comunidade',
    ],
  },
  bem_estar: {
    name: 'Bem-Estar',
    shortName: 'Bem-Estar',
    description: 'Envolve saúde emocional, física, uso equilibrado do tempo, conexão comunitária e relação com o meio ambiente.',
    icon: 'Heart',
    color: 'text-rose-500',
    bgColor: 'bg-rose-500/20',
    domains: ['Bem-Estar Emocional', 'Saúde', 'Uso do Tempo', 'Vitalidade Comunitária', 'Meio Ambiente'],
    tips: [
      'Pratique o check-in emocional diário no app',
      'Reserve tempo para atividades físicas e lazer',
      'Cultive momentos de qualidade com amigos e família',
    ],
  },
  satisfacao_escola: {
    name: 'Satisfação com a Escola',
    shortName: 'Escola',
    description: 'Mede a percepção sobre governança, confiança, apoio, comunicação e liberdade de expressão no ambiente escolar.',
    icon: 'School',
    color: 'text-blue-500',
    bgColor: 'bg-blue-500/20',
    domains: ['Governança', 'Educação', 'Vitalidade Comunitária'],
    tips: [
      'Participe de grêmios ou conselhos estudantis',
      'Converse com seus professores sobre suas expectativas',
      'Sugira melhorias no canal de comunicação da escola',
    ],
  },
};

export const FIB_FACTOR_COLORS: Record<FibFactor, string> = {
  padrao_vida: 'hsl(45, 93%, 47%)',
  bem_estar: 'hsl(350, 89%, 60%)',
  satisfacao_escola: 'hsl(217, 91%, 60%)',
};

// Calculate FIB scores (0-4 scale)
export function calculateFibScores(answers: Record<string, number>): {
  scores: Record<FibFactor, number>;
  overallScore: number;
  domainScores: Record<string, number>;
} {
  const factorAnswers: Record<FibFactor, number[]> = {
    padrao_vida: [],
    bem_estar: [],
    satisfacao_escola: [],
  };
  const domainAnswers: Record<string, number[]> = {};

  FIB_ESCOLAR_QUESTIONS.forEach((q) => {
    if (answers[q.id] !== undefined) {
      factorAnswers[q.factor].push(answers[q.id]);
      if (!domainAnswers[q.domain]) domainAnswers[q.domain] = [];
      domainAnswers[q.domain].push(answers[q.id]);
    }
  });

  const scores: Record<FibFactor, number> = {
    padrao_vida: 0,
    bem_estar: 0,
    satisfacao_escola: 0,
  };

  (Object.keys(factorAnswers) as FibFactor[]).forEach((factor) => {
    const arr = factorAnswers[factor];
    if (arr.length > 0) {
      scores[factor] = arr.reduce((a, b) => a + b, 0) / arr.length;
    }
  });

  const domainScores: Record<string, number> = {};
  Object.entries(domainAnswers).forEach(([domain, arr]) => {
    if (arr.length > 0) {
      domainScores[domain] = arr.reduce((a, b) => a + b, 0) / arr.length;
    }
  });

  const allScores = Object.values(scores).filter(s => s > 0);
  const overallScore = allScores.length > 0
    ? allScores.reduce((a, b) => a + b, 0) / allScores.length
    : 0;

  return { scores, overallScore, domainScores };
}

// Score interpretation for FIB (0-4 scale)
export function getFibInterpretation(score: number): {
  label: string;
  color: string;
  bgColor: string;
  emoji: string;
  description: string;
} {
  if (score >= 3.2) return {
    label: 'Muito Feliz',
    color: 'text-green-400',
    bgColor: 'bg-green-500/20',
    emoji: '🌸',
    description: 'Você demonstra altos níveis de felicidade e satisfação nesta dimensão.',
  };
  if (score >= 2.4) return {
    label: 'Feliz',
    color: 'text-emerald-400',
    bgColor: 'bg-emerald-500/20',
    emoji: '🌳',
    description: 'Você está em um bom nível. Continue cultivando as práticas que funcionam.',
  };
  if (score >= 1.6) return {
    label: 'Moderado',
    color: 'text-yellow-400',
    bgColor: 'bg-yellow-500/20',
    emoji: '🌿',
    description: 'Há espaço para crescimento. Pequenas mudanças podem trazer grandes resultados.',
  };
  return {
    label: 'Em Desenvolvimento',
    color: 'text-red-400',
    bgColor: 'bg-red-500/20',
    emoji: '🌱',
    description: 'Esta dimensão precisa de atenção especial. Busque apoio e novas práticas.',
  };
}
