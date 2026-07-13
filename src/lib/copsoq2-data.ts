// ============================================
// COPSOQ II — Versão Portuguesa (Silva, C. et al., 2011)
// Instrumento oficial para Gestão de Riscos Psicossociais (NR-1)
// 
// Versão Curta (41 itens) — padrão para triagem.
// Versão Média (76 itens) — banco validado incorporado na Onda 14 a partir
// do anexo "Versão Média com designação das subescalas" do Manual 2013
// (texto integral + mapeamento item→subescala do próprio manual).
//
// Ortografia: normalização pt-BR APENAS dos encontros consonantais mudos
// (exactamente→exatamente, afecta→afeta, objectivos→objetivos,
// directa→direta, quotidianas→cotidianas) — nenhuma reformulação de item.
//
// Fonte: Manual COPSOQ Portugal 2013 (FCT, PTDC/SAU-ESA/66163/2006)
// Curado em: docs/rag/copsoq-ii-manual-pt.md
// ============================================

export type CopsoqIIDomain =
  | 'demands'           // Exigências Laborais
  | 'organization'      // Organização do Trabalho e Conteúdo
  | 'social_leadership' // Relações Sociais e Liderança
  | 'work_individual'   // Interface Trabalho-Indivíduo
  | 'values'            // Valores no Local de Trabalho
  | 'personality'       // Personalidade
  | 'health'            // Saúde e Bem-Estar
  | 'offensive';        // Comportamentos Ofensivos

export type CopsoqIIScale = 'frequency' | 'intensity' | 'health_general';

/**
 * Subescala COPSOQ II.
 * - direction: 'demand' = alto é ruim (vermelho); 'resource' = alto é bom (verde).
 */
export interface CopsoqIISubscale {
  id: string;                    // ex: 'quantitative_demands'
  name: string;                  // ex: 'Exigências quantitativas'
  domain: CopsoqIIDomain;
  direction: 'demand' | 'resource';
  shortVersionItems: number;     // nº itens na Curta
  mediumVersionItems: number;    // nº itens na Média
  description: string;
}

export interface CopsoqIIQuestion {
  id: string;
  number: number;                // ordem no questionário (Versão Curta)
  text: string;
  subscale: string;              // FK -> CopsoqIISubscale.id
  scale: CopsoqIIScale;
  reverse: boolean;              // true = recurso (inverter na cotação)
  introContext?: string;         // Frase introdutória do bloco
  versions: ('short' | 'medium' | 'long')[];
}

// ============================================
// SUBESCALAS (Manual Tabela 1)
// ============================================
export const COPSOQ_II_SUBSCALES: Record<string, CopsoqIISubscale> = {
  // EXIGÊNCIAS LABORAIS
  quantitative_demands: { id: 'quantitative_demands', name: 'Exigências quantitativas', domain: 'demands', direction: 'demand', shortVersionItems: 2, mediumVersionItems: 3, description: 'Volume e ritmo de trabalho percebidos.' },
  work_pace:            { id: 'work_pace', name: 'Ritmo de trabalho', domain: 'demands', direction: 'demand', shortVersionItems: 1, mediumVersionItems: 1, description: 'Velocidade exigida.' },
  cognitive_demands:    { id: 'cognitive_demands', name: 'Exigências cognitivas', domain: 'demands', direction: 'demand', shortVersionItems: 2, mediumVersionItems: 3, description: 'Atenção, decisões complexas, esforço mental.' },
  emotional_demands:    { id: 'emotional_demands', name: 'Exigências emocionais', domain: 'demands', direction: 'demand', shortVersionItems: 1, mediumVersionItems: 1, description: 'Lidar com emoções próprias e de outros.' },

  // ORGANIZAÇÃO E CONTEÚDO
  influence:            { id: 'influence', name: 'Influência no trabalho', domain: 'organization', direction: 'resource', shortVersionItems: 1, mediumVersionItems: 4, description: 'Autonomia e poder de decisão sobre o próprio trabalho.' },
  development:          { id: 'development', name: 'Possibilidades de desenvolvimento', domain: 'organization', direction: 'resource', shortVersionItems: 2, mediumVersionItems: 3, description: 'Oportunidades de aprender e crescer.' },
  meaning:              { id: 'meaning', name: 'Significado do trabalho', domain: 'organization', direction: 'resource', shortVersionItems: 2, mediumVersionItems: 3, description: 'Senso de propósito e importância da tarefa.' },
  commitment:           { id: 'commitment', name: 'Compromisso com o local', domain: 'organization', direction: 'resource', shortVersionItems: 1, mediumVersionItems: 2, description: 'Engajamento afetivo com a organização.' },

  // RELAÇÕES SOCIAIS E LIDERANÇA
  predictability:       { id: 'predictability', name: 'Previsibilidade', domain: 'social_leadership', direction: 'resource', shortVersionItems: 2, mediumVersionItems: 2, description: 'Acesso a informação sobre mudanças e decisões.' },
  rewards:              { id: 'rewards', name: 'Reconhecimento', domain: 'social_leadership', direction: 'resource', shortVersionItems: 2, mediumVersionItems: 3, description: 'Ser visto, valorizado e justamente tratado.' },
  role_clarity:         { id: 'role_clarity', name: 'Transparência do papel', domain: 'social_leadership', direction: 'resource', shortVersionItems: 1, mediumVersionItems: 3, description: 'Clareza sobre responsabilidades.' },
  role_conflicts:       { id: 'role_conflicts', name: 'Conflitos de papéis', domain: 'social_leadership', direction: 'demand', shortVersionItems: 0, mediumVersionItems: 3, description: 'Tarefas/expectativas contraditórias.' },
  leadership_quality:   { id: 'leadership_quality', name: 'Qualidade da liderança', domain: 'social_leadership', direction: 'resource', shortVersionItems: 2, mediumVersionItems: 4, description: 'Capacidade da chefia em planejar, desenvolver e apoiar.' },
  social_support_sup:   { id: 'social_support_sup', name: 'Apoio social de superiores', domain: 'social_leadership', direction: 'resource', shortVersionItems: 1, mediumVersionItems: 3, description: 'Ajuda concreta da chefia.' },
  social_support_col:   { id: 'social_support_col', name: 'Apoio social de colegas', domain: 'social_leadership', direction: 'resource', shortVersionItems: 0, mediumVersionItems: 3, description: 'Ajuda dos pares.' },

  // INTERFACE TRABALHO-INDIVÍDUO
  insecurity:           { id: 'insecurity', name: 'Insegurança laboral', domain: 'work_individual', direction: 'demand', shortVersionItems: 1, mediumVersionItems: 1, description: 'Medo de perder o emprego.' },
  satisfaction:         { id: 'satisfaction', name: 'Satisfação laboral', domain: 'work_individual', direction: 'resource', shortVersionItems: 1, mediumVersionItems: 4, description: 'Contentamento global com o trabalho.' },
  work_family:          { id: 'work_family', name: 'Conflito Trabalho-Família', domain: 'work_individual', direction: 'demand', shortVersionItems: 2, mediumVersionItems: 3, description: 'Trabalho invade vida privada.' },

  // VALORES
  vertical_trust:       { id: 'vertical_trust', name: 'Confiança vertical', domain: 'values', direction: 'resource', shortVersionItems: 2, mediumVersionItems: 3, description: 'Confiança entre gestão e trabalhadores.' },
  horizontal_trust:     { id: 'horizontal_trust', name: 'Confiança horizontal', domain: 'values', direction: 'resource', shortVersionItems: 0, mediumVersionItems: 3, description: 'Confiança entre colegas.' },
  justice:              { id: 'justice', name: 'Justiça e respeito', domain: 'values', direction: 'resource', shortVersionItems: 2, mediumVersionItems: 3, description: 'Tratamento justo, resolução de conflitos.' },
  community:            { id: 'community', name: 'Comunidade social no trabalho', domain: 'values', direction: 'resource', shortVersionItems: 1, mediumVersionItems: 3, description: 'Bom ambiente entre colegas.' },

  // PERSONALIDADE
  self_efficacy:        { id: 'self_efficacy', name: 'Auto-eficácia', domain: 'personality', direction: 'resource', shortVersionItems: 1, mediumVersionItems: 2, description: 'Crença na própria capacidade.' },

  // SAÚDE E BEM-ESTAR
  general_health:       { id: 'general_health', name: 'Saúde Geral', domain: 'health', direction: 'demand', shortVersionItems: 1, mediumVersionItems: 1, description: 'Percepção subjetiva da saúde (1=Excelente, 5=Deficitária).' },
  stress:               { id: 'stress', name: 'Stress', domain: 'health', direction: 'demand', shortVersionItems: 2, mediumVersionItems: 2, description: 'Sintomas de stress.' },
  burnout:              { id: 'burnout', name: 'Burnout', domain: 'health', direction: 'demand', shortVersionItems: 2, mediumVersionItems: 2, description: 'Exaustão física e emocional.' },
  sleep:                { id: 'sleep', name: 'Problemas em dormir', domain: 'health', direction: 'demand', shortVersionItems: 1, mediumVersionItems: 2, description: 'Distúrbios do sono.' },
  depressive:           { id: 'depressive', name: 'Sintomas depressivos', domain: 'health', direction: 'demand', shortVersionItems: 1, mediumVersionItems: 2, description: 'Tristeza, desesperança.' },

  // COMPORTAMENTOS OFENSIVOS
  offensive_behaviors:  { id: 'offensive_behaviors', name: 'Comportamentos ofensivos', domain: 'offensive', direction: 'demand', shortVersionItems: 4, mediumVersionItems: 4, description: 'Insultos, assédio, ameaças, violência.' },
};

// ============================================
// QUESTÕES — VERSÃO CURTA (41 itens) — Silva et al. 2011
// ============================================
export const COPSOQ_II_SHORT: CopsoqIIQuestion[] = [
  // BLOCO 1 (Q1-Q22): Frequência
  { id: 'q1',  number: 1,  text: 'A sua carga de trabalho acumula-se por ser mal distribuída?', subscale: 'quantitative_demands', scale: 'frequency', reverse: false, versions: ['short','medium','long'] },
  { id: 'q2',  number: 2,  text: 'Com que frequência não tem tempo para completar todas as tarefas do seu trabalho?', subscale: 'quantitative_demands', scale: 'frequency', reverse: false, versions: ['short','medium','long'] },
  { id: 'q3',  number: 3,  text: 'Precisa trabalhar muito rapidamente?', subscale: 'work_pace', scale: 'frequency', reverse: false, versions: ['short','medium','long'] },
  { id: 'q4',  number: 4,  text: 'O seu trabalho exige a sua atenção constante?', subscale: 'cognitive_demands', scale: 'frequency', reverse: false, versions: ['short','medium','long'] },
  { id: 'q5',  number: 5,  text: 'O seu trabalho exige que tome decisões difíceis?', subscale: 'cognitive_demands', scale: 'frequency', reverse: false, versions: ['short','medium','long'] },
  { id: 'q6',  number: 6,  text: 'O seu trabalho exige emocionalmente de si?', subscale: 'emotional_demands', scale: 'frequency', reverse: false, versions: ['short','medium','long'] },
  { id: 'q7',  number: 7,  text: 'Tem um elevado grau de influência no seu trabalho?', subscale: 'influence', scale: 'frequency', reverse: true, versions: ['short','medium','long'] },
  { id: 'q8',  number: 8,  text: 'O seu trabalho exige que tenha iniciativa?', subscale: 'development', scale: 'frequency', reverse: true, versions: ['short','medium','long'] },
  { id: 'q9',  number: 9,  text: 'O seu trabalho permite-lhe aprender coisas novas?', subscale: 'development', scale: 'frequency', reverse: true, versions: ['short','medium','long'] },
  { id: 'q10', number: 10, text: 'No seu local de trabalho, é informado com antecedência sobre decisões importantes, mudanças ou planos para o futuro?', subscale: 'predictability', scale: 'frequency', reverse: true, versions: ['short','medium','long'] },
  { id: 'q11', number: 11, text: 'Recebe toda a informação de que necessita para fazer bem o seu trabalho?', subscale: 'predictability', scale: 'frequency', reverse: true, versions: ['short','medium','long'] },
  { id: 'q12', number: 12, text: 'Sabe exatamente quais as suas responsabilidades?', subscale: 'role_clarity', scale: 'frequency', reverse: true, versions: ['short','medium','long'] },
  { id: 'q13', number: 13, text: 'O seu trabalho é reconhecido e apreciado pela gerência?', subscale: 'rewards', scale: 'frequency', reverse: true, versions: ['short','medium','long'] },
  // Onda 14: q14 pertence a RECOMPENSAS, não a justiça — o anexo "Versão
  // Média com subescalas" do Manual designa este item (m23) em Recompensas,
  // e as contagens declaradas (rewards=2, justice=2 na Curta) confirmam.
  { id: 'q14', number: 14, text: 'É tratado de forma justa no seu local de trabalho?', subscale: 'rewards', scale: 'frequency', reverse: true, versions: ['short','medium','long'] },
  { id: 'q15', number: 15, text: 'Com que frequência tem ajuda e apoio do seu superior imediato?', subscale: 'social_support_sup', scale: 'frequency', reverse: true, versions: ['short','medium','long'] },
  { id: 'q16', number: 16, text: 'Existe um bom ambiente de trabalho entre si e os seus colegas?', subscale: 'community', scale: 'frequency', reverse: true, versions: ['short','medium','long'] },

  // Bloco 2 (Q17-Q22): Em relação à sua chefia direta...
  { id: 'q17', number: 17, text: 'A sua chefia oferece aos indivíduos e ao grupo boas oportunidades de desenvolvimento?', subscale: 'leadership_quality', scale: 'frequency', reverse: true, introContext: 'Em relação à sua chefia direta…', versions: ['short','medium','long'] },
  { id: 'q18', number: 18, text: 'A sua chefia é boa no planeamento do trabalho?', subscale: 'leadership_quality', scale: 'frequency', reverse: true, versions: ['short','medium','long'] },
  { id: 'q19', number: 19, text: 'A gerência confia nos seus funcionários para fazerem o seu trabalho bem?', subscale: 'vertical_trust', scale: 'frequency', reverse: true, versions: ['short','medium','long'] },
  { id: 'q20', number: 20, text: 'Confia na informação que lhe é transmitida pela gerência?', subscale: 'vertical_trust', scale: 'frequency', reverse: true, versions: ['short','medium','long'] },
  { id: 'q21', number: 21, text: 'Os conflitos são resolvidos de uma forma justa?', subscale: 'justice', scale: 'frequency', reverse: true, versions: ['short','medium','long'] },
  { id: 'q22', number: 22, text: 'O trabalho é igualmente distribuído pelos funcionários?', subscale: 'justice', scale: 'frequency', reverse: true, versions: ['short','medium','long'] },

  // Bloco 3 — Auto-eficácia
  { id: 'q23', number: 23, text: 'Sou sempre capaz de resolver problemas, se tentar o suficiente.', subscale: 'self_efficacy', scale: 'frequency', reverse: true, versions: ['short','medium','long'] },

  // Bloco 4 (Q24-Q28): Intensidade
  { id: 'q24', number: 24, text: 'O seu trabalho tem algum significado para si?', subscale: 'meaning', scale: 'intensity', reverse: true, versions: ['short','medium','long'] },
  { id: 'q25', number: 25, text: 'Sente que o seu trabalho é importante?', subscale: 'meaning', scale: 'intensity', reverse: true, versions: ['short','medium','long'] },
  { id: 'q26', number: 26, text: 'Sente que os problemas do seu local de trabalho são seus também?', subscale: 'commitment', scale: 'intensity', reverse: true, versions: ['short','medium','long'] },
  { id: 'q27', number: 27, text: 'Quão satisfeito está com o seu trabalho de uma forma global?', subscale: 'satisfaction', scale: 'intensity', reverse: true, versions: ['short','medium','long'] },
  { id: 'q28', number: 28, text: 'Sente-se preocupado em ficar desempregado?', subscale: 'insecurity', scale: 'intensity', reverse: false, versions: ['short','medium','long'] },

  // Bloco 5 — Saúde Geral (escala própria)
  { id: 'q29', number: 29, text: 'Em geral, sente que a sua saúde é:', subscale: 'general_health', scale: 'health_general', reverse: false, versions: ['short','medium','long'] },

  // Bloco 6 (Q30-Q31): Conflito trabalho/vida privada
  { id: 'q30', number: 30, text: 'Sente que o seu trabalho lhe exige muita energia que acaba por afetar a sua vida privada negativamente?', subscale: 'work_family', scale: 'intensity', reverse: false, introContext: 'Como o seu trabalho afeta a sua vida privada…', versions: ['short','medium','long'] },
  { id: 'q31', number: 31, text: 'Sente que o seu trabalho lhe exige muito tempo que acaba por afetar a sua vida privada negativamente?', subscale: 'work_family', scale: 'intensity', reverse: false, versions: ['short','medium','long'] },

  // Bloco 7 (Q32-Q37): Frequência (últimas 4 semanas)
  { id: 'q32', number: 32, text: 'Acordou várias vezes durante a noite e depois não conseguia adormecer novamente?', subscale: 'sleep', scale: 'frequency', reverse: false, introContext: 'Com que frequência durante as últimas 4 semanas sentiu…', versions: ['short','medium','long'] },
  { id: 'q33', number: 33, text: 'Fisicamente exausto?', subscale: 'burnout', scale: 'frequency', reverse: false, versions: ['short','medium','long'] },
  { id: 'q34', number: 34, text: 'Emocionalmente exausto?', subscale: 'burnout', scale: 'frequency', reverse: false, versions: ['short','medium','long'] },
  { id: 'q35', number: 35, text: 'Irritado?', subscale: 'stress', scale: 'frequency', reverse: false, versions: ['short','medium','long'] },
  { id: 'q36', number: 36, text: 'Ansioso?', subscale: 'stress', scale: 'frequency', reverse: false, versions: ['short','medium','long'] },
  { id: 'q37', number: 37, text: 'Triste?', subscale: 'depressive', scale: 'frequency', reverse: false, versions: ['short','medium','long'] },

  // Bloco 8 (Q38-Q41): Comportamentos ofensivos (12 meses)
  { id: 'q38', number: 38, text: 'Tem sido alvo de insultos ou provocações verbais?', subscale: 'offensive_behaviors', scale: 'frequency', reverse: false, introContext: 'Nos últimos 12 meses, no seu local de trabalho…', versions: ['short','medium','long'] },
  { id: 'q39', number: 39, text: 'Tem sido exposto a assédio sexual indesejado?', subscale: 'offensive_behaviors', scale: 'frequency', reverse: false, versions: ['short','medium','long'] },
  { id: 'q40', number: 40, text: 'Tem sido exposto a ameaças de violência?', subscale: 'offensive_behaviors', scale: 'frequency', reverse: false, versions: ['short','medium','long'] },
  { id: 'q41', number: 41, text: 'Tem sido exposto a violência física?', subscale: 'offensive_behaviors', scale: 'frequency', reverse: false, versions: ['short','medium','long'] },
];

// ============================================
// QUESTÕES — VERSÃO MÉDIA (76 itens) — Silva et al. 2011
// Transcrição do anexo "Versão Média com designação das subescalas" do
// Manual COPSOQ Portugal 2013. Ids m1..m76 (disjuntos de q1..q41 para as
// respostas das duas versões coexistirem sem colisão na agregação).
// Cotação (`reverse`): recurso ⇒ true (inverte para "alto = problema"),
// exigência ⇒ false. EXCEÇÃO validada: m40/m41/m45 ("ocultam informação")
// são formulados NEGATIVAMENTE dentro de subescalas-recurso de confiança —
// o valor bruto já aponta na direção do risco, logo reverse: false.
// ============================================
export const COPSOQ_II_MEDIUM: CopsoqIIQuestion[] = [
  // Exigências quantitativas
  { id: 'm1',  number: 1,  text: 'A sua carga de trabalho acumula-se por ser mal distribuída?', subscale: 'quantitative_demands', scale: 'frequency', reverse: false, versions: ['medium','long'] },
  { id: 'm2',  number: 2,  text: 'Com que frequência não tem tempo para completar todas as tarefas do seu trabalho?', subscale: 'quantitative_demands', scale: 'frequency', reverse: false, versions: ['medium','long'] },
  { id: 'm3',  number: 3,  text: 'Precisa fazer horas-extra?', subscale: 'quantitative_demands', scale: 'frequency', reverse: false, versions: ['medium','long'] },
  // Ritmo de trabalho
  { id: 'm4',  number: 4,  text: 'Precisa trabalhar muito rapidamente?', subscale: 'work_pace', scale: 'frequency', reverse: false, versions: ['medium','long'] },
  // Exigências cognitivas
  { id: 'm5',  number: 5,  text: 'O seu trabalho exige a sua atenção constante?', subscale: 'cognitive_demands', scale: 'frequency', reverse: false, versions: ['medium','long'] },
  { id: 'm6',  number: 6,  text: 'O seu trabalho requer que seja bom a propor novas ideias?', subscale: 'cognitive_demands', scale: 'frequency', reverse: false, versions: ['medium','long'] },
  { id: 'm7',  number: 7,  text: 'O seu trabalho exige que tome decisões difíceis?', subscale: 'cognitive_demands', scale: 'frequency', reverse: false, versions: ['medium','long'] },
  // Exigências emocionais
  { id: 'm8',  number: 8,  text: 'O seu trabalho exige emocionalmente de si?', subscale: 'emotional_demands', scale: 'frequency', reverse: false, versions: ['medium','long'] },
  // Influência no trabalho
  { id: 'm9',  number: 9,  text: 'Tem um elevado grau de influência no seu trabalho?', subscale: 'influence', scale: 'frequency', reverse: true, versions: ['medium','long'] },
  { id: 'm10', number: 10, text: 'Participa na escolha das pessoas com quem trabalha?', subscale: 'influence', scale: 'frequency', reverse: true, versions: ['medium','long'] },
  { id: 'm11', number: 11, text: 'Pode influenciar a quantidade de trabalho que lhe compete a si?', subscale: 'influence', scale: 'frequency', reverse: true, versions: ['medium','long'] },
  { id: 'm12', number: 12, text: 'Tem alguma influência sobre o tipo de tarefas que faz?', subscale: 'influence', scale: 'frequency', reverse: true, versions: ['medium','long'] },
  // Possibilidades de desenvolvimento
  { id: 'm13', number: 13, text: 'O seu trabalho exige que tenha iniciativa?', subscale: 'development', scale: 'frequency', reverse: true, versions: ['medium','long'] },
  { id: 'm14', number: 14, text: 'O seu trabalho permite-lhe aprender coisas novas?', subscale: 'development', scale: 'frequency', reverse: true, versions: ['medium','long'] },
  { id: 'm15', number: 15, text: 'O seu trabalho permite-lhe usar as suas habilidades ou perícias?', subscale: 'development', scale: 'frequency', reverse: true, versions: ['medium','long'] },
  // Previsibilidade
  { id: 'm16', number: 16, text: 'No seu local de trabalho, é informado com antecedência sobre decisões importantes, mudanças ou planos para o futuro?', subscale: 'predictability', scale: 'frequency', reverse: true, versions: ['medium','long'] },
  { id: 'm17', number: 17, text: 'Recebe toda a informação de que necessita para fazer bem o seu trabalho?', subscale: 'predictability', scale: 'frequency', reverse: true, versions: ['medium','long'] },
  // Transparência do papel laboral desempenhado
  { id: 'm18', number: 18, text: 'O seu trabalho apresenta objetivos claros?', subscale: 'role_clarity', scale: 'frequency', reverse: true, versions: ['medium','long'] },
  { id: 'm19', number: 19, text: 'Sabe exatamente quais as suas responsabilidades?', subscale: 'role_clarity', scale: 'frequency', reverse: true, versions: ['medium','long'] },
  { id: 'm20', number: 20, text: 'Sabe exatamente o que é esperado de si?', subscale: 'role_clarity', scale: 'frequency', reverse: true, versions: ['medium','long'] },
  // Recompensas (Reconhecimento)
  { id: 'm21', number: 21, text: 'O seu trabalho é reconhecido e apreciado pela gerência?', subscale: 'rewards', scale: 'frequency', reverse: true, versions: ['medium','long'] },
  { id: 'm22', number: 22, text: 'A gerência do seu local de trabalho respeita-o?', subscale: 'rewards', scale: 'frequency', reverse: true, versions: ['medium','long'] },
  { id: 'm23', number: 23, text: 'É tratado de forma justa no seu local de trabalho?', subscale: 'rewards', scale: 'frequency', reverse: true, versions: ['medium','long'] },
  // Conflitos de papéis laborais
  { id: 'm24', number: 24, text: 'Faz coisas no seu trabalho que uns concordam mas outros não?', subscale: 'role_conflicts', scale: 'frequency', reverse: false, versions: ['medium','long'] },
  { id: 'm25', number: 25, text: 'Por vezes tem que fazer coisas que deveriam ser feitas de outra maneira?', subscale: 'role_conflicts', scale: 'frequency', reverse: false, versions: ['medium','long'] },
  { id: 'm26', number: 26, text: 'Por vezes tem que fazer coisas que considera desnecessárias?', subscale: 'role_conflicts', scale: 'frequency', reverse: false, versions: ['medium','long'] },
  // Apoio social de colegas
  { id: 'm27', number: 27, text: 'Com que frequência tem ajuda e apoio dos seus colegas de trabalho?', subscale: 'social_support_col', scale: 'frequency', reverse: true, versions: ['medium','long'] },
  { id: 'm28', number: 28, text: 'Com que frequência os seus colegas estão dispostos a ouvi-lo(a) sobre os seus problemas de trabalho?', subscale: 'social_support_col', scale: 'frequency', reverse: true, versions: ['medium','long'] },
  { id: 'm29', number: 29, text: 'Com que frequência os seus colegas falam consigo acerca do seu desempenho laboral?', subscale: 'social_support_col', scale: 'frequency', reverse: true, versions: ['medium','long'] },
  // Apoio social de superiores
  { id: 'm30', number: 30, text: 'Com que frequência o seu superior imediato fala consigo sobre como está a decorrer o seu trabalho?', subscale: 'social_support_sup', scale: 'frequency', reverse: true, versions: ['medium','long'] },
  { id: 'm31', number: 31, text: 'Com que frequência tem ajuda e apoio do seu superior imediato?', subscale: 'social_support_sup', scale: 'frequency', reverse: true, versions: ['medium','long'] },
  { id: 'm32', number: 32, text: 'Com que frequência é que o seu superior imediato fala consigo em relação ao seu desempenho laboral?', subscale: 'social_support_sup', scale: 'frequency', reverse: true, versions: ['medium','long'] },
  // Comunidade social no trabalho
  { id: 'm33', number: 33, text: 'Existe um bom ambiente de trabalho entre si e os seus colegas?', subscale: 'community', scale: 'frequency', reverse: true, versions: ['medium','long'] },
  { id: 'm34', number: 34, text: 'Existe uma boa cooperação entre os colegas de trabalho?', subscale: 'community', scale: 'frequency', reverse: true, versions: ['medium','long'] },
  { id: 'm35', number: 35, text: 'No seu local de trabalho sente-se parte de uma comunidade?', subscale: 'community', scale: 'frequency', reverse: true, versions: ['medium','long'] },
  // Qualidade da liderança
  { id: 'm36', number: 36, text: 'A sua chefia oferece aos indivíduos e ao grupo boas oportunidades de desenvolvimento?', subscale: 'leadership_quality', scale: 'frequency', reverse: true, introContext: 'Em relação à sua chefia direta…', versions: ['medium','long'] },
  { id: 'm37', number: 37, text: 'A sua chefia dá prioridade à satisfação no trabalho?', subscale: 'leadership_quality', scale: 'frequency', reverse: true, versions: ['medium','long'] },
  { id: 'm38', number: 38, text: 'A sua chefia é boa no planeamento do trabalho?', subscale: 'leadership_quality', scale: 'frequency', reverse: true, versions: ['medium','long'] },
  { id: 'm39', number: 39, text: 'A sua chefia é boa a resolver conflitos?', subscale: 'leadership_quality', scale: 'frequency', reverse: true, versions: ['medium','long'] },
  // Confiança horizontal — m40/m41 formulados negativamente (ver nota acima)
  { id: 'm40', number: 40, text: 'Os funcionários ocultam informações uns dos outros?', subscale: 'horizontal_trust', scale: 'frequency', reverse: false, introContext: 'As questões seguintes referem-se ao seu local de trabalho no seu todo…', versions: ['medium','long'] },
  { id: 'm41', number: 41, text: 'Os funcionários ocultam informação à gerência?', subscale: 'horizontal_trust', scale: 'frequency', reverse: false, versions: ['medium','long'] },
  { id: 'm42', number: 42, text: 'Os funcionários confiam uns nos outros de um modo geral?', subscale: 'horizontal_trust', scale: 'frequency', reverse: true, versions: ['medium','long'] },
  // Confiança vertical — m45 formulado negativamente
  { id: 'm43', number: 43, text: 'A gerência confia nos seus funcionários para fazerem o seu trabalho bem?', subscale: 'vertical_trust', scale: 'frequency', reverse: true, versions: ['medium','long'] },
  { id: 'm44', number: 44, text: 'Confia na informação que lhe é transmitida pela gerência?', subscale: 'vertical_trust', scale: 'frequency', reverse: true, versions: ['medium','long'] },
  { id: 'm45', number: 45, text: 'A gerência oculta informação aos seus funcionários?', subscale: 'vertical_trust', scale: 'frequency', reverse: false, versions: ['medium','long'] },
  // Justiça e respeito
  { id: 'm46', number: 46, text: 'Os conflitos são resolvidos de uma forma justa?', subscale: 'justice', scale: 'frequency', reverse: true, versions: ['medium','long'] },
  { id: 'm47', number: 47, text: 'As sugestões dos funcionários são tratadas de forma séria pela gerência?', subscale: 'justice', scale: 'frequency', reverse: true, versions: ['medium','long'] },
  { id: 'm48', number: 48, text: 'O trabalho é igualmente distribuído pelos funcionários?', subscale: 'justice', scale: 'frequency', reverse: true, versions: ['medium','long'] },
  // Auto-eficácia
  { id: 'm49', number: 49, text: 'Sou sempre capaz de resolver problemas, se tentar o suficiente.', subscale: 'self_efficacy', scale: 'frequency', reverse: true, versions: ['medium','long'] },
  { id: 'm50', number: 50, text: 'É-me fácil seguir os meus planos e atingir os meus objetivos.', subscale: 'self_efficacy', scale: 'frequency', reverse: true, versions: ['medium','long'] },
  // Significado do trabalho (bloco Intensidade)
  { id: 'm51', number: 51, text: 'O seu trabalho tem algum significado para si?', subscale: 'meaning', scale: 'intensity', reverse: true, versions: ['medium','long'] },
  { id: 'm52', number: 52, text: 'Sente que o seu trabalho é importante?', subscale: 'meaning', scale: 'intensity', reverse: true, versions: ['medium','long'] },
  { id: 'm53', number: 53, text: 'Sente-se motivado e envolvido com o seu trabalho?', subscale: 'meaning', scale: 'intensity', reverse: true, versions: ['medium','long'] },
  // Compromisso face ao local de trabalho
  { id: 'm54', number: 54, text: 'Gosta de falar com os outros sobre o seu local de trabalho?', subscale: 'commitment', scale: 'intensity', reverse: true, versions: ['medium','long'] },
  { id: 'm55', number: 55, text: 'Sente que os problemas do seu local de trabalho são seus também?', subscale: 'commitment', scale: 'intensity', reverse: true, versions: ['medium','long'] },
  // Satisfação no trabalho
  { id: 'm56', number: 56, text: 'Quão satisfeito está com as suas perspectivas de trabalho?', subscale: 'satisfaction', scale: 'intensity', reverse: true, introContext: 'Em relação ao seu trabalho em geral…', versions: ['medium','long'] },
  { id: 'm57', number: 57, text: 'Quão satisfeito está com as condições físicas do seu local de trabalho?', subscale: 'satisfaction', scale: 'intensity', reverse: true, versions: ['medium','long'] },
  { id: 'm58', number: 58, text: 'Quão satisfeito está com a forma como as suas capacidades são utilizadas?', subscale: 'satisfaction', scale: 'intensity', reverse: true, versions: ['medium','long'] },
  { id: 'm59', number: 59, text: 'Quão satisfeito está com o seu trabalho de uma forma global?', subscale: 'satisfaction', scale: 'intensity', reverse: true, versions: ['medium','long'] },
  // Insegurança laboral
  { id: 'm60', number: 60, text: 'Sente-se preocupado em ficar desempregado?', subscale: 'insecurity', scale: 'intensity', reverse: false, versions: ['medium','long'] },
  // Saúde geral (escala própria)
  { id: 'm61', number: 61, text: 'Em geral, sente que a sua saúde é:', subscale: 'general_health', scale: 'health_general', reverse: false, versions: ['medium','long'] },
  // Conflito trabalho/família
  { id: 'm62', number: 62, text: 'Sente que o seu trabalho lhe exige muita energia que acaba por afetar a sua vida privada negativamente?', subscale: 'work_family', scale: 'intensity', reverse: false, introContext: 'Como o seu trabalho afeta a sua vida privada…', versions: ['medium','long'] },
  { id: 'm63', number: 63, text: 'Sente que o seu trabalho lhe exige muito tempo que acaba por afetar a sua vida privada negativamente?', subscale: 'work_family', scale: 'intensity', reverse: false, versions: ['medium','long'] },
  { id: 'm64', number: 64, text: 'A sua família e os seus amigos dizem-lhe que trabalha demais?', subscale: 'work_family', scale: 'intensity', reverse: false, versions: ['medium','long'] },
  // Problemas em dormir (últimas 4 semanas)
  { id: 'm65', number: 65, text: 'Dificuldade a adormecer?', subscale: 'sleep', scale: 'frequency', reverse: false, introContext: 'Com que frequência durante as últimas 4 semanas sentiu…', versions: ['medium','long'] },
  { id: 'm66', number: 66, text: 'Acordou várias vezes durante a noite e depois não conseguia adormecer novamente?', subscale: 'sleep', scale: 'frequency', reverse: false, versions: ['medium','long'] },
  // Burnout
  { id: 'm67', number: 67, text: 'Fisicamente exausto?', subscale: 'burnout', scale: 'frequency', reverse: false, versions: ['medium','long'] },
  { id: 'm68', number: 68, text: 'Emocionalmente exausto?', subscale: 'burnout', scale: 'frequency', reverse: false, versions: ['medium','long'] },
  // Stress
  { id: 'm69', number: 69, text: 'Irritado?', subscale: 'stress', scale: 'frequency', reverse: false, versions: ['medium','long'] },
  { id: 'm70', number: 70, text: 'Ansioso?', subscale: 'stress', scale: 'frequency', reverse: false, versions: ['medium','long'] },
  // Sintomas depressivos
  { id: 'm71', number: 71, text: 'Triste?', subscale: 'depressive', scale: 'frequency', reverse: false, versions: ['medium','long'] },
  { id: 'm72', number: 72, text: 'Falta de interesse por coisas cotidianas?', subscale: 'depressive', scale: 'frequency', reverse: false, versions: ['medium','long'] },
  // Comportamentos ofensivos (últimos 12 meses)
  { id: 'm73', number: 73, text: 'Tem sido alvo de insultos ou provocações verbais?', subscale: 'offensive_behaviors', scale: 'frequency', reverse: false, introContext: 'Nos últimos 12 meses, no seu local de trabalho…', versions: ['medium','long'] },
  { id: 'm74', number: 74, text: 'Tem sido exposto a assédio sexual indesejado?', subscale: 'offensive_behaviors', scale: 'frequency', reverse: false, versions: ['medium','long'] },
  { id: 'm75', number: 75, text: 'Tem sido exposto a ameaças de violência?', subscale: 'offensive_behaviors', scale: 'frequency', reverse: false, versions: ['medium','long'] },
  { id: 'm76', number: 76, text: 'Tem sido exposto a violência física?', subscale: 'offensive_behaviors', scale: 'frequency', reverse: false, versions: ['medium','long'] },
];

/** Banco de questões por versão do instrumento. Longa ainda sem banco → Curta. */
export function getCopsoqQuestions(version: 'short' | 'medium' | 'long'): CopsoqIIQuestion[] {
  return version === 'medium' ? COPSOQ_II_MEDIUM : COPSOQ_II_SHORT;
}

/** Índice id→questão (Curta + Média). Ids disjuntos (q1..q41 vs m1..m76) —
 *  permite agregar respostas de versões diferentes sem ambiguidade. */
export const COPSOQ_QUESTION_BY_ID: Record<string, CopsoqIIQuestion> = Object.fromEntries(
  [...COPSOQ_II_SHORT, ...COPSOQ_II_MEDIUM].map((q) => [q.id, q]),
);

// ============================================
// ESCALAS DE RESPOSTA
// ============================================
export const COPSOQ_II_SCALES: Record<CopsoqIIScale, { value: number; label: string; shortLabel: string }[]> = {
  frequency: [
    { value: 1, label: 'Nunca / Quase nunca', shortLabel: 'Nunca' },
    { value: 2, label: 'Raramente', shortLabel: 'Raramente' },
    { value: 3, label: 'Às vezes', shortLabel: 'Às vezes' },
    { value: 4, label: 'Frequentemente', shortLabel: 'Frequente' },
    { value: 5, label: 'Sempre', shortLabel: 'Sempre' },
  ],
  intensity: [
    { value: 1, label: 'Nada / Quase nada', shortLabel: 'Nada' },
    { value: 2, label: 'Um pouco', shortLabel: 'Pouco' },
    { value: 3, label: 'Moderadamente', shortLabel: 'Moderado' },
    { value: 4, label: 'Muito', shortLabel: 'Muito' },
    { value: 5, label: 'Extremamente', shortLabel: 'Extremo' },
  ],
  health_general: [
    { value: 1, label: 'Excelente', shortLabel: 'Excelente' },
    { value: 2, label: 'Muito boa', shortLabel: 'Muito boa' },
    { value: 3, label: 'Boa', shortLabel: 'Boa' },
    { value: 4, label: 'Razoável', shortLabel: 'Razoável' },
    { value: 5, label: 'Deficitária', shortLabel: 'Deficitária' },
  ],
};

// ============================================
// PONTOS DE CORTE (Tercis Manual COPSOQ §5.2)
// ============================================
export const COPSOQ_II_TERCIS = {
  green:  { min: 1.00, max: 2.33, label: 'Favorável', emoji: '🟢' },
  yellow: { min: 2.34, max: 3.66, label: 'Intermédio', emoji: '🟡' },
  red:    { min: 3.67, max: 5.00, label: 'Risco',     emoji: '🔴' },
} as const;

export type TercilLevel = 'green' | 'yellow' | 'red';

/**
 * Cotação correta com inversão para subescalas-recurso.
 * Manual §5.3.
 */
export function scoreCopsoqAnswer(rawValue: number, reverse: boolean): number {
  if (rawValue < 1 || rawValue > 5) return rawValue;
  return reverse ? 6 - rawValue : rawValue;
}

/**
 * Determina o tercil (semáforo) considerando direção da subescala.
 * - demand   : alto = 🔴 (mantém escala 1-5)
 * - resource : alto = 🟢 (já invertido na cotação ⇒ alto valor cotado = baixo recurso ⇒ vermelho)
 *
 * Como na cotação já aplicamos `6 - raw` para recursos, o resultado
 * sempre obedece "alto = problema". A função abaixo é, portanto,
 * uniforme após cotação correta.
 */
export function getCopsoqIITercil(meanScore: number): TercilLevel {
  if (meanScore <= COPSOQ_II_TERCIS.green.max) return 'green';
  if (meanScore <= COPSOQ_II_TERCIS.yellow.max) return 'yellow';
  return 'red';
}

/**
 * Calcula média de uma subescala a partir de respostas brutas.
 * Aplica inversão automaticamente.
 */
export function computeSubscaleMean(
  answers: Record<string, number>,
  subscaleId: string,
  questions: CopsoqIIQuestion[] = COPSOQ_II_SHORT
): { mean: number; n: number; tercil: TercilLevel } | null {
  const subscaleQuestions = questions.filter(q => q.subscale === subscaleId);
  if (subscaleQuestions.length === 0) return null;

  const values: number[] = [];
  for (const q of subscaleQuestions) {
    const raw = answers[q.id];
    if (typeof raw === 'number') {
      values.push(scoreCopsoqAnswer(raw, q.reverse));
    }
  }
  if (values.length === 0) return null;
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  return { mean: Number(mean.toFixed(2)), n: values.length, tercil: getCopsoqIITercil(mean) };
}

export interface SubscaleComputation {
  mean: number;
  n: number;
  tercil: TercilLevel;
  subscale: CopsoqIISubscale;
}

/**
 * Computa todas as subescalas de uma resposta completa,
 * usando o banco de questões da versão respondida.
 */
export function computeAllSubscales(
  answers: Record<string, number>,
  version: 'short' | 'medium' = 'short'
): Record<string, SubscaleComputation> {
  const result: Record<string, SubscaleComputation> = {};
  const questions = getCopsoqQuestions(version);
  for (const subscale of Object.values(COPSOQ_II_SUBSCALES)) {
    const computed = computeSubscaleMean(answers, subscale.id, questions);
    if (computed) {
      result[subscale.id] = { ...computed, subscale };
    }
  }
  return result;
}

// ============================================
// METADADOS DA VERSÃO
// ============================================
export const COPSOQ_II_VERSION_INFO = {
  short: {
    id: 'copsoq-ii-short',
    name: 'COPSOQ II — Versão Curta',
    items: 41,
    subscales: 26,
    estimatedMinutes: 8,
    recommendedFor: 'Triagem rápida e re-aplicações periódicas',
  },
  medium: {
    id: 'copsoq-ii-medium',
    name: 'COPSOQ II — Versão Média',
    items: 76,
    subscales: 29,
    estimatedMinutes: 18,
    recommendedFor: 'Diagnóstico organizacional NR-1 (PGR completo)',
  },
} as const;
