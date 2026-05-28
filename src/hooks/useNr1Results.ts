import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface Nr1RawResponseRow {
  sector: string;
  answers: Record<string, number>;
  submitted_at: string;
  duration_sec: number | null;
  device_type: string | null;
}

export interface Nr1RawResponsesResult {
  status: 'ready' | 'insufficient_sample' | 'not_authorized' | 'not_found';
  response_count: number;
  min_cell_size: number;
  campaign_id?: string;
  campaign_title?: string;
  campaign_version?: 'short' | 'medium' | 'long';
  rows?: Nr1RawResponseRow[];
  error?: string;
}

export function useNr1CampaignRawResponses(campaignId: string | null) {
  return useQuery({
    queryKey: ['nr1-raw-responses', campaignId],
    enabled: !!campaignId,
    queryFn: async (): Promise<Nr1RawResponsesResult> => {
      const { data, error } = await supabase.rpc('get_nr1_campaign_raw_responses', {
        p_campaign_id: campaignId!,
      });
      if (error) throw error;
      return data as unknown as Nr1RawResponsesResult;
    },
    staleTime: 30_000,
  });
}
