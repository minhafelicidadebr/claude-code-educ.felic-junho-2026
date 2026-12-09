import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useSupabaseAuth } from '@/hooks/useAuth';
import { type CampaignAggregate, type CampaignDimensionCell, toCampaignAggregate } from '@/lib/nr1/copsoq-scoring';

type CampaignResults =
  | { status: 'ready'; version: 'short' | 'medium'; aggregate: CampaignAggregate }
  | { status: 'insufficient_sample' | 'no_eligible_dimensions' | 'not_authorized' | 'unsupported_instrument' | 'collection_open' };

type CampaignRpcResult =
  | Exclude<CampaignResults, { status: 'ready' }>
  | {
      status: 'ready';
      campaign_version: 'short' | 'medium';
      scoring_version: string;
      response_count: number;
      subscales: CampaignDimensionCell[];
      sectors: Array<{ sector: string; subscales: CampaignDimensionCell[] }>;
    };

export function useNr1CampaignResults(campaignId: string | null) {
  const { user } = useSupabaseAuth();
  return useQuery({
    queryKey: ['nr1-campaign-dimensions', user?.id, campaignId],
    enabled: !!campaignId && !!user?.id,
    queryFn: async (): Promise<CampaignResults> => {
      if (!campaignId) throw new Error('Campanha não selecionada.');
      const { data, error } = await (supabase.rpc as unknown as (fn: string, args: object) => ReturnType<typeof supabase.rpc>)('get_nr1_campaign_dimension_aggregates', {
        p_campaign_id: campaignId,
      });
      if (error || !data) throw error ?? new Error('Resultado indisponível.');
      const result = data as unknown as CampaignRpcResult;
      if (result.status !== 'ready') return result;
      if (result.scoring_version !== 'copsoq-ii-campaign-v1' ||
          (result.campaign_version !== 'short' && result.campaign_version !== 'medium')) {
        return { status: 'unsupported_instrument' };
      }
      const aggregate = toCampaignAggregate(result.response_count, result.subscales, result.sectors);
      return aggregate ? { status: 'ready', version: result.campaign_version, aggregate } : { status: 'no_eligible_dimensions' };
    },
    staleTime: 0,
    gcTime: 0,
  });
}
