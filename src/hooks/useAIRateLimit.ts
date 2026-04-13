import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useSupabaseAuth } from '@/hooks/useAuth';
import { useSubscription } from '@/hooks/useSubscription';

export function useAIRateLimit() {
  const { user } = useSupabaseAuth();
  const { currentPlan } = useSubscription();

  const { data: rateLimit } = useQuery({
    queryKey: ['ai-rate-limit', user?.id],
    queryFn: async () => {
      if (!user) return null;
      const planId = currentPlan?.plan_id || 'free';
      const { data, error } = await supabase.rpc('check_ai_rate_limit', {
        p_user_id: user.id, p_plan_id: planId
      });
      if (error) return { allowed: true, monthly_used: 0, monthly_limit: 60, daily_used: 0, daily_limit: 5, usage_pct: 0 };
      return data as any;
    },
    enabled: !!user,
    staleTime: 60_000,
  });

  const isAllowed = rateLimit?.allowed ?? true;
  const usagePct = rateLimit?.usage_pct ?? 0;
  const isNearLimit = usagePct >= 80;
  const isThrottled = usagePct >= 95;

  return { rateLimit, isAllowed, usagePct, isNearLimit, isThrottled };
}
