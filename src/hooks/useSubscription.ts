import { useQuery } from '@tanstack/react-query';
import { useSupabaseAuth } from '@/hooks/useAuth';
import { untypedDb } from '@/integrations/supabase/untyped';
import { isFeatureEnabled, type BooleanFeatureKey, type FeatureMap } from '@/lib/saas/features';

export function useSubscription() {
  const { user } = useSupabaseAuth();

  const { data: summary, isLoading } = useQuery({
    queryKey: ['subscription-summary', user?.schoolId],
    queryFn: async () => {
      if (!user?.schoolId) return null;
      const { data } = await untypedDb.rpc('get_subscription_summary', {
        p_school_id: user.schoolId,
      });
      return data;
    },
    enabled: !!user?.schoolId,
    staleTime: 5 * 60 * 1000,
  });

  const plan = summary?.plan || 'free';
  const status = summary?.status || 'trial';
  const isActive = ['active', 'trial'].includes(status);
  const isPro = ['pro', 'rede', 'enterprise'].includes(plan);
  const isRede = ['rede', 'enterprise'].includes(plan);
  const features: FeatureMap = summary?.features || {};
  const trialEndsAt = summary?.trial_ends_at ? new Date(summary.trial_ends_at) : null;
  const daysLeft = trialEndsAt
    ? Math.max(0, Math.ceil((trialEndsAt.getTime() - Date.now()) / (1000 * 60 * 60 * 24)))
    : null;

  const hasFeature = (key: BooleanFeatureKey): boolean => isFeatureEnabled(features, key);

  return {
    plan, status, isActive, isPro, isRede, summary,
    isLoading, hasFeature, daysLeft, trialEndsAt,
    seats: { used: summary?.seats_used || 0, included: summary?.seats_included || 50 },
  };
}
