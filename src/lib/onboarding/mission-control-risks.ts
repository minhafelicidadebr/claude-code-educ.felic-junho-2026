// Plano Master Plus, Onda 7B — deriva riscos/pendências do Mission
// Control a partir de estado já computado no servidor (status de
// assinatura, seats, ações atrasadas), nunca inventa um número.
// Pura e testável sem React/DOM — mesma disciplina de next-action-copy.ts.
export type RiskSeverity = 'high' | 'medium';

export interface OperationalRisk {
  id: string;
  severity: RiskSeverity;
  label: string;
  description: string;
  cta: string;
  to: string;
}

export interface RiskInput {
  subscriptionStatus: string | null;
  cancelAtPeriodEnd: boolean;
  seatsAvailable: number | null;
  overdueActions: number;
}

export function computeOperationalRisks(input: RiskInput): OperationalRisk[] {
  const { subscriptionStatus, cancelAtPeriodEnd, seatsAvailable, overdueActions } = input;
  const risks: OperationalRisk[] = [];

  if (subscriptionStatus === 'past_due') {
    risks.push({
      id: 'past_due', severity: 'high', label: 'Pagamento pendente',
      description: 'Sua assinatura está com pagamento em atraso — regularize para evitar suspensão.',
      cta: 'Ver billing', to: '/admin/billing',
    });
  }
  if (subscriptionStatus === 'suspended') {
    risks.push({
      id: 'suspended', severity: 'high', label: 'Assinatura suspensa',
      description: 'O acesso a recursos pagos está suspenso.',
      cta: 'Ver billing', to: '/admin/billing',
    });
  }
  if (subscriptionStatus === 'expired') {
    risks.push({
      id: 'expired', severity: 'high', label: 'Trial expirado',
      description: 'O período de trial encerrou sem conversão para um plano pago.',
      cta: 'Ver planos', to: '/admin/billing',
    });
  }
  if (cancelAtPeriodEnd) {
    risks.push({
      id: 'cancel_scheduled', severity: 'medium', label: 'Cancelamento agendado',
      description: 'A assinatura não será renovada ao fim do período atual.',
      cta: 'Ver billing', to: '/admin/billing',
    });
  }
  if (seatsAvailable !== null && seatsAvailable <= 0) {
    risks.push({
      id: 'no_seats', severity: 'medium', label: 'Sem assentos disponíveis',
      description: 'Todos os assentos do plano estão em uso — novos convites ou importações serão bloqueados.',
      cta: 'Ver plano', to: '/admin/billing',
    });
  }
  if (overdueActions > 0) {
    const noun = overdueActions === 1 ? 'ação atrasada' : 'ações atrasadas';
    risks.push({
      id: 'overdue_actions', severity: 'medium',
      label: `${overdueActions} ${noun} do plano NR-1`,
      description: 'Há ações do plano de ação com prazo vencido e ainda não concluídas.',
      cta: 'Ver ações', to: '/nr1-compliance',
    });
  }

  return risks;
}
