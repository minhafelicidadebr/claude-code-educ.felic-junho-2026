
-- ========================================
-- P07: Embaixadoria Engine - Full Tables
-- ========================================

-- Embaixadoria assignments (sorteio results per turma/season)
CREATE TABLE IF NOT EXISTS public.embaixadoria_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  turma_id TEXT NOT NULL,
  school_id TEXT NOT NULL,
  season_id UUID REFERENCES public.seasons(id) ON DELETE SET NULL,
  modulo_id INTEGER NOT NULL,
  assigned_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  token_used BOOLEAN DEFAULT FALSE,
  token_traded_with TEXT,
  token_trade_requested_at TIMESTAMP WITH TIME ZONE,
  status TEXT NOT NULL DEFAULT 'assigned',
  approved_at TIMESTAMP WITH TIME ZONE,
  approved_by UUID,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(turma_id, season_id)
);

ALTER TABLE public.embaixadoria_assignments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view assignments" ON public.embaixadoria_assignments
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Gestors can manage assignments" ON public.embaixadoria_assignments
  FOR ALL TO authenticated USING (
    has_role(auth.uid(), 'gestor_escolar'::app_role) OR is_admin(auth.uid())
  );

-- Embaixadoria submissions (deliverables)
CREATE TABLE IF NOT EXISTS public.embaixadoria_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assignment_id UUID REFERENCES public.embaixadoria_assignments(id) ON DELETE CASCADE NOT NULL,
  tipo_conteudo TEXT NOT NULL,
  titulo TEXT NOT NULL,
  descricao TEXT,
  arquivo_url TEXT,
  guia_url TEXT,
  desafio_titulo TEXT,
  desafio_duracao INTEGER,
  evidencias_urls JSONB DEFAULT '[]'::jsonb,
  xp_earned INTEGER DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'pending',
  reviewed_by UUID,
  reviewed_at TIMESTAMP WITH TIME ZONE,
  created_by UUID NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

ALTER TABLE public.embaixadoria_submissions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view approved submissions" ON public.embaixadoria_submissions
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Team members can create submissions" ON public.embaixadoria_submissions
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Team members can update own submissions" ON public.embaixadoria_submissions
  FOR UPDATE TO authenticated USING (
    auth.uid() = created_by OR has_role(auth.uid(), 'professor_mentor'::app_role) OR has_role(auth.uid(), 'gestor_escolar'::app_role) OR is_admin(auth.uid())
  );

-- Prova de Rede progress (non-ambassador turmas consuming content)
CREATE TABLE IF NOT EXISTS public.prova_rede_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  turma_id TEXT NOT NULL,
  user_id UUID NOT NULL,
  assignment_id UUID REFERENCES public.embaixadoria_assignments(id) ON DELETE CASCADE,
  consumed_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  pratica_executada BOOLEAN DEFAULT FALSE,
  evidencia_url TEXT,
  evidencia_notes TEXT,
  xp_earned INTEGER DEFAULT 0,
  UNIQUE(user_id, assignment_id)
);

ALTER TABLE public.prova_rede_progress ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view prova rede progress" ON public.prova_rede_progress
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Users can insert own prova rede" ON public.prova_rede_progress
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own prova rede" ON public.prova_rede_progress
  FOR UPDATE TO authenticated USING (auth.uid() = user_id);

-- ========================================
-- P05: Season Phase Progression
-- ========================================

CREATE TABLE IF NOT EXISTS public.season_phase_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id TEXT NOT NULL,
  season_id UUID REFERENCES public.seasons(id) ON DELETE CASCADE,
  current_phase TEXT NOT NULL DEFAULT 'mensurar',
  student_completion_rate NUMERIC(5,2) DEFAULT 0,
  teacher_completion_rate NUMERIC(5,2) DEFAULT 0,
  can_advance_to_educar BOOLEAN DEFAULT FALSE,
  advanced_at TIMESTAMP WITH TIME ZONE,
  advanced_by UUID,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(school_id, season_id)
);

ALTER TABLE public.season_phase_progress ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Gestors can view phase progress" ON public.season_phase_progress
  FOR SELECT TO authenticated USING (
    has_role(auth.uid(), 'gestor_escolar'::app_role) OR has_role(auth.uid(), 'professor_mentor'::app_role) OR is_admin(auth.uid())
  );

CREATE POLICY "Admins can manage phase progress" ON public.season_phase_progress
  FOR ALL TO authenticated USING (
    has_role(auth.uid(), 'gestor_escolar'::app_role) OR is_admin(auth.uid())
  );

-- Function to calculate completion rates
CREATE OR REPLACE FUNCTION public.calculate_completion_rates(p_school_id TEXT, p_season_id UUID)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_total_students BIGINT;
  v_completed_students BIGINT;
  v_total_teachers BIGINT;
  v_completed_teachers BIGINT;
  v_student_rate NUMERIC(5,2);
  v_teacher_rate NUMERIC(5,2);
  v_can_advance BOOLEAN;
BEGIN
  -- Count total students in school
  SELECT COUNT(*) INTO v_total_students
  FROM public.profiles p
  JOIN public.user_roles ur ON ur.user_id = p.user_id
  WHERE p.school_id = p_school_id AND ur.role = 'estudante';

  -- Count students who completed baseline diagnostic
  SELECT COUNT(DISTINCT dr.user_id) INTO v_completed_students
  FROM public.diagnostic_results dr
  JOIN public.profiles p ON p.user_id = dr.user_id
  WHERE p.school_id = p_school_id AND dr.survey_id IN ('perma-v', 'fib');

  -- Count total teachers
  SELECT COUNT(*) INTO v_total_teachers
  FROM public.profiles p
  JOIN public.user_roles ur ON ur.user_id = p.user_id
  WHERE p.school_id = p_school_id AND ur.role IN ('professor_mentor', 'funcionario');

  -- Count teachers who completed COPSOQ
  SELECT COUNT(DISTINCT dr.user_id) INTO v_completed_teachers
  FROM public.diagnostic_results dr
  JOIN public.profiles p ON p.user_id = dr.user_id
  WHERE p.school_id = p_school_id AND dr.survey_id = 'copsoq';

  -- Calculate rates
  v_student_rate := CASE WHEN v_total_students > 0 THEN ROUND((v_completed_students::NUMERIC / v_total_students) * 100, 2) ELSE 0 END;
  v_teacher_rate := CASE WHEN v_total_teachers > 0 THEN ROUND((v_completed_teachers::NUMERIC / v_total_teachers) * 100, 2) ELSE 0 END;
  v_can_advance := (v_student_rate >= 70 AND v_teacher_rate >= 60);

  -- Upsert
  INSERT INTO public.season_phase_progress (school_id, season_id, student_completion_rate, teacher_completion_rate, can_advance_to_educar)
  VALUES (p_school_id, p_season_id, v_student_rate, v_teacher_rate, v_can_advance)
  ON CONFLICT (school_id, season_id)
  DO UPDATE SET
    student_completion_rate = v_student_rate,
    teacher_completion_rate = v_teacher_rate,
    can_advance_to_educar = v_can_advance,
    updated_at = now();
END;
$$;
