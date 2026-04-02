export interface PricingPlan {
  id: string;
  name: string;
  tagline: string;
  price_monthly: number | null;
  price_annual: number | null;
  currency: string;
  trial_days: number;
  highlight: boolean;
  badge?: string;
  cta_label: string;
  cta_action: 'signup' | 'trial' | 'contact';
  max_users: number | null;
  features: { label: string; included: boolean }[];
}

export const PRICING_PLANS: PricingPlan[] = [
  {
    id: 'free', name: 'Gratuito', tagline: 'Para experimentar',
    price_monthly: 0, price_annual: 0, currency: 'BRL',
    trial_days: 30, highlight: false, cta_label: 'Começar Grátis', cta_action: 'signup',
    max_users: 50,
    features: [
      { label: 'Até 50 usuários', included: true },
      { label: 'Até 2 turmas', included: true },
      { label: 'IA Mentora AlegrIA', included: true },
      { label: 'Diagnósticos PERMA+V', included: true },
      { label: 'Gamificação completa', included: true },
      { label: 'Diagnóstico VIA + COPSOQ', included: false },
      { label: 'Conformidade NR-1', included: false },
      { label: 'Relatórios PDF', included: false },
    ],
  },
  {
    id: 'starter', name: 'Starter', tagline: 'Para escolas em início',
    price_monthly: 29700, price_annual: 26730, currency: 'BRL',
    trial_days: 30, highlight: false, cta_label: 'Trial Gratuito 30 dias', cta_action: 'trial',
    max_users: 150,
    features: [
      { label: 'Até 150 usuários', included: true },
      { label: 'Até 5 turmas', included: true },
      { label: 'IA Mentora AlegrIA', included: true },
      { label: 'Diagnósticos PERMA+V + VIA', included: true },
      { label: 'Gamificação completa', included: true },
      { label: 'Relatórios PDF exportáveis', included: true },
      { label: 'Diagnóstico COPSOQ', included: false },
      { label: 'Conformidade NR-1', included: false },
    ],
  },
  {
    id: 'pro', name: 'Pro', tagline: 'Para escolas completas',
    price_monthly: 89700, price_annual: 80730, currency: 'BRL',
    trial_days: 30, highlight: true, badge: 'Mais popular',
    cta_label: 'Trial Gratuito 30 dias', cta_action: 'trial',
    max_users: null,
    features: [
      { label: 'Usuários e turmas ilimitados', included: true },
      { label: 'IA Mentora AlegrIA completa', included: true },
      { label: 'PERMA+V, VIA e COPSOQ III', included: true },
      { label: 'Conformidade NR-1/GRO/PGR', included: true },
      { label: 'Relatórios PDF marca IFT', included: true },
      { label: 'Certificação Bronze/Prata/Ouro', included: true },
      { label: 'Suporte WhatsApp prioritário', included: true },
      { label: 'White-label e multi-escola', included: false },
    ],
  },
  {
    id: 'rede', name: 'Rede', tagline: 'Para redes e secretarias',
    price_monthly: null, price_annual: null, currency: 'BRL',
    trial_days: 14, highlight: false, badge: 'Setor público',
    cta_label: 'Falar com Consultor', cta_action: 'contact',
    max_users: null,
    features: [
      { label: 'Multi-escola ilimitado', included: true },
      { label: 'Dashboard consolidado da rede', included: true },
      { label: 'White-label completo', included: true },
      { label: 'Conformidade NR-1 + COPSOQ III', included: true },
      { label: 'Certificação e selo IFT', included: true },
      { label: 'API de integração', included: true },
      { label: 'Suporte dedicado', included: true },
      { label: 'Aceita empenho e nota fiscal', included: true },
    ],
  },
];

export function formatPrice(cents: number | null, annual = false): string {
  if (cents === null) return 'Sob consulta';
  if (cents === 0) return 'Grátis';
  const amount = cents / 100;
  const formatted = new Intl.NumberFormat('pt-BR', {
    style: 'currency', currency: 'BRL', minimumFractionDigits: 0,
  }).format(amount);
  return formatted + (annual ? '/mês*' : '/mês');
}
