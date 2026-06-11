import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useSupabaseAuth } from '@/hooks/useAuth';

interface LoginBonusResult {
  success: boolean;
  day?: number;
  xp?: number;
  coins?: number;
  gems?: number;
  loot_box?: string | null;
  error?: string;
}

interface DailyLoginBonusState {
  claimed: boolean;
  loading: boolean;
  lastResult: LoginBonusResult | null;
  claimBonus: () => Promise<LoginBonusResult | null>;
  currentDay: number;
}

const BONUS_SCHEDULE = [
  { day: 1, xp: 30, coins: 5, label: 'Bom dia!' },
  { day: 2, xp: 50, coins: 8, label: 'De volta! 🌿' },
  { day: 3, xp: 75, coins: 10, label: '3 dias seguidos!' },
  { day: 4, xp: 100, coins: 15, label: 'Meio da semana 💪' },
  { day: 5, xp: 150, coins: 20, label: 'Quinta da Felicidade!' },
  { day: 6, xp: 200, coins: 30, label: 'Última reta! 🏃', loot: 'COMMON' },
  { day: 7, xp: 500, coins: 75, label: '7/7! Semana Perfeita! 🌈✨', loot: 'RARE', gems: 1 },
];

export { BONUS_SCHEDULE };

export const useDailyLoginBonus = (): DailyLoginBonusState => {
  const { user } = useSupabaseAuth();
  const [claimed, setClaimed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [lastResult, setLastResult] = useState<LoginBonusResult | null>(null);
  const [currentDay, setCurrentDay] = useState(1);

  useEffect(() => {
    if (!user) { setLoading(false); return; }

    const checkToday = async () => {
      const today = new Date().toISOString().split('T')[0];
      const { data } = await supabase
        .from('daily_login_bonus')
        .select('consecutive_day')
        .eq('user_id', user.id)
        .eq('login_date', today)
        .maybeSingle();

      if (data) {
        setClaimed(true);
        setCurrentDay(data.consecutive_day);
      } else {
        // Check yesterday to predict current day
        const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
        const { data: yesterdayData } = await supabase
          .from('daily_login_bonus')
          .select('consecutive_day')
          .eq('user_id', user.id)
          .eq('login_date', yesterday)
          .maybeSingle();
        
        setCurrentDay(yesterdayData ? Math.min(yesterdayData.consecutive_day + 1, 7) : 1);
      }
      setLoading(false);
    };

    checkToday();
  }, [user]);

  const claimBonus = useCallback(async () => {
    if (!user || claimed) return null;
    setLoading(true);

    const { data, error } = await supabase.rpc('claim_daily_login_bonus', {
      p_user_id: user.id,
    });

    setLoading(false);

    if (error) {
      const result = { success: false, error: error.message };
      setLastResult(result);
      return result;
    }

    // RPC retorna Json — estreitamento para o contrato local na fronteira.
    const result = data as unknown as LoginBonusResult;
    if (result?.success) {
      setClaimed(true);
      setCurrentDay(result.day ?? null);
    }

    setLastResult(result);
    return result;
  }, [user, claimed]);

  return { claimed, loading, lastResult, claimBonus, currentDay };
};
