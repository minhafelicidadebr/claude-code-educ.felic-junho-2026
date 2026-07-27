import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface SeatUsage {
  plan: string;
  seat_limit: number;
  active_members: number;
  pending_invites: number;
  available: number;
}

/**
 * Onda 7 — fonte real de assentos. `subscriptions.seats_used` nunca é
 * escrito em lugar nenhum (sempre 0 por DEFAULT); get_school_seat_usage
 * computa ao vivo de profiles+invite_tokens, e já é a fonte usada por
 * bulk_create_invites/import-members-csv pra aplicar a cota — usar
 * qualquer outra coisa aqui divergiria do que é realmente aplicado.
 */
export function useSeatUsage(schoolId: string | null | undefined) {
  const query = useQuery({
    queryKey: ['seat-usage', schoolId],
    queryFn: async (): Promise<SeatUsage | null> => {
      if (!schoolId) return null;
      const { data, error } = await supabase.rpc('get_school_seat_usage', { p_school_id: schoolId });
      if (error) throw error;
      return data as unknown as SeatUsage;
    },
    enabled: !!schoolId,
    staleTime: 60 * 1000,
  });

  return {
    seatUsage: query.data ?? null,
    isLoading: query.isLoading,
    error: query.error,
  };
}
