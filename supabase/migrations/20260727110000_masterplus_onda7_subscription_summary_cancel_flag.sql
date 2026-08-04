-- ═══════════════════════════════════════════════════════════════════
-- Plano Master Plus, Onda 7 · Mission Control precisa saber se um
-- cancelamento já foi agendado (request_subscription_cancellation,
-- Onda 5E) pra sinalizar como risco/pendência — get_subscription_summary
-- nunca devolvia cancel_at_period_end, só usava a coluna internamente.
-- Aditivo: mesma assinatura, só mais uma chave no jsonb (nenhum
-- consumidor existente quebra por ganhar uma chave nova).
-- ═══════════════════════════════════════════════════════════════════

CREATE OR REPLACE FUNCTION public.get_subscription_summary(p_school_id text)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_sub record; v_features jsonb;
  v_caller_school text; v_effective text;
BEGIN
  v_caller_school := public.get_user_school_id(auth.uid());
  IF NOT (
    public.is_admin(auth.uid())
    OR (v_caller_school IS NOT NULL AND p_school_id = v_caller_school)
  ) THEN
    RETURN jsonb_build_object('plan', 'free', 'status', 'not_allowed', 'features', '{}'::jsonb);
  END IF;

  SELECT * INTO v_sub FROM public.subscriptions WHERE school_id = p_school_id;
  IF NOT FOUND THEN RETURN jsonb_build_object('plan','free','status','trial','features','{}'::jsonb); END IF;

  v_effective := public.compute_effective_subscription_status(v_sub.status, v_sub.plan, v_sub.trial_ends_at, v_sub.current_period_end);
  SELECT jsonb_object_agg(feature_key, jsonb_build_object('enabled',enabled,'limit',limit_value)) INTO v_features FROM public.plan_features WHERE plan = v_sub.plan;
  RETURN jsonb_build_object('plan', v_sub.plan, 'status', v_effective, 'seats_used', v_sub.seats_used, 'seats_included', v_sub.seats_included,
    'trial_ends_at', v_sub.trial_ends_at, 'current_period_end', v_sub.current_period_end, 'contract_type', v_sub.contract_type,
    'cancel_at_period_end', v_sub.cancel_at_period_end, 'features', COALESCE(v_features, '{}'::jsonb));
END; $$;
GRANT EXECUTE ON FUNCTION public.get_subscription_summary(text) TO authenticated;
