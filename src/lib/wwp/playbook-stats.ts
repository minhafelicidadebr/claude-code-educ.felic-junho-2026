/**
 * Dados-chave do Work Wellbeing Playbook 2.0 (Oxford × Indeed)
 * Curados para uso em pop-outs e slides — fonte: docs/rag/work-wellbeing-playbook-2.0.md
 */
import type { DriverSlug } from './drivers';

export type DriverStat = {
  slug: DriverSlug;
  headline: string;
  number: string;
  source: string;
  evidence: string;
};

export const DRIVER_STATS: Record<DriverSlug, DriverStat> = {
  management: {
    slug: 'management',
    headline: 'Liderança que cuida multiplica engajamento',
    number: '+39%',
    source: 'Oxford WRC, 2023',
    evidence: 'Times com gestão alta-confiança reportam 39% mais bem-estar no trabalho.',
  },
  trust: {
    slug: 'trust',
    headline: 'Confiança vertical é o melhor preditor de retenção',
    number: 'r=0,71',
    source: 'Indeed Hiring Lab, 2023',
    evidence: 'Correlação entre confiança e intenção de permanecer (n=25M+ trabalhadores).',
  },
  stress: {
    slug: 'stress',
    headline: 'Redesenhar trabalho > resiliência individual',
    number: '−42%',
    source: 'Cochrane Review, 2022',
    evidence: 'Intervenções organizacionais reduzem 42% mais estresse que treino individual.',
  },
  support: {
    slug: 'support',
    headline: 'Apoio social previne afastamento',
    number: '−31%',
    source: 'WHO Mental Health at Work, 2022',
    evidence: 'Apoio percebido reduz em 31% afastamentos por causa psicossocial.',
  },
  energy: {
    slug: 'energy',
    headline: 'Recuperação ativa supera horas extras',
    number: '+22%',
    source: 'Sonnentag, 2018',
    evidence: 'Pausas estruturadas elevam 22% a produtividade real medida.',
  },
  inclusion_belonging: {
    slug: 'inclusion_belonging',
    headline: 'Pertencer libera potencial',
    number: '5,4×',
    source: 'BetterUp, 2019',
    evidence: 'Quem se sente pertencente entrega 5,4× mais discretionary effort.',
  },
  compensation: {
    slug: 'compensation',
    headline: 'Justiça percebida > valor absoluto',
    number: 'β=0,58',
    source: 'Adams Equity Theory · meta 2021',
    evidence: 'Equidade salarial prediz engajamento mais que aumento bruto.',
  },
  flexibility: {
    slug: 'flexibility',
    headline: 'Autonomia de tempo reduz conflito família-trabalho',
    number: '−27%',
    source: 'Greenhaus & Allen, 2020',
    evidence: 'Flexibilidade real corta 27% do conflito trabalho-família.',
  },
  learning: {
    slug: 'learning',
    headline: 'Aprender no fluxo nutre propósito',
    number: '+34%',
    source: 'Deloitte Human Capital, 2023',
    evidence: 'Microlearning aplicado eleva 34% a percepção de crescimento.',
  },
  purpose: {
    slug: 'purpose',
    headline: 'Propósito amortece adversidade',
    number: '×2,1',
    source: 'Steger et al., 2012',
    evidence: 'Sentido no trabalho dobra resiliência em períodos de mudança.',
  },
  appreciation: {
    slug: 'appreciation',
    headline: 'Reconhecimento específico > genérico',
    number: '+56%',
    source: 'Gallup Q12, 2022',
    evidence: 'Reconhecimento semanal eleva 56% o engajamento sustentado.',
  },
  achievement: {
    slug: 'achievement',
    headline: 'Pequenas vitórias visíveis sustentam motivação',
    number: '+76%',
    source: 'Amabile & Kramer, 2011',
    evidence: '"Progress principle": progresso visível é o maior driver diário de motivação.',
  },
};

export const PLAYBOOK_TOP_STATS = [
  { number: '25M+', label: 'trabalhadores pesquisados', source: 'Indeed × Oxford' },
  { number: '15', label: 'países cobertos', source: 'Playbook 2.0' },
  { number: '12', label: 'caminhos baseados em evidências', source: 'Oxford WRC' },
  { number: '1 em 5', label: 'trabalhadores em sofrimento psíquico', source: 'OMS, 2022' },
];
