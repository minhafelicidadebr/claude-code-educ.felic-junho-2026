// ============================================
// QUOTA POLICY — Consumption limits per tenant
// JSON_10: MULTI_TENANT_ENTITLEMENT_AND_BILLING
// ============================================

export interface QuotaCheck {
  allowed: boolean;
  currentUsage: number;
  limit: number;
  usagePct: number;
  warningLevel: 'ok' | 'warning' | 'critical' | 'blocked';
  message?: string;
}

export interface TenantQuotas {
  seats: { included: number; overage_price_cents: number };
  storage_mb: number;
  ai_calls_monthly: number;
  reports_monthly: number;
  csv_imports_monthly: number;
}

const PLAN_TENANT_QUOTAS: Record<string, TenantQuotas> = {
  free: {
    seats: { included: 50, overage_price_cents: 0 },
    storage_mb: 100,
    ai_calls_monthly: 300,
    reports_monthly: 2,
    csv_imports_monthly: 1,
  },
  starter: {
    seats: { included: 150, overage_price_cents: 200 },
    storage_mb: 500,
    ai_calls_monthly: 1000,
    reports_monthly: 10,
    csv_imports_monthly: 5,
  },
  pro: {
    seats: { included: 500, overage_price_cents: 150 },
    storage_mb: 2000,
    ai_calls_monthly: 3000,
    reports_monthly: 50,
    csv_imports_monthly: 20,
  },
  rede: {
    seats: { included: 5000, overage_price_cents: 100 },
    storage_mb: 10000,
    ai_calls_monthly: 15000,
    reports_monthly: -1, // unlimited
    csv_imports_monthly: -1,
  },
};

export function getTenantQuotas(planId: string): TenantQuotas {
  return PLAN_TENANT_QUOTAS[planId] || PLAN_TENANT_QUOTAS.free;
}

export function checkQuota(
  planId: string,
  resource: keyof Omit<TenantQuotas, 'seats'>,
  currentUsage: number
): QuotaCheck {
  const quotas = getTenantQuotas(planId);
  const limit = quotas[resource] as number;

  if (limit === -1) {
    return { allowed: true, currentUsage, limit: -1, usagePct: 0, warningLevel: 'ok' };
  }

  const usagePct = Math.round((currentUsage / limit) * 100);
  const warningLevel =
    usagePct >= 100 ? 'blocked' :
    usagePct >= 95 ? 'critical' :
    usagePct >= 80 ? 'warning' : 'ok';

  return {
    allowed: usagePct < 100,
    currentUsage,
    limit,
    usagePct,
    warningLevel,
    message: warningLevel === 'blocked'
      ? `Limite de ${resource} atingido. Faça upgrade para continuar.`
      : warningLevel === 'critical'
      ? `Uso de ${resource} em ${usagePct}%. Considere fazer upgrade.`
      : undefined,
  };
}
