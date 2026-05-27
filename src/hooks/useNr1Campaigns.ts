import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface Nr1Campaign {
  id: string;
  org_id: string;
  title: string;
  instrument_id: string;
  version: 'short' | 'medium' | 'long';
  vertical: string;
  sectors: string[];
  token: string;
  status: 'draft' | 'active' | 'closed';
  total_headcount: number | null;
  target_adherence_pct: number;
  starts_at: string;
  ends_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateCampaignInput {
  org_id: string;
  title: string;
  version: 'short' | 'medium' | 'long';
  vertical?: string;
  sectors: string[];
  total_headcount?: number;
  target_adherence_pct?: number;
  ends_at?: string | null;
  status?: 'draft' | 'active';
}

export function useNr1Campaigns(orgId: string | null) {
  return useQuery({
    queryKey: ['nr1-campaigns', orgId],
    enabled: !!orgId,
    queryFn: async (): Promise<Nr1Campaign[]> => {
      const { data, error } = await supabase
        .from('nr1_campaigns' as any)
        .select('*')
        .eq('org_id', orgId!)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return (data ?? []) as unknown as Nr1Campaign[];
    },
  });
}

export function useCreateNr1Campaign() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: CreateCampaignInput) => {
      const { data, error } = await supabase
        .from('nr1_campaigns' as any)
        .insert({
          org_id: input.org_id,
          title: input.title,
          version: input.version,
          vertical: input.vertical ?? 'enterprise',
          sectors: input.sectors,
          total_headcount: input.total_headcount ?? null,
          target_adherence_pct: input.target_adherence_pct ?? 60,
          ends_at: input.ends_at ?? null,
          status: input.status ?? 'draft',
        })
        .select()
        .single();
      if (error) throw error;
      return data as unknown as Nr1Campaign;
    },
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ['nr1-campaigns', data.org_id] });
      toast.success('Campanha criada com sucesso.');
    },
    onError: (e: any) => toast.error(e?.message ?? 'Erro ao criar campanha.'),
  });
}

export function useUpdateNr1CampaignStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: 'draft' | 'active' | 'closed' }) => {
      const { data, error } = await supabase
        .from('nr1_campaigns' as any)
        .update({ status })
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data as unknown as Nr1Campaign;
    },
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ['nr1-campaigns', data.org_id] });
      toast.success('Status atualizado.');
    },
    onError: (e: any) => toast.error(e?.message ?? 'Erro ao atualizar status.'),
  });
}
