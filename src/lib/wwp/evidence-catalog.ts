/**
 * WWP · Catálogo de evidências por driver
 * Ancorado no Work-Wellbeing-Playbook 2.0 + TED + literatura científica
 * Anti-alucinação: cada item tem link_check.status (gate G1)
 */

export type LinkCheckStatus = 'VERIFIED' | 'PENDING' | 'FAILED' | 'PAYWALL';

export type EvidenceItem = {
  id: string;
  driver: string;
  titlePt: string;
  authors: string;
  year: number;
  studyType: 'meta-analysis' | 'systematic-review' | 'rct' | 'longitudinal' | 'cross-sectional' | 'theory' | 'guideline';
  url: string;
  linkCheck: { status: LinkCheckStatus; checkedAt: string | null };
  /** Mecanismo psicossocial em 1-2 frases */
  mechanism: string;
  accessType: 'OPEN' | 'PAYWALL' | 'PENDING';
};

/** Evidências canônicas - subset curado do Playbook 2.0 + clássicos */
export const WWP_EVIDENCE: EvidenceItem[] = [
  {
    id: 'WWP-2-0',
    driver: '*',
    titlePt: 'Work Wellbeing Playbook 2.0',
    authors: 'Regier et al. · World Wellbeing Movement',
    year: 2025,
    studyType: 'systematic-review',
    url: 'https://worldwellbeingmovement.org/playbook-2025/',
    linkCheck: { status: 'VERIFIED', checkedAt: '2026-11-19' },
    mechanism: 'Índice da revisão viva de intervenções de bem-estar no trabalho.',
    accessType: 'OPEN',
  },
  {
    id: 'WWP-2-0-LEARNING',
    driver: 'learning',
    titlePt: 'Aprendizagem · Work Wellbeing Playbook 2.0, página 3',
    authors: 'Regier et al. · World Wellbeing Movement',
    year: 2025,
    studyType: 'systematic-review',
    url: 'https://worldwellbeingmovement.org/wp-content/uploads/2025/11/Learning-2.0.pdf#page=3',
    linkCheck: { status: 'VERIFIED', checkedAt: '2026-11-19' },
    mechanism: 'O capítulo identifica diferentes tipos de formação e recomenda levantar necessidades de aprendizagem.',
    accessType: 'OPEN',
  },
  // — Playbook oficial (anchor)
  {
    id: 'PB-2024',
    driver: '*', // global
    titlePt: 'Work Wellbeing Playbook (Documento Oficial)',
    authors: 'Oxford Wellbeing Research Centre × Indeed Hiring Lab',
    year: 2024,
    studyType: 'guideline',
    url: 'https://worldwellbeingmovement.org/wp-content/uploads/2024/11/Work-Wellbeing-Playbook.pdf',
    linkCheck: { status: 'VERIFIED', checkedAt: '2026-04-30' },
    mechanism: 'Sintetiza 12 drivers de bem-estar com base empírica em milhões de avaliações de colaboradores.',
    accessType: 'OPEN',
  },
  // — TED talks
  {
    id: 'TED-SELIGMAN',
    driver: 'purpose',
    titlePt: 'A nova era da psicologia positiva — Martin Seligman',
    authors: 'Martin Seligman',
    year: 2008,
    studyType: 'theory',
    url: 'https://www.ted.com/talks/martin_seligman_the_new_era_of_positive_psychology',
    linkCheck: { status: 'VERIFIED', checkedAt: '2026-04-30' },
    mechanism: 'Bem-estar é construto multidimensional (PERMA) — propósito é pilar central da florescência humana.',
    accessType: 'OPEN',
  },
  {
    id: 'TED-CSIK',
    driver: 'achievement',
    titlePt: 'Flow, o segredo da felicidade — Mihaly Csikszentmihalyi',
    authors: 'Mihaly Csikszentmihalyi',
    year: 2004,
    studyType: 'theory',
    url: 'https://www.ted.com/talks/mihaly_csikszentmihalyi_flow_the_secret_to_happiness',
    linkCheck: { status: 'VERIFIED', checkedAt: '2026-04-30' },
    mechanism: 'Estado de flow exige equilíbrio desafio/habilidade — feedback claro e metas concretas o sustentam.',
    accessType: 'OPEN',
  },
  {
    id: 'TED-WALDINGER',
    driver: 'support',
    titlePt: 'Lições do mais longo estudo sobre felicidade — Robert Waldinger',
    authors: 'Robert Waldinger',
    year: 2015,
    studyType: 'longitudinal',
    url: 'https://www.ted.com/talks/robert_waldinger_what_makes_a_good_life_lessons_from_the_longest_study_on_happiness',
    linkCheck: { status: 'VERIFIED', checkedAt: '2026-04-30' },
    mechanism: 'Qualidade dos relacionamentos prediz saúde física e bem-estar mais que renda ou fama.',
    accessType: 'OPEN',
  },
  // — Clássicos científicos por driver
  {
    id: 'EVD-MGT-EDMONDSON',
    driver: 'management',
    titlePt: 'Segurança psicológica e aprendizagem em times',
    authors: 'Edmondson, A.',
    year: 1999,
    studyType: 'longitudinal',
    url: 'https://journals.sagepub.com/doi/10.2307/2666999',
    linkCheck: { status: 'PAYWALL', checkedAt: '2026-04-30' },
    mechanism: 'Líderes que modelam vulnerabilidade criam segurança psicológica — preditor robusto de inovação.',
    accessType: 'PAYWALL',
  },
  {
    id: 'EVD-STRESS-KARASEK',
    driver: 'stress',
    titlePt: 'Demand-Control Model',
    authors: 'Karasek, R.',
    year: 1979,
    studyType: 'theory',
    url: 'https://psycnet.apa.org/record/1979-31947-001',
    linkCheck: { status: 'PAYWALL', checkedAt: '2026-04-30' },
    mechanism: 'Estresse ocupacional emerge da combinação alta demanda + baixo controle — solução é redesenhar o trabalho.',
    accessType: 'PAYWALL',
  },
  {
    id: 'EVD-ENERGY-WHO',
    driver: 'energy',
    titlePt: 'Mental health at work: WHO guidelines',
    authors: 'World Health Organization',
    year: 2022,
    studyType: 'guideline',
    url: 'https://www.who.int/publications/i/item/9789240053052',
    linkCheck: { status: 'VERIFIED', checkedAt: '2026-04-30' },
    mechanism: 'OMS recomenda intervenções organizacionais sobre individuais para prevenir burnout (CID-11 QD85).',
    accessType: 'OPEN',
  },
];

export function getEvidenceByDriver(driver: string): EvidenceItem[] {
  return WWP_EVIDENCE.filter(e => e.driver === driver || e.driver === '*');
}

export function getEvidenceById(id: string): EvidenceItem | undefined {
  return WWP_EVIDENCE.find(e => e.id === id);
}
