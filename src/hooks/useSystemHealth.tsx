// ============================================
// HOOK: useSystemHealth
// Observabilidade e saúde do sistema para admins
// ============================================

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface SystemHealthMetrics {
  // Database connectivity
  dbConnected: boolean;
  
  // Data counts
  totalUsers: number;
  totalCheckIns: number;
  totalMissions: number;
  totalDiagnostics: number;
  totalTeams: number;
  totalSchools: number;
  
  // Activity (last 24h)
  checkInsToday: number;
  missionsToday: number;
  newUsersToday: number;
  
  // Season status
  activeSeason: {
    name: string;
    phase: string;
    chapter: number;
  } | null;
  
  // XP flow
  totalXpAwarded: number;
  weeklyXpTotal: number;
  
  // Timestamp
  lastUpdated: Date;
}

export interface TriggerStatus {
  name: string;
  table: string;
  event: string;
  status: 'active' | 'unknown';
}

const EXPECTED_TRIGGERS: Omit<TriggerStatus, 'status'>[] = [
  { name: 'on_auth_user_created', table: 'auth.users', event: 'INSERT' },
  { name: 'on_check_in_created', table: 'check_ins', event: 'INSERT' },
  { name: 'on_check_in_badge_check', table: 'check_ins', event: 'INSERT' },
  { name: 'on_xp_track_weekly', table: 'xp_history', event: 'INSERT' },
  { name: 'on_xp_propagate_to_team', table: 'xp_history', event: 'INSERT' },
  { name: 'on_xp_update_coins', table: 'gamification_stats', event: 'UPDATE' },
  { name: 'on_mission_badge_check', table: 'missions_completed', event: 'INSERT' },
  { name: 'on_diagnostic_badge_check', table: 'diagnostic_results', event: 'INSERT' },
  { name: 'on_academy_badge_check', table: 'academy_progress', event: 'INSERT/UPDATE' },
];

export const useSystemHealth = () => {
  const [metrics, setMetrics] = useState<SystemHealthMetrics | null>(null);
  const [triggers, setTriggers] = useState<TriggerStatus[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchHealthMetrics = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const today = new Date().toISOString().split('T')[0];
      const weekStart = new Date();
      weekStart.setDate(weekStart.getDate() - weekStart.getDay() + 1);
      const weekStartStr = weekStart.toISOString().split('T')[0];

      // Parallel queries for all metrics
      const [
        profilesRes,
        checkInsRes,
        missionsRes,
        diagnosticsCountRes,
        teamsRes,
        schoolsRes,
        checkInsTodayRes,
        missionsTodayRes,
        newUsersTodayRes,
        seasonRes,
        xpTotalRes,
        weeklyXpRes,
      ] = await Promise.all([
        supabase.from('profiles').select('id', { count: 'exact', head: true }),
        supabase.from('check_ins').select('id', { count: 'exact', head: true }),
        supabase.from('missions_completed').select('id', { count: 'exact', head: true }),
        // Onda 3b: admin_rede não tem mais SELECT direto em diagnostic_results
        // (só o titular vê a própria linha) — contagem via RPC k-anon-safe.
        // A RPC ainda não consta do types.ts gerado — cast estreito, sem `any`.
        (supabase.rpc as unknown as (
          fn: string,
        ) => PromiseLike<{ data: number | null; error: { message: string } | null }>)(
          'get_platform_diagnostic_count',
        ),
        supabase.from('class_teams').select('id', { count: 'exact', head: true }),
        supabase.from('school_nodes').select('id', { count: 'exact', head: true }),
        supabase.from('check_ins').select('id', { count: 'exact', head: true }).eq('check_in_date', today),
        supabase.from('missions_completed').select('id', { count: 'exact', head: true }).gte('completed_at', today),
        supabase.from('profiles').select('id', { count: 'exact', head: true }).gte('created_at', today),
        supabase.from('seasons').select('name, phase, chapter_number').eq('is_active', true).single(),
        supabase.from('xp_history').select('amount'),
        supabase.from('weekly_xp').select('xp_earned').gte('week_start', weekStartStr),
      ]);

      // Calculate totals
      const totalXp = xpTotalRes.data?.reduce((sum, r) => sum + (r.amount || 0), 0) || 0;
      const weeklyXp = weeklyXpRes.data?.reduce((sum, r) => sum + (r.xp_earned || 0), 0) || 0;

      setMetrics({
        dbConnected: true,
        totalUsers: profilesRes.count || 0,
        totalCheckIns: checkInsRes.count || 0,
        totalMissions: missionsRes.count || 0,
        totalDiagnostics: diagnosticsCountRes.data || 0,
        totalTeams: teamsRes.count || 0,
        totalSchools: schoolsRes.count || 0,
        checkInsToday: checkInsTodayRes.count || 0,
        missionsToday: missionsTodayRes.count || 0,
        newUsersToday: newUsersTodayRes.count || 0,
        activeSeason: seasonRes.data ? {
          name: seasonRes.data.name,
          phase: seasonRes.data.phase,
          chapter: seasonRes.data.chapter_number,
        } : null,
        totalXpAwarded: totalXp,
        weeklyXpTotal: weeklyXp,
        lastUpdated: new Date(),
      });

      // Set triggers as "active" (we assume they exist after migration)
      setTriggers(EXPECTED_TRIGGERS.map(t => ({ ...t, status: 'active' as const })));

    } catch (err) {
      console.error('Error fetching system health:', err);
      setError(err as Error);
      setMetrics({
        dbConnected: false,
        totalUsers: 0,
        totalCheckIns: 0,
        totalMissions: 0,
        totalDiagnostics: 0,
        totalTeams: 0,
        totalSchools: 0,
        checkInsToday: 0,
        missionsToday: 0,
        newUsersToday: 0,
        activeSeason: null,
        totalXpAwarded: 0,
        weeklyXpTotal: 0,
        lastUpdated: new Date(),
      });
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHealthMetrics();
  }, [fetchHealthMetrics]);

  return {
    metrics,
    triggers,
    isLoading,
    error,
    refresh: fetchHealthMetrics,
  };
};
