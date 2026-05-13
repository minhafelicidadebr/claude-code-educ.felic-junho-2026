-- RPC: Benchmark anônimo cross-escola para NR-1
-- Retorna percentil da escola vs rede (mínimo 5 escolas para anonimato)
CREATE OR REPLACE FUNCTION public.nr1_benchmark_anonymous(_school_id text)
RETURNS TABLE (
  own_score        numeric,
  network_p25      numeric,
  network_p50      numeric,
  network_p75      numeric,
  network_min      numeric,
  network_max      numeric,
  network_avg      numeric,
  percentile_rank  numeric,
  n_schools        integer,
  computed_at      date,
  anonymized       boolean
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _latest_date date;
  _own         numeric;
  _n           integer;
  _p25         numeric;
  _p50         numeric;
  _p75         numeric;
  _min         numeric;
  _max         numeric;
  _avg         numeric;
  _rank        numeric;
BEGIN
  -- Latest computed_at across the network
  SELECT MAX(computed_at) INTO _latest_date FROM public.school_health_scores;

  IF _latest_date IS NULL THEN
    RETURN;
  END IF;

  -- Own score on latest date
  SELECT score INTO _own
  FROM public.school_health_scores
  WHERE school_id = _school_id AND computed_at = _latest_date
  LIMIT 1;

  -- Network sample size
  SELECT COUNT(DISTINCT school_id) INTO _n
  FROM public.school_health_scores
  WHERE computed_at = _latest_date;

  -- Anonymity gate: N≥5
  IF _n < 5 THEN
    RETURN QUERY SELECT
      COALESCE(_own, 0)::numeric, 0::numeric, 0::numeric, 0::numeric,
      0::numeric, 0::numeric, 0::numeric, 0::numeric,
      _n, _latest_date, false;
    RETURN;
  END IF;

  SELECT
    percentile_cont(0.25) WITHIN GROUP (ORDER BY score),
    percentile_cont(0.50) WITHIN GROUP (ORDER BY score),
    percentile_cont(0.75) WITHIN GROUP (ORDER BY score),
    MIN(score), MAX(score), AVG(score)
  INTO _p25, _p50, _p75, _min, _max, _avg
  FROM public.school_health_scores
  WHERE computed_at = _latest_date;

  -- Percentile rank of own school
  IF _own IS NOT NULL THEN
    SELECT (COUNT(*) FILTER (WHERE score <= _own)::numeric / NULLIF(_n,0)::numeric) * 100
    INTO _rank
    FROM public.school_health_scores
    WHERE computed_at = _latest_date;
  ELSE
    _rank := NULL;
  END IF;

  RETURN QUERY SELECT
    COALESCE(_own, 0)::numeric,
    _p25, _p50, _p75, _min, _max, _avg,
    COALESCE(_rank, 0)::numeric,
    _n, _latest_date, true;
END;
$$;

GRANT EXECUTE ON FUNCTION public.nr1_benchmark_anonymous(text) TO authenticated;