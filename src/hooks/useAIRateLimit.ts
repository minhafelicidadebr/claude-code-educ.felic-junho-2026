import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useSupabaseAuth } from '@/hooks/useAuth';
import { useSubscription } from '@/hooks/useSubscription';

interface AiRateLimit {
  allowed: boolean;
  monthly_used: number;
  monthly_limit: number;
  daily_used: number;
  daily_limit: number;
  usage_pct: number;
}

export function useAIRateLimit() {
  const { user } = useSupabaseAuth();
  const { plan } = useSubscription();

  const { data: rateLimit } = useQuery({
    queryKey: ['ai-rate-limit', user?.id, plan],
    queryFn: async () => {
      if (!user) return null;
      const planId = plan || 'free';
      const { data, error } = await supabase.rpc('check_ai_rate_limit', {
        p_user_id: user.id, p_plan_id: planId
      });
      if (error) return { allowed: true, monthly_used: 0, monthly_limit: 60, daily_used: 0, daily_limit: 5, usage_pct: 0 };
      return data as AiRateLimit | null;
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
