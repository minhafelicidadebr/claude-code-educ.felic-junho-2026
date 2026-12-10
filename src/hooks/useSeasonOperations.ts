import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSupabaseAuth } from '@/hooks/useAuth';
import { useActiveSeason } from '@/hooks/useActiveSeason';
import { toast } from 'sonner';
import { untypedDb } from '@/integrations/supabase/untyped';

interface SeasonTask {
  id: string;
  season_id: string;
  school_id: string;
  phase: string;
  chapter_number: number;
  title: string;
  description: string | null;
  assigned_role: string;
  status: string;
  evidence_required: boolean;
  due_date: string | null;
  completed_at: string | null;
  completed_by: string | null;
}

interface SeasonCheckpoint {
  id: string;
  season_id: string;
  school_id: string;
  phase: string;
  checkpoint_type: string;
  title: string;
  description: string | null;
  criteria_json: unknown[];
  reached: boolean;
  reached_at: string | null;
}

interface ReadinessSnapshot {
  readiness_score: number;
  snapshot_data: Record<string, unknown>;
  computed_at: string;
}

export function useSeasonOperations() {
  const { user } = useSupabaseAuth();
  const { season } = useActiveSeason();
  const queryClient = useQueryClient();

  const tasksQuery = useQuery({
    queryKey: ['season-tasks', season?.id, user?.schoolId],
    queryFn: async () => {
      if (!season?.id || !user?.schoolId) return [];
      const { data, error } = await untypedDb
        .from('season_tasks')
        .select('*')
        .eq('season_id', season.id)
        .eq('school_id', user.schoolId)
        .order('phase', { ascending: true })
        .order('created_at', { ascending: true });
      if (error) throw error;
      return data as SeasonTask[];
    },
    enabled: !!season?.id && !!user?.schoolId,
  });

  const checkpointsQuery = useQuery({
    queryKey: ['season-checkpoints', season?.id, user?.schoolId],
    queryFn: async () => {
      if (!season?.id || !user?.schoolId) return [];
      const { data, error } = await untypedDb
        .from('season_checkpoints')
        .select('*')
        .eq('season_id', season.id)
        .eq('school_id', user.schoolId)
        .order('phase', { ascending: true });
      if (error) throw error;
      return data as SeasonCheckpoint[];
    },
    enabled: !!season?.id && !!user?.schoolId,
  });

  const readinessQuery = useQuery({
    queryKey: ['season-readiness', season?.id, user?.schoolId],
    queryFn: async () => {
      if (!season?.id || !user?.schoolId) return null;
      const { data, error } = await untypedDb
        .from('season_readiness_snapshots')
        .select('*')
        .eq('season_id', season.id)
        .eq('school_id', user.schoolId)
        .order('computed_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      if (error) throw error;
      return data as ReadinessSnapshot | null;
    },
    enabled: !!season?.id && !!user?.schoolId,
  });

  const updateTaskStatus = useMutation({
    mutationFn: async ({ taskId, status }: { taskId: string; status: string }) => {
      const update: { status: string; updated_at: string; completed_at?: string; completed_by?: string } = { status, updated_at: new Date().toISOString() };
      if (status === 'completed') {
        update.completed_at = new Date().toISOString();
        update.completed_by = user?.id;
      }
      const { error } = await untypedDb
        .from('season_tasks')
        .update(update)
        .eq('id', taskId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['season-tasks'] });
      toast.success('Tarefa atualizada');
    },
  });

  const createTask = useMutation({
    mutationFn: async (task: { title: string; description?: string; phase: string; assignedRole?: string; dueDate?: string }) => {
      if (!season?.id || !user?.schoolId) throw new Error('Missing context');
      const { error } = await untypedDb.from('season_tasks').insert({
        season_id: season.id,
        school_id: user.schoolId,
        phase: task.phase,
        title: task.title,
        description: task.description || null,
        assigned_role: task.assignedRole || 'all',
        due_date: task.dueDate || null,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['season-tasks'] });
      toast.success('Tarefa criada');
    },
  });

  // Compute readiness based on tasks + checkpoints
  const tasks = tasksQuery.data || [];
  const checkpoints = checkpointsQuery.data || [];
  const completedTasks = tasks.filter(t => t.status === 'completed').length;
  const reachedCheckpoints = checkpoints.filter(c => c.reached).length;
  const totalItems = tasks.length + checkpoints.length;
  const computedReadiness = totalItems > 0
    ? Math.round(((completedTasks + reachedCheckpoints) / totalItems) * 100)
    : 0;

  return {
    tasks,
    checkpoints,
    readiness: readinessQuery.data,
    computedReadiness,
    isLoading: tasksQuery.isLoading,
    updateTaskStatus,
    createTask,
    season,
  };
}
