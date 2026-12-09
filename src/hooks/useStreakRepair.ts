import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useSupabaseAuth } from '@/hooks/useAuth';
import { untypedDb } from '@/integrations/supabase/untyped';

interface RepairResult {
  success: boolean;
  coins_spent?: number;
  streak_restored?: number;
  repairs_remaining?: number;
  error?: string;
  cost?: number;
}

export const useStreakRepair = () => {
  const { user } = useSupabaseAuth();
  const [loading, setLoading] = useState(false);

  const repairStreak = useCallback(async (): Promise<RepairResult | null> => {
    if (!user) return null;
    setLoading(true);

    const { data, error } = await untypedDb.rpc('repair_streak', {
      p_user_id: user.id,
    });

    setLoading(false);

    if (error) return { success: false, error: error.message };
    return data;
  }, [user]);

  const getRepairCost = useCallback(async (): Promise<number> => {
    if (!user) return 50;
    const currentMonth = new Date().toISOString().slice(0, 7);
    
    const { count } = await supabase
      .from('streak_repairs')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', user.id)
      .eq('month_year', currentMonth);

    return 50 + ((count || 0) * 25);
  }, [user]);

  return { repairStreak, getRepairCost, loading };
};
