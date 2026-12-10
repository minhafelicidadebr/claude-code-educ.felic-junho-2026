import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useSupabaseAuth } from '@/hooks/useAuth';
import { toast } from '@/hooks/use-toast';

export function useSocialGifting() {
  const { user } = useSupabaseAuth();
  const queryClient = useQueryClient();

  const { data: receivedGifts = [] } = useQuery({
    queryKey: ['social-gifts-received', user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data } = await supabase.from('social_gifts').select('*').eq('recipient_id', user.id).order('sent_at', { ascending: false }).limit(20);
      return data || [];
    },
    enabled: !!user,
  });

  const sendGift = useMutation({
    mutationFn: async ({ recipientId, message, giftType }: { recipientId: string; message?: string; giftType?: string }) => {
      if (!user) throw new Error('Not authenticated');
      const { data, error } = await supabase.rpc('send_social_gift', {
        p_sender_id: user.id, p_recipient_id: recipientId, p_message: message ?? undefined, p_gift_type: giftType || 'energia'
      });
      if (error) throw error;
      return data as { success?: boolean; error?: string; gifts_remaining_today?: number } | null;
    },
    onSuccess: (data) => {
      if (data?.success) {
        toast({ title: '🎁 Presente enviado!', description: `+20 XP para você! Restam ${data.gifts_remaining_today} presentes hoje.` });
        queryClient.invalidateQueries({ queryKey: ['social-gifts'] });
      } else {
        const errorMsg = data?.error === 'insufficient_coins' ? 'Moedas insuficientes (custo: 30)' :
          data?.error === 'daily_limit_reached' ? 'Limite diário atingido (3/dia)' : 'Erro ao enviar presente';
        toast({ title: 'Não foi possível enviar', description: errorMsg, variant: 'destructive' });
      }
    },
  });

  return { receivedGifts, sendGift };
}
