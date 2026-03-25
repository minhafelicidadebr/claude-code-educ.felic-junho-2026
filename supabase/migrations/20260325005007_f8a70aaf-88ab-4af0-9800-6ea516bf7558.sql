
-- ═══ JSON_14: Territorial Intelligence ═══
ALTER TABLE public.school_nodes ADD COLUMN IF NOT EXISTS ra_code text;
ALTER TABLE public.school_nodes ADD COLUMN IF NOT EXISTS ra_name text;
ALTER TABLE public.territory_partners ADD COLUMN IF NOT EXISTS ra_code text;
ALTER TABLE public.territory_partners ADD COLUMN IF NOT EXISTS ra_name text;

CREATE INDEX IF NOT EXISTS idx_school_nodes_ra ON public.school_nodes(ra_code);
CREATE INDEX IF NOT EXISTS idx_territory_partners_ra ON public.territory_partners(ra_code);

-- ═══ JSON_16: Community Practice ═══
CREATE TABLE IF NOT EXISTS public.practice_comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  practice_id uuid NOT NULL REFERENCES public.best_practices(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  content text NOT NULL,
  status text NOT NULL DEFAULT 'approved',
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.practice_comments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view approved comments" ON public.practice_comments FOR SELECT TO authenticated USING (status = 'approved' OR user_id = auth.uid() OR public.is_admin(auth.uid()));
CREATE POLICY "Users can create comments" ON public.practice_comments FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Moderators can update comments" ON public.practice_comments FOR UPDATE TO authenticated USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'gestor_escolar') OR public.is_admin(auth.uid()));

CREATE TABLE IF NOT EXISTS public.practice_bookmarks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  practice_id uuid NOT NULL REFERENCES public.best_practices(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(practice_id, user_id)
);
ALTER TABLE public.practice_bookmarks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own bookmarks" ON public.practice_bookmarks FOR ALL TO authenticated USING (auth.uid() = user_id);

CREATE TABLE IF NOT EXISTS public.practice_replications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  practice_id uuid NOT NULL REFERENCES public.best_practices(id) ON DELETE CASCADE,
  school_id text NOT NULL,
  replicated_by uuid NOT NULL,
  season_id uuid REFERENCES public.seasons(id),
  summary text,
  result_notes text,
  evidence_url text,
  status text NOT NULL DEFAULT 'declared',
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.practice_replications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view replications" ON public.practice_replications FOR SELECT TO authenticated USING (true);
CREATE POLICY "Users can declare replications" ON public.practice_replications FOR INSERT TO authenticated WITH CHECK (auth.uid() = replicated_by);

-- ═══ JSON_17: AI Governance ═══
CREATE TABLE IF NOT EXISTS public.ai_interaction_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  dynamic_type text NOT NULL,
  prompt_version text DEFAULT '1.0',
  pillar text,
  tool_name text,
  validation_passed boolean DEFAULT true,
  safety_flag boolean DEFAULT false,
  response_time_ms integer,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.ai_interaction_log ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can log own interactions" ON public.ai_interaction_log FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admins can view all logs" ON public.ai_interaction_log FOR SELECT TO authenticated USING (public.is_admin(auth.uid()));
CREATE POLICY "Users can view own logs" ON public.ai_interaction_log FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE TABLE IF NOT EXISTS public.ai_feedback (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  interaction_id uuid REFERENCES public.ai_interaction_log(id) ON DELETE SET NULL,
  user_id uuid NOT NULL,
  rating integer NOT NULL,
  comment text,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.ai_feedback ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can submit feedback" ON public.ai_feedback FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admins can view feedback" ON public.ai_feedback FOR SELECT TO authenticated USING (public.is_admin(auth.uid()) OR auth.uid() = user_id);
