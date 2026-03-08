import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useSupabaseAuth } from '@/hooks/useAuth';

interface PracticeProgressRow {
  id: string;
  user_id: string;
  practice_id: string;
  module_id: string;
  status: string;
  evidence_notes: string | null;
  evidence_url: string | null;
  xp_earned: number;
  started_at: string;
  completed_at: string | null;
}

export function usePracticeProgress() {
  const { session } = useSupabaseAuth();
  const userId = session?.user?.id;
  const [progress, setProgress] = useState<PracticeProgressRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchProgress = useCallback(async () => {
    if (!userId) { setIsLoading(false); return; }
    setIsLoading(true);
    const { data } = await supabase
      .from('practice_progress')
      .select('*')
      .eq('user_id', userId);
    if (data) setProgress(data as PracticeProgressRow[]);
    setIsLoading(false);
  }, [userId]);

  useEffect(() => { fetchProgress(); }, [fetchProgress]);

  const isPracticeCompleted = useCallback((practiceId: string) => {
    return progress.some(p => p.practice_id === practiceId && p.status === 'completed');
  }, [progress]);

  const isPracticeStarted = useCallback((practiceId: string) => {
    return progress.some(p => p.practice_id === practiceId);
  }, [progress]);

  const completePractice = useCallback(async (
    practiceId: string,
    moduleId: string,
    xpReward: number,
    evidenceNotes?: string
  ) => {
    if (!userId) return { error: 'Not authenticated' };
    if (isPracticeCompleted(practiceId)) return { error: 'Already completed' };

    const { error } = await supabase
      .from('practice_progress')
      .upsert({
        user_id: userId,
        practice_id: practiceId,
        module_id: moduleId,
        status: 'completed',
        xp_earned: xpReward,
        evidence_notes: evidenceNotes || null,
        completed_at: new Date().toISOString(),
      }, { onConflict: 'user_id,practice_id' });

    if (!error) {
      await fetchProgress();
    }
    return { error: error?.message };
  }, [userId, isPracticeCompleted, fetchProgress]);

  const getModuleProgress = useCallback((moduleId: string, totalPractices: number) => {
    const completed = progress.filter(p => p.module_id === moduleId && p.status === 'completed').length;
    return { completed, total: totalPractices, percent: totalPractices > 0 ? Math.round((completed / totalPractices) * 100) : 0 };
  }, [progress]);

  return {
    progress,
    isLoading,
    isPracticeCompleted,
    isPracticeStarted,
    completePractice,
    getModuleProgress,
    refresh: fetchProgress,
    totalCompleted: progress.filter(p => p.status === 'completed').length,
  };
}
