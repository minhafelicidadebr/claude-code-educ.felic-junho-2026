import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useSupabaseAuth } from '@/hooks/useAuth';
import { useActiveSeason } from '@/hooks/useActiveSeason';
import { toast } from 'sonner';

export interface PhaseProgress {
  id: string;
  school_id: string;
  season_id: string;
  current_phase: string;
  student_completion_rate: number;
  teacher_completion_rate: number;
  can_advance_to_educar: boolean;
  advanced_at: string | null;
}

export function usePhaseProgression(schoolId?: string) {
  const { user } = useSupabaseAuth();
  const { season } = useActiveSeason();
  const queryClient = useQueryClient();

  const { data: progress, isLoading } = useQuery({
    queryKey: ['phase-progress', schoolId, season?.id],
    queryFn: async () => {
      if (!schoolId || !season?.id) return null;
      const { data, error } = await supabase
        .from('season_phase_progress' as any)
        .select('*')
        .eq('school_id', schoolId)
        .eq('season_id', season.id)
        .maybeSingle() as any;
      if (error) throw error;
      return data as PhaseProgress | null;
    },
    enabled: !!schoolId && !!season?.id,
    staleTime: 30_000,
  });

  const recalculate = useMutation({
    mutationFn: async () => {
      if (!schoolId || !season?.id) throw new Error('Missing school or season');
      const { error } = await (supabase.rpc as any)('calculate_completion_rates', {
        p_school_id: schoolId,
        p_season_id: season.id,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['phase-progress'] });
      toast.success('Taxas de adesão recalculadas!');
    },
    onError: () => toast.error('Erro ao recalcular taxas'),
  });

  const advancePhase = useMutation({
    mutationFn: async () => {
      if (!schoolId || !season?.id) throw new Error('Missing data');
      const { error } = await (supabase as any)
        .from('season_phase_progress' as any)
        .update({
          current_phase: 'educar',
          advanced_at: new Date().toISOString(),
          advanced_by: user?.id,
        })
        .eq('school_id', schoolId)
        .eq('season_id', season.id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['phase-progress'] });
      toast.success('🎉 Fase avançada para EDUCAR!');
    },
    onError: () => toast.error('Erro ao avançar fase'),
  });

  return {
    progress,
    isLoading,
    recalculate: recalculate.mutate,
    isRecalculating: recalculate.isPending,
    advancePhase: advancePhase.mutate,
    isAdvancing: advancePhase.isPending,
  };
}
