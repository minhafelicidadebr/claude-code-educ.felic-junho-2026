// ============================================
// ENTITLEMENT ENGINE — Feature access enforcement
// JSON_10: MULTI_TENANT_ENTITLEMENT_AND_BILLING
// ============================================

export interface Entitlement {
  feature: string;
  enabled: boolean;
  limit?: number;
  usageCount?: number;
  upgradeMessage?: string;
}

/**
 * Master feature catalog per plan.
 * Each feature maps to a gate that FeatureGate.tsx can check.
 */
const PLAN_FEATURES: Record<string, Record<string, { enabled: boolean; limit?: number }>> = {
  free: {
    checkin: { enabled: true },
    missions: { enabled: true },
    diagnostics_perma: { enabled: true },
    ai_chatbot: { enabled: true, limit: 5 },
    ai_quiz: { enabled: true, limit: 5 },
    academy_basic: { enabled: true },
    store: { enabled: true },
    embaixadoria: { enabled: false },
    ai_advanced: { enabled: false },
    copsoq: { enabled: false },
    reports_pdf: { enabled: false },
    multi_class: { enabled: false },
    certification: { enabled: false },
    api_access: { enabled: false },
    sso: { enabled: false },
    custom_branding: { enabled: false },
  },
  starter: {
    checkin: { enabled: true },
    missions: { enabled: true },
    diagnostics_perma: { enabled: true },
    ai_chatbot: { enabled: true, limit: 15 },
    ai_quiz: { enabled: true, limit: 15 },
    ai_advanced: { enabled: true, limit: 10 },
    academy_basic: { enabled: true },
    store: { enabled: true },
    embaixadoria: { enabled: true },
    copsoq: { enabled: true },
    reports_pdf: { enabled: true, limit: 5 },
    multi_class: { enabled: true, limit: 3 },
    certification: { enabled: false },
    api_access: { enabled: false },
    sso: { enabled: false },
    custom_branding: { enabled: false },
  },
  pro: {
    checkin: { enabled: true },
    missions: { enabled: true },
    diagnostics_perma: { enabled: true },
    ai_chatbot: { enabled: true, limit: 40 },
    ai_quiz: { enabled: true, limit: 40 },
    ai_advanced: { enabled: true, limit: 30 },
    academy_basic: { enabled: true },
    store: { enabled: true },
    embaixadoria: { enabled: true },
    copsoq: { enabled: true },
    reports_pdf: { enabled: true },
    multi_class: { enabled: true },
    certification: { enabled: true },
    api_access: { enabled: false },
    sso: { enabled: false },
    custom_branding: { enabled: true },
  },
  rede: {
    checkin: { enabled: true },
    missions: { enabled: true },
    diagnostics_perma: { enabled: true },
    ai_chatbot: { enabled: true, limit: 100 },
    ai_quiz: { enabled: true, limit: 100 },
    ai_advanced: { enabled: true, limit: 80 },
    academy_basic: { enabled: true },
    store: { enabled: true },
    embaixadoria: { enabled: true },
    copsoq: { enabled: true },
    reports_pdf: { enabled: true },
    multi_class: { enabled: true },
    certification: { enabled: true },
    api_access: { enabled: true },
    sso: { enabled: true },
    custom_branding: { enabled: true },
  },
};

export function checkEntitlement(planId: string, feature: string): Entitlement {
  const plan = PLAN_FEATURES[planId] || PLAN_FEATURES.free;
  const feat = plan[feature];

  if (!feat || !feat.enabled) {
    return {
      feature,
      enabled: false,
      upgradeMessage: `Este recurso está disponível a partir do plano ${getMinimumPlan(feature)}.`,
    };
  }

  return {
    feature,
    enabled: true,
    limit: feat.limit,
  };
}

function getMinimumPlan(feature: string): string {
  const plans = ['free', 'starter', 'pro', 'rede'];
  for (const plan of plans) {
    if (PLAN_FEATURES[plan]?.[feature]?.enabled) return plan;
  }
  return 'enterprise';
}

export function getAllEntitlements(planId: string): Record<string, Entitlement> {
  const plan = PLAN_FEATURES[planId] || PLAN_FEATURES.free;
  const result: Record<string, Entitlement> = {};
  for (const [feature] of Object.entries(plan)) {
    result[feature] = checkEntitlement(planId, feature);
  }
  return result;
}
