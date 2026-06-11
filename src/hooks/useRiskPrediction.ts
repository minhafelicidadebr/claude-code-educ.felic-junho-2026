// ============================================
// SPRINT 1 — Predictive Risk Engine Hook
// Combines client signals + server RPC for NR-1 compliance
// ============================================
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useSupabaseAuth } from '@/hooks/useAuth';
import { logger } from '@/lib/observability/logger';
import { metrics } from '@/lib/observability/metrics';

export type RiskTier = 'low' | 'medium' | 'high' | 'critical';

export interface RiskPrediction {
  prediction_id: string;
  risk_score: number;
  risk_tier: RiskTier;
  signals: Record<string, number | string>;
  recommendations: Array<{
    action: string;
    priority: 'low' | 'medium' | 'high' | 'critical';
    description: string;
  }>;
  computed_at: string;
}

export function useRiskPrediction(targetUserId?: string) {
  const { user } = useSupabaseAuth();
  const queryClient = useQueryClient();
  const userId = targetUserId ?? user?.id;

  const latest = useQuery({
    queryKey: ['risk-prediction', userId],
    enabled: !!userId,
    staleTime: 60 * 60 * 1000, // 1h
    queryFn: async () => {
      const { data, error } = await supabase
        .from('risk_predictions')
        .select('*')
        .eq('user_id', userId)
        .order('computed_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  const compute = useMutation({
    mutationFn: async () => {
      if (!userId) throw new Error('no user');
      const start = performance.now();
      const { data, error } = await supabase.rpc('predict_user_risk', {
        p_user_id: userId,
      });
      const duration = Math.round(performance.now() - start);
      // RPC retorna Json — estreitamento para o contrato local na fronteira.
      const pred = data as unknown as RiskPrediction | null;
      metrics.histogram('risk.predict.latency_ms', duration, { tier: pred?.risk_tier ?? 'unknown' });
      if (error) {
        logger.error('risk', 'predict_failed', { error: String(error) });
        throw error;
      }
      logger.info('risk', 'prediction_computed', { tier: pred?.risk_tier, score: pred?.risk_score });
      return pred as RiskPrediction;
    },
    onSuccess: (pred) => {
      queryClient.invalidateQueries({ queryKey: ['risk-prediction', userId] });
      // Auto-trigger intervention for medium+ risk
      if (pred?.prediction_id && ['medium', 'high', 'critical'].includes(pred.risk_tier)) {
        supabase.rpc('trigger_risk_intervention', {
          p_prediction_id: pred.prediction_id,
        });
      }
    },
  });

  return {
    prediction: latest.data as unknown as RiskPrediction | null,
    isLoading: latest.isLoading,
    compute: compute.mutate,
    isComputing: compute.isPending,
  };
}
