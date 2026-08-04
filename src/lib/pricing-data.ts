export interface PricingPlan {
  id: string;
  name: string;
  tagline: string;
  /** Preço por aluno/mês em centavos (null = sob consulta) */
  price_per_student: number | null;
  /** Preço por colaborador/mês em centavos (null = sob consulta) */
  price_per_staff: number | null;
  /** Preço fixo total (legado, apenas para fallback ou planos free/enterprise) */
  price_monthly: number | null;
  price_annual: number | null;
  currency: string;
  trial_days: number;
  highlight: boolean;
  badge?: string;
  cta_label: string;
  cta_action: 'signup' | 'trial' | 'contact';
  /** Mínimo de seats contratáveis (anchor) */
  min_seats: number | null;
  max_users: number | null;
  /** Destaque NR-1 no card */
  nr1_compliant?: boolean;
  features: { label: string; included: boolean; highlight?: boolean }[];
}

export const PRICING_PLANS: PricingPlan[] = [
  {
    id: 'free',
    name: 'Semente',
    tagline: 'Experimente sem risco',
    price_per_student: 0,
    price_per_staff: 0,
    price_monthly: 0,
    price_annual: 0,
    currency: 'BRL',
    trial_days: 30,
    highlight: false,
    cta_label: 'Começar Grátis',
    cta_action: 'signup',
    min_seats: null,
    max_users: 50,
    features: [
      { label: 'Até 50 usuários · 2 turmas', included: true },
      { label: 'Gamificação IFT + Loop Semanal', included: true },
      { label: 'IA Mentora AlegrIA (básica)', included: true },
      { label: 'Diagnóstico PERMA+V', included: true },
      { label: 'Diagnóstico VIA + COPSOQ II', included: false },
      { label: 'Conformidade NR-1 / GRO / PGR', included: false },
      { label: 'Relatórios PDF executivos', included: false },
      { label: 'Certificação IFT', included: false },
    ],
  },
  {
    id: 'starter',
    name: 'Broto',
    tagline: 'Escolas em início de jornada',
    price_per_student: 900,   // R$ 9,00
    price_per_staff: 1900,    // R$ 19,00
    price_monthly: null,
    price_annual: null,
    currency: 'BRL',
    trial_days: 30,
    highlight: false,
    // Onda 6: era 'Trial 30 dias' — não existe mecanismo real de trial
    // em plano pago. O CTA descreve o que de fato acontece: a pessoa vai
    // pra /contratar, que com VITE_PUBLIC_SELF_SERVICE_CHECKOUT=false
    // gera proposta assistida em vez de cobrança.
    cta_label: 'Ver proposta',
    cta_action: 'trial',
    min_seats: 50,
    max_users: null,
    features: [
      { label: 'A partir de 50 seats', included: true },
      { label: 'Gamificação IFT + 7 Loops', included: true },
      { label: 'AlegrIA com Gemini Flash', included: true },
      { label: 'PERMA+V + VIA Strengths', included: true },
      { label: 'Relatórios PDF exportáveis', included: true },
      { label: 'COPSOQ II (Curta · 41 itens)', included: false },
      { label: 'Conformidade NR-1', included: false },
      { label: 'Multi-escola / White-label', included: false },
    ],
  },
  {
    id: 'pro',
    name: 'Floresta',
    tagline: 'NR-1 completa · mais escolhido',
    price_per_student: 1400,  // R$ 14,00
    price_per_staff: 2400,    // R$ 24,00
    price_monthly: null,
    price_annual: null,
    currency: 'BRL',
    trial_days: 30,
    highlight: true,
    badge: 'Apoio NR-1',
    // Onda 6: era 'Trial 30 dias' — não existe mecanismo real de trial
    // em plano pago. O CTA descreve o que de fato acontece: a pessoa vai
    // pra /contratar, que com VITE_PUBLIC_SELF_SERVICE_CHECKOUT=false
    // gera proposta assistida em vez de cobrança.
    cta_label: 'Ver proposta',
    cta_action: 'trial',
    min_seats: 150,
    max_users: null,
    nr1_compliant: true,
    features: [
      { label: 'A partir de 150 seats', included: true },
      { label: 'Apoio estruturado à gestão NR-1 (GRO/PGR)', included: true, highlight: true },
      { label: 'COPSOQ II — Versão Curta (41) e Média (76 itens), Silva et al. (2011)', included: true, highlight: true },
      { label: 'AlegrIA com Gemini Pro · contexto longo', included: true },
      { label: 'Action Plan automático + Matriz 5×5', included: true },
      { label: 'Certificação Bronze / Prata / Ouro', included: true },
      { label: 'Relatórios PDF com marca da escola', included: true },
      { label: 'Suporte WhatsApp prioritário', included: true },
    ],
  },
  {
    id: 'rede',
    name: 'Bosque',
    tagline: 'Redes, secretarias e mantenedoras',
    price_per_student: 1100,  // R$ 11,00 (desconto volume)
    price_per_staff: 2100,    // R$ 21,00
    price_monthly: null,
    price_annual: null,
    currency: 'BRL',
    trial_days: 14,
    highlight: false,
    badge: 'Setor público',
    cta_label: 'Agendar Apresentação',
    cta_action: 'contact',
    min_seats: 1000,
    max_users: null,
    nr1_compliant: true,
    features: [
      { label: 'A partir de 1.000 seats · desconto progressivo', included: true },
      { label: 'Multi-escola consolidado', included: true },
      { label: 'White-label completo (logo/domínio)', included: true },
      { label: 'NR-1 + COPSOQ II em rede', included: true, highlight: true },
      { label: 'API de integração + SSO', included: true },
      { label: 'Customer Success dedicado', included: true },
      { label: 'Empenho, nota fiscal e SLA contratual', included: true },
      { label: 'LGPD · Dados no Brasil · ISO 27001', included: true },
    ],
  },
];

/**
 * Calcula desconto progressivo por volume (log-based, justo).
 * 0% em 50 seats, 28% em 1.000, teto 40% em 5.000+.
 */
export function volumeDiscount(seats: number): number {
  if (seats <= 50) return 0;
  return Math.min(0.4, 0.1 * Math.log10(seats / 50));
}

export function formatPrice(cents: number | null, annual = false): string {
  if (cents === null) return 'Sob consulta';
  if (cents === 0) return 'Grátis';
  const amount = cents / 100;
  const formatted = new Intl.NumberFormat('pt-BR', {
    style: 'currency', currency: 'BRL', minimumFractionDigits: 0,
  }).format(amount);
  return formatted + (annual ? '/mês*' : '/mês');
}

/** Formata preço per-seat (ex: "R$ 14") sem sufixo /mês */
export function formatSeatPrice(cents: number | null): string {
  if (cents === null) return '—';
  if (cents === 0) return 'Grátis';
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency', currency: 'BRL', minimumFractionDigits: 0,
  }).format(cents / 100);
}
