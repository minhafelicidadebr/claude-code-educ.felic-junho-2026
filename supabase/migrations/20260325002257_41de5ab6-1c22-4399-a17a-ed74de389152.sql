
-- 1A. Tabela certification_awards
CREATE TABLE IF NOT EXISTS public.certification_awards (
  id          uuid    PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id   text    NOT NULL,
  season_id   uuid    REFERENCES public.seasons(id) ON DELETE SET NULL,
  level       text    NOT NULL CHECK (level IN ('bronze', 'prata', 'ouro')),
  score       numeric NOT NULL DEFAULT 0,
  criteria_snapshot jsonb NOT NULL DEFAULT '{}',
  metrics_snapshot  jsonb NOT NULL DEFAULT '{}',
  awarded_by  uuid    NOT NULL,
  awarded_at  timestamptz NOT NULL DEFAULT now(),
  ceremony_date date  NULL
);

ALTER TABLE public.certification_awards ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Gestores e admins leem awards da propria escola"
  ON public.certification_awards FOR SELECT TO authenticated
  USING (
    school_id IN (
      SELECT school_id FROM public.profiles WHERE user_id = auth.uid()
    ) OR is_admin(auth.uid())
  );

CREATE POLICY "Gestores e admins inserem awards"
  ON public.certification_awards FOR INSERT TO authenticated
  WITH CHECK (
    (has_role(auth.uid(), 'gestor_escolar'::app_role) AND school_id IN (
      SELECT school_id FROM public.profiles WHERE user_id = auth.uid()
    )) OR is_admin(auth.uid())
  );

CREATE INDEX idx_cert_awards_school ON public.certification_awards(school_id);
CREATE INDEX idx_cert_awards_season ON public.certification_awards(season_id);

-- 1B. RPC: compute_school_cert_snapshot
CREATE OR REPLACE FUNCTION public.compute_school_cert_snapshot(
  p_school_id text,
  p_season_id uuid
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_total_students    bigint := 0;
  v_diag_students     bigint := 0;
  v_total_teachers    bigint := 0;
  v_diag_teachers     bigint := 0;
  v_ods_validated     bigint := 0;
  v_ods_distinct      bigint := 0;
  v_emb_active        boolean := false;
  v_total_xp          bigint := 0;
  v_avg_mood          numeric := 0;
  v_total_missions    bigint := 0;
  v_total_practices   bigint := 0;
BEGIN
  SELECT COUNT(*) INTO v_total_students
  FROM public.profiles p
  JOIN public.user_roles ur ON ur.user_id = p.user_id
  WHERE p.school_id = p_school_id AND ur.role = 'estudante';

  SELECT COUNT(DISTINCT dr.user_id) INTO v_diag_students
  FROM public.diagnostic_results dr
  JOIN public.profiles p ON p.user_id = dr.user_id
  WHERE p.school_id = p_school_id
    AND dr.survey_id IN ('perma-v', 'perma', 'fib');

  SELECT COUNT(*) INTO v_total_teachers
  FROM public.profiles p
  JOIN public.user_roles ur ON ur.user_id = p.user_id
  WHERE p.school_id = p_school_id AND ur.role IN ('professor_mentor', 'funcionario');

  SELECT COUNT(DISTINCT dr.user_id) INTO v_diag_teachers
  FROM public.diagnostic_results dr
  JOIN public.profiles p ON p.user_id = dr.user_id
  WHERE p.school_id = p_school_id
    AND dr.survey_id IN ('copsoq', 'perma');

  SELECT COUNT(*), COUNT(DISTINCT ods_primary)
  INTO v_ods_validated, v_ods_distinct
  FROM public.ods_projects
  WHERE school_id = p_school_id
    AND season_id = p_season_id
    AND status = 'validated';

  SELECT EXISTS(
    SELECT 1 FROM public.embaixadoria_assignments ea
    WHERE ea.school_id = p_school_id
      AND ea.season_id = p_season_id
      AND ea.status = 'approved'
  ) INTO v_emb_active;

  SELECT COALESCE(total_xp, 0), COALESCE(avg_mood, 0), COALESCE(total_missions, 0), COALESCE(total_practices, 0)
  INTO v_total_xp, v_avg_mood, v_total_missions, v_total_practices
  FROM public.get_school_dashboard_stats(p_school_id);

  RETURN jsonb_build_object(
    'student_diag_rate',
    CASE WHEN v_total_students > 0
      THEN ROUND((v_diag_students::numeric / v_total_students) * 100, 1)
      ELSE 0 END,
    'teacher_diag_rate',
    CASE WHEN v_total_teachers > 0
      THEN ROUND((v_diag_teachers::numeric / v_total_teachers) * 100, 1)
      ELSE 0 END,
    'ods_validated',    v_ods_validated,
    'ods_distinct',     v_ods_distinct,
    'embaixadoria_active', v_emb_active,
    'total_xp',        v_total_xp,
    'avg_mood',        v_avg_mood,
    'total_missions',  v_total_missions,
    'total_practices', v_total_practices
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.compute_school_cert_snapshot(text, uuid) TO authenticated;
