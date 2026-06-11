import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useSupabaseAuth } from './useAuth';

interface LeaderboardEntry {
  rank: number;
  user_id: string;
  name: string;
  avatar_id: string | null;
  xp_earned: number;
  school_id?: string | null;
  class_id?: string | null;
}

interface UserRank {
  global_rank: number;
  school_rank: number | null;
  class_rank: number | null;
  xp_earned: number;
}

export type LeaderboardScope = 'global' | 'school' | 'class';

export const useWeeklyLeaderboard = () => {
  const { user } = useSupabaseAuth();

  const [globalBoard, setGlobalBoard] = useState<LeaderboardEntry[]>([]);
  const [schoolBoard, setSchoolBoard] = useState<LeaderboardEntry[]>([]);
  const [classBoard, setClassBoard] = useState<LeaderboardEntry[]>([]);
  const [userRank, setUserRank] = useState<UserRank | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchLeaderboard = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // Global leaderboard
      const { data: globalData, error: globalError } = await supabase
        .rpc('get_weekly_leaderboard', { p_limit: 20 });
      if (globalError) throw globalError;
      setGlobalBoard(globalData || []);

      if (user?.id) {
        // User rank details via new RPC
        const { data: rankData, error: rankError } = await supabase
          .rpc('get_user_rank_details', { p_user_id: user.id });
        if (!rankError && rankData) {
          const r = rankData as unknown as { global_rank?: number; school_rank?: number | null; class_rank?: number | null; xp_earned?: number; school_id?: string | null; class_id?: string | null };
          setUserRank({
            global_rank: r.global_rank || 0,
            school_rank: r.school_rank || null,
            class_rank: r.class_rank || null,
            xp_earned: r.xp_earned || 0,
          });

          // School leaderboard
          if (r.school_id) {
            const { data: sData } = await supabase
              .rpc('get_school_leaderboard', { p_school_id: r.school_id, p_limit: 20 });
            setSchoolBoard(sData || []);
          }

          // Class leaderboard
          if (r.class_id) {
            const { data: cData } = await supabase
              .rpc('get_class_leaderboard', { p_class_id: r.class_id, p_limit: 20 });
            setClassBoard(cData || []);
          }
        }
      }
    } catch (err) {
      console.error('Error fetching leaderboard:', err);
      setError('Erro ao carregar ranking');
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    fetchLeaderboard();

    const channel = supabase
      .channel('weekly_xp_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'weekly_xp' }, () => {
        fetchLeaderboard();
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [fetchLeaderboard]);

  const getLeaderboard = (scope: LeaderboardScope): LeaderboardEntry[] => {
    switch (scope) {
      case 'school': return schoolBoard;
      case 'class': return classBoard;
      default: return globalBoard;
    }
  };

  return {
    leaderboard: globalBoard,
    schoolBoard,
    classBoard,
    getLeaderboard,
    userRank,
    loading,
    error,
    refetch: fetchLeaderboard,
  };
};
