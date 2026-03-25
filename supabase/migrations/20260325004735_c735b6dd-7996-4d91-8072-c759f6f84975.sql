
-- ═══ JSON_13: Evidence Engine Tables ═══

-- Storage bucket for evidence files
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'evidence-files',
  'evidence-files',
  false,
  10485760,
  ARRAY['image/jpeg','image/png','image/webp','application/pdf','audio/mpeg','audio/wav','audio/webm','video/mp4']
) ON CONFLICT (id) DO NOTHING;

-- Storage RLS policies
CREATE POLICY "Users can upload evidence" ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'evidence-files' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Users can view own evidence" ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'evidence-files' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Mentors can view all evidence" ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'evidence-files' AND (
  public.has_role(auth.uid(), 'professor_mentor') OR
  public.has_role(auth.uid(), 'gestor_escolar') OR
  public.is_admin(auth.uid())
));

-- Evidence items table
CREATE TABLE IF NOT EXISTS public.evidence_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  school_id text,
  season_id uuid REFERENCES public.seasons(id) ON DELETE SET NULL,
  scope_type text NOT NULL DEFAULT 'practice',
  scope_id text,
  evidence_type text NOT NULL DEFAULT 'text',
  title text,
  notes text,
  file_url text,
  file_name text,
  file_size integer,
  mime_type text,
  checklist_json jsonb DEFAULT '[]'::jsonb,
  status text NOT NULL DEFAULT 'draft',
  submitted_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.evidence_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can insert own evidence" ON public.evidence_items
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view own evidence" ON public.evidence_items
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Users can update own evidence" ON public.evidence_items
  FOR UPDATE TO authenticated USING (auth.uid() = user_id AND status IN ('draft', 'needs_revision'));

CREATE POLICY "Mentors can view school evidence" ON public.evidence_items
  FOR SELECT TO authenticated USING (
    public.has_role(auth.uid(), 'professor_mentor') OR
    public.has_role(auth.uid(), 'gestor_escolar') OR
    public.is_admin(auth.uid())
  );

CREATE INDEX idx_evidence_items_user ON public.evidence_items(user_id);
CREATE INDEX idx_evidence_items_scope ON public.evidence_items(scope_type, scope_id);
CREATE INDEX idx_evidence_items_status ON public.evidence_items(status);

-- Evidence reviews table
CREATE TABLE IF NOT EXISTS public.evidence_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  evidence_id uuid NOT NULL REFERENCES public.evidence_items(id) ON DELETE CASCADE,
  reviewer_id uuid NOT NULL,
  decision text NOT NULL DEFAULT 'pending',
  notes text,
  rubric_snapshot jsonb DEFAULT '{}'::jsonb,
  decided_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.evidence_reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Reviewers can insert reviews" ON public.evidence_reviews
  FOR INSERT TO authenticated WITH CHECK (
    public.has_role(auth.uid(), 'professor_mentor') OR
    public.has_role(auth.uid(), 'gestor_escolar') OR
    public.is_admin(auth.uid())
  );

CREATE POLICY "Anyone involved can view reviews" ON public.evidence_reviews
  FOR SELECT TO authenticated USING (
    reviewer_id = auth.uid() OR
    EXISTS (SELECT 1 FROM public.evidence_items ei WHERE ei.id = evidence_id AND ei.user_id = auth.uid()) OR
    public.has_role(auth.uid(), 'professor_mentor') OR
    public.has_role(auth.uid(), 'gestor_escolar') OR
    public.is_admin(auth.uid())
  );

CREATE INDEX idx_evidence_reviews_evidence ON public.evidence_reviews(evidence_id);
