/**
 * WWP · Microcopy PT-BR
 * Espelha copy/microcopy_ptbr.json v1.1.0
 * Princípio: linguagem não-clínica, inclusiva, voltada à intervenção organizacional
 */

export const WWP_MICROCOPY = {
  version: '1.1.0',

  ctas: {
    openPlaybook: 'Abrir Work Wellbeing Playbook (Documento Oficial)',
    startWorld: 'Entrar no Ambiente',
    askChatbot: 'Perguntar à AlegrIA',
    watchVideo: 'Assistir (ganhe IFT)',
    doQuiz: 'Fazer quiz',
    logAction: 'Registrar ação',
    generatePdf: 'Gerar PDF',
    downloadPdf: 'Baixar PDF',
    explainWhy: 'Entenda o porquê',
    seeEvidence: 'Ver evidências',
    backToHub: 'Voltar ao Hub',
    learnWithAlegria: 'Aprender com a AlegrIA',
  },

  accessibility: {
    reduceMotion: 'Reduzir animações',
    muteSounds: 'Silenciar sons',
    highContrast: 'Alto contraste',
    readingMode: 'Modo Leitura',
  },

  privacyNotice:
    'Esta plataforma foi desenhada para aprendizagem e implementação organizacional — não para uso clínico individual. Evite inserir dados pessoais sensíveis.',

  toasts: {
    levelUp: 'Nível acima! O sistema aprende com você.',
    consistency: 'Consistência é poder: continue a trilha.',
    firstAction: 'Primeira ação registrada — bem-estar é prática.',
  },

  emptyStates: {
    noProgress: 'Comece por qualquer driver — cada porta abre o sistema todo.',
    noPdf: 'Você ainda não gerou nenhum PDF. Comece pela Trilha 90 dias.',
    noEvidence: 'Nenhuma evidência verificada para este filtro. Tente outro.',
    awaitingLink: 'Verificando link...',
  },

  safety: {
    crisis:
      'Se você está em sofrimento agudo, contate o **CVV — Centro de Valorização da Vida** ligando **188** (24h, gratuito) ou acesse [cvv.org.br](https://www.cvv.org.br).',
    nonClinical:
      'A AlegrIA é educacional. Não substitui SESMT, médico do trabalho ou parecer jurídico.',
  },
} as const;
