
-- ═══ TABELA: school_health_scores ═══
CREATE TABLE public.school_health_scores (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id       text NOT NULL,
  computed_at     date NOT NULL DEFAULT CURRENT_DATE,
  score           numeric(5,2) NOT NULL DEFAULT 0,
  activation_pct  numeric(5,2) DEFAULT 0,
  dau_7d          integer DEFAULT 0,
  mau             integer DEFAULT 0,
  streak_avg      numeric(5,2) DEFAULT 0,
  diagnostics_pct numeric(5,2) DEFAULT 0,
  missions_30d    integer DEFAULT 0,
  churn_risk      text DEFAULT 'low',
  risk_reasons    jsonb DEFAULT '[]'::jsonb,
  total_users     integer DEFAULT 0,
  UNIQUE(school_id, computed_at)
);
ALTER TABLE public.school_health_scores ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins leem todos health scores"
  ON public.school_health_scores FOR SELECT TO authenticated
  USING (public.is_admin(auth.uid()));
CREATE POLICY "Gestores leem proprio health score"
  ON public.school_health_scores FOR SELECT TO authenticated
  USING (school_id IN (
    SELECT school_id FROM public.profiles WHERE user_id = auth.uid()
  ));
CREATE INDEX idx_health_scores_school_date
  ON public.school_health_scores(school_id, computed_at DESC);

-- ═══ TABELA: activation_events ═══
CREATE TABLE public.activation_events (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     uuid NOT NULL,
  school_id   text,
  event_type  text NOT NULL,
  metadata    jsonb DEFAULT '{}'::jsonb,
  occurred_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.activation_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users inserem proprios eventos"
  ON public.activation_events FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admins leem todos eventos"
  ON public.activation_events FOR SELECT TO authenticated
  USING (public.is_admin(auth.uid()));
CREATE INDEX idx_activation_user_event
  ON public.activation_events(user_id, event_type);
CREATE INDEX idx_activation_school_time
  ON public.activation_events(school_id, occurred_at DESC);

-- ═══ RPC: compute_school_health_score ═══
CREATE OR REPLACE FUNCTION public.compute_school_health_score(p_school_id text)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  v_total     integer := 0;
  v_activated integer := 0;
  v_dau_7d    integer := 0;
  v_mau       integer := 0;
  v_streak    numeric := 0;
  v_diag      integer := 0;
  v_missions  integer := 0;
  v_score     numeric := 0;
  v_churn     text    := 'low';
  v_reasons   jsonb   := '[]'::jsonb;
BEGIN
  SELECT COUNT(*) INTO v_total
  FROM public.profiles WHERE school_id = p_school_id;

  IF v_total = 0 THEN
    RETURN jsonb_build_object('score',0,'churn_risk','critical','total_users',0);
  END IF;

  SELECT COUNT(DISTINCT ci.user_id) INTO v_activated
  FROM public.check_ins ci
  JOIN public.profiles p ON p.user_id = ci.user_id
  WHERE p.school_id = p_school_id;

  SELECT COUNT(DISTINCT ci.user_id) INTO v_dau_7d
  FROM public.check_ins ci
  JOIN public.profiles p ON p.user_id = ci.user_id
  WHERE p.school_id = p_school_id
    AND ci.check_in_date >= CURRENT_DATE - 7;

  SELECT COUNT(DISTINCT ci.user_id) INTO v_mau
  FROM public.check_ins ci
  JOIN public.profiles p ON p.user_id = ci.user_id
  WHERE p.school_id = p_school_id
    AND ci.check_in_date >= CURRENT_DATE - 30;

  SELECT COALESCE(AVG(gs.streak), 0) INTO v_streak
  FROM public.gamification_stats gs
  JOIN public.profiles p ON p.user_id = gs.user_id
  WHERE p.school_id = p_school_id;

  SELECT COUNT(DISTINCT dr.user_id) INTO v_diag
  FROM public.diagnostic_results dr
  JOIN public.profiles p ON p.user_id = dr.user_id
  WHERE p.school_id = p_school_id;

  SELECT COUNT(*) INTO v_missions
  FROM public.missions_completed mc
  JOIN public.profiles p ON p.user_id = mc.user_id
  WHERE p.school_id = p_school_id
    AND mc.completed_at >= now() - interval '30 days';

  v_score := (
    (LEAST(v_activated::numeric / v_total, 1) * 25) +
    (LEAST(v_dau_7d::numeric   / v_total, 1) * 25) +
    (LEAST(v_mau::numeric      / v_total, 1) * 20) +
    (LEAST(v_streak / 14, 1)                * 15) +
    (LEAST(v_diag::numeric     / v_total, 1) * 15)
  ) * 100;

  IF v_dau_7d = 0 AND v_mau > 0 THEN
    v_churn := 'critical';
    v_reasons := v_reasons || '["Zero atividade nos últimos 7 dias"]'::jsonb;
  ELSIF v_score < 20 THEN
    v_churn := 'high';
  ELSIF v_score < 40 THEN
    v_churn := 'medium';
  ELSE
    v_churn := 'low';
  END IF;

  IF v_activated::numeric / v_total < 0.3 THEN
    v_reasons := v_reasons || '["Menos de 30% dos usuários fizeram check-in"]'::jsonb;
  END IF;
  IF v_diag::numeric / v_total < 0.2 THEN
    v_reasons := v_reasons || '["Baixa adesão a diagnósticos PERMA+V"]'::jsonb;
  END IF;

  INSERT INTO public.school_health_scores (
    school_id, score, activation_pct, dau_7d, mau,
    streak_avg, diagnostics_pct, missions_30d, churn_risk, risk_reasons, total_users
  ) VALUES (
    p_school_id, ROUND(v_score, 2),
    ROUND((v_activated::numeric / v_total) * 100, 2),
    v_dau_7d, v_mau,
    ROUND(v_streak, 2),
    ROUND((v_diag::numeric / v_total) * 100, 2),
    v_missions, v_churn, v_reasons, v_total
  ) ON CONFLICT (school_id, computed_at) DO UPDATE SET
    score          = EXCLUDED.score,
    activation_pct = EXCLUDED.activation_pct,
    dau_7d         = EXCLUDED.dau_7d,
    mau            = EXCLUDED.mau,
    streak_avg     = EXCLUDED.streak_avg,
    diagnostics_pct= EXCLUDED.diagnostics_pct,
    missions_30d   = EXCLUDED.missions_30d,
    churn_risk     = EXCLUDED.churn_risk,
    risk_reasons   = EXCLUDED.risk_reasons,
    total_users    = EXCLUDED.total_users;

  RETURN jsonb_build_object(
    'score',       ROUND(v_score, 2),
    'churn_risk',  v_churn,
    'dau_7d',      v_dau_7d,
    'mau',         v_mau,
    'total_users', v_total,
    'risk_reasons', v_reasons
  );
END;
$$;
GRANT EXECUTE ON FUNCTION public.compute_school_health_score(text) TO authenticated;

-- ═══ RPC: get_network_health_scores ═══
CREATE OR REPLACE FUNCTION public.get_network_health_scores()
RETURNS TABLE(
  school_id       text,
  node_name       text,
  score           numeric,
  churn_risk      text,
  dau_7d          integer,
  mau             integer,
  total_users     integer,
  last_computed   date
)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT
    sn.school_id,
    sn.node_name,
    COALESCE(hs.score, 0)::numeric,
    COALESCE(hs.churn_risk, 'critical'),
    COALESCE(hs.dau_7d, 0),
    COALESCE(hs.mau, 0),
    COALESCE(hs.total_users, 0),
    hs.computed_at
  FROM public.school_nodes sn
  LEFT JOIN public.school_health_scores hs
    ON hs.school_id = sn.school_id
   AND hs.computed_at = (
     SELECT MAX(computed_at)
     FROM public.school_health_scores
     WHERE school_id = sn.school_id
   )
  ORDER BY COALESCE(hs.score, 0) ASC;
$$;
GRANT EXECUTE ON FUNCTION public.get_network_health_scores() TO authenticated;
