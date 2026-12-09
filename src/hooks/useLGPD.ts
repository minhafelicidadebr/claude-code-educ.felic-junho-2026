import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useSupabaseAuth } from '@/hooks/useAuth';
import { toast } from '@/hooks/use-toast';

export function useLGPD() {
  const { user } = useSupabaseAuth();
  const queryClient = useQueryClient();

  const { data: consents = [] } = useQuery({
    queryKey: ['lgpd-consents', user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data } = await supabase.from('lgpd_consent_events').select('*').eq('user_id', user.id).order('created_at', { ascending: false });
      return data || [];
    },
    enabled: !!user,
  });

  const { data: dataRequests = [] } = useQuery({
    queryKey: ['lgpd-requests', user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data } = await supabase.from('lgpd_data_requests').select('*').eq('user_id', user.id).order('created_at', { ascending: false });
      return data || [];
    },
    enabled: !!user,
  });

  const recordConsent = useMutation({
    mutationFn: async ({ consentType, granted }: { consentType: string; granted: boolean }) => {
      if (!user) throw new Error('Not authenticated');
      const ipHash = btoa(navigator.userAgent.slice(0, 20));
      const uaHash = btoa(navigator.userAgent.slice(0, 30));
      const { error } = await supabase.from('lgpd_consent_events').insert({
        user_id: user.id, consent_type: consentType, granted, ip_hash: ipHash, user_agent_hash: uaHash, terms_version: '1.0'
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['lgpd-consents'] });
      toast({ title: '✅ Consentimento atualizado' });
    },
  });

  const requestDataExport = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error('Not authenticated');
      const { error } = await supabase.from('lgpd_data_requests').insert({
        user_id: user.id, request_type: 'portability'
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['lgpd-requests'] });
      toast({ title: '📦 Solicitação enviada', description: 'Seus dados estarão prontos em até 72h.' });
    },
  });

  const requestDeletion = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error('Not authenticated');
      const { error } = await supabase.from('lgpd_data_requests').insert({
        user_id: user.id, request_type: 'deletion'
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['lgpd-requests'] });
      toast({ title: '🗑️ Solicitação de exclusão enviada', description: 'Período de arrependimento: 7 dias.' });
    },
  });

  const activeConsents = consents.reduce((acc: Record<string, boolean>, c: any) => {
    if (!Object.prototype.hasOwnProperty.call(acc, c.consent_type)) acc[c.consent_type] = c.granted;
    return acc;
  }, {} as Record<string, boolean>);

  return { consents, dataRequests, activeConsents, recordConsent, requestDataExport, requestDeletion };
}
