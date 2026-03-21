import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useSupabaseAuth } from '@/hooks/useAuth';

interface ClassTeam {
  id: string;
  class_id: string;
  school_id: string;
  name: string;
  level: number;
  collective_xp: number;
  ambassador_module: string | null;
  badge_ids: string[] | null;
  season_id: string | null;
}

interface TeamMember {
  id: string;
  user_id: string;
  role: string;
  joined_at: string;
  profile?: {
    name: string;
    avatar_id: string | null;
  };
}

interface Season {
  id: string;
  name: string;
  description: string | null;
  phase: string;
  chapter_number: number;
  chapter_title: string | null;
  antagonist: string | null;
  start_date: string;
  end_date: string;
  is_active: boolean;
}

interface SchoolNode {
  id: string;
  school_id: string;
  node_name: string;
  node_motto: string | null;
  certification_level: string;
  total_xp: number;
}

export function useClassTeam() {
  const { session, user } = useSupabaseAuth();
  const userId = session?.user?.id;

  const [team, setTeam] = useState<ClassTeam | null>(null);
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [activeSeason, setActiveSeason] = useState<Season | null>(null);
  const [schoolNode, setSchoolNode] = useState<SchoolNode | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchTeamData = useCallback(async () => {
    if (!userId) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      // 1. Find user's team membership
      const { data: membership } = await supabase
        .from('class_team_members')
        .select('team_id')
        .eq('user_id', userId)
        .limit(1)
        .maybeSingle();

      if (!membership) {
        // If no team, try to find/create one based on profile class_id
        if (user?.classId) {
          const { data: existingTeam } = await supabase
            .from('class_teams')
            .select('*')
            .eq('class_id', user.classId)
            .eq('school_id', user.schoolId ?? '')
            .limit(1)
            .maybeSingle();

          if (existingTeam) {
            // Join existing team
            await supabase
              .from('class_team_members')
              .insert({ team_id: existingTeam.id, user_id: userId });
            setTeam(existingTeam as ClassTeam);
          }
        }
        setIsLoading(false);
        return;
      }

      // 2. Fetch team
      const { data: teamData } = await supabase
        .from('class_teams')
        .select('*')
        .eq('id', membership.team_id)
        .single();

      if (teamData) {
        setTeam(teamData as ClassTeam);

        // 3. Fetch members with profiles
        const { data: membersData } = await supabase
          .from('class_team_members')
          .select('*')
          .eq('team_id', teamData.id);

        if (membersData) {
          // Fetch profiles for members
          const userIds = membersData.map(m => m.user_id);
          const { data: profiles } = await supabase
            .from('profiles')
            .select('user_id, name, avatar_id')
            .in('user_id', userIds);

          const enriched = membersData.map(m => ({
            ...m,
            profile: profiles?.find(p => p.user_id === m.user_id) || undefined,
          }));
          setMembers(enriched as TeamMember[]);
        }

        // 4. Fetch school node
        if (teamData.school_id) {
          const { data: node } = await supabase
            .from('school_nodes')
            .select('*')
            .eq('school_id', teamData.school_id)
            .limit(1)
            .maybeSingle();
          if (node) setSchoolNode(node as SchoolNode);
        }
      }

      // 5. Fetch active season
      const { data: season } = await supabase
        .from('seasons')
        .select('*')
        .eq('is_active', true)
        .limit(1)
        .maybeSingle();
      if (season) setActiveSeason(season as Season);

    } catch (error) {
      console.error('Error fetching team data:', error);
    } finally {
      setIsLoading(false);
    }
  }, [userId, user?.classId, user?.schoolId]);

  useEffect(() => {
    fetchTeamData();
  }, [fetchTeamData]);

  // Listen for realtime changes on class_teams
  useEffect(() => {
    if (!team?.id) return;

    const channel = supabase
      .channel(`team-${team.id}`)
      .on('postgres_changes', {
        event: 'UPDATE',
        schema: 'public',
        table: 'class_teams',
        filter: `id=eq.${team.id}`,
      }, (payload) => {
        setTeam(payload.new as ClassTeam);
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [team?.id]);

  return {
    team,
    members,
    activeSeason,
    schoolNode,
    isLoading,
    refresh: fetchTeamData,
  };
}
