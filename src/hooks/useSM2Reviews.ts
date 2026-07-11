import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useSupabaseAuth } from '@/hooks/useAuth';

export function useSM2Reviews() {
  const { user } = useSupabaseAuth();
  const queryClient = useQueryClient();

  const { data: dueCards = [], isLoading } = useQuery({
    queryKey: ['sm2-due-cards', user?.id],
    queryFn: async () => {
      if (!user) return [];
      const today = new Date().toISOString().split('T')[0];
      const { data } = await supabase.from('sm2_cards').select('*').eq('user_id', user.id).lte('next_review_date', today).order('next_review_date').limit(20);
      return data || [];
    },
    enabled: !!user,
  });

  const reviewCard = useMutation({
    mutationFn: async ({ cardId, quality, responseTimeMs }: { cardId: string; quality: number; responseTimeMs?: number }) => {
      if (!user) throw new Error('Not authenticated');
      const { data, error } = await supabase.rpc('sm2_review_card', {
        p_user_id: user.id, p_card_id: cardId, p_quality: quality, p_response_time_ms: responseTimeMs ?? undefined
      });
      if (error) throw error;
      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['sm2-due-cards'] }),
  });

  const { data: reviewStats } = useQuery({
    queryKey: ['sm2-stats', user?.id],
    queryFn: async () => {
      if (!user) return { due_today: 0, mastered: 0, total: 0 };
      const today = new Date().toISOString().split('T')[0];
      const { count: dueCount } = await supabase.from('sm2_cards').select('*', { count: 'exact', head: true }).eq('user_id', user.id).lte('next_review_date', today);
      const { count: masteredCount } = await supabase.from('sm2_cards').select('*', { count: 'exact', head: true }).eq('user_id', user.id).gte('repetition_count', 3);
      const { count: totalCount } = await supabase.from('sm2_cards').select('*', { count: 'exact', head: true }).eq('user_id', user.id);
      return { due_today: dueCount || 0, mastered: masteredCount || 0, total: totalCount || 0 };
    },
    enabled: !!user,
  });

  return { dueCards, reviewCard, reviewStats, isLoading };
}
