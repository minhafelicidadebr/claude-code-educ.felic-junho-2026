-- ═══════════════════════════════════════════════════════════════════
-- Plano Master Plus, Onda 5 · 5D — Seats server-side + status efetivo
--
-- Achado concreto na revisão pré-Onda 5: get_school_seat_usage
-- (20260522012010) NUNCA leu subscriptions.seats_included — recalculava
-- o limite de um CASE hardcoded com números DIFERENTES dos que
-- activate_subscription_from_mp usava pra provisionar (free 25×25,
-- starter 100×150, pro 500×600, rede 2000×5000). Ou seja: o limite
-- REALMENTE PROVISIONADO na compra nunca era o limite REALMENTE
-- APLICADO no convite/importação — bug real, não hipotético. Agora lê
-- a coluna, com fallback só pro default do catálogo quando não há
-- subscription (não deveria acontecer, mas nunca um número inventado).
--
-- Também adiciona compute_effective_subscription_status: hoje uma
-- subscription 'trial' nunca expira sozinha (nada lê trial_ends_at além
-- de exibir contagem regressiva na UI) — sem scheduler/cron ainda, a
-- forma segura de fechar isso é computar o status "de verdade" a cada
-- leitura, não depender de um job que ainda não existe. Plano 'free' com
-- trial vencido continua sem restrição nova (mesmo comportamento de
-- sempre — free nunca teve trial "expira e bloqueia"); plano PAGO com
-- trial vencido some sem conversão passa a ser tratado como inativo.
-- Hoje nenhum plano pago chega a ter status='trial' por nenhum caminho
-- real (activate_subscription_from_mp sempre ativa direto) — isto é
-- preparação forward-compatible, não uma mudança de comportamento
-- observável agora.
-- ═══════════════════════════════════════════════════════════════════

CREATE OR REPLACE FUNCTION public.get_school_seat_usage(p_school_id text)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_plan text;
  v_limit integer;
  v_active integer;
  v_pending integer;
BEGIN
  SELECT plan, seats_included INTO v_plan, v_limit FROM public.subscriptions WHERE school_id = p_school_id LIMIT 1;
  IF v_limit IS NULL THEN
    SELECT seats_included_default INTO v_limit FROM public.plan_catalog_versions
      WHERE plan = 'free'::public.subscription_plan AND status = 'active'
      ORDER BY version DESC LIMIT 1;
    v_limit := COALESCE(v_limit, 50);
  END IF;
  v_plan := COALESCE(v_plan, 'free');
  SELECT COUNT(*) INTO v_active FROM public.profiles WHERE school_id = p_school_id;
  SELECT COUNT(*) INTO v_pending FROM public.invite_tokens
    WHERE school_id = p_school_id AND used_at IS NULL AND revoked_at IS NULL AND expires_at > now();
  RETURN jsonb_build_object(
    'plan', v_plan,
    'seat_limit', v_limit,
    'active_members', v_active,
    'pending_invites', v_pending,
    'available', GREATEST(v_limit - v_active - v_pending, 0)
  );
END; $$;
GRANT EXECUTE ON FUNCTION public.get_school_seat_usage(text) TO authenticated;

CREATE OR REPLACE FUNCTION public.compute_effective_subscription_status(
  p_status text, p_plan public.subscription_plan, p_trial_ends_at timestamptz, p_current_period_end timestamptz
) RETURNS text LANGUAGE sql IMMUTABLE AS $$
  SELECT CASE
    WHEN p_status = 'trial' AND p_plan <> 'free' AND p_trial_ends_at IS NOT NULL AND p_trial_ends_at < now() THEN 'expired'
    WHEN p_status = 'active' AND p_current_period_end IS NOT NULL AND p_current_period_end < now() THEN 'past_due'
    ELSE p_status
  END;
$$;

CREATE OR REPLACE FUNCTION public.check_feature_access(p_school_id text, p_feature_key text)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_plan public.subscription_plan; v_status text; v_enabled boolean; v_limit integer;
  v_caller_school text; v_sub record; v_effective text;
BEGIN
  v_caller_school := public.get_user_school_id(auth.uid());
  IF NOT (
    public.is_admin(auth.uid())
    OR (v_caller_school IS NOT NULL AND p_school_id = v_caller_school)
  ) THEN
    RETURN jsonb_build_object('allowed', false, 'error', 'not_allowed');
  END IF;

  SELECT * INTO v_sub FROM public.subscriptions WHERE school_id = p_school_id;
  IF NOT FOUND THEN RETURN jsonb_build_object('allowed', true, 'plan', 'free', 'trial', true, 'message', 'Trial gratuito ativo'); END IF;

  v_plan := v_sub.plan; v_status := v_sub.status;
  v_effective := public.compute_effective_subscription_status(v_status, v_plan, v_sub.trial_ends_at, v_sub.current_period_end);
  IF v_effective IN ('cancelled', 'suspended', 'refunded') OR (v_effective = 'expired' AND v_plan <> 'free') THEN
    RETURN jsonb_build_object('allowed', false, 'plan', v_plan, 'reason', 'subscription_inactive', 'status', v_effective);
  END IF;

  SELECT enabled, limit_value INTO v_enabled, v_limit FROM public.plan_features WHERE plan = v_plan AND feature_key = p_feature_key;
  RETURN jsonb_build_object('allowed', COALESCE(v_enabled, false), 'plan', v_plan, 'limit', v_limit, 'status', v_effective);
END; $$;
GRANT EXECUTE ON FUNCTION public.check_feature_access(text, text) TO authenticated;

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
    'trial_ends_at', v_sub.trial_ends_at, 'current_period_end', v_sub.current_period_end, 'contract_type', v_sub.contract_type, 'features', COALESCE(v_features, '{}'::jsonb));
END; $$;
GRANT EXECUTE ON FUNCTION public.get_subscription_summary(text) TO authenticated;
