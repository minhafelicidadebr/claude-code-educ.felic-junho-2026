
-- Practice progress tracking table
CREATE TABLE public.practice_progress (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL,
    practice_id text NOT NULL,
    module_id text NOT NULL,
    status text NOT NULL DEFAULT 'started',
    evidence_notes text,
    evidence_url text,
    xp_earned integer NOT NULL DEFAULT 0,
    started_at timestamptz NOT NULL DEFAULT now(),
    completed_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE(user_id, practice_id)
);

ALTER TABLE public.practice_progress ENABLE ROW LEVEL SECURITY;

-- Users can view their own progress
CREATE POLICY "Users can view own practice progress"
ON public.practice_progress FOR SELECT
USING (auth.uid() = user_id);

-- Users can insert their own progress
CREATE POLICY "Users can insert own practice progress"
ON public.practice_progress FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Users can update their own progress
CREATE POLICY "Users can update own practice progress"
ON public.practice_progress FOR UPDATE
USING (auth.uid() = user_id);

-- Gestores can view all for reports
CREATE POLICY "Gestores can view all practice progress"
ON public.practice_progress FOR SELECT
USING (has_role(auth.uid(), 'gestor_escolar') OR has_role(auth.uid(), 'admin_rede'));
