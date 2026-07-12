import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useSupabaseAuth } from '@/hooks/useAuth';

/**
 * Onda 8 · Placar COLETIVO — ranqueia turmas e escolas, nunca indivíduos.
 *
 * Resolve a contradição central apontada na avaliação independente: a landing
 * promete "SEM RANKING INDIVIDUAL" (posicionamento anti-comparação, ético para
 * bem-estar de menores) enquanto o Scoreboard exibia pódio nominal por aluno.
 *
 * - Turmas: class_teams por collective_xp (RLS já escopa à escola do usuário
 *   desde a Onda 0 — cada aluno vê o ranking das turmas da própria escola).
 * - Rede: school_nodes por total_xp (diretório público da rede).
 *
 * Nenhum user_id / nome de aluno sai daqui. O destaque "sua turma" usa só o
 * team_id do próprio usuário, sem expor os demais membros.
 */
export interface TeamEntry {
  rank: number;
  id: string;
  name: string;
  xp: number;
  level: number | null;
  kind: 'team';
}

export interface SchoolEntry {
  rank: number;
  id: string;
  name: string;
  xp: number;
  certification_level: string | null;
  kind: 'school';
}

export type CollectiveScope = 'team' | 'school';

export const useTeamLeaderboard = () => {
  const { user } = useSupabaseAuth();

  const [teamBoard, setTeamBoard] = useState<TeamEntry[]>([]);
  const [schoolBoard, setSchoolBoard] = useState<SchoolEntry[]>([]);
  const [myTeamId, setMyTeamId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchBoards = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // Turmas da escola do usuário (RLS escopa por escola) — por XP coletivo.
      const { data: teams, error: teamsErr } = await supabase
        .from('class_teams')
        .select('id, name, level, collective_xp')
        .order('collective_xp', { ascending: false })
        .limit(20);
      if (teamsErr) throw teamsErr;
      setTeamBoard(
        (teams ?? []).map((t, i) => ({
          rank: i + 1,
          id: t.id,
          name: t.name,
          xp: t.collective_xp ?? 0,
          level: t.level ?? null,
          kind: 'team' as const,
        })),
      );

      // Rede: escolas por XP total (school_nodes é o diretório público).
      const { data: schools, error: schoolsErr } = await supabase
        .from('school_nodes')
        .select('id, node_name, total_xp, certification_level')
        .order('total_xp', { ascending: false })
        .limit(20);
      if (schoolsErr) throw schoolsErr;
      setSchoolBoard(
        (schools ?? []).map((s, i) => ({
          rank: i + 1,
          id: s.id,
          name: s.node_name,
          xp: s.total_xp ?? 0,
          certification_level: s.certification_level ?? null,
          kind: 'school' as const,
        })),
      );

      // Só o team_id do próprio usuário — para destacar "sua turma".
      if (user?.id) {
        const { data: membership } = await supabase
          .from('class_team_members')
          .select('team_id')
          .eq('user_id', user.id)
          .limit(1)
          .maybeSingle();
        setMyTeamId(membership?.team_id ?? null);
      } else {
        setMyTeamId(null);
      }
    } catch (err) {
      console.error('Error fetching team leaderboard:', err);
      setError('Erro ao carregar ranking coletivo');
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    fetchBoards();

    // Realtime: XP coletivo de turma muda → recarrega.
    const channel = supabase
      .channel('class_teams_xp_changes')
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'class_teams' }, () => {
        fetchBoards();
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [fetchBoards]);

  return { teamBoard, schoolBoard, myTeamId, loading, error, refetch: fetchBoards };
};
