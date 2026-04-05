-- INST-01: AI Observatory RPCs + indices
CREATE OR REPLACE FUNCTION public.get_ai_observatory_summary(p_days integer DEFAULT 7)
RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT jsonb_build_object(
    'total_interactions', COUNT(*),
    'safety_flag_count', COUNT(*) FILTER (WHERE safety_flag = true),
    'safety_flag_rate_pct', ROUND(COUNT(*) FILTER (WHERE safety_flag = true)::numeric / NULLIF(COUNT(*), 0) * 100, 2),
    'validation_pass_rate_pct', ROUND(COUNT(*) FILTER (WHERE validation_passed = true)::numeric / NULLIF(COUNT(*), 0) * 100, 2),
    'avg_response_ms', ROUND(AVG(response_time_ms)::numeric, 0),
    'p95_response_ms', ROUND(PERCENTILE_CONT(0.95) WITHIN GROUP (ORDER BY response_time_ms)::numeric, 0),
    'unique_users', COUNT(DISTINCT user_id),
    'avg_rating', ROUND((
      SELECT AVG(f.rating)::numeric
      FROM public.ai_feedback f
      JOIN public.ai_interaction_log l ON l.id = f.interaction_id
      WHERE l.created_at >= now() - (p_days || ' days')::interval
    ), 2),
    'period_days', p_days,
    'period_from', (now() - (p_days || ' days')::interval)::date
  )
  FROM public.ai_interaction_log
  WHERE created_at >= now() - (p_days || ' days')::interval;
$$;
GRANT EXECUTE ON FUNCTION public.get_ai_observatory_summary(integer) TO authenticated;

CREATE OR REPLACE FUNCTION public.get_ai_dynamics_breakdown(p_days integer DEFAULT 7)
RETURNS TABLE(
  dynamic_type text, total bigint, safety_flags bigint,
  flag_rate_pct numeric, avg_response_ms numeric,
  avg_rating numeric, validation_pass_pct numeric
)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT
    l.dynamic_type, COUNT(*),
    COUNT(*) FILTER (WHERE l.safety_flag = true),
    ROUND(COUNT(*) FILTER (WHERE l.safety_flag = true)::numeric / NULLIF(COUNT(*),0) * 100, 2),
    ROUND(AVG(l.response_time_ms)::numeric, 0),
    ROUND(AVG(f.rating)::numeric, 2),
    ROUND(COUNT(*) FILTER (WHERE l.validation_passed = true)::numeric / NULLIF(COUNT(*),0) * 100, 1)
  FROM public.ai_interaction_log l
  LEFT JOIN public.ai_feedback f ON f.interaction_id = l.id
  WHERE l.created_at >= now() - (p_days || ' days')::interval
  GROUP BY l.dynamic_type
  ORDER BY COUNT(*) DESC;
$$;
GRANT EXECUTE ON FUNCTION public.get_ai_dynamics_breakdown(integer) TO authenticated;

CREATE OR REPLACE FUNCTION public.get_ai_safety_timeline(p_days integer DEFAULT 30)
RETURNS TABLE(day_label date, total bigint, flags bigint, flag_rate numeric)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT
    created_at::date AS day_label,
    COUNT(*) AS total,
    COUNT(*) FILTER (WHERE safety_flag = true) AS flags,
    ROUND(COUNT(*) FILTER (WHERE safety_flag = true)::numeric / NULLIF(COUNT(*), 0) * 100, 2) AS flag_rate
  FROM public.ai_interaction_log
  WHERE created_at >= now() - (p_days || ' days')::interval
  GROUP BY created_at::date
  ORDER BY day_label ASC;
$$;
GRANT EXECUTE ON FUNCTION public.get_ai_safety_timeline(integer) TO authenticated;

CREATE INDEX IF NOT EXISTS idx_ai_log_created ON public.ai_interaction_log(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_ai_log_dynamic ON public.ai_interaction_log(dynamic_type, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_ai_log_safety ON public.ai_interaction_log(safety_flag, created_at DESC);

-- INST-02: Audit Log Viewer RPC + index
CREATE OR REPLACE FUNCTION public.get_audit_log_filtered(
  p_action text DEFAULT NULL, p_user_id uuid DEFAULT NULL,
  p_from date DEFAULT (CURRENT_DATE - 30), p_to date DEFAULT CURRENT_DATE,
  p_limit integer DEFAULT 50, p_offset integer DEFAULT 0
)
RETURNS TABLE(
  id uuid, user_id uuid, user_name text, action text,
  resource text, metadata jsonb, created_at timestamptz, total_count bigint
)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT al.id, al.user_id, COALESCE(p.name, 'Usuário removido'),
    al.action, al.resource, al.metadata, al.created_at,
    COUNT(*) OVER() AS total_count
  FROM public.audit_log al
  LEFT JOIN public.profiles p ON p.user_id = al.user_id
  WHERE (p_action IS NULL OR al.action = p_action)
    AND (p_user_id IS NULL OR al.user_id = p_user_id)
    AND al.created_at::date BETWEEN p_from AND p_to
  ORDER BY al.created_at DESC
  LIMIT p_limit OFFSET p_offset;
END;
$$;
GRANT EXECUTE ON FUNCTION public.get_audit_log_filtered(text,uuid,date,date,integer,integer) TO authenticated;

CREATE INDEX IF NOT EXISTS idx_audit_log_created_action ON public.audit_log(created_at DESC, action);

-- INST-03: COPSOQ School Scores RPC
CREATE OR REPLACE FUNCTION public.get_copsoq_school_scores(p_school_id text)
RETURNS TABLE(
  factor text, avg_score numeric, respondents bigint,
  risk_level text, min_score numeric, max_score numeric, std_dev numeric
)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  WITH factor_scores AS (
    SELECT
      key AS factor,
      AVG(value::text::numeric) AS avg_score,
      COUNT(*) AS respondents,
      MIN(value::text::numeric) AS min_score,
      MAX(value::text::numeric) AS max_score,
      STDDEV(value::text::numeric) AS std_dev
    FROM public.diagnostic_results dr
    JOIN public.profiles p ON p.user_id = dr.user_id,
    LATERAL jsonb_each(dr.scores)
    WHERE p.school_id = p_school_id
      AND dr.survey_id = 'copsoq-iii'
    GROUP BY key
    HAVING COUNT(*) >= 5
  )
  SELECT
    fs.factor,
    ROUND(fs.avg_score, 2),
    fs.respondents,
    CASE
      WHEN fs.avg_score < 33 THEN 'low'
      WHEN fs.avg_score < 66 THEN 'moderate'
      ELSE 'high'
    END AS risk_level,
    ROUND(fs.min_score, 2),
    ROUND(fs.max_score, 2),
    ROUND(fs.std_dev, 2)
  FROM factor_scores fs
  ORDER BY fs.avg_score DESC;
$$;
GRANT EXECUTE ON FUNCTION public.get_copsoq_school_scores(text) TO authenticated;

-- INST-05: Liga A/B Engine
ALTER TABLE public.class_teams
  ADD COLUMN IF NOT EXISTS league league_type DEFAULT 'A',
  ADD COLUMN IF NOT EXISTS league_xp_at_end integer DEFAULT 0;

CREATE TABLE IF NOT EXISTS public.league_transitions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  class_team_id uuid NOT NULL REFERENCES public.class_teams(id) ON DELETE CASCADE,
  season_id uuid NOT NULL REFERENCES public.seasons(id) ON DELETE CASCADE,
  school_id text NOT NULL,
  from_league league_type NOT NULL,
  to_league league_type NOT NULL,
  direction text NOT NULL,
  final_xp integer NOT NULL DEFAULT 0,
  final_rank integer,
  computed_at timestamptz NOT NULL DEFAULT now(),
  notified boolean NOT NULL DEFAULT false
);
ALTER TABLE public.league_transitions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Todos os autenticados leem transições"
  ON public.league_transitions FOR SELECT TO authenticated USING (true);
CREATE POLICY "Apenas admins inserem transições"
  ON public.league_transitions FOR INSERT TO authenticated
  WITH CHECK (public.is_admin(auth.uid()));
CREATE INDEX IF NOT EXISTS idx_league_transitions_season ON public.league_transitions(season_id, school_id);

CREATE OR REPLACE FUNCTION public.compute_league_season_results(p_season_id uuid)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  v_school record;
  v_team record;
  v_count_a integer;
  v_count_b integer;
  v_promote integer;
  v_relegate integer;
  v_promoted integer := 0;
  v_relegated integer := 0;
  v_msg_promo text := '🏆 Parabéns! Sua turma conquistou a Liga A esta temporada. Continuem florescendo juntos!';
  v_msg_rel text := '💪 A turma vai para a Liga B na próxima temporada. É uma nova chance de crescer! Acreditem juntos.';
BEGIN
  FOR v_school IN
    SELECT DISTINCT school_id FROM public.class_teams WHERE season_id = p_season_id
  LOOP
    v_count_a := (SELECT COUNT(*) FROM public.class_teams WHERE season_id = p_season_id AND school_id = v_school.school_id AND league = 'A');
    v_count_b := (SELECT COUNT(*) FROM public.class_teams WHERE season_id = p_season_id AND school_id = v_school.school_id AND league = 'B');
    v_promote := GREATEST(0, FLOOR(v_count_b * 0.25));
    v_relegate := GREATEST(0, FLOOR(v_count_a * 0.25));

    FOR v_team IN
      SELECT id, name, class_id, collective_xp, ROW_NUMBER() OVER (ORDER BY collective_xp DESC) AS rnk
      FROM public.class_teams
      WHERE season_id = p_season_id AND school_id = v_school.school_id AND league = 'A'
      ORDER BY collective_xp DESC
      OFFSET v_count_a - v_relegate
    LOOP
      UPDATE public.class_teams SET league = 'B', league_xp_at_end = v_team.collective_xp WHERE id = v_team.id;
      INSERT INTO public.league_transitions (class_team_id, season_id, school_id, from_league, to_league, direction, final_xp, final_rank)
      VALUES (v_team.id, p_season_id, v_school.school_id, 'A', 'B', 'relegation', v_team.collective_xp, v_team.rnk);
      INSERT INTO public.notifications (user_id, type, title, message)
      SELECT p.user_id, 'INFO', 'Liga da Turma', v_msg_rel
      FROM public.profiles p WHERE p.class_id = v_team.class_id;
      v_relegated := v_relegated + 1;
    END LOOP;

    FOR v_team IN
      SELECT id, name, class_id, collective_xp, ROW_NUMBER() OVER (ORDER BY collective_xp DESC) AS rnk
      FROM public.class_teams
      WHERE season_id = p_season_id AND school_id = v_school.school_id AND league = 'B'
      ORDER BY collective_xp DESC
      LIMIT v_promote
    LOOP
      UPDATE public.class_teams SET league = 'A', league_xp_at_end = v_team.collective_xp WHERE id = v_team.id;
      INSERT INTO public.league_transitions (class_team_id, season_id, school_id, from_league, to_league, direction, final_xp, final_rank)
      VALUES (v_team.id, p_season_id, v_school.school_id, 'B', 'A', 'promotion', v_team.collective_xp, v_team.rnk);
      INSERT INTO public.notifications (user_id, type, title, message)
      SELECT p.user_id, 'SUCCESS', 'Promoção para Liga A! 🏆', v_msg_promo
      FROM public.profiles p WHERE p.class_id = v_team.class_id;
      v_promoted := v_promoted + 1;
    END LOOP;
  END LOOP;

  RETURN jsonb_build_object('promoted', v_promoted, 'relegated', v_relegated, 'season_id', p_season_id);
END;
$$;
GRANT EXECUTE ON FUNCTION public.compute_league_season_results(uuid) TO authenticated;