import { useQuery } from '@tanstack/react-query';
import { useSupabaseAuth } from '@/hooks/useAuth';
import { callRpc } from '@/lib/services/rpc';
import {
  SubscriptionSummarySchema,
  type SubscriptionSummary,
} from '@/lib/services/contracts';

export function useSubscription() {
  const { user } = useSupabaseAuth();

  const { data: summary, isLoading } = useQuery<SubscriptionSummary | null>({
    queryKey: ['subscription-summary', user?.schoolId],
    queryFn: async () => {
      if (!user?.schoolId) return null;
      return callRpc('get_subscription_summary', { p_school_id: user.schoolId }, SubscriptionSummarySchema);
    },
    enabled: !!user?.schoolId,
    staleTime: 5 * 60 * 1000,
  });

  const plan = summary?.plan || 'free';
  const status = summary?.status || 'trial';
  const isActive = ['active', 'trial'].includes(status);
  const isPro = ['pro', 'rede', 'enterprise'].includes(plan);
  const isRede = ['rede', 'enterprise'].includes(plan);
  const features = summary?.features || {};
  const trialEndsAt = summary?.trial_ends_at ? new Date(summary.trial_ends_at) : null;
  const daysLeft = trialEndsAt
    ? Math.max(0, Math.ceil((trialEndsAt.getTime() - Date.now()) / (1000 * 60 * 60 * 24)))
    : null;

  const hasFeature = (key: string): boolean => features[key]?.enabled === true;

  return {
    plan, status, isActive, isPro, isRede, summary,
    isLoading, hasFeature, daysLeft, trialEndsAt,
    seats: { used: summary?.seats_used || 0, included: summary?.seats_included || 50 },
  };
}
