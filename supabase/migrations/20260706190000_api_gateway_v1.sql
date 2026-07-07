-- ============= Bloco F: API Gateway pública v1 =============
-- api_keys e api_usage_log JÁ EXISTEM (Sprint 7 / AdminApiKeys.tsx) —
-- esta migration só adiciona o que falta: rate limiting real e as
-- RPCs de agregação que o gateway consome.

-- ============= api_rate_buckets (token bucket por chave) =============
CREATE TABLE public.api_rate_buckets (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  api_key_id UUID NOT NULL REFERENCES public.api_keys(id) ON DELETE CASCADE,
  window_start TIMESTAMPTZ NOT NULL,
  request_count INTEGER NOT NULL DEFAULT 0
);
GRANT ALL ON public.api_rate_buckets TO service_role;
ALTER TABLE public.api_rate_buckets ENABLE ROW LEVEL SECURITY;
-- Nenhuma policy: só a edge function (service_role) acessa.
CREATE UNIQUE INDEX idx_api_rate_buckets_key_window ON public.api_rate_buckets (api_key_id, window_start);

-- ============= get_wellbeing_index_v1 =============
-- "Privacy by Architecture" (Bloco F, regra de ouro): agregação
-- acontece AQUI, dentro do banco — dado individual nunca sai da query
-- para a edge function. Se o número de respondentes (n) for menor que
-- 8, cada dimensão vira null em vez de um número que reidentificaria
-- indivíduos numa turma pequena.
CREATE OR REPLACE FUNCTION public.get_wellbeing_index_v1(
  p_school_id text,
  p_period_start date DEFAULT (CURRENT_DATE - INTERVAL '30 days')::date,
  p_period_end date DEFAULT CURRENT_DATE
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_n integer;
  v_p numeric;
  v_e numeric;
  v_r numeric;
  v_v numeric;
BEGIN
  SELECT
    COUNT(DISTINCT c.user_id),
    AVG(c.pulse_p), AVG(c.pulse_e), AVG(c.pulse_r), AVG(c.pulse_v)
  INTO v_n, v_p, v_e, v_r, v_v
  FROM public.check_ins c
  JOIN public.profiles pr ON pr.user_id = c.user_id
  WHERE pr.school_id = p_school_id
    AND c.check_in_date BETWEEN p_period_start AND p_period_end;

  IF v_n IS NULL OR v_n < 8 THEN
    RETURN jsonb_build_object(
      'period_start', p_period_start,
      'period_end', p_period_end,
      'respondents', v_n,
      'k_anonymity_applied', true,
      'positive', null, 'engagement', null, 'relationships', null, 'vitality', null
    );
  END IF;

  RETURN jsonb_build_object(
    'period_start', p_period_start,
    'period_end', p_period_end,
    'respondents', v_n,
    'k_anonymity_applied', false,
    'positive', round(v_p, 2),
    'engagement', round(v_e, 2),
    'relationships', round(v_r, 2),
    'vitality', round(v_v, 2)
  );
END;
$$;
GRANT EXECUTE ON FUNCTION public.get_wellbeing_index_v1(text, date, date) TO service_role;

-- ============= get_nr1_summary_v1 =============
-- Resumo do inventário NR-1 por escola — contagem por status, nunca o
-- texto livre das ações (isso fica para uma chamada autenticada
-- dentro do produto, não para a API pública v1).
CREATE OR REPLACE FUNCTION public.get_nr1_summary_v1(p_school_id text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_total integer;
  v_by_status jsonb;
BEGIN
  SELECT COUNT(*) INTO v_total
  FROM public.nr1_action_plans WHERE school_id = p_school_id;

  SELECT COALESCE(jsonb_object_agg(status, cnt), '{}'::jsonb) INTO v_by_status
  FROM (
    SELECT status, COUNT(*) AS cnt
    FROM public.nr1_action_plans
    WHERE school_id = p_school_id
    GROUP BY status
  ) s;

  RETURN jsonb_build_object(
    'school_id', p_school_id,
    'total_risks', v_total,
    'by_status', v_by_status,
    'untreated', COALESCE((v_by_status->>'backlog')::int, 0)
  );
END;
$$;
GRANT EXECUTE ON FUNCTION public.get_nr1_summary_v1(text) TO service_role;
