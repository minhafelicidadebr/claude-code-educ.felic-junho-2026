import { useCallback, useMemo } from 'react';
import { supabase } from '@/integrations/supabase/client';
import type { Database, Json } from '@/integrations/supabase/types';
import { DiagnosticResult } from '@/lib/types';

type GamificationStats = Database['public']['Tables']['gamification_stats']['Row'];
type BadgeEarned = Database['public']['Tables']['badges_earned']['Row'];
type MissionCompleted = Database['public']['Tables']['missions_completed']['Row'];
type XpHistory = Database['public']['Tables']['xp_history']['Row'];
type CheckIn = Database['public']['Tables']['check_ins']['Row'];
type DiagnosticResultDb = Database['public']['Tables']['diagnostic_results']['Row'];

export interface FullGamificationData {
  stats: GamificationStats | null;
  badges: string[];
  completedMissions: string[];
  checkInHistory: CheckIn[];
  diagnosticResults: DiagnosticResultDb[];
}

export const useGamificationDb = () => {
  // Fetch all gamification data for a user
  const fetchGamificationData = useCallback(async (userId: string): Promise<FullGamificationData> => {
    const [statsRes, badgesRes, missionsRes, checkInsRes, diagnosticsRes] = await Promise.all([
      supabase.from('gamification_stats').select('*').eq('user_id', userId).maybeSingle(),
      supabase.from('badges_earned').select('badge_id').eq('user_id', userId),
      supabase.from('missions_completed').select('mission_id').eq('user_id', userId),
      supabase.from('check_ins').select('*').eq('user_id', userId).order('check_in_date', { ascending: false }).limit(30),
      supabase.from('diagnostic_results').select('*').eq('user_id', userId).order('completed_at', { ascending: false })
    ]);

    return {
      stats: statsRes.data,
      badges: badgesRes.data?.map(b => b.badge_id) || [],
      completedMissions: missionsRes.data?.map(m => m.mission_id) || [],
      checkInHistory: checkInsRes.data || [],
      diagnosticResults: diagnosticsRes.data || []
    };
  }, []);

  // Add XP to user (creates xp_history record and updates stats)
  const addXp = useCallback(async (userId: string, amount: number, source: string, description?: string) => {
    // Insert XP history
    const { error: historyError } = await supabase
      .from('xp_history')
      .insert({
        user_id: userId,
        amount,
        source,
        description: description || source
      });

    if (historyError) {
      console.error('Error adding XP history:', historyError);
      return { error: historyError };
    }

    // Update gamification_stats XP (trigger will handle coins)
    const { data: currentStats } = await supabase
      .from('gamification_stats')
      .select('xp')
      .eq('user_id', userId)
      .single();

    if (currentStats) {
      const { error: updateError } = await supabase
        .from('gamification_stats')
        .update({ xp: currentStats.xp + amount })
        .eq('user_id', userId);

      if (updateError) {
        console.error('Error updating XP:', updateError);
        return { error: updateError };
      }
    }

    return { error: null };
  }, []);

  // Complete a mission
  const completeMission = useCallback(async (userId: string, missionId: string, xpReward: number) => {
    // Check if already completed
    const { data: existing } = await supabase
      .from('missions_completed')
      .select('id')
      .eq('user_id', userId)
      .eq('mission_id', missionId)
      .maybeSingle();

    if (existing) {
      return { error: null, alreadyCompleted: true };
    }

    // Insert mission completion
    const { error: missionError } = await supabase
      .from('missions_completed')
      .insert({
        user_id: userId,
        mission_id: missionId,
        xp_earned: xpReward
      });

    if (missionError) {
      console.error('Error completing mission:', missionError);
      return { error: missionError, alreadyCompleted: false };
    }

    // Add XP
    await addXp(userId, xpReward, 'mission', `Missão completada: ${missionId}`);

    return { error: null, alreadyCompleted: false };
  }, [addXp]);

  // Add a badge
  const addBadge = useCallback(async (userId: string, badgeId: string) => {
    // Check if already earned
    const { data: existing } = await supabase
      .from('badges_earned')
      .select('id')
      .eq('user_id', userId)
      .eq('badge_id', badgeId)
      .maybeSingle();

    if (existing) {
      return { error: null, alreadyEarned: true };
    }

    const { error } = await supabase
      .from('badges_earned')
      .insert({
        user_id: userId,
        badge_id: badgeId
      });

    if (error) {
      console.error('Error adding badge:', error);
      return { error, alreadyEarned: false };
    }

    return { error: null, alreadyEarned: false };
  }, []);

  // Record a check-in (trigger handles streak and XP)
  const recordCheckIn = useCallback(async (
    userId: string,
    mood: number,
    energy: number,
    note?: string
  ) => {
    const today = new Date().toISOString().split('T')[0];

    // Check if already checked in today
    const { data: existing } = await supabase
      .from('check_ins')
      .select('id')
      .eq('user_id', userId)
      .eq('check_in_date', today)
      .maybeSingle();

    if (existing) {
      return { error: null, alreadyCheckedIn: true };
    }

    const { data: inserted, error } = await supabase
      .from('check_ins')
      .insert({
        user_id: userId,
        mood,
        energy,
        note,
        check_in_date: today
      })
      .select('id')
      .single();

    if (error) {
      console.error('Error recording check-in:', error);
      return { error, alreadyCheckedIn: false };
    }

    // Sprint 7 — Sentiment Analysis (fire-and-forget, alimenta Predictive Risk Engine)
    if (inserted?.id && note && note.trim().length >= 3) {
      supabase.functions
        .invoke('sentiment-analyze', {
          body: { check_in_id: inserted.id, text: note.trim() },
        })
        .catch((e) => console.warn('[sentiment] background analysis failed', e));
    }

    return { error: null, alreadyCheckedIn: false };
  }, []);

  // Save diagnostic result
  const saveDiagnosticResult = useCallback(async (
    userId: string,
    result: Omit<DiagnosticResult, 'id'>
  ) => {
    const { error } = await supabase
      .from('diagnostic_results')
      .insert({
        user_id: userId,
        survey_id: result.surveyId,
        scores: result.scores as unknown as Json,
        overall_score: result.overallScore,
        answers: result.answers as unknown as Json,
        time_spent: result.timeSpent
      });

    if (error) {
      console.error('Error saving diagnostic:', error);
      return { error };
    }

    // Add XP for completing diagnostic (COPSOQ gives more XP due to length)
    const xpAmount = result.surveyId === 'copsoq-iii' ? 600 : 400;
    const description = result.surveyId === 'copsoq-iii' 
      ? 'Avaliação COPSOQ II completada' 
      : 'Diagnóstico PERMA completado';
    await addXp(userId, xpAmount, 'diagnostic', description);

    return { error: null };
  }, [addXp]);

  // Get refreshed stats
  const refreshStats = useCallback(async (userId: string) => {
    const { data, error } = await supabase
      .from('gamification_stats')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (error) {
      console.error('Error refreshing stats:', error);
      return null;
    }

    return data;
  }, []);

  return useMemo(() => ({
    fetchGamificationData,
    addXp,
    completeMission,
    addBadge,
    recordCheckIn,
    saveDiagnosticResult,
    refreshStats
  }), [fetchGamificationData, addXp, completeMission, addBadge, recordCheckIn, saveDiagnosticResult, refreshStats]);
};
