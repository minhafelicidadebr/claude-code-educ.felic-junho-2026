/**
 * Claim Registry — fonte única da verdade sobre o que o produto pode afirmar
 * publicamente (Plano Master Plus, Onda 1 Frente A).
 *
 * Todo claim de risco em landing/pricing/contratação/NR-1/COPSOQ/IA/testemunhos
 * deve estar registrado aqui antes de existir em copy. `status: 'forbidden'`
 * é bloqueante — `scripts/check-claims.ts` falha o CI se qualquer
 * `forbidden_variants` aparecer fora deste arquivo.
 *
 * Este registry complementa, não substitui, `docs/product/testimonials-provenance.md`
 * (proveniência de testemunhos nominais — mecanismo diferente, mesmo princípio).
 */

export type ClaimStatus = 'verified' | 'conditional' | 'demo_only' | 'forbidden';

export interface ClaimEntry {
  id: string;
  /** Texto de risco encontrado em produção, ou descrição do claim quando `verified`. */
  text: string;
  status: ClaimStatus;
  /** Onde o claim vive (arquivo ou área). */
  scope: string;
  /** Citação/fonte que sustenta o claim, quando existir. */
  evidence_ref?: string;
  /** Redação segura para substituir o texto de risco. */
  approved_copy: string;
  /**
   * Substrings (minúsculas) que `check-claims.ts` procura no código-fonte.
   * Só populado quando `status === 'forbidden'` — é o que vira gate bloqueante.
   */
  forbidden_variants: string[];
  last_reviewed_at: string;
}

export const CLAIM_REGISTRY: ClaimEntry[] = [
  // ── FORBIDDEN — correspondem 1:1 às substituições obrigatórias do plano
  // e às proibições da skill nr1-copsoq-defensibility-guard deste repo. ──

  {
    id: 'nr1-conformidade-automatica',
    text: 'conformidade NR-1 automática',
    status: 'forbidden',
    scope: 'src/components/landing/PricingSection.tsx (hero da seção de preços)',
    approved_copy: 'apoio estruturado à gestão NR-1',
    forbidden_variants: [
      'conformidade nr-1 automática',
      'conformidade automática',
      'conformidade garantida',
    ],
    last_reviewed_at: '2026-07-25',
  },
  {
    id: 'nr1-blindagem-juridica',
    text: 'É blindagem jurídica e ROI psicossocial.',
    status: 'forbidden',
    scope: 'src/components/landing/PricingSection.tsx (bloco de urgência de multa)',
    approved_copy:
      'Gestão de risco psicossocial com trilha auditável — apoio à defensabilidade técnica, não blindagem jurídica.',
    forbidden_variants: ['blindagem jurídica'],
    last_reviewed_at: '2026-07-25',
  },
  {
    id: 'nr1-pronto-para-fiscal',
    text: 'pronto para fiscal / pronto para fiscalização',
    status: 'forbidden',
    scope: 'src/components/landing/PricingSection.tsx, src/components/landing/Nr1OxfordSection.tsx',
    approved_copy: 'com trilha auditável para apoiar a fiscalização do trabalho e a CIPA',
    forbidden_variants: ['pronto para fiscal', 'pronto para fiscalização', 'prontidão fiscal'],
    last_reviewed_at: '2026-07-25',
  },
  {
    id: 'nr1-evite-multas',
    text: 'NR-1 sem riscos / Evite multas e processos psicossociais',
    status: 'forbidden',
    scope: 'src/pages/Contratar.tsx (bloco de garantia)',
    approved_copy: 'Gestão NR-1 defensável, com trilha auditável e apoio estruturado.',
    forbidden_variants: ['evite multas', 'nr-1 sem riscos', 'previna multas', 'livre de multa'],
    last_reviewed_at: '2026-07-25',
  },
  {
    id: 'nr1-gro-pgr-completa',
    text: 'Conformidade NR-1 / GRO / PGR completa',
    status: 'forbidden',
    scope: 'src/lib/pricing-data.ts (feature list do plano institucional)',
    approved_copy: 'Apoio estruturado à gestão NR-1 (GRO/PGR)',
    forbidden_variants: ['gro / pgr completa', 'pgr completa', 'conformidade nr-1 completa'],
    last_reviewed_at: '2026-07-25',
  },

  // ── FACTUAL — instrumento citado não corresponde ao implementado. Não é
  // "claim agressivo demais", é citação incorreta (anti-alucinação). ──

  {
    id: 'copsoq-instrumento-correto',
    text: '"COPSOQ III" / "COPSOQ III (NRCWE Dinamarca)" como fonte',
    status: 'forbidden',
    scope: 'src/components/landing/Nr1OxfordSection.tsx (5 ocorrências)',
    evidence_ref:
      'src/lib/copsoq-data.ts self-documenta como COPSOQ II (Rodrigues, P. F. 2020 — Validação COPSOQ II Brasil; Burr, H. et al. 2019 — COPSOQ II Guidelines). O surveyId interno `copsoq-iii` é um identificador legado, não indica versão III do instrumento.',
    approved_copy: 'COPSOQ II (Rodrigues, 2020 — validação brasileira; Burr et al., 2019)',
    forbidden_variants: ['copsoq iii', 'copsoq-iii (nrcwe', 'instrumento dinamarquês validado'],
    last_reviewed_at: '2026-07-25',
  },

  // ── CONDITIONAL — não bloqueante no scanner, mas revisado e corrigido nesta
  // onda por ter correção bem definida (nomenclatura canônica já existe). ──

  {
    id: 'copsoq-nomenclatura-canonica',
    text: '"COPSOQ II validado" (bare, sem citação consistente)',
    status: 'conditional',
    scope:
      'src/components/landing/PricingSection.tsx, src/pages/Contratar.tsx, src/lib/pricing-data.ts, src/lib/nr1-compliance-data.ts',
    evidence_ref: 'src/lib/instruments/copsoq-registry.ts — nomenclatura canônica (Silva et al., 2011)',
    approved_copy: 'COPSOQ II — Versão Curta (41 itens) e Versão Média (76 itens), Silva et al. (2011)',
    forbidden_variants: [],
    last_reviewed_at: '2026-07-25',
  },
  {
    id: 'nr1-ready-badge',
    text: '"NR-1 Ready" (badge de plano)',
    status: 'conditional',
    scope: 'src/lib/pricing-data.ts',
    approved_copy: 'Apoio NR-1',
    forbidden_variants: [],
    last_reviewed_at: '2026-07-25',
  },
  {
    id: 'alegria-faq-conformidade',
    text: 'Como o app garante conformidade com a NR-1 do MTE? (pergunta sugerida do FAQ)',
    status: 'conditional',
    scope: 'src/components/landing/AlegrIAChatWidget.tsx',
    approved_copy: 'Como o app apoia a conformidade com a NR-1 do MTE?',
    forbidden_variants: [],
    last_reviewed_at: '2026-07-25',
  },
  {
    id: 'holo-habitos-comprovados',
    text: 'hábitos cientificamente comprovados que elevam a felicidade',
    status: 'conditional',
    scope: 'src/components/landing/HoloWellbeingDeck.tsx',
    approved_copy: 'hábitos baseados em ciência do bem-estar, aplicados com consciência',
    forbidden_variants: [],
    last_reviewed_at: '2026-07-25',
  },

  // ── VERIFIED — padrões já corretos no repo, registrados como referência
  // pra não regredir e pra reuso em copy nova. ──

  {
    id: 'nr1-transparency-note-verified',
    text: 'O PulsoLab não garante conformidade automática. Entregamos prontidão documental, governança, rastreabilidade e suporte à decisão que fortalece sua defensabilidade técnica.',
    status: 'verified',
    scope: 'src/lib/nr1-compliance-data.ts (TRANSPARENCY_NOTE)',
    approved_copy:
      'O PulsoLab não garante conformidade automática. Entregamos prontidão documental, governança, rastreabilidade e suporte à decisão que fortalece sua defensabilidade técnica.',
    forbidden_variants: [],
    last_reviewed_at: '2026-07-25',
  },
  {
    id: 'diagnostico-clinico-disclaimer-verified',
    text: 'Não constitui diagnóstico clínico individual e não substitui a análise de responsável técnico em SST.',
    status: 'verified',
    scope:
      'src/components/nr1/CampaignResultsDashboard.tsx, src/lib/instruments/copsoq-registry.ts, src/lib/nr1/copsoq-pdf.ts, src/components/survey/SurveyCelebrationScreen.tsx',
    approved_copy: 'Não constitui diagnóstico clínico individual e não substitui a análise de responsável técnico em SST.',
    forbidden_variants: [],
    last_reviewed_at: '2026-07-25',
  },
];

/** Só entradas `forbidden` viram gate bloqueante — `conditional`/`verified`/`demo_only` são referência. */
export function getForbiddenPatterns(): Array<{ id: string; pattern: string; approvedCopy: string }> {
  return CLAIM_REGISTRY.filter((c) => c.status === 'forbidden').flatMap((c) =>
    c.forbidden_variants.map((pattern) => ({ id: c.id, pattern, approvedCopy: c.approved_copy })),
  );
}

export function getClaim(id: string): ClaimEntry | undefined {
  return CLAIM_REGISTRY.find((c) => c.id === id);
}
