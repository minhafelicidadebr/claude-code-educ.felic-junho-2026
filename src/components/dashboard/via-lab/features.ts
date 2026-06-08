/**
 * Catálogo enriquecido das 9 funcionalidades premium do VIALearningLab.
 */
import {
  Compass, Repeat, Brain, Layers, Lightbulb, BookMarked, Network, Telescope, Target,
} from 'lucide-react';

export type LearningCategory = 'memoria' | 'recuperacao' | 'transferencia' | 'metacognicao' | 'habito' | 'criatividade';
export type Tier = 'core' | 'advanced' | 'mastery';

export type LearningFeature = {
  id: string;
  icon: React.ComponentType<{ className?: string }>;
  badge: string;
  category: LearningCategory;
  tier: Tier;
  title: string;
  pitch: string;
  science: string;
  uplift: { metric: string; pct: number; ref: string };
  steps: string[];
  duration: string;
  xp: number;
  iaPrompt: string;
  accent: string;       // gradient bg + border
  glow: string;         // glow color hsl var
  experienceId:
    | 'signature'
    | 'spacedrep'
    | 'quiz'
    | 'scenarios'
    | 'worked'
    | 'story'
    | 'mindmap'
    | 'journal'
    | 'challenge';
};

export const CATEGORY_META: Record<LearningCategory, { label: string; color: string }> = {
  memoria:       { label: 'Memória',        color: 'bg-emerald-500/15 text-emerald-600 border-emerald-500/30' },
  recuperacao:   { label: 'Recuperação',    color: 'bg-amber-500/15 text-amber-600 border-amber-500/30' },
  transferencia: { label: 'Transferência',  color: 'bg-rose-500/15 text-rose-600 border-rose-500/30' },
  metacognicao:  { label: 'Metacognição',   color: 'bg-blue-500/15 text-blue-600 border-blue-500/30' },
  habito:        { label: 'Hábito',         color: 'bg-red-500/15 text-red-600 border-red-500/30' },
  criatividade:  { label: 'Criatividade',   color: 'bg-violet-500/15 text-violet-600 border-violet-500/30' },
};

export const FEATURES: LearningFeature[] = [
  {
    id: 'signature-strengths',
    icon: Compass,
    badge: 'Diagnóstico vivo',
    category: 'criatividade',
    tier: 'core',
    title: 'Bússola das Forças Assinatura',
    pitch: 'Identifique suas 5 forças principais e ative cada uma de um jeito novo nesta semana.',
    science:
      'Niemiec (2018): usar 1 força assinatura de modo INÉDITO por dia, durante 1 semana, eleva felicidade por até 6 meses (Seligman et al., 2005). Protocolo mais validado da Psicologia Positiva.',
    uplift: { metric: 'Felicidade sustentada', pct: 6, ref: 'Seligman 2005 — 6 meses' },
    steps: [
      'Selecione suas 5 forças mais essenciais.',
      'Escolha 1 força por dia da semana.',
      'Use-a de um jeito INÉDITO em sala, casa ou comunidade.',
      'Registre no Loop Semanal o que mudou no seu humor.',
    ],
    duration: '5 min/dia · 7 dias',
    xp: 70,
    iaPrompt:
      'AlegrIA, me ajude a ativar minhas 5 forças assinatura. Quais usos novos e criativos posso experimentar esta semana na escola e em casa?',
    accent: 'from-indigo-500/15 via-violet-500/10 to-purple-500/10 border-indigo-500/30',
    glow: 'rgba(99,102,241,0.35)',
    experienceId: 'signature',
  },
  {
    id: 'spaced-repetition',
    icon: Repeat,
    badge: 'SM-2 · Memória durável',
    category: 'memoria',
    tier: 'core',
    title: 'Repetição Espaçada das 24 Forças',
    pitch: 'Flashcards SM-2 que fixam definições e exemplos sem precisar decorar.',
    science:
      'Ebbinghaus (1885) + Cepeda et al. (2008): revisar em intervalos crescentes (1d→3d→7d→14d) gera retenção 200% maior que estudo massivo. Combinamos com SM-2 (SuperMemo).',
    uplift: { metric: 'Retenção em 30 dias', pct: 200, ref: 'Cepeda 2008' },
    steps: [
      'Receba 5 flashcards/dia (força + definição + exemplo).',
      'Avalie o quanto lembrou (1 a 5).',
      'O sistema reagenda os cards conforme sua memória.',
      'Em 21 dias, você domina as 24 forças.',
    ],
    duration: '3-5 min/dia',
    xp: 45,
    iaPrompt:
      'AlegrIA, me explique o que é a "Repetição Espaçada" e como ela vai me ajudar a memorizar as 24 forças VIA sem decorar. Me mostre um exemplo de flashcard.',
    accent: 'from-emerald-500/15 via-teal-500/10 to-cyan-500/10 border-emerald-500/30',
    glow: 'rgba(16,185,129,0.35)',
    experienceId: 'spacedrep',
  },
  {
    id: 'retrieval-quiz',
    icon: Brain,
    badge: 'Testing effect',
    category: 'recuperacao',
    tier: 'core',
    title: 'Quiz Adaptativo Recuperatório',
    pitch: 'Recuperar o conhecimento é mais poderoso do que reler. Aqui você testa, erra e cresce.',
    science:
      'Karpicke & Roediger (2008): testes ativos produzem retenção 50% superior à releitura. O quiz adapta dificuldade ao seu desempenho (Vygotsky · ZDP).',
    uplift: { metric: 'Retenção vs releitura', pct: 50, ref: 'Karpicke 2008' },
    steps: [
      'Responda 10 perguntas sobre as 6 virtudes.',
      'Cada erro vira oportunidade de explicação AlegrIA.',
      'A próxima rodada foca nos pontos fracos.',
      'Receba um mapa de domínio ao final.',
    ],
    duration: '8 min',
    xp: 60,
    iaPrompt:
      'AlegrIA, me explique o "efeito do teste" (testing effect) e gere 3 perguntas-exemplo sobre as virtudes Coragem e Sabedoria para eu praticar.',
    accent: 'from-amber-500/15 via-orange-500/10 to-yellow-500/10 border-amber-500/30',
    glow: 'rgba(245,158,11,0.35)',
    experienceId: 'quiz',
  },
  {
    id: 'interleaving',
    icon: Layers,
    badge: 'Interleaving',
    category: 'transferencia',
    tier: 'advanced',
    title: 'Cenários Intercalados',
    pitch: 'Decida qual força usar em situações reais misturadas — treina transferência.',
    science:
      'Rohrer & Taylor (2007): intercalar conceitos durante a prática melhora transferência em 43%. Você desenvolve "desejável dificuldade" (Bjork).',
    uplift: { metric: 'Transferência', pct: 43, ref: 'Rohrer 2007' },
    steps: [
      'Receba 6 cenários escolares variados.',
      'Escolha qual força VIA melhor responde a cada um.',
      'Justifique sua escolha em 1 frase.',
      'Compare com a sugestão da AlegrIA + literatura.',
    ],
    duration: '10 min',
    xp: 80,
    iaPrompt:
      'AlegrIA, gere 1 cenário de conflito em sala de aula e me ajude a decidir entre usar Bravura, Inteligência Social ou Imparcialidade — explicando o porquê.',
    accent: 'from-rose-500/15 via-pink-500/10 to-red-500/10 border-rose-500/30',
    glow: 'rgba(244,63,94,0.35)',
    experienceId: 'scenarios',
  },
  {
    id: 'worked-examples',
    icon: Lightbulb,
    badge: 'Fading · Andaime',
    category: 'transferencia',
    tier: 'advanced',
    title: 'Exemplos Guiados → Autonomia',
    pitch: 'Aprenda observando, depois execute sozinho. O suporte some aos poucos (fading).',
    science:
      'Sweller (1988 · Cognitive Load Theory) + Renkl (2002): observar exemplos completos antes de praticar reduz sobrecarga e acelera maestria.',
    uplift: { metric: 'Velocidade de maestria', pct: 35, ref: 'Renkl 2002' },
    steps: [
      'Veja a AlegrIA aplicar "Gratidão" passo a passo.',
      'Refaça o exercício com 70% de pistas.',
      'Repita com 30% de pistas.',
      'Faça sozinho e receba feedback.',
    ],
    duration: '12 min',
    xp: 75,
    iaPrompt:
      'AlegrIA, me mostre um exemplo completo de como praticar a força "Gratidão" durante 1 dia escolar, com narração passo a passo. Depois me proponha uma versão para eu fazer.',
    accent: 'from-yellow-500/15 via-amber-500/10 to-orange-500/10 border-yellow-500/30',
    glow: 'rgba(234,179,8,0.35)',
    experienceId: 'worked',
  },
  {
    id: 'elaborative-story',
    icon: BookMarked,
    badge: 'Codificação elaborativa',
    category: 'criatividade',
    tier: 'advanced',
    title: 'Conte sua História de Força',
    pitch: 'Transforme 1 força VIA em narrativa pessoal memorável em 3 atos.',
    science:
      'Craik & Lockhart (1972): processamento profundo (significado, conexões) maximiza retenção. Storytelling ativa córtex pré-frontal + amígdala (Zak, 2014).',
    uplift: { metric: 'Profundidade de memória', pct: 70, ref: 'Craik 1972' },
    steps: [
      'Escolha 1 força que mais ressoou com você.',
      'Lembre de 1 momento real em que ela apareceu.',
      'Escreva em 3 atos: cenário, ação, impacto.',
      'A AlegrIA refina e gera 1 imagem-símbolo da sua história.',
    ],
    duration: '15 min',
    xp: 90,
    iaPrompt:
      'AlegrIA, quero contar a história de uma vez em que usei a força "Bravura". Me ajude a estruturar em 3 atos (cenário, ação, impacto) e a refletir sobre o que aprendi.',
    accent: 'from-violet-500/15 via-fuchsia-500/10 to-purple-500/10 border-violet-500/30',
    glow: 'rgba(168,85,247,0.35)',
    experienceId: 'story',
  },
  {
    id: 'dual-coding',
    icon: Network,
    badge: 'Dual coding',
    category: 'memoria',
    tier: 'advanced',
    title: 'Mapa Mental Visual',
    pitch: 'Conecte as 24 forças à sua vida com um mind map interativo.',
    science:
      'Paivio (1971): combinar texto + imagem ativa dois sistemas de memória, dobrando retenção. Mind mapping (Buzan) acelera transferência criativa.',
    uplift: { metric: 'Retenção dupla', pct: 100, ref: 'Paivio 1971' },
    steps: [
      'Desenhe um nó central: "Eu".',
      'Conecte 5 forças assinatura como ramos.',
      'Adicione 2 contextos onde cada força aparece.',
      'Exporte como PNG e compartilhe com sua turma.',
    ],
    duration: '10 min',
    xp: 65,
    iaPrompt:
      'AlegrIA, me explique "Codificação Dupla" (Paivio) e me guie a criar um mapa mental conectando minhas forças VIA aos meus papéis (estudante, amigo, família).',
    accent: 'from-cyan-500/15 via-sky-500/10 to-blue-500/10 border-cyan-500/30',
    glow: 'rgba(6,182,212,0.35)',
    experienceId: 'mindmap',
  },
  {
    id: 'metacognition',
    icon: Telescope,
    badge: 'Metacognição WWW',
    category: 'metacognicao',
    tier: 'core',
    title: 'Diário de Metaforças',
    pitch: 'Refletir sobre como você pensa amplifica o aprendizado em 30%.',
    science:
      'Flavell (1979) + Zimmerman (2002): a metacognição é o preditor #1 de desempenho de longo prazo. Combinamos com "What-Worked-Well" (Seligman).',
    uplift: { metric: 'Performance long-term', pct: 30, ref: 'Zimmerman 2002' },
    steps: [
      'Ao fim do dia, abra o diário (60 segundos).',
      'Responda: Qual força usei hoje? Onde brilhou?',
      'Avalie de 1 a 5 o quanto foi natural.',
      'Defina 1 micro-experimento para amanhã.',
    ],
    duration: '2 min/dia',
    xp: 40,
    iaPrompt:
      'AlegrIA, me explique o que é metacognição e por que vale a pena escrever um diário curto sobre minhas forças. Me dê 3 perguntas-guia para começar hoje.',
    accent: 'from-blue-500/15 via-indigo-500/10 to-sky-500/10 border-blue-500/30',
    glow: 'rgba(59,130,246,0.35)',
    experienceId: 'journal',
  },
  {
    id: 'deliberate-practice',
    icon: Target,
    badge: 'Prática deliberada',
    category: 'habito',
    tier: 'mastery',
    title: 'Desafio 21 Dias · Forja de Força',
    pitch: 'Plano deliberado para transformar 1 força latente em assinatura.',
    science:
      'Ericsson (1993) + Duckworth (2016): maestria exige prática deliberada — focada, fora da zona de conforto, com feedback. 21 dias é o limiar de plasticidade (Lally, 2010).',
    uplift: { metric: 'Plasticidade comportamental', pct: 66, ref: 'Lally 2010 — 66 dias' },
    steps: [
      'Escolha 1 força em que quer crescer (não a mais forte).',
      'Receba 1 microdesafio personalizado por dia.',
      'Faça check-in noturno (1 toque + 1 emoji).',
      'No dia 21, AlegrIA gera seu relatório de evolução.',
    ],
    duration: '5 min/dia · 21 dias',
    xp: 210,
    iaPrompt:
      'AlegrIA, quero forjar a força "Perseverança" em 21 dias. Monte um plano de prática deliberada com 1 microdesafio por dia, progressivo, com check-ins curtos.',
    accent: 'from-red-500/15 via-orange-500/10 to-rose-500/10 border-red-500/30',
    glow: 'rgba(239,68,68,0.35)',
    experienceId: 'challenge',
  },
];
