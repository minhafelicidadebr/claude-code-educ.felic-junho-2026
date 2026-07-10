-- ═══════════════════════════════════════════════════════════════════
-- ONDA 3 · K-ANONIMATO SEM EXCEÇÃO (forward-only)
-- Auditoria 2026-07-09: o caminho seguro (get_copsoq_aggregated_scores)
-- existia mas (a) filtrava survey_ids que o app NÃO grava — o app salva
-- 'copsoq-iii' (Diagnosticos.tsx:952) e as constantes definem
-- 'copsoq-ii-short/medium/long'; a RPC filtrava 'copsoq/copsoq2/copsoq-ii'
-- → retornava 0 linhas para dados reais; (b) não checava se o gestor
-- pertence à escola pedida; (c) classificava risco em escala 0-100
-- sendo os scores médias 1-5 → sempre 'low'. Além disso, o
-- PsychosocialDashboard lia diagnostic_results linha a linha no browser
-- (user_id + scores) sem piso N≥5, e useComplianceScore/fetch-bronze-facts
-- também dependiam de SELECT individual como gestor.
-- Este arquivo: corrige a RPC canônica, cria os agregados que faltavam
-- (turma, escola, distribuição, participação, ondas de staff) e então
-- REMOVE o SELECT individual de gestor em diagnostic_results.
-- ═══════════════════════════════════════════════════════════════════

-- Família COPSOQ realmente gravada + legados (usada em todas as RPCs):
--   'copsoq-iii' (Diagnosticos), 'copsoq-ii-short/medium/long' (constants),
--   'copsoq','copsoq2','copsoq-ii' (histórico/defensivo).

-- ── §0 · Helper interno de autorização de agregados ─────────────────
-- Resolve a escola efetiva do chamador. Regras:
--   admin_rede → escola pedida, ou NULL = rede inteira;
--   gestor_escolar / professor_mentor → SOMENTE a própria escola
--     (professor_mentor incluído porque /gestao-psicossocial é rota
--     GESTAO_PROF; ele só vê agregados N≥5 — nunca linhas individuais).
-- Sem GRANT: só é chamada de dentro das funções DEFINER abaixo.
CREATE OR REPLACE FUNCTION public._copsoq_aggregate_school(p_school_id text)
RETURNS text
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE v_school text;
BEGIN
  IF public.has_role(auth.uid(), 'admin_rede'::app_role) THEN
    RETURN p_school_id;  -- NULL = todas as escolas (visão de rede)
  END IF;
  IF NOT (public.has_role(auth.uid(), 'gestor_escolar'::app_role)
          OR public.has_role(auth.uid(), 'professor_mentor'::app_role)) THEN
    RAISE EXCEPTION 'unauthorized: requires gestor_escolar, professor_mentor or admin_rede';
  END IF;
  v_school := public.get_user_school_id(auth.uid());
  IF v_school IS NULL THEN
    RAISE EXCEPTION 'unauthorized: caller has no school';
  END IF;
  IF p_school_id IS NOT NULL AND p_school_id <> v_school THEN
    RAISE EXCEPTION 'unauthorized: cross-school aggregate access denied';
  END IF;
  RETURN v_school;
END $$;
REVOKE ALL ON FUNCTION public._copsoq_aggregate_school(text) FROM PUBLIC;

-- ── §1 · RPC canônica corrigida (+ filtro opcional por turma) ───────
-- DROP porque a assinatura ganha p_class_id (CREATE OR REPLACE criaria
-- um overload e deixaria a versão furada viva). Chamadas existentes por
-- argumentos nomeados {p_school_id, p_min_n} seguem funcionando.
DROP FUNCTION IF EXISTS public.get_copsoq_aggregated_scores(text, integer);

CREATE FUNCTION public.get_copsoq_aggregated_scores(
  p_school_id text,
  p_min_n integer DEFAULT 5,
  p_class_id text DEFAULT NULL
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
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE
  v_school text;
BEGIN
  v_school := public._copsoq_aggregate_school(p_school_id);
  IF p_min_n IS NULL OR p_min_n < 5 THEN p_min_n := 5; END IF;

  RETURN QUERY
  WITH raw AS (
    SELECT f.key AS factor, (f.value)::numeric AS score, dr.user_id
    FROM public.diagnostic_results dr
    JOIN public.profiles p ON p.user_id = dr.user_id
    CROSS JOIN LATERAL jsonb_each_text(dr.scores) f
    WHERE (v_school IS NULL OR p.school_id = v_school)
      AND (p_class_id IS NULL OR p.class_id = p_class_id)
      AND dr.survey_id IN ('copsoq-iii','copsoq-ii-short','copsoq-ii-medium',
                           'copsoq-ii-long','copsoq','copsoq2','copsoq-ii')
      AND f.value ~ '^-?[0-9]+(\.[0-9]+)?$'
  ),
  agg AS (
    SELECT
      r.factor,
      ROUND(AVG(r.score)::numeric, 2)                 AS avg_score,
      ROUND(MIN(r.score)::numeric, 2)                 AS min_score,
      ROUND(MAX(r.score)::numeric, 2)                 AS max_score,
      ROUND(COALESCE(STDDEV(r.score), 0)::numeric, 2) AS std_dev,
      COUNT(DISTINCT r.user_id)::bigint               AS respondents
    FROM raw r
    GROUP BY r.factor
  )
  SELECT
    a.factor,
    CASE WHEN a.respondents >= p_min_n THEN a.avg_score END,
    CASE WHEN a.respondents >= p_min_n THEN a.min_score END,
    CASE WHEN a.respondents >= p_min_n THEN a.max_score END,
    CASE WHEN a.respondents >= p_min_n THEN a.std_dev END,
    a.respondents,
    -- Risco na escala real dos scores (médias 1-5, ver copsoq-data.ts):
    -- fatores negativos (health/demands/insecurity) já são risco;
    -- os demais invertem (6 - média). Limiares de getCopsoqRiskLevel.
    CASE
      WHEN a.respondents < p_min_n THEN 'insufficient_n'
      WHEN (CASE WHEN a.factor IN ('health','demands','insecurity')
                 THEN a.avg_score ELSE 6 - a.avg_score END) <= 2.0 THEN 'low'
      WHEN (CASE WHEN a.factor IN ('health','demands','insecurity')
                 THEN a.avg_score ELSE 6 - a.avg_score END) <= 3.0 THEN 'medium'
      ELSE 'high'
    END,
    (a.respondents >= p_min_n)
  FROM agg a
  ORDER BY a.factor;
END $$;

COMMENT ON FUNCTION public.get_copsoq_aggregated_scores(text, integer, text)
  IS 'Onda 3: agregados COPSOQ por fator com N>=5 no servidor. Survey IDs corrigidos para os realmente gravados; escopo por escola do chamador; risco na escala 1-5.';
REVOKE ALL ON FUNCTION public.get_copsoq_aggregated_scores(text, integer, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_copsoq_aggregated_scores(text, integer, text) TO authenticated;

-- ── §2 · Risco médio por turma (painel "Por Turma") ─────────────────
CREATE OR REPLACE FUNCTION public.get_copsoq_risk_by_class(
  p_school_id text DEFAULT NULL,
  p_min_n integer DEFAULT 5
)
RETURNS TABLE (
  class_id text,
  respondents bigint,
  avg_risk numeric,
  meets_min_n boolean
)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE v_school text;
BEGIN
  v_school := public._copsoq_aggregate_school(p_school_id);
  IF p_min_n IS NULL OR p_min_n < 5 THEN p_min_n := 5; END IF;

  RETURN QUERY
  SELECT
    COALESCE(p.class_id, 'unknown'),
    COUNT(*)::bigint,
    CASE WHEN COUNT(DISTINCT dr.user_id) >= p_min_n
         THEN ROUND(AVG(6 - dr.overall_score)::numeric, 2) END,
    (COUNT(DISTINCT dr.user_id) >= p_min_n)
  FROM public.diagnostic_results dr
  JOIN public.profiles p ON p.user_id = dr.user_id
  WHERE (v_school IS NULL OR p.school_id = v_school)
    AND dr.survey_id IN ('copsoq-iii','copsoq-ii-short','copsoq-ii-medium',
                         'copsoq-ii-long','copsoq','copsoq2','copsoq-ii')
    AND dr.overall_score IS NOT NULL
  GROUP BY COALESCE(p.class_id, 'unknown')
  ORDER BY 3 DESC NULLS LAST;
END $$;
REVOKE ALL ON FUNCTION public.get_copsoq_risk_by_class(text, integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_copsoq_risk_by_class(text, integer) TO authenticated;

-- ── §3 · Risco médio por escola (admin: rede; gestor: própria) ──────
CREATE OR REPLACE FUNCTION public.get_copsoq_risk_by_school(
  p_min_n integer DEFAULT 5
)
RETURNS TABLE (
  school_id text,
  respondents bigint,
  avg_risk numeric,
  meets_min_n boolean
)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE v_school text;
BEGIN
  v_school := public._copsoq_aggregate_school(NULL);  -- admin → NULL (todas)
  IF p_min_n IS NULL OR p_min_n < 5 THEN p_min_n := 5; END IF;

  RETURN QUERY
  SELECT
    COALESCE(p.school_id, 'unknown'),
    COUNT(*)::bigint,
    CASE WHEN COUNT(DISTINCT dr.user_id) >= p_min_n
         THEN ROUND(AVG(6 - dr.overall_score)::numeric, 2) END,
    (COUNT(DISTINCT dr.user_id) >= p_min_n)
  FROM public.diagnostic_results dr
  JOIN public.profiles p ON p.user_id = dr.user_id
  WHERE (v_school IS NULL OR p.school_id = v_school)
    AND dr.survey_id IN ('copsoq-iii','copsoq-ii-short','copsoq-ii-medium',
                         'copsoq-ii-long','copsoq','copsoq2','copsoq-ii')
    AND dr.overall_score IS NOT NULL
  GROUP BY COALESCE(p.school_id, 'unknown')
  ORDER BY 3 DESC NULLS LAST;
END $$;
REVOKE ALL ON FUNCTION public.get_copsoq_risk_by_school(integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_copsoq_risk_by_school(integer) TO authenticated;

-- ── §4 · Distribuição de risco (bandas) + última atualização ────────
CREATE OR REPLACE FUNCTION public.get_copsoq_risk_distribution(
  p_school_id text DEFAULT NULL,
  p_class_id text DEFAULT NULL,
  p_min_n integer DEFAULT 5
)
RETURNS TABLE (
  low_count bigint,
  moderate_count bigint,
  high_count bigint,
  critical_count bigint,
  total_responses bigint,
  last_updated timestamptz,
  meets_min_n boolean
)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE v_school text;
BEGIN
  v_school := public._copsoq_aggregate_school(p_school_id);
  IF p_min_n IS NULL OR p_min_n < 5 THEN p_min_n := 5; END IF;

  RETURN QUERY
  WITH rows_ AS (
    SELECT (6 - dr.overall_score) AS risk, dr.user_id, dr.completed_at
    FROM public.diagnostic_results dr
    JOIN public.profiles p ON p.user_id = dr.user_id
    WHERE (v_school IS NULL OR p.school_id = v_school)
      AND (p_class_id IS NULL OR p.class_id = p_class_id)
      AND dr.survey_id IN ('copsoq-iii','copsoq-ii-short','copsoq-ii-medium',
                           'copsoq-ii-long','copsoq','copsoq2','copsoq-ii')
      AND dr.overall_score IS NOT NULL
  )
  SELECT
    -- Bandas de getCopsoqRiskLevel (escala risco 1-5). Contagens só são
    -- reveladas com N>=p_min_n respondentes distintos no recorte.
    CASE WHEN COUNT(DISTINCT r.user_id) >= p_min_n
         THEN COUNT(*) FILTER (WHERE r.risk <= 2.0) ELSE 0 END::bigint,
    CASE WHEN COUNT(DISTINCT r.user_id) >= p_min_n
         THEN COUNT(*) FILTER (WHERE r.risk > 2.0 AND r.risk <= 3.0) ELSE 0 END::bigint,
    CASE WHEN COUNT(DISTINCT r.user_id) >= p_min_n
         THEN COUNT(*) FILTER (WHERE r.risk > 3.0 AND r.risk <= 4.0) ELSE 0 END::bigint,
    CASE WHEN COUNT(DISTINCT r.user_id) >= p_min_n
         THEN COUNT(*) FILTER (WHERE r.risk > 4.0) ELSE 0 END::bigint,
    COUNT(*)::bigint,
    MAX(r.completed_at),
    (COUNT(DISTINCT r.user_id) >= p_min_n)
  FROM rows_ r;
END $$;
REVOKE ALL ON FUNCTION public.get_copsoq_risk_distribution(text, text, integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_copsoq_risk_distribution(text, text, integer) TO authenticated;

-- ── §5 · Participação (contadores p/ useComplianceScore) ────────────
-- Contadores de participação não expõem scores; escopo = escola do
-- chamador (admin_rede: rede inteira).
CREATE OR REPLACE FUNCTION public.get_copsoq_participation()
RETURNS TABLE (
  total_responses bigint,
  unique_respondents bigint,
  responses_90d bigint
)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE v_school text;
BEGIN
  v_school := public._copsoq_aggregate_school(NULL);

  RETURN QUERY
  SELECT
    COUNT(*)::bigint,
    COUNT(DISTINCT dr.user_id)::bigint,
    COUNT(*) FILTER (WHERE dr.completed_at >= now() - interval '90 days')::bigint
  FROM public.diagnostic_results dr
  JOIN public.profiles p ON p.user_id = dr.user_id
  WHERE (v_school IS NULL OR p.school_id = v_school)
    AND dr.survey_id IN ('copsoq-iii','copsoq-ii-short','copsoq-ii-medium',
                         'copsoq-ii-long','copsoq','copsoq2','copsoq-ii');
END $$;
REVOKE ALL ON FUNCTION public.get_copsoq_participation() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_copsoq_participation() TO authenticated;

-- ── §6 · Ondas semestrais de staff (certificação Bronze C2) ─────────
-- Substitui a leitura individual de diagnostic_results em
-- fetch-bronze-facts.fetchC2. Formato do semestre = semesterOf() do TS
-- ("2026.1"/"2026.2"). Filtro ILIKE '%copsoq%' preserva a semântica
-- original do fetchC2.
CREATE OR REPLACE FUNCTION public.get_copsoq_staff_waves(
  p_school_id text DEFAULT NULL
)
RETURNS TABLE (
  semester text,
  respondents bigint,
  survey_id text,
  last_at timestamptz
)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE v_school text;
BEGIN
  v_school := public._copsoq_aggregate_school(p_school_id);

  RETURN QUERY
  SELECT
    (EXTRACT(YEAR FROM dr.completed_at)::int)::text || '.' ||
      (CASE WHEN EXTRACT(MONTH FROM dr.completed_at) <= 6 THEN '1' ELSE '2' END),
    COUNT(DISTINCT dr.user_id)::bigint,
    MIN(dr.survey_id),
    MAX(dr.completed_at)
  FROM public.diagnostic_results dr
  JOIN public.profiles p ON p.user_id = dr.user_id
  WHERE (v_school IS NULL OR p.school_id = v_school)
    AND dr.survey_id ILIKE '%copsoq%'
    AND EXISTS (
      SELECT 1 FROM public.user_roles ur
      WHERE ur.user_id = dr.user_id
        AND ur.role IN ('professor_mentor'::app_role,
                        'funcionario'::app_role,
                        'gestor_escolar'::app_role)
    )
  GROUP BY 1
  ORDER BY 1;
END $$;
REVOKE ALL ON FUNCTION public.get_copsoq_staff_waves(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_copsoq_staff_waves(text) TO authenticated;

-- ── §7 · Fecha o SELECT individual de gestor em diagnostic_results ──
-- Com todos os consumidores de gestão migrados para as RPCs acima,
-- gestor_escolar deixa de ler linhas individuais. Permanecem:
--   "Users can view their own diagnostic results" (titular);
--   INSERT do titular; admin_rede (operador da plataforma — painéis
--   AdminHealth/Analytics; aperto adicional é candidato à Onda 3b).
DROP POLICY IF EXISTS "Gestores can view aggregate diagnostics" ON public.diagnostic_results;
CREATE POLICY "Admins can view diagnostic results"
  ON public.diagnostic_results FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin_rede'::app_role));

-- ── Verificação (staging) ───────────────────────────────────────────
-- 1. Como gestor: SELECT * FROM diagnostic_results WHERE user_id <> auth.uid() → 0 linhas.
-- 2. get_copsoq_aggregated_scores(<minha escola>) → fatores com respondents>0
--    (antes retornava vazio por survey_id errado).
-- 3. get_copsoq_aggregated_scores(<outra escola>) como gestor → exception.
-- 4. Turma com 4 respondentes: get_copsoq_risk_by_class → avg_risk NULL, meets_min_n=false.
-- 5. get_copsoq_staff_waves(<escola>) → semestres "2026.1" etc. com contagens distintas.
