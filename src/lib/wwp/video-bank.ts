/**
 * WWP · D3-VIDEOLAB · Curadoria de TED/TED-Ed por driver
 * - Pré-pergunta de ativação (Mayer multimodal)
 * - Pause-prompt aos ~50% (interleaved metacognition)
 * - Pós-quiz curto (retrieval) + ActionLog (intenção de uso)
 */
import type { DriverSlug } from './drivers';

export type VideoLesson = {
  id: string;
  driver: DriverSlug;
  title: string;
  speaker: string;
  durationMin: number;
  ytId: string;            // YouTube ID embed-safe
  prePrompt: string;       // ativação prévia
  midPrompt: string;       // pause-prompt
  postQuiz: { q: string; options: string[]; correctIdx: number; explain: string };
  actionPromptPt: string;  // implementation intention
  evidenceTag: string;
};

export const WWP_VIDEOS: VideoLesson[] = [
  {
    id: 'vid-stress-1',
    driver: 'stress',
    title: 'How to make stress your friend',
    speaker: 'Kelly McGonigal',
    durationMin: 14,
    ytId: 'RcGyVTAoXEU',
    prePrompt: 'Antes de assistir: como você costuma interpretar sinais físicos de estresse (coração acelerado, respiração curta)? Anote em 1 frase.',
    midPrompt: 'Pausa: McGonigal mostra que mudar a percepção do estresse altera a fisiologia. Que situação recente sua se beneficiaria dessa releitura?',
    postQuiz: {
      q: 'No estudo citado, alta percepção de estresse aumentou risco de morte SOMENTE quando…',
      options: [
        'A pessoa também acreditava que estresse era prejudicial',
        'A pessoa exercitava-se menos de 2x por semana',
        'A pessoa tinha menos de 8h de sono',
        'A pessoa trabalhava mais de 50h/semana',
      ],
      correctIdx: 0,
      explain: 'A crença sobre o estresse modulou o risco — sem ela, o efeito desapareceu (Keller et al., 2012).',
    },
    actionPromptPt: 'Se [eu sentir o coração acelerar antes de uma situação difícil], então [vou interpretar como meu corpo se preparando para o desafio].',
    evidenceTag: '[McGonigal, 2013; Keller et al., 2012]',
  },
  {
    id: 'vid-purpose-1',
    driver: 'purpose',
    title: 'There\'s more to life than being happy',
    speaker: 'Emily Esfahani Smith',
    durationMin: 12,
    ytId: 'y9Trdafp83U',
    prePrompt: 'Antes: defina em 1 linha o que dá sentido ao seu trabalho hoje.',
    midPrompt: 'Pausa: Smith descreve 4 pilares de sentido (pertencimento, propósito, transcendência, narrativa). Qual está mais frágil em você agora?',
    postQuiz: {
      q: 'Qual NÃO é um dos 4 pilares de sentido segundo Smith?',
      options: ['Pertencimento', 'Propósito', 'Otimismo', 'Narrativa pessoal'],
      correctIdx: 2,
      explain: 'Os 4 pilares são pertencimento, propósito, transcendência e narrativa. Otimismo associa-se mais à felicidade hedônica.',
    },
    actionPromptPt: 'Se [eu fizer uma tarefa repetitiva esta semana], então [vou conectá-la mentalmente a quem se beneficia dela].',
    evidenceTag: '[Smith, 2017; Wong, 2014]',
  },
  {
    id: 'vid-mgmt-1',
    driver: 'management',
    title: 'Building a psychologically safe workplace',
    speaker: 'Amy Edmondson',
    durationMin: 11,
    ytId: 'LhoLuui9gX8',
    prePrompt: 'Antes: lembre da última vez que você EVITOU dizer algo importante no trabalho. O que você temeu?',
    midPrompt: 'Pausa: Edmondson mostra que silêncio é racional quando há risco interpessoal. Que micro-comportamento de líder destravaria sua voz?',
    postQuiz: {
      q: 'Segurança psicológica significa…',
      options: [
        'Ambiente sem conflitos e sem cobranças',
        'Crença de que é seguro correr riscos interpessoais',
        'Garantia de que ninguém será demitido',
        'Hierarquia horizontal com decisão por consenso',
      ],
      correctIdx: 1,
      explain: 'Não é ausência de conflito — é tornar o conflito produtivo, com voz e dissenso seguros (Edmondson, 1999).',
    },
    actionPromptPt: 'Se [eu liderar uma reunião nesta semana], então [vou perguntar explicitamente "o que estou perdendo?" antes de fechar].',
    evidenceTag: '[Edmondson, 1999, 2018]',
  },
  {
    id: 'vid-energy-1',
    driver: 'energy',
    title: 'How to make work-life balance work',
    speaker: 'Nigel Marsh',
    durationMin: 10,
    ytId: 'SaaWFvDks_s',
    prePrompt: 'Antes: descreva um dia recente em que você terminou exausto sem ter completado o que importava.',
    midPrompt: 'Pausa: Marsh distingue micro-decisões diárias de grandes mudanças. Que pequena fronteira você poderia desenhar amanhã?',
    postQuiz: {
      q: 'Marsh argumenta que equilíbrio é responsabilidade…',
      options: [
        'Apenas do indivíduo',
        'Apenas do empregador',
        'Compartilhada — mas o indivíduo não pode terceirizar',
        'Do governo via legislação',
      ],
      correctIdx: 2,
      explain: 'Marsh defende que sem agência individual nas pequenas decisões, nenhuma política externa basta.',
    },
    actionPromptPt: 'Se [forem 18h em dia útil], então [vou desligar notificações e atravessar uma "fronteira ritual" para casa].',
    evidenceTag: '[Marsh, 2010]',
  },
  {
    id: 'vid-trust-1',
    driver: 'trust',
    title: 'How to build (and rebuild) trust',
    speaker: 'Frances Frei',
    durationMin: 11,
    ytId: 'pVeq-0dIqpk',
    prePrompt: 'Antes: identifique uma relação de trabalho onde a confiança está baixa. Qual dimensão (autenticidade, lógica, empatia) está faltando?',
    midPrompt: 'Pausa: Frei mostra que diagnosticar QUAL pilar quebrou direciona a reconstrução. Qual é o seu "trust wobble"?',
    postQuiz: {
      q: 'Os 3 pilares da confiança segundo Frei são:',
      options: [
        'Competência, caráter, comunicação',
        'Autenticidade, lógica, empatia',
        'Honestidade, consistência, transparência',
        'Credibilidade, confiabilidade, intimidade',
      ],
      correctIdx: 1,
      explain: 'Frei identifica autenticidade (você real), lógica (raciocínio sólido) e empatia (cuidado com o outro).',
    },
    actionPromptPt: 'Se [eu detectar baixa confiança em uma relação], então [vou diagnosticar qual pilar quebrou antes de agir].',
    evidenceTag: '[Frei & Morriss, 2020]',
  },
];

export function videosByDriver(slug: DriverSlug): VideoLesson[] {
  const list = WWP_VIDEOS.filter((v) => v.driver === slug);
  return list.length > 0 ? list : WWP_VIDEOS.slice(0, 2);
}
