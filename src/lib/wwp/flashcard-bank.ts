/**
 * WWP · Banco de flashcards (D2-FLASH)
 * Concept ↔ aplicação prática · base científica curada por driver
 * SM-2 (SuperMemo) calcula intervalos com base na qualidade da recordação (0-5).
 */
import type { DriverSlug } from './drivers';

export type Flashcard = {
  id: string;
  driver: DriverSlug;
  front: string;          // pergunta / conceito
  back: string;           // resposta / aplicação
  hint?: string;          // pista discreta
  source: string;         // [Autor, Ano]
  tag: 'conceito' | 'aplicação' | 'mecanismo';
};

export const WWP_FLASHCARDS: Flashcard[] = [
  // Management
  { id: 'fc-mgmt-1', driver: 'management', tag: 'conceito',
    front: 'O que é "segurança psicológica" segundo Edmondson?',
    back: 'Crença compartilhada de que a equipe é segura para o risco interpessoal — falar, errar, discordar sem retaliação.',
    hint: 'Não é "ser legal", é poder dizer o difícil.',
    source: '[Edmondson, 1999]' },
  { id: 'fc-mgmt-2', driver: 'management', tag: 'aplicação',
    front: 'Quais 3 micro-práticas de liderança aumentam segurança psicológica em 1:1?',
    back: '(1) Convidar opinião explícita ("o que estou perdendo?"); (2) admitir falibilidade própria; (3) responder a erros com curiosidade, não punição.',
    source: '[Edmondson, 2018]' },
  { id: 'fc-mgmt-3', driver: 'management', tag: 'mecanismo',
    front: 'Por que liderança "command & control" reduz desempenho em trabalho cognitivo?',
    back: 'Inibe voz e suprime informação ascendente — decisões ocorrem com dados pobres, ampliando erros sistêmicos e desengajamento.',
    source: '[Detert & Burris, 2007]' },

  // Trust
  { id: 'fc-trust-1', driver: 'trust', tag: 'conceito',
    front: 'Equação da Confiança (Maister): T = (C + R + I) / S. O que significa cada termo?',
    back: 'C=Credibilidade, R=Confiabilidade (cumprir o combinado), I=Intimidade (segurança relacional), S=Self-orientation (foco em si mesmo).',
    source: '[Maister et al., 2000]' },
  { id: 'fc-trust-2', driver: 'trust', tag: 'aplicação',
    front: 'Como reduzir o S (self-orientation) em reuniões?',
    back: 'Começar perguntando "como posso ajudar?" antes de propor; resumir o ponto do outro antes de responder; nomear interesses do grupo, não os próprios.',
    source: '[Covey, 2008]' },

  // Stress
  { id: 'fc-stress-1', driver: 'stress', tag: 'mecanismo',
    front: 'Modelo Demanda-Controle (Karasek): qual quadrante gera mais estresse crônico?',
    back: 'Alta demanda + baixo controle = "high strain" — risco aumentado de doença cardiovascular e burnout.',
    source: '[Karasek & Theorell, 1990]' },
  { id: 'fc-stress-2', driver: 'stress', tag: 'aplicação',
    front: 'Uma intervenção sistêmica que devolve "controle" sem reduzir demanda?',
    back: 'Job crafting estruturado: equipe redesenha sequência, ferramentas e fronteiras de tarefas dentro de objetivos fixos.',
    source: '[Wrzesniewski & Dutton, 2001]' },
  { id: 'fc-stress-3', driver: 'stress', tag: 'conceito',
    front: 'Diferença entre estresse agudo e estresse crônico no eixo HPA?',
    back: 'Agudo = pico de cortisol + retorno à linha de base (adaptativo). Crônico = elevação persistente, dessensibilização de receptores e inflamação sistêmica.',
    source: '[McEwen, 2007]' },

  // Purpose
  { id: 'fc-purp-1', driver: 'purpose', tag: 'conceito',
    front: 'Os 3 caminhos para vida significativa segundo Wong (PURE/Eudaimonia)?',
    back: 'Purpose (propósito), Understanding (compreensão), Responsible action, Enjoyment / valoração — ancoram sentido para além de prazer hedônico.',
    source: '[Wong, 2014]' },
  { id: 'fc-purp-2', driver: 'purpose', tag: 'aplicação',
    front: 'Como conectar tarefa repetitiva a propósito sem mascarar o problema?',
    back: 'Job crafting cognitivo: tornar visível o beneficiário final ("quem é impactado?") + redesenho real (cognitive + task crafting).',
    source: '[Berg, Dutton & Wrzesniewski, 2013]' },

  // Energy
  { id: 'fc-energy-1', driver: 'energy', tag: 'mecanismo',
    front: 'Por que pausas curtas (5-10 min) a cada 90 min aumentam produtividade cognitiva?',
    back: 'Alinham com ciclos ultradianos (BRAC) — restauram glicose neural, dopamina pré-frontal e atenção sustentada.',
    source: '[Kleitman, 1963; Ericsson, 1993]' },
  { id: 'fc-energy-2', driver: 'energy', tag: 'aplicação',
    front: 'Protocolo "Pomodoro restaurativo" para trabalho de alta exigência?',
    back: '50 min foco profundo + 10 min movimento/luz natural; após 3 ciclos, pausa de 30 min. Evitar telas nas pausas.',
    source: '[Cirillo, 2018]' },

  // Inclusion & belonging
  { id: 'fc-incl-1', driver: 'inclusion_belonging', tag: 'conceito',
    front: 'Diferença entre "diversidade" e "inclusão" segundo Ferdman?',
    back: 'Diversidade = composição (quem está); Inclusão = experiência (poder ser autêntico, contribuir e influenciar) — sem inclusão, diversidade não retém.',
    source: '[Ferdman, 2014]' },

  // Learning
  { id: 'fc-learn-1', driver: 'learning', tag: 'mecanismo',
    front: 'Por que repetição espaçada supera "marathon study" (cramming)?',
    back: 'Cada recuperação ativa fortalece a trace mnemônica (consolidação sináptica) — testar é mais potente que reler.',
    source: '[Roediger & Karpicke, 2006]' },

  // Appreciation
  { id: 'fc-appr-1', driver: 'appreciation', tag: 'aplicação',
    front: 'Estrutura SBI para feedback positivo de alto impacto?',
    back: 'Situation (contexto específico) + Behavior (ação observável) + Impact (efeito concreto). Ex.: "Na reunião X, você fez Y, e isso permitiu Z".',
    source: '[CCL, 2014]' },

  // Achievement
  { id: 'fc-ach-1', driver: 'achievement', tag: 'conceito',
    front: 'O que é "small wins" e por que mudam a motivação semanal?',
    back: 'Avanços pequenos visíveis em trabalho significativo — segundo Amabile, são o preditor #1 de afeto positivo no trabalho diário ("Progress Principle").',
    source: '[Amabile & Kramer, 2011]' },

  // Flexibility
  { id: 'fc-flex-1', driver: 'flexibility', tag: 'aplicação',
    front: 'Como evitar "sempre on" no trabalho híbrido?',
    back: 'Acordo de equipe sobre "core hours" + janelas assíncronas + norma explícita de resposta fora do horário (default: não esperar).',
    source: '[Microsoft Work Trend Index, 2022]' },

  // Compensation
  { id: 'fc-comp-1', driver: 'compensation', tag: 'mecanismo',
    front: 'Por que justiça percebida (procedural) impacta mais que valor absoluto do salário?',
    back: 'Critérios opacos disparam comparação social negativa e quebram contrato psicológico — transparência reduz turnover sem aumentar custo.',
    source: '[Colquitt, 2001]' },

  // Support
  { id: 'fc-supp-1', driver: 'support', tag: 'conceito',
    front: 'Job Demands-Resources (JD-R): o que são "recursos" no modelo?',
    back: 'Aspectos físicos/sociais/organizacionais que (a) reduzem demandas, (b) ajudam a atingir metas, (c) estimulam crescimento. Ex.: autonomia, feedback, suporte.',
    source: '[Bakker & Demerouti, 2007]' },
];

export function flashcardsByDriver(slug: DriverSlug): Flashcard[] {
  const list = WWP_FLASHCARDS.filter((f) => f.driver === slug);
  return list.length >= 3 ? list : WWP_FLASHCARDS.slice(0, 6);
}

// SM-2 (SuperMemo): retorna próximo intervalo (dias), EF (easiness factor) e repetição
export type SM2State = { repetitions: number; ef: number; intervalDays: number };
export function sm2(prev: SM2State, quality: 0 | 1 | 2 | 3 | 4 | 5): SM2State {
  let { repetitions, ef, intervalDays } = prev;
  if (quality < 3) {
    repetitions = 0;
    intervalDays = 1;
  } else {
    repetitions += 1;
    if (repetitions === 1) intervalDays = 1;
    else if (repetitions === 2) intervalDays = 6;
    else intervalDays = Math.round(intervalDays * ef);
  }
  ef = Math.max(1.3, ef + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02)));
  return { repetitions, ef, intervalDays };
}
