
-- ============================================
-- SPRINT 7: EMBAIXADORIAS SYSTEM
-- Content production tracking for ambassador teams
-- ============================================

-- Create embaixadoria_content table for team-produced content
CREATE TABLE IF NOT EXISTS public.embaixadoria_content (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id uuid NOT NULL REFERENCES public.class_teams(id) ON DELETE CASCADE,
  season_id uuid REFERENCES public.seasons(id),
  module_id text NOT NULL, -- P, E, R, M, A, V
  
  -- Content details
  content_type text NOT NULL DEFAULT 'guide', -- guide, challenge, video_script, infographic, quiz
  title text NOT NULL,
  description text,
  content_body text, -- Main content (markdown)
  
  -- Status workflow
  status text NOT NULL DEFAULT 'draft', -- draft, submitted, approved, published
  
  -- Authorship
  created_by uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  
  -- Review
  reviewed_by uuid,
  reviewed_at timestamptz,
  review_notes text,
  
  -- Publishing
  published_at timestamptz,
  xp_awarded integer DEFAULT 0,
  
  -- Metrics
  views_count integer DEFAULT 0,
  likes_count integer DEFAULT 0
);

-- Enable RLS
ALTER TABLE public.embaixadoria_content ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Team members can create content"
  ON public.embaixadoria_content
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.class_team_members
      WHERE team_id = embaixadoria_content.team_id
      AND user_id = auth.uid()
    )
  );

CREATE POLICY "Team members can update own team content"
  ON public.embaixadoria_content
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.class_team_members
      WHERE team_id = embaixadoria_content.team_id
      AND user_id = auth.uid()
    )
    OR has_role(auth.uid(), 'professor_mentor')
    OR has_role(auth.uid(), 'gestor_escolar')
    OR is_admin(auth.uid())
  );

CREATE POLICY "Anyone can view published content"
  ON public.embaixadoria_content
  FOR SELECT
  TO authenticated
  USING (
    status = 'published'
    OR EXISTS (
      SELECT 1 FROM public.class_team_members
      WHERE team_id = embaixadoria_content.team_id
      AND user_id = auth.uid()
    )
    OR has_role(auth.uid(), 'professor_mentor')
    OR has_role(auth.uid(), 'gestor_escolar')
    OR is_admin(auth.uid())
  );

-- Trigger for updated_at
CREATE TRIGGER update_embaixadoria_content_updated_at
  BEFORE UPDATE ON public.embaixadoria_content
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Enable realtime
ALTER PUBLICATION supabase_realtime ADD TABLE public.embaixadoria_content;

-- Index for faster queries
CREATE INDEX IF NOT EXISTS idx_embaixadoria_content_team ON public.embaixadoria_content(team_id);
CREATE INDEX IF NOT EXISTS idx_embaixadoria_content_module ON public.embaixadoria_content(module_id);
CREATE INDEX IF NOT EXISTS idx_embaixadoria_content_status ON public.embaixadoria_content(status);
