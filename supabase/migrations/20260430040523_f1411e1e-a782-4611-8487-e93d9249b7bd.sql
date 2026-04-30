-- ============================================================
-- FASE A.2 — RPC agregada COPSOQ com guarda N≥5 server-side
-- Não altera RLS de diagnostic_results. Apenas adiciona uma
-- camada SECURITY DEFINER que aplica célula mínima no servidor
-- e expõe somente leituras agregadas para gestor_escolar/admin_rede.
-- ============================================================

CREATE OR REPLACE FUNCTION public.get_copsoq_aggregated_scores(
  p_school_id text,
  p_min_n integer DEFAULT 5
)
RETURNS TABLE (
  factor text,
  avg_score numeric,
  min_score numeric,
  max_score numeric,
  std_dev numeric,
  respondents bigint,
  risk_level text,
  meets_min_n boolean
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  -- Authorization: only school managers and network admins can read aggregates.
  IF NOT (
    public.has_role(auth.uid(), 'gestor_escolar'::app_role)
    OR public.has_role(auth.uid(), 'admin_rede'::app_role)
  ) THEN
    RAISE EXCEPTION 'unauthorized: requires gestor_escolar or admin_rede role';
  END IF;

  -- Defensive bounds for N (LGPD-aligned, never below 5)
  IF p_min_n IS NULL OR p_min_n < 5 THEN
    p_min_n := 5;
  END IF;

  RETURN QUERY
  WITH raw AS (
    SELECT
      f.key                              AS factor,
      (f.value)::numeric                 AS score,
      dr.user_id                         AS user_id
    FROM public.diagnostic_results dr
    JOIN public.profiles p ON p.user_id = dr.user_id
    CROSS JOIN LATERAL jsonb_each_text(dr.scores) f
    WHERE p.school_id = p_school_id
      AND dr.survey_id IN ('copsoq', 'copsoq2', 'copsoq-ii')
      AND f.value ~ '^-?[0-9]+(\.[0-9]+)?$'
  ),
  agg AS (
    SELECT
      r.factor,
      ROUND(AVG(r.score)::numeric, 2)                AS avg_score,
      ROUND(MIN(r.score)::numeric, 2)                AS min_score,
      ROUND(MAX(r.score)::numeric, 2)                AS max_score,
      ROUND(COALESCE(STDDEV(r.score), 0)::numeric, 2) AS std_dev,
      COUNT(DISTINCT r.user_id)::bigint              AS respondents
    FROM raw r
    GROUP BY r.factor
  )
  SELECT
    a.factor,
    -- Guard: if respondents < min_n, NULL the score columns to prevent
    -- any possibility of small-cell reidentification.
    CASE WHEN a.respondents >= p_min_n THEN a.avg_score END,
    CASE WHEN a.respondents >= p_min_n THEN a.min_score END,
    CASE WHEN a.respondents >= p_min_n THEN a.max_score END,
    CASE WHEN a.respondents >= p_min_n THEN a.std_dev END,
    a.respondents,
    CASE
      WHEN a.respondents < p_min_n THEN 'insufficient_n'
      WHEN a.avg_score >= 70 THEN 'high'
      WHEN a.avg_score >= 50 THEN 'medium'
      ELSE 'low'
    END AS risk_level,
    (a.respondents >= p_min_n) AS meets_min_n
  FROM agg a
  ORDER BY a.factor;
END;
$$;

COMMENT ON FUNCTION public.get_copsoq_aggregated_scores(text, integer)
  IS 'NR-1 / Fase A.2: returns COPSOQ II aggregated scores per factor, server-side enforcing N>=5 (LGPD). Replaces direct client-side reads of diagnostic_results.';

-- Restrict execute to authenticated only; authorization happens inside the function.
REVOKE ALL ON FUNCTION public.get_copsoq_aggregated_scores(text, integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_copsoq_aggregated_scores(text, integer) TO authenticated;
