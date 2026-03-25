import { useMutation } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useSupabaseAuth } from '@/hooks/useAuth';
import { getRegistryEntry, getFallbackMessage, validateOutput, type DynamicType } from '@/lib/ai/promptRegistry';

interface LogParams {
  dynamicType: DynamicType;
  pillar?: string;
  toolName?: string;
  validationPassed: boolean;
  safetyFlag?: boolean;
  responseTimeMs?: number;
}

export function useAIGovernance() {
  const { user } = useSupabaseAuth();

  const logInteraction = useMutation({
    mutationFn: async (params: LogParams) => {
      if (!user?.id) return;
      const entry = getRegistryEntry(params.dynamicType);
      await (supabase as any).from('ai_interaction_log').insert({
        user_id: user.id,
        dynamic_type: params.dynamicType,
        prompt_version: entry?.version || '1.0',
        pillar: params.pillar || null,
        tool_name: params.toolName || null,
        validation_passed: params.validationPassed,
        safety_flag: params.safetyFlag || false,
        response_time_ms: params.responseTimeMs || null,
      });
    },
  });

  const submitFeedback = useMutation({
    mutationFn: async ({ interactionId, rating, comment }: { interactionId?: string; rating: number; comment?: string }) => {
      if (!user?.id) return;
      await (supabase as any).from('ai_feedback').insert({
        interaction_id: interactionId || null,
        user_id: user.id,
        rating,
        comment: comment || null,
      });
    },
  });

  return {
    logInteraction,
    submitFeedback,
    getRegistryEntry,
    getFallbackMessage,
    validateOutput,
  };
}
