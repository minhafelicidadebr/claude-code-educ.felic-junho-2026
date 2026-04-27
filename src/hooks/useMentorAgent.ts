import { useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { logger } from "@/lib/observability/logger";
import { metrics } from "@/lib/observability/metrics";

export interface MentorAgentResult {
  success: boolean;
  executed: Array<{ tool: string; action_id?: string }>;
  reasoning: string;
  context: { riskTier: string; daysNoCheckin: number; streak: number };
}

/**
 * useMentorAgent — Sprint 10
 * Invoca o agente autônomo para avaliar contexto e executar tools.
 * Use com parcimônia: ideal 1x/dia ou em triggers (post check-in, login).
 */
export function useMentorAgent() {
  const [loading, setLoading] = useState(false);
  const [lastResult, setLastResult] = useState<MentorAgentResult | null>(null);

  const invokeAgent = useCallback(async (): Promise<MentorAgentResult | null> => {
    setLoading(true);
    const t0 = performance.now();
    try {
      const { data, error } = await supabase.functions.invoke<MentorAgentResult>("mentor-agent", {
        body: {},
      });
      if (error) throw error;
      const ms = performance.now() - t0;
      metrics.histogram("mentor_agent.latency_ms", ms);
      metrics.increment("mentor_agent.actions_executed", undefined, data?.executed?.length ?? 0);
      logger.info("mentor_agent", "success", {
        actions: data?.executed?.length,
        risk_tier: data?.context?.riskTier,
        latency_ms: Math.round(ms),
      });
      setLastResult(data ?? null);
      return data ?? null;
    } catch (e) {
      logger.error("mentor_agent", "failed", { error: String(e) });
      metrics.increment("mentor_agent.failures");
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return { invokeAgent, loading, lastResult };
}
