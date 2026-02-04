// ============================================
// COPSOQ III - COPENHAGEN PSYCHOSOCIAL QUESTIONNAIRE
// Versão Padrão Validada para Empresas Brasileiras
// Baseado em: Bounassar (2024) & Rodrigues (2020)
// 
// Estrutura validada de 7 fatores com Alpha de Cronbach
// variando de .725 a .941 (razoável a excelente)
// ============================================

/**
 * FUNDAMENTAÇÃO TEÓRICA E METODOLÓGICA
 * 
 * O COPSOQ III é um instrumento internacional desenvolvido pelo 
 * COPSOQ International Network para avaliação de riscos psicossociais
 * no trabalho. Reconhecido pela OMS, OIT e EU-OSHA como exemplo
 * de boas práticas.
 * 
 * A estrutura de 7 fatores foi validada para a população brasileira
 * através de Análise Fatorial Confirmatória (AFC) com os seguintes
 * índices de ajuste:
 * - X² (1146) = 3809.53, p < 0.001
 * - CFI = .860
 * - TLI = .850
 * - RMSEA = .056
 * - SRMR = .053
 * 
 * Referências:
 * - Bounassar, C. (2024). Evidência de Validação do Instrumento 
 *   COPSOQ III Versão Padrão para Trabalhadores de Empresas 
 *   Brasileiras. Universidade Lusófona.
 * - Rodrigues, P. F. (2020). Validação COPSOQ III Brasil.
 * - Burr, H. et al. (2019). COPSOQ III Guidelines.
 */

export type CopsoqFactor = 
  | 'satisfaction'      // Fator 1: Satisfação com o trabalho e autoeficácia
  | 'health'           // Fator 2: Saúde e bem-estar
  | 'demands'          // Fator 3: Demandas e conflitos
  | 'influence'        // Fator 4: Influência no trabalho
  | 'community'        // Fator 5: Senso de comunidade e significado
  | 'leadership'       // Fator 6: Reconhecimento e qualidade da liderança
  | 'insecurity';      // Fator 7: Insegurança relacionada ao trabalho

export type CopsoqScaleType = 
  | 'frequency'        // Nunca/Raramente/Às vezes/Frequentemente/Sempre
  | 'intensity'        // Nada/Um pouco/Moderadamente/Muito/Extremamente
  | 'degree';          // Em muito pouca medida/Em pequena medida/Um pouco/Em grande medida/Em muito grande medida

export interface CopsoqQuestion {
  id: string;
  code: string;           // Código original do instrumento (ex: Q24_2_JS)
  text: string;
  factor: CopsoqFactor;
  originalDimension: string; // Dimensão original COPSOQ
  scaleType: CopsoqScaleType;
  reverse?: boolean;      // Item com pontuação invertida
  factorLoading: number;  // Carga fatorial validada
}

export interface CopsoqFactorInfo {
  id: CopsoqFactor;
  name: string;
  shortName: string;
  description: string;
  icon: string;
  color: string;
  bgColor: string;
  alphaChronbach: number;
  interpretation: {
    low: string;
    moderate: string;
    high: string;
  };
  riskThresholds: {
    low: number;      // Sem risco significativo
    moderate: number; // Atenção necessária
    high: number;     // Intervenção recomendada
  };
}

// ============================================
// INFORMAÇÕES DOS 7 FATORES VALIDADOS
// ============================================
export const COPSOQ_FACTORS: Record<CopsoqFactor, CopsoqFactorInfo> = {
  satisfaction: {
    id: 'satisfaction',
    name: 'Satisfação com o Trabalho e Autoeficácia',
    shortName: 'Satisfação',
    description: 'Avalia o nível de contentamento com o trabalho, sensação de competência e capacidade de lidar com as demandas profissionais.',
    icon: 'Smile',
    color: 'text-emerald-500',
    bgColor: 'bg-emerald-500/20',
    alphaChronbach: 0.725,
    interpretation: {
      low: 'Baixa satisfação pode indicar desalinhamento entre expectativas e realidade do trabalho.',
      moderate: 'Satisfação moderada sugere oportunidades de melhoria no ambiente de trabalho.',
      high: 'Alta satisfação indica boa adaptação e engajamento com o trabalho.',
    },
    riskThresholds: { low: 2.5, moderate: 3.5, high: 4.0 },
  },
  health: {
    id: 'health',
    name: 'Saúde e Bem-estar',
    shortName: 'Saúde',
    description: 'Mensura indicadores de saúde mental incluindo burnout, estresse, sintomas somáticos, cognitivos e depressivos.',
    icon: 'Heart',
    color: 'text-red-500',
    bgColor: 'bg-red-500/20',
    alphaChronbach: 0.941,
    interpretation: {
      low: 'Baixos níveis de sintomas negativos indicam boa saúde psicossocial.',
      moderate: 'Níveis moderados de sintomas requerem atenção preventiva.',
      high: 'Níveis elevados de sintomas indicam necessidade de intervenção imediata.',
    },
    riskThresholds: { low: 2.0, moderate: 3.0, high: 4.0 },
  },
  demands: {
    id: 'demands',
    name: 'Demandas e Conflitos',
    shortName: 'Demandas',
    description: 'Avalia as exigências quantitativas do trabalho e conflitos entre vida profissional e privada.',
    icon: 'AlertTriangle',
    color: 'text-orange-500',
    bgColor: 'bg-orange-500/20',
    alphaChronbach: 0.793,
    interpretation: {
      low: 'Demandas equilibradas e bom equilíbrio vida-trabalho.',
      moderate: 'Demandas moderadas requerem gestão de tempo eficiente.',
      high: 'Sobrecarga de trabalho e conflito vida-trabalho requerem intervenção.',
    },
    riskThresholds: { low: 2.5, moderate: 3.5, high: 4.0 },
  },
  influence: {
    id: 'influence',
    name: 'Influência e Liberdade no Trabalho',
    shortName: 'Influência',
    description: 'Mede o grau de autonomia, controle e participação nas decisões relacionadas ao trabalho.',
    icon: 'Settings',
    color: 'text-blue-500',
    bgColor: 'bg-blue-500/20',
    alphaChronbach: 0.809,
    interpretation: {
      low: 'Baixa autonomia pode gerar frustração e desengajamento.',
      moderate: 'Níveis moderados de controle sobre o trabalho.',
      high: 'Alta autonomia e participação nas decisões do trabalho.',
    },
    riskThresholds: { low: 2.5, moderate: 3.5, high: 4.0 },
  },
  community: {
    id: 'community',
    name: 'Senso de Comunidade e Significado',
    shortName: 'Comunidade',
    description: 'Avalia possibilidades de desenvolvimento, significado do trabalho, compromisso, clareza de funções e apoio social.',
    icon: 'Users',
    color: 'text-purple-500',
    bgColor: 'bg-purple-500/20',
    alphaChronbach: 0.874,
    interpretation: {
      low: 'Fraco senso de comunidade pode indicar isolamento no trabalho.',
      moderate: 'Vínculos moderados com colegas e significado parcial do trabalho.',
      high: 'Forte senso de pertencimento e propósito no trabalho.',
    },
    riskThresholds: { low: 2.5, moderate: 3.5, high: 4.0 },
  },
  leadership: {
    id: 'leadership',
    name: 'Reconhecimento e Qualidade da Liderança',
    shortName: 'Liderança',
    description: 'Mensura a qualidade da liderança, apoio dos supervisores, justiça organizacional e reconhecimento.',
    icon: 'Award',
    color: 'text-amber-500',
    bgColor: 'bg-amber-500/20',
    alphaChronbach: 0.867,
    interpretation: {
      low: 'Deficiências na liderança e falta de reconhecimento.',
      moderate: 'Liderança e reconhecimento em níveis medianos.',
      high: 'Boa qualidade de liderança e reconhecimento adequado.',
    },
    riskThresholds: { low: 2.5, moderate: 3.5, high: 4.0 },
  },
  insecurity: {
    id: 'insecurity',
    name: 'Insegurança Relacionada ao Trabalho',
    shortName: 'Insegurança',
    description: 'Avalia preocupações com a estabilidade do emprego e condições do ambiente de trabalho.',
    icon: 'Shield',
    color: 'text-slate-500',
    bgColor: 'bg-slate-500/20',
    alphaChronbach: 0.769,
    interpretation: {
      low: 'Baixa insegurança indica estabilidade percebida.',
      moderate: 'Preocupações moderadas com o futuro profissional.',
      high: 'Alta insegurança pode afetar bem-estar e desempenho.',
    },
    riskThresholds: { low: 2.5, moderate: 3.5, high: 4.0 },
  },
};

// ============================================
// ESCALAS DE RESPOSTA COPSOQ
// ============================================
export const COPSOQ_SCALES: Record<CopsoqScaleType, { value: number; label: string; color: string }[]> = {
  frequency: [
    { value: 1, label: 'Nunca/Quase nunca', color: 'bg-emerald-500' },
    { value: 2, label: 'Raramente', color: 'bg-green-500' },
    { value: 3, label: 'Às vezes', color: 'bg-yellow-500' },
    { value: 4, label: 'Frequentemente', color: 'bg-orange-500' },
    { value: 5, label: 'Sempre', color: 'bg-red-500' },
  ],
  intensity: [
    { value: 1, label: 'Nada/Quase nada', color: 'bg-emerald-500' },
    { value: 2, label: 'Um pouco', color: 'bg-green-500' },
    { value: 3, label: 'Moderadamente', color: 'bg-yellow-500' },
    { value: 4, label: 'Muito', color: 'bg-orange-500' },
    { value: 5, label: 'Extremamente', color: 'bg-red-500' },
  ],
  degree: [
    { value: 1, label: 'Em muito pouca medida', color: 'bg-red-500' },
    { value: 2, label: 'Em pequena medida', color: 'bg-orange-500' },
    { value: 3, label: 'Um pouco', color: 'bg-yellow-500' },
    { value: 4, label: 'Em grande medida', color: 'bg-green-500' },
    { value: 5, label: 'Em muito grande medida', color: 'bg-emerald-500' },
  ],
};

// ============================================
// PERGUNTAS COPSOQ III - VERSÃO PADRÃO BRASILEIRA
// 53 itens com cargas fatoriais >= 0.50
// ============================================
export const COPSOQ_QUESTIONS: CopsoqQuestion[] = [
  // ============================================
  // FATOR 1: SATISFAÇÃO COM O TRABALHO (α = .725)
  // ============================================
  {
    id: 'copsoq_js_1',
    code: 'Q24_2_JS',
    text: 'Você está satisfeito(a) com suas perspectivas de trabalho?',
    factor: 'satisfaction',
    originalDimension: 'Job Satisfaction',
    scaleType: 'degree',
    factorLoading: 0.636,
  },
  {
    id: 'copsoq_js_2',
    code: 'Q24_3_JS',
    text: 'Você está satisfeito(a) com o ambiente físico do seu local de trabalho?',
    factor: 'satisfaction',
    originalDimension: 'Job Satisfaction',
    scaleType: 'degree',
    factorLoading: 0.575,
  },
  {
    id: 'copsoq_js_3',
    code: 'Q24_4_JS',
    text: 'Você está satisfeito(a) com a forma como suas habilidades são utilizadas?',
    factor: 'satisfaction',
    originalDimension: 'Job Satisfaction',
    scaleType: 'degree',
    factorLoading: 0.650,
  },
  {
    id: 'copsoq_js_4',
    code: 'Q24_5_JS',
    text: 'Você está satisfeito(a) com o seu trabalho de um modo geral?',
    factor: 'satisfaction',
    originalDimension: 'Job Satisfaction',
    scaleType: 'degree',
    factorLoading: 0.682,
  },

  // ============================================
  // FATOR 2: SAÚDE E BEM-ESTAR (α = .941)
  // Burnout, Estresse, Sintomas Somáticos, Cognitivos e Depressivos
  // ============================================
  // Problemas de Sono
  {
    id: 'copsoq_sl_1',
    code: 'Q28_4_SL',
    text: 'Com que frequência você tem dormido mal ou de forma agitada?',
    factor: 'health',
    originalDimension: 'Sleeping Troubles',
    scaleType: 'frequency',
    factorLoading: 0.783,
  },
  // Burnout
  {
    id: 'copsoq_bo_1',
    code: 'Q28_5_BO',
    text: 'Com que frequência você tem se sentido fisicamente exausto(a)?',
    factor: 'health',
    originalDimension: 'Burnout',
    scaleType: 'frequency',
    factorLoading: 0.766,
  },
  {
    id: 'copsoq_bo_2',
    code: 'Q28_6_BO',
    text: 'Com que frequência você tem se sentido emocionalmente exausto(a)?',
    factor: 'health',
    originalDimension: 'Burnout',
    scaleType: 'frequency',
    factorLoading: 0.793,
  },
  // Estresse
  {
    id: 'copsoq_st_1',
    code: 'Q28_7_ST',
    text: 'Com que frequência você tem se sentido estressado(a)?',
    factor: 'health',
    originalDimension: 'Stress',
    scaleType: 'frequency',
    factorLoading: 0.813,
  },
  {
    id: 'copsoq_st_2',
    code: 'Q28_8_ST',
    text: 'Com que frequência você tem tido problemas para relaxar?',
    factor: 'health',
    originalDimension: 'Stress',
    scaleType: 'frequency',
    factorLoading: 0.792,
  },
  {
    id: 'copsoq_st_3',
    code: 'Q28_9_ST',
    text: 'Com que frequência você tem se sentido irritado(a)?',
    factor: 'health',
    originalDimension: 'Stress',
    scaleType: 'frequency',
    factorLoading: 0.614,
  },
  // Sintomas Somáticos
  {
    id: 'copsoq_so_1',
    code: 'Q28_10_SO',
    text: 'Com que frequência você tem tido dores de estômago?',
    factor: 'health',
    originalDimension: 'Somatic Stress',
    scaleType: 'frequency',
    factorLoading: 0.565,
  },
  {
    id: 'copsoq_so_2',
    code: 'Q28_11_SO',
    text: 'Com que frequência você tem tido dor de cabeça?',
    factor: 'health',
    originalDimension: 'Somatic Stress',
    scaleType: 'frequency',
    factorLoading: 0.599,
  },
  {
    id: 'copsoq_so_3',
    code: 'Q28_12_SO',
    text: 'Com que frequência você tem sentido palpitações?',
    factor: 'health',
    originalDimension: 'Somatic Stress',
    scaleType: 'frequency',
    factorLoading: 0.695,
  },
  {
    id: 'copsoq_so_4',
    code: 'Q28_13_SO',
    text: 'Com que frequência você tem sentido tensão muscular?',
    factor: 'health',
    originalDimension: 'Somatic Stress',
    scaleType: 'frequency',
    factorLoading: 0.744,
  },
  // Sintomas Cognitivos
  {
    id: 'copsoq_cs_1',
    code: 'Q28_14_CS',
    text: 'Com que frequência você tem tido dificuldade para se concentrar?',
    factor: 'health',
    originalDimension: 'Cognitive Stress',
    scaleType: 'frequency',
    factorLoading: 0.659,
  },
  {
    id: 'copsoq_cs_2',
    code: 'Q28_15_CS',
    text: 'Com que frequência você tem tido dificuldade para pensar com clareza?',
    factor: 'health',
    originalDimension: 'Cognitive Stress',
    scaleType: 'frequency',
    factorLoading: 0.714,
  },
  {
    id: 'copsoq_cs_3',
    code: 'Q28_16_CS',
    text: 'Com que frequência você tem tido dificuldade para tomar decisões?',
    factor: 'health',
    originalDimension: 'Cognitive Stress',
    scaleType: 'frequency',
    factorLoading: 0.710,
  },
  {
    id: 'copsoq_cs_4',
    code: 'Q28_17_CS',
    text: 'Com que frequência você tem tido dificuldade para se lembrar das coisas?',
    factor: 'health',
    originalDimension: 'Cognitive Stress',
    scaleType: 'frequency',
    factorLoading: 0.722,
  },
  // Sintomas Depressivos
  {
    id: 'copsoq_ds_1',
    code: 'Q28_18_DS',
    text: 'Com que frequência você tem se sentido triste?',
    factor: 'health',
    originalDimension: 'Depressive Symptoms',
    scaleType: 'frequency',
    factorLoading: 0.704,
  },

  // ============================================
  // FATOR 3: DEMANDAS E CONFLITOS (α = .793)
  // ============================================
  {
    id: 'copsoq_wf_1',
    code: 'Q15_1_WF',
    text: 'Você sente que o seu trabalho lhe consome tanta energia que prejudica sua vida privada?',
    factor: 'demands',
    originalDimension: 'Work-life Conflict',
    scaleType: 'frequency',
    factorLoading: 0.665,
  },
  {
    id: 'copsoq_wf_2',
    code: 'Q15_2_WF',
    text: 'Você sente que o trabalho lhe consome tanto tempo que prejudica sua vida privada?',
    factor: 'demands',
    originalDimension: 'Work-life Conflict',
    scaleType: 'frequency',
    factorLoading: 0.797,
  },
  {
    id: 'copsoq_wf_3',
    code: 'Q15_3_WF',
    text: 'Sua família e amigos lhe dizem que você trabalha demais?',
    factor: 'demands',
    originalDimension: 'Work-life Conflict',
    scaleType: 'frequency',
    factorLoading: 0.671,
  },
  {
    id: 'copsoq_wf_4',
    code: 'Q15_4_WF',
    text: 'Você sente um conflito entre seu trabalho e sua vida privada?',
    factor: 'demands',
    originalDimension: 'Work-life Conflict',
    scaleType: 'frequency',
    factorLoading: 0.683,
  },

  // ============================================
  // FATOR 4: INFLUÊNCIA NO TRABALHO (α = .809)
  // ============================================
  {
    id: 'copsoq_in_1',
    code: 'Q16_1_IN',
    text: 'Você tem muita influência sobre o seu trabalho?',
    factor: 'influence',
    originalDimension: 'Influence at Work',
    scaleType: 'degree',
    factorLoading: 0.623,
  },
  {
    id: 'copsoq_in_2',
    code: 'Q16_2_IN',
    text: 'Você pode influenciar a quantidade de trabalho que lhe é atribuída?',
    factor: 'influence',
    originalDimension: 'Influence at Work',
    scaleType: 'degree',
    factorLoading: 0.717,
  },
  {
    id: 'copsoq_in_3',
    code: 'Q16_3_IN',
    text: 'Você pode influenciar as decisões sobre o que você faz no trabalho?',
    factor: 'influence',
    originalDimension: 'Influence at Work',
    scaleType: 'degree',
    factorLoading: 0.803,
  },
  {
    id: 'copsoq_in_4',
    code: 'Q16_4_IN',
    text: 'Você pode influenciar a qualidade do seu trabalho?',
    factor: 'influence',
    originalDimension: 'Influence at Work',
    scaleType: 'degree',
    factorLoading: 0.744,
  },

  // ============================================
  // FATOR 5: SENSO DE COMUNIDADE E SIGNIFICADO (α = .874)
  // Desenvolvimento, Significado, Compromisso, Clareza, Apoio Social
  // ============================================
  // Possibilidades de Desenvolvimento
  {
    id: 'copsoq_pd_1',
    code: 'Q18_1_PD',
    text: 'O seu trabalho permite que você aprenda coisas novas?',
    factor: 'community',
    originalDimension: 'Possibilities for Development',
    scaleType: 'degree',
    factorLoading: 0.513,
  },
  {
    id: 'copsoq_pd_2',
    code: 'Q18_2_PD',
    text: 'Você pode usar as suas habilidades ou conhecimentos no seu trabalho?',
    factor: 'community',
    originalDimension: 'Possibilities for Development',
    scaleType: 'degree',
    factorLoading: 0.596,
  },
  {
    id: 'copsoq_pd_3',
    code: 'Q18_3_PD',
    text: 'O seu trabalho lhe dá a oportunidade de desenvolver suas habilidades?',
    factor: 'community',
    originalDimension: 'Possibilities for Development',
    scaleType: 'degree',
    factorLoading: 0.610,
  },
  // Significado do Trabalho
  {
    id: 'copsoq_mw_1',
    code: 'Q18_4_MW',
    text: 'O seu trabalho é significativo?',
    factor: 'community',
    originalDimension: 'Meaning of Work',
    scaleType: 'degree',
    factorLoading: 0.638,
  },
  {
    id: 'copsoq_mw_2',
    code: 'Q18_5_MW',
    text: 'Você sente que o trabalho que você faz é importante?',
    factor: 'community',
    originalDimension: 'Meaning of Work',
    scaleType: 'degree',
    factorLoading: 0.682,
  },
  // Compromisso com o Local de Trabalho
  {
    id: 'copsoq_cw_1',
    code: 'Q18_6_CW',
    text: 'Você gosta de contar aos outros sobre o seu local de trabalho?',
    factor: 'community',
    originalDimension: 'Commitment to Workplace',
    scaleType: 'degree',
    factorLoading: 0.766,
  },
  {
    id: 'copsoq_cw_2',
    code: 'Q18_7_CW',
    text: 'Você sente que os problemas do seu local de trabalho também são seus?',
    factor: 'community',
    originalDimension: 'Commitment to Workplace',
    scaleType: 'degree',
    factorLoading: 0.627,
  },
  {
    id: 'copsoq_cw_3',
    code: 'Q18_8_CW',
    text: 'Você sente que o seu local de trabalho é muito importante para você?',
    factor: 'community',
    originalDimension: 'Commitment to Workplace',
    scaleType: 'degree',
    factorLoading: 0.732,
  },
  // Clareza da Função
  {
    id: 'copsoq_cl_1',
    code: 'Q19_1_CL',
    text: 'Você sabe exatamente o que é esperado de você no trabalho?',
    factor: 'community',
    originalDimension: 'Role Clarity',
    scaleType: 'degree',
    factorLoading: 0.544,
  },
  {
    id: 'copsoq_cl_2',
    code: 'Q19_3_CL',
    text: 'Você sabe exatamente quais são suas responsabilidades?',
    factor: 'community',
    originalDimension: 'Role Clarity',
    scaleType: 'degree',
    factorLoading: 0.525,
  },
  // Senso de Comunidade
  {
    id: 'copsoq_sw_1',
    code: 'Q21_7_SW',
    text: 'Existe um bom espírito de equipe entre você e os colegas?',
    factor: 'community',
    originalDimension: 'Sense of Community',
    scaleType: 'degree',
    factorLoading: 0.594,
  },

  // ============================================
  // FATOR 6: RECONHECIMENTO E LIDERANÇA (α = .867)
  // ============================================
  // Qualidade da Liderança
  {
    id: 'copsoq_ql_1',
    code: 'Q20_1_QL',
    text: 'Em que medida você considera que seu superior imediato garante boas oportunidades de desenvolvimento?',
    factor: 'leadership',
    originalDimension: 'Quality of Leadership',
    scaleType: 'degree',
    factorLoading: 0.585,
  },
  {
    id: 'copsoq_ql_2',
    code: 'Q20_3_QL',
    text: 'Em que medida você considera que seu superior imediato planeja bem o trabalho?',
    factor: 'leadership',
    originalDimension: 'Quality of Leadership',
    scaleType: 'degree',
    factorLoading: 0.542,
  },
  {
    id: 'copsoq_ql_3',
    code: 'Q20_4_QL',
    text: 'Em que medida você considera que seu superior imediato resolve bem os conflitos?',
    factor: 'leadership',
    originalDimension: 'Quality of Leadership',
    scaleType: 'degree',
    factorLoading: 0.536,
  },
  // Justiça Organizacional
  {
    id: 'copsoq_ju_1',
    code: 'Q22_2_JU',
    text: 'Os conflitos são resolvidos de forma justa?',
    factor: 'leadership',
    originalDimension: 'Organizational Justice',
    scaleType: 'degree',
    factorLoading: 0.713,
  },
  {
    id: 'copsoq_ju_2',
    code: 'Q22_3_JU',
    text: 'O trabalho é distribuído de forma justa?',
    factor: 'leadership',
    originalDimension: 'Organizational Justice',
    scaleType: 'degree',
    factorLoading: 0.709,
  },
  {
    id: 'copsoq_ju_3',
    code: 'Q22_4_JU',
    text: 'Os funcionários são apreciados quando fazem um bom trabalho?',
    factor: 'leadership',
    originalDimension: 'Organizational Justice',
    scaleType: 'degree',
    factorLoading: 0.763,
  },
  {
    id: 'copsoq_ju_4',
    code: 'Q22_5_JU',
    text: 'As propostas dos funcionários são tratadas com seriedade pela gestão?',
    factor: 'leadership',
    originalDimension: 'Organizational Justice',
    scaleType: 'degree',
    factorLoading: 0.756,
  },
  // Reconhecimento
  {
    id: 'copsoq_re_1',
    code: 'Q22_7_RE',
    text: 'Você é reconhecido(a) e apreciado(a) pela gestão?',
    factor: 'leadership',
    originalDimension: 'Recognition',
    scaleType: 'degree',
    factorLoading: 0.636,
  },
  {
    id: 'copsoq_re_2',
    code: 'Q22_8_RE',
    text: 'Você é tratado(a) de forma justa no seu local de trabalho?',
    factor: 'leadership',
    originalDimension: 'Recognition',
    scaleType: 'degree',
    factorLoading: 0.523,
  },

  // ============================================
  // FATOR 7: INSEGURANÇA (α = .769)
  // ============================================
  {
    id: 'copsoq_ji_1',
    code: 'Q23_2_JI',
    text: 'Você está preocupado(a) em ficar desempregado(a)?',
    factor: 'insecurity',
    originalDimension: 'Job Insecurity',
    scaleType: 'intensity',
    factorLoading: 0.616,
  },
  {
    id: 'copsoq_iw_1',
    code: 'Q23_3_IW',
    text: 'Você está preocupado(a) com novas tecnologias tornando você dispensável?',
    factor: 'insecurity',
    originalDimension: 'Insecurity over Working Conditions',
    scaleType: 'intensity',
    factorLoading: 0.816,
  },
  {
    id: 'copsoq_iw_2',
    code: 'Q23_4_IW',
    text: 'Você está preocupado(a) com mudanças indesejadas na sua situação de trabalho?',
    factor: 'insecurity',
    originalDimension: 'Insecurity over Working Conditions',
    scaleType: 'intensity',
    factorLoading: 0.748,
  },
];

// ============================================
// INTERPRETAÇÃO DE RISCOS COPSOQ
// ============================================
export interface CopsoqRiskLevel {
  level: 'low' | 'moderate' | 'high' | 'critical';
  label: string;
  color: string;
  bgColor: string;
  description: string;
  action: string;
}

export const COPSOQ_RISK_LEVELS: CopsoqRiskLevel[] = [
  {
    level: 'low',
    label: 'Baixo Risco',
    color: 'text-emerald-500',
    bgColor: 'bg-emerald-500/20',
    description: 'Indicadores dentro de parâmetros saudáveis. Manutenção das práticas atuais recomendada.',
    action: 'Manter monitoramento preventivo.',
  },
  {
    level: 'moderate',
    label: 'Risco Moderado',
    color: 'text-yellow-500',
    bgColor: 'bg-yellow-500/20',
    description: 'Alguns indicadores requerem atenção. Ações preventivas são recomendadas.',
    action: 'Implementar ações preventivas e monitorar evolução.',
  },
  {
    level: 'high',
    label: 'Risco Elevado',
    color: 'text-orange-500',
    bgColor: 'bg-orange-500/20',
    description: 'Indicadores em níveis preocupantes. Intervenções imediatas são necessárias.',
    action: 'Priorizar intervenções e estabelecer plano de ação.',
  },
  {
    level: 'critical',
    label: 'Risco Crítico',
    color: 'text-red-500',
    bgColor: 'bg-red-500/20',
    description: 'Indicadores em níveis críticos. Ação urgente e suporte especializado necessários.',
    action: 'Intervenção urgente e buscar apoio profissional.',
  },
];

// ============================================
// FUNÇÕES DE CÁLCULO DE SCORES
// ============================================

/**
 * Calcula os scores por fator e geral do COPSOQ
 * Nota: Para o Fator 2 (Saúde) e Fator 3 (Demandas) e Fator 7 (Insegurança),
 * scores ALTOS indicam MAIOR RISCO
 * Para os demais fatores, scores ALTOS indicam MENOR RISCO
 */
export const calculateCopsoqScores = (
  answers: Record<string, number>
): { 
  scores: Record<CopsoqFactor, number>; 
  riskScores: Record<CopsoqFactor, number>;
  overallScore: number;
  overallRiskScore: number;
} => {
  const factorScores: Record<CopsoqFactor, number[]> = {
    satisfaction: [],
    health: [],
    demands: [],
    influence: [],
    community: [],
    leadership: [],
    insecurity: [],
  };

  // Agrupa respostas por fator
  COPSOQ_QUESTIONS.forEach((q) => {
    if (answers[q.id] !== undefined) {
      factorScores[q.factor].push(answers[q.id]);
    }
  });

  // Calcula médias por fator
  const scores: Record<CopsoqFactor, number> = {} as Record<CopsoqFactor, number>;
  const riskScores: Record<CopsoqFactor, number> = {} as Record<CopsoqFactor, number>;

  // Fatores onde score alto = mais risco (escala de sintomas negativos)
  const negativeFactors: CopsoqFactor[] = ['health', 'demands', 'insecurity'];

  (Object.keys(factorScores) as CopsoqFactor[]).forEach((factor) => {
    const answers = factorScores[factor];
    if (answers.length > 0) {
      const mean = answers.reduce((a, b) => a + b, 0) / answers.length;
      scores[factor] = mean;
      
      // Para fatores negativos, score alto = risco alto
      // Para fatores positivos, score baixo = risco alto
      if (negativeFactors.includes(factor)) {
        riskScores[factor] = mean;
      } else {
        riskScores[factor] = 6 - mean; // Inverte a escala
      }
    } else {
      scores[factor] = 0;
      riskScores[factor] = 0;
    }
  });

  // Calcula score geral (média dos scores de risco)
  const validRiskScores = Object.values(riskScores).filter((s) => s > 0);
  const overallRiskScore = validRiskScores.length > 0
    ? validRiskScores.reduce((a, b) => a + b, 0) / validRiskScores.length
    : 0;

  // Score geral de bem-estar (inverso do risco)
  const overallScore = 6 - overallRiskScore;

  return { scores, riskScores, overallScore, overallRiskScore };
};

/**
 * Determina o nível de risco baseado no score
 */
export const getCopsoqRiskLevel = (riskScore: number): CopsoqRiskLevel => {
  if (riskScore <= 2.0) return COPSOQ_RISK_LEVELS[0]; // Baixo
  if (riskScore <= 3.0) return COPSOQ_RISK_LEVELS[1]; // Moderado
  if (riskScore <= 4.0) return COPSOQ_RISK_LEVELS[2]; // Elevado
  return COPSOQ_RISK_LEVELS[3]; // Crítico
};

/**
 * Determina prioridade de intervenção por fator
 */
export const getCopsoqPriorityFactors = (
  riskScores: Record<CopsoqFactor, number>
): { factor: CopsoqFactor; score: number; risk: CopsoqRiskLevel }[] => {
  return (Object.keys(riskScores) as CopsoqFactor[])
    .filter((f) => riskScores[f] > 0)
    .map((factor) => ({
      factor,
      score: riskScores[factor],
      risk: getCopsoqRiskLevel(riskScores[factor]),
    }))
    .sort((a, b) => b.score - a.score);
};

// ============================================
// DEFINIÇÃO DO SURVEY COPSOQ
// ============================================
export const COPSOQ_SURVEY = {
  id: 'copsoq-iii',
  title: 'COPSOQ III Brasil',
  description: 'Avaliação de Riscos Psicossociais no Trabalho validada para empresas brasileiras.',
  longDescription: `O Copenhagen Psychosocial Questionnaire (COPSOQ III) é um instrumento internacional desenvolvido pela COPSOQ International Network para avaliação de riscos psicossociais no trabalho. 

Esta versão foi validada para a população de empresas brasileiras por Bounassar (2024) com base no estudo de Rodrigues (2020), apresentando uma estrutura de 7 fatores com excelentes propriedades psicométricas (Alpha de Cronbach de .725 a .941).

O instrumento é reconhecido como exemplo de boas práticas pela OMS, OIT e EU-OSHA.`,
  duration: '15-20 min',
  xpReward: 600,
  icon: 'ClipboardList',
  color: 'text-blue-500',
  bgColor: 'bg-blue-500/10',
  questions: COPSOQ_QUESTIONS,
  factors: COPSOQ_FACTORS,
  scientificBasis: `Instrumento validado para empresas brasileiras através de Análise Fatorial Confirmatória (AFC). 
Estrutura de 7 fatores com índices de ajuste: CFI=.860, TLI=.850, RMSEA=.056, SRMR=.053.
Alpha de Cronbach variando de .725 (Satisfação) a .941 (Saúde e Bem-estar).`,
  reference: `Bounassar, C. (2024). Evidência de Validação do Instrumento COPSOQ III Versão Padrão para Trabalhadores de Empresas Brasileiras. Universidade Lusófona.
Rodrigues, P. F. (2020). Validação COPSOQ III Brasil.
Burr, H. et al. (2019). The Third Version of the Copenhagen Psychosocial Questionnaire. Safety and Health at Work.`,
};
