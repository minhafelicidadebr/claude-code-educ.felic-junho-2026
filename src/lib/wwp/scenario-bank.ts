/**
 * WWP · Banco de Cenários Branching (X1-SCENARIO)
 * Productive Failure (Kapur) + Debrief Socrático
 * Cada cenário: stem → 3 escolhas → consequências → debrief com mecanismo
 */
import type { DriverSlug } from './drivers';

export type ScenarioOutcome = {
  label: 'optimal' | 'common-trap' | 'avoidance';
  /** O que acontece narrativamente (1-2 frases) */
  consequence: string;
  /** Por que essa escolha funciona/falha (debrief) */
  debrief: string;
  /** Score 0-100 — usado pra mensurar maturidade decisória */
  score: number;
};

export type ScenarioChoice = {
  id: string;
  text: string;
  outcome: ScenarioOutcome;
};

export type Scenario = {
  id: string;
  driverSlug: DriverSlug;
  title: string;
  /** Contexto narrativo (3-5 frases) */
  context: string;
  question: string;
  choices: ScenarioChoice[];
  /** Princípio central que o cenário ensina */
  lesson: string;
  evidenceId?: string;
};

export const WWP_SCENARIOS: Scenario[] = [
  {
    id: 'sc-mgt-1',
    driverSlug: 'management',
    title: 'A reunião sem voz',
    context:
      'Você assumiu um time de 8 pessoas há 60 dias. Na sua quarta retrospectiva, ninguém levanta nenhum problema. Todos sorriem, dizem que está tudo certo. Mas você sabe que duas entregas atrasaram esta semana e um colega pediu transferência informal pra outro time.',
    question: 'O que você faz na próxima retro?',
    choices: [
      {
        id: 'a',
        text: 'Mudo o formato: começo contando publicamente um erro meu desta semana e o que aprendi',
        outcome: {
          label: 'optimal',
          consequence:
            'Após sua história, duas pessoas trazem questões reais. Você toma notas, agradece e marca follow-up. A próxima retro é mais densa.',
          debrief:
            '✅ Modelagem de vulnerabilidade pelo líder é o gatilho mais forte para segurança psicológica (Edmondson, 1999). Você ativou a norma social ANTES de exigir mudança.',
          score: 100,
        },
      },
      {
        id: 'b',
        text: 'Pergunto diretamente: "alguém tem algo difícil pra trazer?" e espero resposta',
        outcome: {
          label: 'common-trap',
          consequence:
            'Silêncio constrangedor de 30 segundos. Alguém arrisca um comentário superficial. A retro termina com sensação de teatro.',
          debrief:
            '⚠️ Pedir vulnerabilidade sem oferecer vulnerabilidade primeiro é pedir risco a quem tem mais a perder. Inverte a hierarquia da confiança.',
          score: 40,
        },
      },
      {
        id: 'c',
        text: 'Cancelo a retro — "se não tem nada a dizer, vamos ganhar tempo"',
        outcome: {
          label: 'avoidance',
          consequence:
            'O time agradece o tempo livre. Mas a próxima retro será ainda mais quieta — você sinalizou que silêncio é resposta aceitável.',
          debrief:
            '❌ Cancelar reforça evitação. O ritual é o lugar onde a cultura se constrói; abandoná-lo é abandonar a cultura.',
          score: 10,
        },
      },
    ],
    lesson: 'Vulnerabilidade do líder vem antes da vulnerabilidade do time. Sempre.',
    evidenceId: 'EVD-MGT-EDMONDSON',
  },
  {
    id: 'sc-stress-1',
    driverSlug: 'stress',
    title: 'A semana que não cabe',
    context:
      'Sua engenheira sênior, top-performer, te procura terça à tarde. Disse que não está dormindo, recusou um convite de aniversário no fim de semana e está irritada com o time. Ela é responsável por uma entrega crítica em 9 dias.',
    question: 'Sua primeira ação?',
    choices: [
      {
        id: 'a',
        text: 'Sento com ela 30 min agora; mapeio carga + decisões; identifico o que sai do prato dela esta semana',
        outcome: {
          label: 'optimal',
          consequence:
            'Vocês descobrem que 40% do tempo dela está em decisões que outros poderiam tomar. Você delega 2 frentes; ela respira; entrega sai com qualidade.',
          debrief:
            '✅ Karasek: estresse vem de demanda alta + baixo controle. Você devolveu controle e reduziu demanda imediatamente. Intervenção sistêmica > conselho individual.',
          score: 100,
        },
      },
      {
        id: 'b',
        text: 'Recomendo o app de meditação corporativo e marco 1:1 pra próxima semana',
        outcome: {
          label: 'common-trap',
          consequence:
            'Ela agradece, mas continua afundando. No 1:1, ela está pior. A entrega chega instável, e ela tira licença.',
          debrief:
            '⚠️ OMS (2022): intervenção individual quando a fonte é estrutural é como dar guarda-chuva pra alguém embaixo de uma cachoeira.',
          score: 30,
        },
      },
      {
        id: 'c',
        text: 'Digo "aguenta firme até a entrega, depois conversamos"',
        outcome: {
          label: 'avoidance',
          consequence:
            'Ela se cala. A entrega sai, mas com bug crítico. Duas semanas depois ela pede demissão.',
          debrief:
            '❌ Adiar acolhimento sinaliza que prazo > pessoa. Custo de saída de talento sênior: ~6-9 meses de salário + perda de conhecimento tácito.',
          score: 5,
        },
      },
    ],
    lesson: 'Quando carga > capacidade, devolva controle e remova trabalho — não adicione técnicas individuais.',
    evidenceId: 'EVD-STRESS-KARASEK',
  },
  {
    id: 'sc-purpose-1',
    driverSlug: 'purpose',
    title: 'O pedido de demissão silencioso',
    context:
      'Seu engenheiro mais talentoso está há 3 anos no time. Sempre entregou. Nas últimas 4 semanas, virou só executor, parou de propor ideias. Hoje pediu pra conversar — você desconfia que vai pedir aumento ou demissão.',
    question: 'Como você abre a conversa?',
    choices: [
      {
        id: 'a',
        text: '"Antes de você falar — quero entender: o que ainda faz sentido pra você no que a gente faz aqui?"',
        outcome: {
          label: 'optimal',
          consequence:
            'Ele para. Por 10 segundos não responde. Depois admite: perdeu a conexão entre o código que escreve e o impacto na ponta. Vocês desenham juntos uma rotação de 3 meses no time de produto.',
          debrief:
            '✅ Seligman/PERMA: crise de Meaning aparece como desengajamento criativo, não como queixa. Convidar a articulação do propósito é a intervenção mais barata e eficaz.',
          score: 100,
        },
      },
      {
        id: 'b',
        text: '"Sei que vai falar de salário — já estou trabalhando num aumento pra você"',
        outcome: {
          label: 'common-trap',
          consequence:
            'Ele aceita o aumento e fica mais 4 meses, mas pede demissão depois. Você perde tempo e gasta orçamento sem resolver a causa real.',
          debrief:
            '⚠️ Salário trata o sintoma quando a causa é sentido. Talento sênior sai por propósito antes de sair por dinheiro em pesquisas atuais.',
          score: 35,
        },
      },
      {
        id: 'c',
        text: '"Vou ouvir, mas já te aviso: não temos espaço pra mudanças agora"',
        outcome: {
          label: 'avoidance',
          consequence:
            'Ele fala pouco, agradece e sai. Pede demissão na sexta.',
          debrief:
            '❌ Antecipar o "não" antes de ouvir o "porquê" garante a saída. Custo: substituição + tempo de rampagem + impacto no time.',
          score: 0,
        },
      },
    ],
    lesson: 'Crise de propósito raramente se anuncia. Pergunte sobre sentido antes de oferecer dinheiro.',
    evidenceId: 'TED-SELIGMAN',
  },
];

const FALLBACK_SCENARIO: Scenario = {
  id: 'sc-fallback',
  driverSlug: 'management',
  title: 'Construindo seu próprio cenário',
  context:
    'Pense numa situação real do seu trabalho hoje em que algo neste driver está em jogo. Quem está envolvido? Qual a pressão? Qual decisão você precisa tomar nos próximos 7 dias?',
  question: 'Qual abordagem se alinha com a ciência do bem-estar organizacional?',
  choices: [
    {
      id: 'a',
      text: 'Atacar a causa-raiz no sistema (processos, papéis, normas)',
      outcome: {
        label: 'optimal',
        consequence: 'Mudança lenta no início, mas sustentável e não-extrativa.',
        debrief: '✅ WWP 2.0: 12 drivers operam em sistema. Mudar o sistema escala.',
        score: 100,
      },
    },
    {
      id: 'b',
      text: 'Tentar mudar comportamento individual com pep talk',
      outcome: {
        label: 'common-trap',
        consequence: 'Efeito de curto prazo. Em 2 semanas, padrão volta.',
        debrief: '⚠️ Mudança individual sem mudança sistêmica regride à média.',
        score: 30,
      },
    },
    {
      id: 'c',
      text: 'Esperar a próxima pesquisa de clima pra ter dados',
      outcome: {
        label: 'avoidance',
        consequence: 'Você perde 3 meses; a situação piora.',
        debrief: '❌ Espera é decisão. Decida agora com a evidência que já tem.',
        score: 5,
      },
    },
  ],
  lesson: 'Sistema > indivíduo. Agora > depois.',
  evidenceId: 'PB-2024',
};

export function getScenarioForDriver(slug: DriverSlug): Scenario {
  return WWP_SCENARIOS.find((s) => s.driverSlug === slug) ?? FALLBACK_SCENARIO;
}
