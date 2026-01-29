import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useSupabaseAuth } from './useAuth';

interface LeaderboardEntry {
  rank: number;
  user_id: string;
  name: string;
  avatar_id: string | null;
  xp_earned: number;
  school_id: string | null;
  class_id: string | null;
}

interface UserRank {
  global_rank: number;
  school_rank: number | null;
  class_rank: number | null;
  xp_earned: number;
}

export const useWeeklyLeaderboard = () => {
  const { user } = useSupabaseAuth();
  
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [userRank, setUserRank] = useState<UserRank | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchLeaderboard = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch top 10 leaderboard
      const { data: leaderboardData, error: leaderboardError } = await supabase
        .rpc('get_weekly_leaderboard', { p_limit: 10 });

      if (leaderboardError) throw leaderboardError;

      setLeaderboard(leaderboardData || []);

      // Fetch user's rank if logged in
      if (user?.id) {
        const { data: rankData, error: rankError } = await supabase
          .rpc('get_user_weekly_rank', { p_user_id: user.id });

        if (rankError) throw rankError;

        if (rankData && rankData.length > 0) {
          setUserRank(rankData[0]);
        }
      }
    } catch (err) {
      console.error('Error fetching leaderboard:', err);
      setError('Erro ao carregar ranking');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaderboard();

    // Subscribe to realtime updates
    const channel = supabase
      .channel('weekly_xp_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'weekly_xp',
        },
        () => {
          fetchLeaderboard();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user?.id]);

  return {
    leaderboard,
    userRank,
    loading,
    error,
    refetch: fetchLeaderboard,
  };
};
