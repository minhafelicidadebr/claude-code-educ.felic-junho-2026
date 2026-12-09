import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useSupabaseAuth } from '@/hooks/useAuth';
import type { Json } from '@/integrations/supabase/types';

export interface BossBattle {
  id: string;
  school_id: string;
  antagonist_id: string;
  antagonist_name: string;
  antagonist_emoji: string;
  max_hp: number;
  current_hp: number;
  starts_at: string;
  ends_at: string;
  status: string;
  winner_summary: Json | null;
}

export interface BattleHero {
  user_id: string;
  total_damage: number;
  actions_count: number;
}

type DamageAction = 'checkin' | 'mission_easy' | 'mission_medium' | 'mission_hard' | 'diagnostic_start' | 'diagnostic_complete' | 'collective_mission';

export function useBossBattle(battleId?: string) {
  const { user } = useSupabaseAuth();
  const [battle, setBattle] = useState<BossBattle | null>(null);
  const [leaderboard, setLeaderboard] = useState<BattleHero[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchLeaderboard = async (bId: string) => {
    const { data } = await supabase
      .from('boss_damage_log')
      .select('user_id, damage_dealt')
      .eq('battle_id', bId);
    if (data) {
      const grouped = data.reduce((acc: Record<string, BattleHero>, row) => {
        if (!acc[row.user_id]) acc[row.user_id] = { user_id: row.user_id, total_damage: 0, actions_count: 0 };
        acc[row.user_id].total_damage += row.damage_dealt;
        acc[row.user_id].actions_count += 1;
        return acc;
      }, {});
      setLeaderboard(Object.values(grouped).sort((a, b) => b.total_damage - a.total_damage).slice(0, 10));
    }
  };

  useEffect(() => {
    if (!battleId) {
      // Find active battle for user's school
      supabase.from('boss_battles').select('*').eq('status', 'active').order('starts_at', { ascending: false }).limit(1)
        .then(({ data }) => { if (data?.[0]) { setBattle(data[0] as BossBattle); fetchLeaderboard(data[0].id); } setIsLoading(false); });
      return;
    }

    supabase.from('boss_battles').select('*').eq('id', battleId).single()
      .then(({ data }) => { if (data) { setBattle(data as BossBattle); fetchLeaderboard(data.id); } setIsLoading(false); });

    const channel = supabase
      .channel(`boss:${battleId}`)
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'boss_battles', filter: `id=eq.${battleId}` },
        (payload) => setBattle(payload.new as BossBattle))
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'boss_damage_log', filter: `battle_id=eq.${battleId}` },
        () => fetchLeaderboard(battleId))
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [battleId]);

  const dealDamage = async (actionType: DamageAction) => {
    if (!user || !battle) return null;
    const { data } = await supabase.rpc('deal_boss_damage', {
      p_user_id: user.id, p_battle_id: battle.id, p_action_type: actionType
    });
    return data;
  };

  return { battle, leaderboard, dealDamage, isLoading };
}
