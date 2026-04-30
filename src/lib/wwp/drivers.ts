/**
 * WWP · 12 Drivers canônicos do Work Wellbeing Playbook 2.0
 * Fonte: Oxford Wellbeing Research Centre × Indeed Hiring Lab (2023)
 * Espelha data/drivers.json do JSON WWP_Gamified_Learning_OS v1.1.0
 * Autor: Comitê Interdisciplinar v4.0
 */

export type DriverSlug =
  | 'management' | 'trust' | 'stress' | 'support'
  | 'energy' | 'inclusion_belonging' | 'compensation' | 'flexibility'
  | 'learning' | 'purpose' | 'appreciation' | 'achievement';

export type WWPDriver = {
  slug: DriverSlug;
  name: string;
  taglinePt: string;
  shortPt: string;
  iconName: string; // lucide-react
  colorHint: 'brand_primary' | 'brand_secondary' | 'success' | 'danger';
  gradient: string; // tailwind gradient classes
  borderColor: string;
  textAccent: string;
  /** Subescalas COPSOQ II ligadas (peso 0..1) */
  copsoqWeights: Record<string, number>;
  /** "Por que importa" — narrativa de 1ª camada (Mayer multimodal) */
  whyItMatters: string;
};

export const WWP_DRIVERS: WWPDriver[] = [
  {
    slug: 'management',
    name: 'Management · Gestão & Liderança',
    taglinePt: 'Gestão que sustenta pessoas e entrega.',
    shortPt: 'Liderança que cuida do sistema.',
    iconName: 'Compass',
    colorHint: 'brand_primary',
    gradient: 'from-teal-500/10 via-card to-cyan-500/5',
    borderColor: 'border-teal-500/30',
    textAccent: 'text-teal-600 dark:text-teal-400',
    copsoqWeights: { 'qualidade_lideranca': 0.7, 'apoio_social_superiores': 0.3 },
    whyItMatters: 'Liderança define o terreno em que tudo cresce: clareza, justiça e cuidado se traduzem em desempenho sustentável.',
  },
  {
    slug: 'trust',
    name: 'Trust · Confiança',
    taglinePt: 'Confiança que libera voz e colaboração.',
    shortPt: 'Confiança como infraestrutura.',
    iconName: 'Handshake',
    colorHint: 'brand_secondary',
    gradient: 'from-amber-500/10 via-card to-orange-500/5',
    borderColor: 'border-amber-500/30',
    textAccent: 'text-amber-600 dark:text-amber-400',
    copsoqWeights: { 'confianca_vertical': 1.0, 'confianca_horizontal': 0.6, 'previsibilidade': 0.4 },
    whyItMatters: 'Onde há confiança, ideias circulam, erros são reportados cedo e mudanças encontram menos resistência.',
  },
  {
    slug: 'stress',
    name: 'Stress · Estresse & Carga',
    taglinePt: 'Reduzir causas-raiz do estresse no sistema.',
    shortPt: 'Atacar a fonte, não só o sintoma.',
    iconName: 'AlertTriangle',
    colorHint: 'danger',
    gradient: 'from-rose-500/10 via-card to-red-500/5',
    borderColor: 'border-rose-500/30',
    textAccent: 'text-rose-600 dark:text-rose-400',
    copsoqWeights: { 'exigencias_quantitativas': 0.6, 'ritmo_de_trabalho': 0.5, 'stress': 1.0 },
    whyItMatters: 'Estresse crônico é sinal sistêmico — redesenhar o trabalho vence iniciativas individuais de "resiliência".',
  },
  {
    slug: 'support',
    name: 'Support · Suporte & Recursos',
    taglinePt: 'Apoio real que vira desempenho sustentável.',
    shortPt: 'Apoio prático e emocional.',
    iconName: 'LifeBuoy',
    colorHint: 'brand_primary',
    gradient: 'from-emerald-500/10 via-card to-teal-500/5',
    borderColor: 'border-emerald-500/30',
    textAccent: 'text-emerald-600 dark:text-emerald-400',
    copsoqWeights: { 'apoio_social_superiores': 1.0, 'apoio_social_colegas': 0.7 },
    whyItMatters: 'Receber apoio quando precisa converte sobrecarga em aprendizado e previne afastamentos.',
  },
  {
    slug: 'energy',
    name: 'Energy · Energia & Recuperação',
    taglinePt: 'Recuperação como infraestrutura de performance.',
    shortPt: 'Vitalidade sustentável.',
    iconName: 'Zap',
    colorHint: 'success',
    gradient: 'from-lime-500/10 via-card to-emerald-500/5',
    borderColor: 'border-lime-500/30',
    textAccent: 'text-lime-600 dark:text-lime-400',
    copsoqWeights: { 'burnout': 1.0, 'saude_geral': 0.8, 'sintomas_depressivos': 0.6 },
    whyItMatters: 'Energia não é fonte infinita: pausas estruturadas, sono e nutrição são tão estratégicos quanto metas.',
  },
  {
    slug: 'inclusion_belonging',
    name: 'Inclusion & Belonging · Inclusão & Pertencimento',
    taglinePt: 'Pertencer e ser valorizado por quem se é.',
    shortPt: 'Diversidade respeitada, voz garantida.',
    iconName: 'Users',
    colorHint: 'brand_secondary',
    gradient: 'from-fuchsia-500/10 via-card to-pink-500/5',
    borderColor: 'border-fuchsia-500/30',
    textAccent: 'text-fuchsia-600 dark:text-fuchsia-400',
    copsoqWeights: { 'comunidade_social': 1.0, 'justica_e_respeito': 0.7 },
    whyItMatters: 'Ambientes inclusivos liberam o potencial de quem antes precisava se ajustar para caber.',
  },
  {
    slug: 'compensation',
    name: 'Compensation · Remuneração & Justiça',
    taglinePt: 'Justiça e governança de recompensas.',
    shortPt: 'Salário justo + reconhecimento estruturado.',
    iconName: 'Scale',
    colorHint: 'brand_secondary',
    gradient: 'from-violet-500/10 via-card to-purple-500/5',
    borderColor: 'border-violet-500/30',
    textAccent: 'text-violet-600 dark:text-violet-400',
    copsoqWeights: { 'recompensas': 0.8, 'inseguranca_laboral': 0.5 },
    whyItMatters: 'Percepção de justiça salarial é preditor robusto de engajamento e retenção.',
  },
  {
    slug: 'flexibility',
    name: 'Flexibility · Flexibilidade',
    taglinePt: 'Controle de tempo e lugar, com equidade.',
    shortPt: 'Autonomia de tempo e lugar.',
    iconName: 'Clock',
    colorHint: 'brand_primary',
    gradient: 'from-sky-500/10 via-card to-blue-500/5',
    borderColor: 'border-sky-500/30',
    textAccent: 'text-sky-600 dark:text-sky-400',
    copsoqWeights: { 'influencia_no_trabalho': 0.7, 'conflito_trabalho_familia': 0.7 },
    whyItMatters: 'Flexibilidade reduz conflito trabalho-família e amplia produtividade sem custo direto.',
  },
  {
    slug: 'learning',
    name: 'Learning · Aprendizagem',
    taglinePt: 'Aprender e transferir para o trabalho real.',
    shortPt: 'Crescimento contínuo aplicado.',
    iconName: 'GraduationCap',
    colorHint: 'brand_primary',
    gradient: 'from-indigo-500/10 via-card to-blue-500/5',
    borderColor: 'border-indigo-500/30',
    textAccent: 'text-indigo-600 dark:text-indigo-400',
    copsoqWeights: { 'possibilidades_de_desenvolvimento': 0.7, 'exigencias_cognitivas': 0.5 },
    whyItMatters: 'Aprender no fluxo do trabalho mantém competência atualizada e nutre propósito.',
  },
  {
    slug: 'purpose',
    name: 'Purpose · Propósito & Sentido',
    taglinePt: 'Trabalho com significado e contribuição.',
    shortPt: 'Conexão com impacto real.',
    iconName: 'Target',
    colorHint: 'brand_secondary',
    gradient: 'from-orange-500/10 via-card to-amber-500/5',
    borderColor: 'border-orange-500/30',
    textAccent: 'text-orange-600 dark:text-orange-400',
    copsoqWeights: { 'significado_do_trabalho': 1.0, 'compromisso_com_o_trabalho': 0.6 },
    whyItMatters: 'Propósito amortece adversidade — quando o "porquê" é claro, o "como" se reorganiza.',
  },
  {
    slug: 'appreciation',
    name: 'Appreciation · Apreciação & Reconhecimento',
    taglinePt: 'Reconhecimento justo que fortalece vínculos.',
    shortPt: 'Reconhecimento específico e oportuno.',
    iconName: 'Heart',
    colorHint: 'brand_secondary',
    gradient: 'from-pink-500/10 via-card to-rose-500/5',
    borderColor: 'border-pink-500/30',
    textAccent: 'text-pink-600 dark:text-pink-400',
    copsoqWeights: { 'recompensas': 0.8, 'apoio_social_superiores': 0.4 },
    whyItMatters: 'Reconhecimento específico (não genérico) é multiplicador de comportamentos que importam.',
  },
  {
    slug: 'achievement',
    name: 'Achievement · Realização',
    taglinePt: 'Metas, feedback e eficácia coletiva.',
    shortPt: 'Sentir progresso concreto.',
    iconName: 'Trophy',
    colorHint: 'success',
    gradient: 'from-yellow-500/10 via-card to-amber-500/5',
    borderColor: 'border-yellow-500/30',
    textAccent: 'text-yellow-600 dark:text-yellow-400',
    copsoqWeights: { 'satisfacao_no_trabalho': 0.7, 'compromisso_com_o_trabalho': 0.5 },
    whyItMatters: 'Pequenas vitórias visíveis sustentam motivação intrínseca e eficácia coletiva.',
  },
];

export const WWP_CANONICAL_ORDER: DriverSlug[] = WWP_DRIVERS.map(d => d.slug);

export const WWP_OPEN_PLAYBOOK_URL =
  'https://worldwellbeingmovement.org/wp-content/uploads/2024/11/Work-Wellbeing-Playbook.pdf';

export function getDriver(slug: DriverSlug | string): WWPDriver | undefined {
  return WWP_DRIVERS.find(d => d.slug === slug);
}
