// ============================================
// COPSOQ × PLAYBOOK DRIVERS — INTERSECTION MATRIX
// Scientific cross-reference between COPSOQ III factors
// and Oxford/Indeed Work Wellbeing Playbook 2.0 drivers
// 
// References:
// - Bounassar (2024) COPSOQ III validation for Brazil
// - Regier et al. (2025) Work Wellbeing Playbook 2.0
// - Manual MTE 2026 — GRO / NR-1 Psychosocial Risks
// - COPSOQ Manual Portugal (2013) — Portuguese validation
// ============================================

import type { CopsoqFactor } from './copsoq-data';

/**
 * Correlation strength between a COPSOQ factor and a Playbook driver.
 * Based on construct overlap analysis + empirical evidence.
 * 
 * 0 = No relationship
 * 1 = Weak/Indirect relationship
 * 2 = Moderate relationship  
 * 3 = Strong/Direct relationship
 */
export type CorrelationStrength = 0 | 1 | 2 | 3;

export interface MatrixCell {
  copsoqFactor: CopsoqFactor;
  driverSlug: string;
  strength: CorrelationStrength;
  mechanism: string; // Scientific mechanism explaining the link
  nr1Reference: string; // NR-1 GRO article reference
}

export interface InterventionProposal {
  id: string;
  title: string;
  description: string;
  copsoqFactors: CopsoqFactor[];
  driverSlugs: string[];
  evidenceLevel: 'strong' | 'moderate' | 'emerging';
  timeframe: 'short' | 'medium' | 'long'; // weeks
  cost: 'low' | 'medium' | 'high';
  targetAudience: ('gestores' | 'colaboradores' | 'rh' | 'lideranca')[];
  nr1Compliance: string[];
  playboookRef: string;
  expectedImpact: string;
  kpis: string[];
  priority: number; // 1-10, calculated from risk × evidence × feasibility
}

export interface MatrixSummary {
  copsoqFactor: CopsoqFactor;
  copsoqFactorName: string;
  topDrivers: { slug: string; name: string; strength: CorrelationStrength }[];
  interventionCount: number;
}

// ============================================
// THE INTERSECTION MATRIX
// 7 COPSOQ Factors × 12 Wellbeing Drivers
// ============================================

export const COPSOQ_DRIVER_MATRIX: MatrixCell[] = [
  // ─── SATISFACTION (F1) ─────────────────────────
  { copsoqFactor: 'satisfaction', driverSlug: 'achievement', strength: 3, mechanism: 'Job satisfaction directly measures goal attainment and competence — core components of Achievement driver.', nr1Reference: '1.5.4.4' },
  { copsoqFactor: 'satisfaction', driverSlug: 'appreciation', strength: 3, mechanism: 'Satisfaction with skill utilization reflects perceived recognition and value alignment.', nr1Reference: '1.5.5.2' },
  { copsoqFactor: 'satisfaction', driverSlug: 'purpose', strength: 2, mechanism: 'Overall job satisfaction correlates with sense of meaning when tasks connect to valued outcomes.', nr1Reference: '1.5.4.4' },
  { copsoqFactor: 'satisfaction', driverSlug: 'compensation', strength: 2, mechanism: 'Satisfaction with work prospects includes perceived fairness of rewards and career growth.', nr1Reference: '1.5.5.2' },
  { copsoqFactor: 'satisfaction', driverSlug: 'learning', strength: 2, mechanism: 'Satisfaction with skill use reflects access to development and growth opportunities.', nr1Reference: '1.5.5.2' },
  { copsoqFactor: 'satisfaction', driverSlug: 'management', strength: 1, mechanism: 'Physical environment satisfaction is partly mediated by management decisions.', nr1Reference: '1.5.3' },
  { copsoqFactor: 'satisfaction', driverSlug: 'flexibility', strength: 1, mechanism: 'Work prospects satisfaction is indirectly influenced by flexible arrangements.', nr1Reference: '1.5.4.4' },
  { copsoqFactor: 'satisfaction', driverSlug: 'trust', strength: 1, mechanism: 'Overall satisfaction partly depends on trust in organizational fairness.', nr1Reference: '1.5.4.4' },
  { copsoqFactor: 'satisfaction', driverSlug: 'energy', strength: 1, mechanism: 'Physical environment satisfaction impacts energy and recovery capacity.', nr1Reference: '1.5.4.4' },
  { copsoqFactor: 'satisfaction', driverSlug: 'support', strength: 1, mechanism: 'Indirect link through perceived organizational support infrastructure.', nr1Reference: '1.5.5.2' },
  { copsoqFactor: 'satisfaction', driverSlug: 'inclusion_belonging', strength: 0, mechanism: '', nr1Reference: '' },
  { copsoqFactor: 'satisfaction', driverSlug: 'stress', strength: 0, mechanism: '', nr1Reference: '' },

  // ─── HEALTH (F2) ──────────────────────────────
  { copsoqFactor: 'health', driverSlug: 'stress', strength: 3, mechanism: 'Direct measurement: burnout, stress, somatic/cognitive/depressive symptoms are the core outcomes of chronic stress exposure.', nr1Reference: '1.5.4.4.2' },
  { copsoqFactor: 'health', driverSlug: 'energy', strength: 3, mechanism: 'Sleep disturbances, physical/emotional exhaustion directly measure energy depletion and recovery failure.', nr1Reference: '1.5.4.4.2' },
  { copsoqFactor: 'health', driverSlug: 'support', strength: 2, mechanism: 'Lack of organizational and social support is a key predictor of health deterioration (Karasek model).', nr1Reference: '1.5.5.2' },
  { copsoqFactor: 'health', driverSlug: 'management', strength: 2, mechanism: 'Leadership quality mediates stress → health pathway (transformational leadership buffer).', nr1Reference: '1.5.3' },
  { copsoqFactor: 'health', driverSlug: 'flexibility', strength: 1, mechanism: 'Flexibility moderates recovery capacity and work-life balance affecting health.', nr1Reference: '1.5.4.4' },
  { copsoqFactor: 'health', driverSlug: 'trust', strength: 1, mechanism: 'Psychological safety reduces chronic stress activation through threat reduction.', nr1Reference: '1.5.4.4' },
  { copsoqFactor: 'health', driverSlug: 'inclusion_belonging', strength: 1, mechanism: 'Social isolation increases stress hormones; belonging buffers health outcomes.', nr1Reference: '1.5.4.4' },
  { copsoqFactor: 'health', driverSlug: 'achievement', strength: 0, mechanism: '', nr1Reference: '' },
  { copsoqFactor: 'health', driverSlug: 'appreciation', strength: 0, mechanism: '', nr1Reference: '' },
  { copsoqFactor: 'health', driverSlug: 'compensation', strength: 0, mechanism: '', nr1Reference: '' },
  { copsoqFactor: 'health', driverSlug: 'learning', strength: 0, mechanism: '', nr1Reference: '' },
  { copsoqFactor: 'health', driverSlug: 'purpose', strength: 0, mechanism: '', nr1Reference: '' },

  // ─── DEMANDS (F3) ─────────────────────────────
  { copsoqFactor: 'demands', driverSlug: 'stress', strength: 3, mechanism: 'Work-life conflict is a primary stressor; quantitative demands directly generate chronic stress (Siegrist ERI model).', nr1Reference: '1.5.4.4.2' },
  { copsoqFactor: 'demands', driverSlug: 'flexibility', strength: 3, mechanism: 'Work-life conflict is directly mitigated by schedule/location flexibility (boundary theory).', nr1Reference: '1.5.4.4' },
  { copsoqFactor: 'demands', driverSlug: 'energy', strength: 2, mechanism: 'Excessive demands deplete energy reserves; recovery requires demand reduction.', nr1Reference: '1.5.4.4.2' },
  { copsoqFactor: 'demands', driverSlug: 'management', strength: 2, mechanism: 'Workload distribution is a direct management responsibility and intervention lever.', nr1Reference: '1.5.3' },
  { copsoqFactor: 'demands', driverSlug: 'support', strength: 2, mechanism: 'Job Demands-Resources model: support buffers the demand → strain pathway.', nr1Reference: '1.5.5.2' },
  { copsoqFactor: 'demands', driverSlug: 'compensation', strength: 1, mechanism: 'Effort-Reward Imbalance: high demands with low rewards amplify perceived injustice.', nr1Reference: '1.5.4.4' },
  { copsoqFactor: 'demands', driverSlug: 'trust', strength: 1, mechanism: 'Trust enables delegation and reduces micro-management-driven overload.', nr1Reference: '1.5.4.4' },
  { copsoqFactor: 'demands', driverSlug: 'achievement', strength: 0, mechanism: '', nr1Reference: '' },
  { copsoqFactor: 'demands', driverSlug: 'appreciation', strength: 0, mechanism: '', nr1Reference: '' },
  { copsoqFactor: 'demands', driverSlug: 'inclusion_belonging', strength: 0, mechanism: '', nr1Reference: '' },
  { copsoqFactor: 'demands', driverSlug: 'learning', strength: 0, mechanism: '', nr1Reference: '' },
  { copsoqFactor: 'demands', driverSlug: 'purpose', strength: 0, mechanism: '', nr1Reference: '' },

  // ─── INFLUENCE (F4) ───────────────────────────
  { copsoqFactor: 'influence', driverSlug: 'flexibility', strength: 3, mechanism: 'Influence at work = control over tasks, pace and decisions — the autonomy core of flexibility.', nr1Reference: '1.5.4.4' },
  { copsoqFactor: 'influence', driverSlug: 'management', strength: 3, mechanism: 'Participative leadership directly determines employee influence and voice.', nr1Reference: '1.5.3' },
  { copsoqFactor: 'influence', driverSlug: 'trust', strength: 2, mechanism: 'Autonomy requires trust; influence without trust creates anxiety (empowerment paradox).', nr1Reference: '1.5.4.4' },
  { copsoqFactor: 'influence', driverSlug: 'achievement', strength: 2, mechanism: 'Self-determination theory: autonomy is a basic need for intrinsic motivation and achievement.', nr1Reference: '1.5.4.4' },
  { copsoqFactor: 'influence', driverSlug: 'learning', strength: 2, mechanism: 'Autonomy accelerates learning through experimentation (Playbook: "autonomy to accelerate learning").', nr1Reference: '1.5.5.2' },
  { copsoqFactor: 'influence', driverSlug: 'stress', strength: 2, mechanism: 'Karasek model: low control + high demands = job strain. Influence is the key buffer.', nr1Reference: '1.5.4.4.2' },
  { copsoqFactor: 'influence', driverSlug: 'purpose', strength: 1, mechanism: 'Influence enables alignment of daily tasks with personal values and purpose.', nr1Reference: '1.5.4.4' },
  { copsoqFactor: 'influence', driverSlug: 'support', strength: 1, mechanism: 'Influence over work requires supportive infrastructure.', nr1Reference: '1.5.5.2' },
  { copsoqFactor: 'influence', driverSlug: 'appreciation', strength: 0, mechanism: '', nr1Reference: '' },
  { copsoqFactor: 'influence', driverSlug: 'compensation', strength: 0, mechanism: '', nr1Reference: '' },
  { copsoqFactor: 'influence', driverSlug: 'energy', strength: 0, mechanism: '', nr1Reference: '' },
  { copsoqFactor: 'influence', driverSlug: 'inclusion_belonging', strength: 0, mechanism: '', nr1Reference: '' },

  // ─── COMMUNITY (F5) ──────────────────────────
  { copsoqFactor: 'community', driverSlug: 'inclusion_belonging', strength: 3, mechanism: 'Sense of community, social support, and workplace commitment directly measure belonging.', nr1Reference: '1.5.4.4' },
  { copsoqFactor: 'community', driverSlug: 'purpose', strength: 3, mechanism: 'Meaning of work and role clarity create sense of purpose (COPSOQ: significado do trabalho).', nr1Reference: '1.5.4.4' },
  { copsoqFactor: 'community', driverSlug: 'learning', strength: 2, mechanism: 'Possibilities for development (COPSOQ) directly map to learning opportunities driver.', nr1Reference: '1.5.5.2' },
  { copsoqFactor: 'community', driverSlug: 'trust', strength: 2, mechanism: 'Community requires trust; social cohesion is built on horizontal/vertical trust.', nr1Reference: '1.5.4.4' },
  { copsoqFactor: 'community', driverSlug: 'support', strength: 2, mechanism: 'Social support from colleagues is a core component of community and a COPSOQ sub-dimension.', nr1Reference: '1.5.5.2' },
  { copsoqFactor: 'community', driverSlug: 'appreciation', strength: 2, mechanism: 'Recognition strengthens commitment and belonging (rewards/recompensas sub-dimension).', nr1Reference: '1.5.5.2' },
  { copsoqFactor: 'community', driverSlug: 'management', strength: 1, mechanism: 'Leadership sets culture that enables or destroys community.', nr1Reference: '1.5.3' },
  { copsoqFactor: 'community', driverSlug: 'achievement', strength: 1, mechanism: 'Shared achievements strengthen collective identity and community bonds.', nr1Reference: '1.5.4.4' },
  { copsoqFactor: 'community', driverSlug: 'compensation', strength: 0, mechanism: '', nr1Reference: '' },
  { copsoqFactor: 'community', driverSlug: 'energy', strength: 0, mechanism: '', nr1Reference: '' },
  { copsoqFactor: 'community', driverSlug: 'flexibility', strength: 0, mechanism: '', nr1Reference: '' },
  { copsoqFactor: 'community', driverSlug: 'stress', strength: 0, mechanism: '', nr1Reference: '' },

  // ─── LEADERSHIP (F6) ─────────────────────────
  { copsoqFactor: 'leadership', driverSlug: 'management', strength: 3, mechanism: 'Direct construct overlap: COPSOQ leadership quality = Playbook management driver.', nr1Reference: '1.5.3' },
  { copsoqFactor: 'leadership', driverSlug: 'appreciation', strength: 3, mechanism: 'COPSOQ "Recompensas/Reconhecimento" sub-dimension directly measures appreciation.', nr1Reference: '1.5.5.2' },
  { copsoqFactor: 'leadership', driverSlug: 'trust', strength: 3, mechanism: 'Justice (justiça e respeito) and vertical trust are core COPSOQ components of this factor.', nr1Reference: '1.5.4.4' },
  { copsoqFactor: 'leadership', driverSlug: 'support', strength: 2, mechanism: 'Supervisor social support (apoio social de superiores) is a sub-dimension of this factor.', nr1Reference: '1.5.5.2' },
  { copsoqFactor: 'leadership', driverSlug: 'compensation', strength: 2, mechanism: 'Rewards fairness and recognition are mediated by leadership decisions.', nr1Reference: '1.5.5.2' },
  { copsoqFactor: 'leadership', driverSlug: 'inclusion_belonging', strength: 1, mechanism: 'Inclusive leadership creates belonging; exclusive leadership erodes it.', nr1Reference: '1.5.4.4' },
  { copsoqFactor: 'leadership', driverSlug: 'learning', strength: 1, mechanism: 'Leadership enables/blocks access to development opportunities.', nr1Reference: '1.5.5.2' },
  { copsoqFactor: 'leadership', driverSlug: 'achievement', strength: 1, mechanism: 'Goal-setting and feedback are leadership functions that drive achievement.', nr1Reference: '1.5.4.4' },
  { copsoqFactor: 'leadership', driverSlug: 'energy', strength: 0, mechanism: '', nr1Reference: '' },
  { copsoqFactor: 'leadership', driverSlug: 'flexibility', strength: 0, mechanism: '', nr1Reference: '' },
  { copsoqFactor: 'leadership', driverSlug: 'purpose', strength: 0, mechanism: '', nr1Reference: '' },
  { copsoqFactor: 'leadership', driverSlug: 'stress', strength: 0, mechanism: '', nr1Reference: '' },

  // ─── INSECURITY (F7) ─────────────────────────
  { copsoqFactor: 'insecurity', driverSlug: 'stress', strength: 3, mechanism: 'Job insecurity is a chronic stressor activating threat detection systems (amygdala-mediated).', nr1Reference: '1.5.4.4.2' },
  { copsoqFactor: 'insecurity', driverSlug: 'trust', strength: 2, mechanism: 'Insecurity erodes organizational trust; trust reduces perceived insecurity.', nr1Reference: '1.5.4.4' },
  { copsoqFactor: 'insecurity', driverSlug: 'compensation', strength: 2, mechanism: 'Employment insecurity amplifies perceived unfairness in rewards.', nr1Reference: '1.5.5.2' },
  { copsoqFactor: 'insecurity', driverSlug: 'management', strength: 2, mechanism: 'Transparent communication from leaders directly mitigates insecurity.', nr1Reference: '1.5.3' },
  { copsoqFactor: 'insecurity', driverSlug: 'support', strength: 1, mechanism: 'Support systems buffer the psychological impact of perceived insecurity.', nr1Reference: '1.5.5.2' },
  { copsoqFactor: 'insecurity', driverSlug: 'energy', strength: 1, mechanism: 'Chronic insecurity depletes energy through sustained cortisol activation.', nr1Reference: '1.5.4.4.2' },
  { copsoqFactor: 'insecurity', driverSlug: 'inclusion_belonging', strength: 1, mechanism: 'Insecurity threatens belonging and social identity within the organization.', nr1Reference: '1.5.4.4' },
  { copsoqFactor: 'insecurity', driverSlug: 'achievement', strength: 0, mechanism: '', nr1Reference: '' },
  { copsoqFactor: 'insecurity', driverSlug: 'appreciation', strength: 0, mechanism: '', nr1Reference: '' },
  { copsoqFactor: 'insecurity', driverSlug: 'flexibility', strength: 0, mechanism: '', nr1Reference: '' },
  { copsoqFactor: 'insecurity', driverSlug: 'learning', strength: 0, mechanism: '', nr1Reference: '' },
  { copsoqFactor: 'insecurity', driverSlug: 'purpose', strength: 0, mechanism: '', nr1Reference: '' },
];

// ============================================
// EVIDENCE-BASED INTERVENTION CATALOG
// ============================================

export const INTERVENTION_CATALOG: InterventionProposal[] = [
  // ─── STRESS × DEMANDS ─────────────────────
  {
    id: 'INT-01',
    title: 'Programa de Gestão de Carga e Pausas Ativas',
    description: 'Mapeamento de demandas vs. recursos por equipe, redesenho de processos redundantes e implantação de pausas ativas programadas a cada 90 minutos. Baseado no modelo JD-R (Job Demands-Resources).',
    copsoqFactors: ['demands', 'health'],
    driverSlugs: ['stress', 'energy'],
    evidenceLevel: 'strong',
    timeframe: 'short',
    cost: 'low',
    targetAudience: ['gestores', 'colaboradores'],
    nr1Compliance: ['1.5.5.2 — Medidas de prevenção', '1.5.4.4.2 — Avaliação de riscos psicossociais'],
    playboookRef: 'Stress Driver — Reduce workload pressures',
    expectedImpact: 'Redução de 20% na sobrecarga percebida e 16% de ganho na produtividade (micro-pausas).',
    kpis: ['Score COPSOQ Demandas (pré/pós)', 'Nível de energia percebido', 'Dias de afastamento'],
    priority: 9,
  },
  {
    id: 'INT-02',
    title: 'Horários Flexíveis e Política de Desconexão',
    description: 'Implantação de horários flexíveis com foco em resultados (não presença), política formal de desconexão digital fora do expediente e respeito a ritmos cronobiológicos.',
    copsoqFactors: ['demands', 'health'],
    driverSlugs: ['flexibility', 'energy', 'stress'],
    evidenceLevel: 'strong',
    timeframe: 'medium',
    cost: 'low',
    targetAudience: ['rh', 'gestores'],
    nr1Compliance: ['1.5.5.2 — Medidas de prevenção', '17.3 — Implementação de medidas'],
    playboookRef: 'Flexibility Driver — Control over time and place',
    expectedImpact: 'Redução de 33% em burnout e 25% de ganho em satisfação.',
    kpis: ['Score COPSOQ conflito trabalho-vida', 'Burnout score', 'Utilização de políticas flexíveis'],
    priority: 8,
  },
  // ─── LEADERSHIP × TRUST ───────────────────
  {
    id: 'INT-03',
    title: 'Programa de Liderança Transformacional',
    description: 'Capacitação de gestores em escuta ativa, feedback apreciativo, delegação com autonomia e modelagem de comportamento saudável. Inclui 1-on-1 semanal com foco em bem-estar.',
    copsoqFactors: ['leadership', 'influence'],
    driverSlugs: ['management', 'trust', 'appreciation'],
    evidenceLevel: 'strong',
    timeframe: 'medium',
    cost: 'medium',
    targetAudience: ['lideranca', 'gestores'],
    nr1Compliance: ['1.5.3 — Responsabilidades da organização', '6.1 — Participação dos trabalhadores'],
    playboookRef: 'Management Driver — Transformational leadership',
    expectedImpact: 'Aumento de 67% no engajamento e melhoria na confiança vertical.',
    kpis: ['Score COPSOQ Liderança', 'Índice de confiança vertical', 'Frequência de feedback'],
    priority: 9,
  },
  {
    id: 'INT-04',
    title: 'Protocolo de Segurança Psicológica',
    description: 'Treinamento em vulnerabilidade do líder, tolerância ao erro construtivo, canais seguros de escuta e transparência nas decisões. Baseado no framework de Amy Edmondson.',
    copsoqFactors: ['leadership', 'community'],
    driverSlugs: ['trust', 'inclusion_belonging'],
    evidenceLevel: 'strong',
    timeframe: 'medium',
    cost: 'low',
    targetAudience: ['lideranca', 'gestores', 'colaboradores'],
    nr1Compliance: ['6.1 — Participação dos trabalhadores', '6.2 — Meios de consulta'],
    playboookRef: 'Trust Driver — Psychological safety',
    expectedImpact: '50% mais produtividade e 76% mais engajamento em times com alta confiança.',
    kpis: ['Índice de segurança psicológica', 'Taxa de sugestões/inovações', 'Score COPSOQ Confiança'],
    priority: 8,
  },
  // ─── COMMUNITY × BELONGING ────────────────
  {
    id: 'INT-05',
    title: 'Programa de Pertencimento e Grupos de Afinidade',
    description: 'Criação de grupos de afinidade, rituais de integração, linguagem inclusiva e representatividade em decisões. Treinamento em vieses inconscientes.',
    copsoqFactors: ['community'],
    driverSlugs: ['inclusion_belonging', 'support'],
    evidenceLevel: 'moderate',
    timeframe: 'medium',
    cost: 'low',
    targetAudience: ['rh', 'gestores', 'colaboradores'],
    nr1Compliance: ['6.1 — Participação dos trabalhadores', '1.5.5.2 — Medidas de prevenção'],
    playboookRef: 'Inclusion & Belonging Driver — Valued identity',
    expectedImpact: 'Redução de 50% no turnover e 20% de ganho em inovação.',
    kpis: ['Índice de pertencimento COPSOQ', 'Diversidade em posições-chave', 'Participação em grupos'],
    priority: 7,
  },
  {
    id: 'INT-06',
    title: 'Trilha de Propósito e Conexão Tarefa-Impacto',
    description: 'Workshop de alinhamento valores-missão, histórias de beneficiários, mapeamento de contribuição individual ao coletivo e voluntariado corporativo.',
    copsoqFactors: ['community', 'satisfaction'],
    driverSlugs: ['purpose', 'appreciation'],
    evidenceLevel: 'moderate',
    timeframe: 'short',
    cost: 'low',
    targetAudience: ['gestores', 'colaboradores'],
    nr1Compliance: ['1.5.5.2 — Medidas de prevenção'],
    playboookRef: 'Purpose Driver — Meaningful work',
    expectedImpact: '3x mais retenção em colaboradores com senso de propósito.',
    kpis: ['Senso de propósito COPSOQ', 'Compromisso face ao local', 'Significado do trabalho'],
    priority: 7,
  },
  // ─── INFLUENCE × AUTONOMY ─────────────────
  {
    id: 'INT-07',
    title: 'Redesenho de Trabalho com Autonomia',
    description: 'Job enrichment: introdução de tarefas desafiadoras, OKRs participativos, co-design de processos de avaliação e metas definidas em equipe.',
    copsoqFactors: ['influence', 'satisfaction'],
    driverSlugs: ['achievement', 'learning', 'flexibility'],
    evidenceLevel: 'strong',
    timeframe: 'medium',
    cost: 'medium',
    targetAudience: ['gestores', 'colaboradores'],
    nr1Compliance: ['6.1 — Participação dos trabalhadores', '1.5.5.2 — Medidas de prevenção'],
    playboookRef: 'Achievement Driver — Co-develop performance review + Set goals as a team',
    expectedImpact: 'Melhoria na autonomia percebida e aceleração de aprendizagem.',
    kpis: ['Score COPSOQ Influência', 'Taxa de atingimento de metas', 'Satisfação com autonomia'],
    priority: 8,
  },
  // ─── HEALTH × SUPPORT ─────────────────────
  {
    id: 'INT-08',
    title: 'Programa de Saúde Mental e Suporte entre Pares',
    description: 'Acesso a recursos de saúde mental, programa de mentoria, suporte entre pares (peer support), e treinamento em primeiros socorros psicológicos.',
    copsoqFactors: ['health', 'community'],
    driverSlugs: ['support', 'energy', 'inclusion_belonging'],
    evidenceLevel: 'strong',
    timeframe: 'medium',
    cost: 'medium',
    targetAudience: ['rh', 'colaboradores'],
    nr1Compliance: ['1.5.5.2 — Medidas de prevenção', '17.3 — Implementação de medidas'],
    playboookRef: 'Support Driver — Access to mental health resources',
    expectedImpact: '3x mais retenção quando suporte é percebido como adequado.',
    kpis: ['Score COPSOQ Saúde', 'Utilização de recursos', 'NPS interno'],
    priority: 9,
  },
  // ─── INSECURITY ───────────────────────────
  {
    id: 'INT-09',
    title: 'Comunicação Transparente e Equidade Salarial',
    description: 'Transparência nas decisões organizacionais, revisão de equidade salarial, benefícios flexíveis e reconhecimento não-monetário sistemático.',
    copsoqFactors: ['insecurity', 'leadership'],
    driverSlugs: ['compensation', 'trust', 'management'],
    evidenceLevel: 'moderate',
    timeframe: 'long',
    cost: 'high',
    targetAudience: ['rh', 'lideranca'],
    nr1Compliance: ['6.3 — Comunicação aos trabalhadores', '1.5.3 — Responsabilidades'],
    playboookRef: 'Compensation Driver — Transparency and equity',
    expectedImpact: 'Percepção de justiça impacta 4x mais o engajamento do que valor absoluto.',
    kpis: ['Score COPSOQ Insegurança', 'Percepção de justiça', 'Gap salarial'],
    priority: 7,
  },
  // ─── LEARNING × DEVELOPMENT ───────────────
  {
    id: 'INT-10',
    title: 'Cultura de Aprendizagem Contínua',
    description: 'Aprendizagem no fluxo de trabalho, comunidades de prática, curadoria de conteúdo e feedback de aplicação. Autonomia para acelerar aprendizagem.',
    copsoqFactors: ['community', 'influence'],
    driverSlugs: ['learning', 'achievement', 'purpose'],
    evidenceLevel: 'strong',
    timeframe: 'long',
    cost: 'medium',
    targetAudience: ['rh', 'gestores', 'colaboradores'],
    nr1Compliance: ['1.5.5.2 — Medidas de prevenção', 'Motor Educar NR-1'],
    playboookRef: 'Learning Driver — Foster a culture of continuous learning',
    expectedImpact: 'Aumento de ROI em treinamento e melhoria na satisfação e retenção.',
    kpis: ['Taxa de transferência', 'Horas de aprendizagem', 'Score COPSOQ Desenvolvimento'],
    priority: 7,
  },
  // ─── RECOGNITION × APPRECIATION ───────────
  {
    id: 'INT-11',
    title: 'Sistema de Reconhecimento entre Pares',
    description: 'Plataforma de reconhecimento peer-to-peer, celebração de conquistas coletivas, feedback positivo específico e rituais de gratidão.',
    copsoqFactors: ['leadership', 'satisfaction'],
    driverSlugs: ['appreciation', 'achievement', 'inclusion_belonging'],
    evidenceLevel: 'strong',
    timeframe: 'short',
    cost: 'low',
    targetAudience: ['gestores', 'colaboradores'],
    nr1Compliance: ['1.5.5.2 — Medidas de prevenção'],
    playboookRef: 'Appreciation Driver — Peer recognition',
    expectedImpact: 'Aumento de 14% na produtividade e redução de 31% no turnover.',
    kpis: ['Frequência de reconhecimento', 'Score COPSOQ Recompensas', 'Peer recognition score'],
    priority: 8,
  },
];

// ============================================
// HELPER FUNCTIONS
// ============================================

/** Get the matrix as a 2D lookup: [copsoqFactor][driverSlug] → cell */
export function getMatrixLookup(): Record<CopsoqFactor, Record<string, MatrixCell>> {
  const lookup: Record<string, Record<string, MatrixCell>> = {};
  COPSOQ_DRIVER_MATRIX.forEach(cell => {
    if (!lookup[cell.copsoqFactor]) lookup[cell.copsoqFactor] = {};
    lookup[cell.copsoqFactor][cell.driverSlug] = cell;
  });
  return lookup as Record<CopsoqFactor, Record<string, MatrixCell>>;
}

/** Get interventions relevant to a specific COPSOQ factor */
export function getInterventionsForFactor(factor: CopsoqFactor): InterventionProposal[] {
  return INTERVENTION_CATALOG
    .filter(i => i.copsoqFactors.includes(factor))
    .sort((a, b) => b.priority - a.priority);
}

/** Get interventions relevant to a specific driver */
export function getInterventionsForDriver(driverSlug: string): InterventionProposal[] {
  return INTERVENTION_CATALOG
    .filter(i => i.driverSlugs.includes(driverSlug))
    .sort((a, b) => b.priority - a.priority);
}

/** Prioritize interventions based on actual COPSOQ scores (risk-weighted) */
export function prioritizeInterventions(
  scores: Partial<Record<CopsoqFactor, number>>
): InterventionProposal[] {
  const lookup = getMatrixLookup();
  
  return INTERVENTION_CATALOG
    .map(intervention => {
      // Calculate dynamic priority based on actual risk scores
      let riskWeight = 0;
      intervention.copsoqFactors.forEach(factor => {
        const score = scores[factor];
        if (score !== undefined) {
          // Higher score = higher risk for negative factors, lower risk for positive
          const negativeFactors: CopsoqFactor[] = ['health', 'demands', 'insecurity'];
          const riskScore = negativeFactors.includes(factor) ? score : (6 - score);
          riskWeight += riskScore;
        }
      });
      
      // Combine static priority with dynamic risk weight
      const evidenceMultiplier = intervention.evidenceLevel === 'strong' ? 1.5 : intervention.evidenceLevel === 'moderate' ? 1.0 : 0.7;
      const costMultiplier = intervention.cost === 'low' ? 1.3 : intervention.cost === 'medium' ? 1.0 : 0.7;
      
      const dynamicPriority = Math.round(
        (intervention.priority * 0.4 + riskWeight * 0.6) * evidenceMultiplier * costMultiplier
      );
      
      return { ...intervention, priority: dynamicPriority };
    })
    .sort((a, b) => b.priority - a.priority);
}

/** Get matrix summary per COPSOQ factor */
export function getMatrixSummaries(): MatrixSummary[] {
  const COPSOQ_NAMES: Record<CopsoqFactor, string> = {
    satisfaction: 'Satisfação e Autoeficácia',
    health: 'Saúde e Bem-estar',
    demands: 'Demandas e Conflitos',
    influence: 'Influência no Trabalho',
    community: 'Comunidade e Significado',
    leadership: 'Liderança e Reconhecimento',
    insecurity: 'Insegurança Laboral',
  };

  const DRIVER_NAMES: Record<string, string> = {
    management: 'Gestão & Liderança',
    trust: 'Confiança',
    stress: 'Estresse & Carga',
    support: 'Suporte & Recursos',
    energy: 'Energia & Recuperação',
    inclusion_belonging: 'Inclusão & Pertencimento',
    compensation: 'Remuneração & Justiça',
    flexibility: 'Flexibilidade',
    learning: 'Aprendizagem',
    purpose: 'Propósito & Sentido',
    appreciation: 'Apreciação & Reconhecimento',
    achievement: 'Realização',
  };

  const factors: CopsoqFactor[] = ['satisfaction', 'health', 'demands', 'influence', 'community', 'leadership', 'insecurity'];
  const lookup = getMatrixLookup();

  return factors.map(factor => {
    const cells = Object.values(lookup[factor] || {});
    const topDrivers = cells
      .filter(c => c.strength > 0)
      .sort((a, b) => b.strength - a.strength)
      .map(c => ({
        slug: c.driverSlug,
        name: DRIVER_NAMES[c.driverSlug] || c.driverSlug,
        strength: c.strength,
      }));

    return {
      copsoqFactor: factor,
      copsoqFactorName: COPSOQ_NAMES[factor],
      topDrivers,
      interventionCount: getInterventionsForFactor(factor).length,
    };
  });
}

export const STRENGTH_LABELS: Record<CorrelationStrength, { label: string; color: string; bgColor: string }> = {
  0: { label: 'Sem relação', color: 'text-muted-foreground', bgColor: 'bg-muted/30' },
  1: { label: 'Fraca', color: 'text-blue-400', bgColor: 'bg-blue-500/20' },
  2: { label: 'Moderada', color: 'text-amber-400', bgColor: 'bg-amber-500/30' },
  3: { label: 'Forte', color: 'text-emerald-400', bgColor: 'bg-emerald-500/40' },
};
