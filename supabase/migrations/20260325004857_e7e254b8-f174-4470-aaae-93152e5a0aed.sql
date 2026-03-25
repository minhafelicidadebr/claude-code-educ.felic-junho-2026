
-- ═══ JSON_15: Season Engine Operational ═══

-- Season tasks — persistent deliverables per phase
CREATE TABLE IF NOT EXISTS public.season_tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  season_id uuid REFERENCES public.seasons(id) ON DELETE CASCADE,
  school_id text NOT NULL,
  phase text NOT NULL DEFAULT 'mensurar',
  chapter_number integer DEFAULT 0,
  title text NOT NULL,
  description text,
  assigned_role text DEFAULT 'all',
  status text NOT NULL DEFAULT 'not_started',
  evidence_required boolean DEFAULT false,
  due_date date,
  completed_at timestamptz,
  completed_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.season_tasks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Gestors manage season tasks" ON public.season_tasks
  FOR ALL TO authenticated USING (
    public.has_role(auth.uid(), 'gestor_escolar') OR public.is_admin(auth.uid())
  );

CREATE POLICY "Teachers view season tasks" ON public.season_tasks
  FOR SELECT TO authenticated USING (
    public.has_role(auth.uid(), 'professor_mentor') OR
    public.has_role(auth.uid(), 'gestor_escolar') OR
    public.is_admin(auth.uid())
  );

CREATE INDEX idx_season_tasks_season ON public.season_tasks(season_id, school_id);
CREATE INDEX idx_season_tasks_phase ON public.season_tasks(phase, status);

-- Season checkpoints
CREATE TABLE IF NOT EXISTS public.season_checkpoints (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  season_id uuid REFERENCES public.seasons(id) ON DELETE CASCADE,
  school_id text NOT NULL,
  phase text NOT NULL,
  checkpoint_type text NOT NULL DEFAULT 'milestone',
  title text NOT NULL,
  description text,
  criteria_json jsonb DEFAULT '[]'::jsonb,
  reached boolean DEFAULT false,
  reached_at timestamptz,
  reached_by uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.season_checkpoints ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Gestors manage checkpoints" ON public.season_checkpoints
  FOR ALL TO authenticated USING (
    public.has_role(auth.uid(), 'gestor_escolar') OR public.is_admin(auth.uid())
  );

CREATE POLICY "Teachers view checkpoints" ON public.season_checkpoints
  FOR SELECT TO authenticated USING (
    public.has_role(auth.uid(), 'professor_mentor') OR
    public.has_role(auth.uid(), 'gestor_escolar') OR
    public.is_admin(auth.uid())
  );

-- Season readiness snapshots
CREATE TABLE IF NOT EXISTS public.season_readiness_snapshots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  season_id uuid REFERENCES public.seasons(id) ON DELETE CASCADE,
  school_id text NOT NULL,
  phase text NOT NULL,
  snapshot_data jsonb NOT NULL DEFAULT '{}'::jsonb,
  readiness_score numeric DEFAULT 0,
  computed_at timestamptz NOT NULL DEFAULT now(),
  computed_by uuid
);

ALTER TABLE public.season_readiness_snapshots ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Gestors manage readiness" ON public.season_readiness_snapshots
  FOR ALL TO authenticated USING (
    public.has_role(auth.uid(), 'gestor_escolar') OR public.is_admin(auth.uid())
  );

CREATE POLICY "Teachers view readiness" ON public.season_readiness_snapshots
  FOR SELECT TO authenticated USING (
    public.has_role(auth.uid(), 'professor_mentor') OR
    public.has_role(auth.uid(), 'gestor_escolar') OR
    public.is_admin(auth.uid())
  );

CREATE INDEX idx_readiness_season ON public.season_readiness_snapshots(season_id, school_id);
