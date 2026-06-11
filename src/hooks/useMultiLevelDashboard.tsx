import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useSupabaseAuth } from '@/hooks/useAuth';

export interface ClassStats {
  total_members: number;
  avg_xp: number;
  total_checkins: number;
  avg_mood: number;
  avg_energy: number;
  total_missions: number;
  total_practices: number;
}

export interface SchoolStats {
  total_members: number;
  total_teams: number;
  total_xp: number;
  avg_mood: number;
  avg_energy: number;
  total_missions: number;
  total_practices: number;
  certification_level: string;
}

export interface NetworkStats {
  total_schools: number;
  total_teams: number;
  total_users: number;
  total_xp: number;
  avg_mood: number;
  total_missions: number;
  total_practices: number;
}

export interface PermaAverage {
  factor: string;
  avg_score: number;
  respondents: number;
}

export function useClassDashboard(classId?: string) {
  return useQuery({
    queryKey: ['class-dashboard', classId],
    queryFn: async () => {
      if (!classId) return null;
      const { data, error } = await supabase.rpc('get_class_dashboard_stats', { p_class_id: classId });
      if (error) throw error;
      return ((data as unknown as ClassStats[])?.[0] ?? null);
    },
    enabled: !!classId,
    staleTime: 60_000,
  });
}

export function useSchoolDashboard(schoolId?: string) {
  return useQuery({
    queryKey: ['school-dashboard', schoolId],
    queryFn: async () => {
      if (!schoolId) return null;
      const { data, error } = await supabase.rpc('get_school_dashboard_stats', { p_school_id: schoolId });
      if (error) throw error;
      return ((data as unknown as SchoolStats[])?.[0] ?? null);
    },
    enabled: !!schoolId,
    staleTime: 60_000,
  });
}

export function useNetworkDashboard() {
  return useQuery({
    queryKey: ['network-dashboard'],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('get_network_dashboard_stats');
      if (error) throw error;
      return ((data as unknown as NetworkStats[])?.[0] ?? null);
    },
    staleTime: 60_000,
  });
}

export function useSchoolPerma(schoolId?: string) {
  return useQuery({
    queryKey: ['school-perma', schoolId],
    queryFn: async () => {
      if (!schoolId) return [];
      const { data, error } = await supabase.rpc('get_school_perma_averages', { p_school_id: schoolId });
      if (error) throw error;
      return (data || []) as PermaAverage[];
    },
    enabled: !!schoolId,
    staleTime: 60_000,
  });
}

// Get top teams ranked by collective XP
export function useTeamRanking(schoolId?: string) {
  return useQuery({
    queryKey: ['team-ranking', schoolId],
    queryFn: async () => {
      let query = supabase
        .from('class_teams')
        .select('id, name, class_id, school_id, collective_xp, level, ambassador_module')
        .order('collective_xp', { ascending: false })
        .limit(20);
      if (schoolId) query = query.eq('school_id', schoolId);
      const { data, error } = await query;
      if (error) throw error;
      return data || [];
    },
    staleTime: 60_000,
  });
}

// Get school nodes ranked
export function useSchoolRanking() {
  return useQuery({
    queryKey: ['school-ranking'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('school_nodes')
        .select('*')
        .order('total_xp', { ascending: false })
        .limit(20);
      if (error) throw error;
      return data || [];
    },
    staleTime: 60_000,
  });
}
