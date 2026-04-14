// ============================================
// AI USAGE CONTRACT — Rate limits & quotas per plan/tenant
// JSON_03: AI_GOVERNANCE_AND_RUNTIME_ENFORCEMENT
// ============================================

export interface PlanQuota {
  monthlyCallLimit: number;
  dailyCallLimit: number;
  maxTokensPerCall: number;
  allowedDynamics: string[];
  costCapUSD: number;
}

export const PLAN_QUOTAS: Record<string, PlanQuota> = {
  free: {
    monthlyCallLimit: 60,
    dailyCallLimit: 5,
    maxTokensPerCall: 512,
    allowedDynamics: ['chatbot', 'quiz', 'flashcards', 'poesia'],
    costCapUSD: 0.50,
  },
  starter: {
    monthlyCallLimit: 200,
    dailyCallLimit: 15,
    maxTokensPerCall: 768,
    allowedDynamics: ['chatbot', 'quiz', 'flashcards', 'poesia', 'simulador', 'debate', 'trilha', 'evidence'],
    costCapUSD: 5.00,
  },
  pro: {
    monthlyCallLimit: 500,
    dailyCallLimit: 40,
    maxTokensPerCall: 1024,
    allowedDynamics: ['chatbot', 'quiz', 'flashcards', 'poesia', 'simulador', 'debate', 'codesign', 'trilha', 'videolab', 'evidence', 'professor_insight', 'diagnostic_chat'],
    costCapUSD: 25.00,
  },
  rede: {
    monthlyCallLimit: 2000,
    dailyCallLimit: 100,
    maxTokensPerCall: 1024,
    allowedDynamics: ['chatbot', 'quiz', 'flashcards', 'poesia', 'simulador', 'debate', 'codesign', 'trilha', 'videolab', 'evidence', 'professor_insight', 'diagnostic_chat', 'emotion_coach'],
    costCapUSD: 100.00,
  },
};

export function getQuota(planId: string): PlanQuota {
  return PLAN_QUOTAS[planId] || PLAN_QUOTAS.free;
}

export function isDynamicAllowed(planId: string, dynamicType: string): boolean {
  const quota = getQuota(planId);
  return quota.allowedDynamics.includes(dynamicType);
}

export function getUsageWarningLevel(usagePct: number): 'ok' | 'warning' | 'critical' | 'blocked' {
  if (usagePct >= 100) return 'blocked';
  if (usagePct >= 95) return 'critical';
  if (usagePct >= 80) return 'warning';
  return 'ok';
}
