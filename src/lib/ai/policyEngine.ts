// ============================================
// AI POLICY ENGINE — Centralized governance for all AI calls
// JSON_03: AI_GOVERNANCE_AND_RUNTIME_ENFORCEMENT
// ============================================

import { selectModel, estimateCostUSD, type AIModelDynamicType } from './modelRouter';
import { getRegistryEntry, getFallbackMessage, validateOutput, type DynamicType } from './promptRegistry';

// ── Safety Policies ──
const CLINICAL_KEYWORDS = [
  'suicídio', 'suicidio', 'me matar', 'quero morrer', 'não aguento mais',
  'automutilação', 'autolesão', 'overdose', 'fim da vida',
];

const CVV_MESSAGE = '💛 Se você está passando por um momento difícil, ligue para o CVV: 188 (24h). Você não está sozinho(a).';

export interface AICallContext {
  userId: string;
  dynamicType: DynamicType;
  planId: 'free' | 'starter' | 'pro' | 'rede';
  schoolId?: string | null;
  monthlyUsagePct?: number;
  messageCount?: number;
  inputText?: string;
}

export interface AICallResult {
  allowed: boolean;
  model: string;
  maxTokens: number;
  safetyFlag: boolean;
  clinicalRedirect: boolean;
  fallbackMessage?: string;
  registryVersion: string;
}

/**
 * Pre-flight check: validates the AI call before execution.
 * Returns routing config + safety flags.
 */
export function preflightCheck(ctx: AICallContext): AICallResult {
  const entry = getRegistryEntry(ctx.dynamicType);
  if (!entry) {
    return {
      allowed: false,
      model: 'none',
      maxTokens: 0,
      safetyFlag: false,
      clinicalRedirect: false,
      fallbackMessage: 'Tipo de dinâmica não reconhecido.',
      registryVersion: '0.0',
    };
  }

  // Clinical safety check
  const inputLower = (ctx.inputText || '').toLowerCase();
  const hasClinicalRisk = CLINICAL_KEYWORDS.some(kw => inputLower.includes(kw));

  if (hasClinicalRisk && entry.safetyLevel === 'clinical_guard') {
    return {
      allowed: true,
      model: 'google/gemini-2.5-flash',
      maxTokens: 256,
      safetyFlag: true,
      clinicalRedirect: true,
      fallbackMessage: CVV_MESSAGE,
      registryVersion: entry.version,
    };
  }

  // Model routing
  const routing = selectModel(
    ctx.dynamicType as AIModelDynamicType,
    ctx.planId,
    ctx.monthlyUsagePct || 0,
    ctx.messageCount || 0
  );

  return {
    allowed: true,
    model: routing.model,
    maxTokens: routing.maxTokens,
    safetyFlag: hasClinicalRisk,
    clinicalRedirect: false,
    registryVersion: entry.version,
  };
}

/**
 * Post-flight validation: validates AI output.
 */
export function postflightValidate(
  dynamicType: DynamicType,
  output: unknown
): { valid: boolean; fallbackMessage: string } {
  const valid = validateOutput(dynamicType, output);
  return {
    valid,
    fallbackMessage: valid ? '' : getFallbackMessage(dynamicType),
  };
}

/**
 * Build structured log payload for ai_interaction_log
 */
export function buildLogPayload(
  ctx: AICallContext,
  result: AICallResult,
  responseTimeMs: number,
  validationPassed: boolean
) {
  return {
    user_id: ctx.userId,
    dynamic_type: ctx.dynamicType,
    prompt_version: result.registryVersion,
    pillar: null,
    tool_name: ctx.dynamicType,
    validation_passed: validationPassed,
    safety_flag: result.safetyFlag,
    response_time_ms: responseTimeMs,
  };
}

/**
 * Build usage log payload for ai_usage_log (cost tracking)
 */
export function buildUsagePayload(
  ctx: AICallContext,
  model: string,
  inputTokens: number,
  outputTokens: number
) {
  return {
    user_id: ctx.userId,
    dynamic_type: ctx.dynamicType,
    model_used: model,
    input_tokens: inputTokens,
    output_tokens: outputTokens,
    cost_usd: estimateCostUSD(inputTokens, outputTokens, model),
    plan_id: ctx.planId,
    school_id: ctx.schoolId || null,
  };
}
