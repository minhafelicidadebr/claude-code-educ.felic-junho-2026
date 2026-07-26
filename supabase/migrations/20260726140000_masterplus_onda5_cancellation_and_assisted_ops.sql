-- ═══════════════════════════════════════════════════════════════════
-- Plano Master Plus, Onda 5 · 5E — Cancelamento e operação assistida
--
-- Três RPCs estreitas, cada uma com origin FIXO no código (nunca
-- repassado do cliente) chamando transition_subscription_status
-- internamente — mesma razão de segurança do comentário em 20260726110000:
-- nunca deixar o cliente escolher a autoridade da transição.
--
-- request_subscription_cancellation: self-service do gestor da própria
-- escola. SÓ agenda (cancel_at_period_end=true) — nunca cancela na hora.
-- A UI nunca deve afirmar "cancelado" a partir desta chamada; o texto
-- correto é "cancelamento agendado para o fim do período".
--
-- admin_cancel_subscription_now: cancelamento imediato, só admin_rede,
-- com motivo obrigatório — para os casos em que o gestor pede por outro
-- canal (suporte, jurídico) e precisa ser imediato.
--
-- admin_provision_pilot: operação assistida pra ativar um piloto sem
-- passar pelo Mercado Pago (contrato externo, nota fiscal manual etc.).
-- NUNCA grava mp_payment_id nem mexe em purchase_intents — contract_type
-- vira 'assisted_manual' pra deixar claro, em toda consulta futura, que
-- esta assinatura não passou por pagamento processado pela plataforma.
-- ═══════════════════════════════════════════════════════════════════

CREATE OR REPLACE FUNCTION public.request_subscription_cancellation(
  p_school_id text,
  p_reason text
) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_caller_school text;
  v_sub record;
BEGIN
  v_caller_school := public.get_user_school_id(auth.uid());
  IF NOT (
    public.is_admin(auth.uid())
    OR (v_caller_school IS NOT NULL AND p_school_id = v_caller_school AND public.has_role(auth.uid(), 'gestor_escolar'))
  ) THEN
    RETURN jsonb_build_object('ok', false, 'error', 'not_allowed');
  END IF;

  SELECT * INTO v_sub FROM public.subscriptions WHERE school_id = p_school_id;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'error', 'subscription_not_found');
  END IF;

  IF v_sub.status IN ('cancelled', 'refunded', 'expired') THEN
    RETURN jsonb_build_object('ok', false, 'error', 'already_inactive', 'status', v_sub.status);
  END IF;

  UPDATE public.subscriptions SET cancel_at_period_end = true, updated_at = now() WHERE id = v_sub.id;

  -- Registra o PEDIDO no histórico sem mudar o status agora — o status
  -- só muda quando o período realmente terminar (job/execução manual,
  -- ver EXTERNAL_ACTIONS.md; não existe scheduler nesta sessão).
  PERFORM public.transition_subscription_status(
    v_sub.id, v_sub.status,
    'Cancelamento agendado para o fim do período (' || to_char(v_sub.current_period_end, 'YYYY-MM-DD') || '): ' || COALESCE(p_reason, 'sem motivo informado'),
    'system'
  );

  RETURN jsonb_build_object('ok', true, 'status', 'cancellation_scheduled', 'effective_at', v_sub.current_period_end);
END; $$;
GRANT EXECUTE ON FUNCTION public.request_subscription_cancellation(text, text) TO authenticated;

CREATE OR REPLACE FUNCTION public.admin_cancel_subscription_now(
  p_school_id text,
  p_reason text
) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_sub record;
  v_result jsonb;
BEGIN
  IF NOT public.is_admin(auth.uid()) THEN
    RETURN jsonb_build_object('ok', false, 'error', 'not_allowed');
  END IF;
  IF p_reason IS NULL OR trim(p_reason) = '' THEN
    RETURN jsonb_build_object('ok', false, 'error', 'reason_required');
  END IF;

  SELECT * INTO v_sub FROM public.subscriptions WHERE school_id = p_school_id;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'error', 'subscription_not_found');
  END IF;

  v_result := public.transition_subscription_status(v_sub.id, 'cancelled', p_reason, 'admin');
  IF (v_result->>'ok')::boolean THEN
    UPDATE public.subscriptions SET cancel_at_period_end = false WHERE id = v_sub.id;
  END IF;
  RETURN v_result;
END; $$;
GRANT EXECUTE ON FUNCTION public.admin_cancel_subscription_now(text, text) TO authenticated;

CREATE OR REPLACE FUNCTION public.admin_provision_pilot(
  p_school_id text,
  p_plan public.subscription_plan,
  p_seats integer,
  p_reason text
) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_sub record;
  v_result jsonb;
BEGIN
  IF NOT public.is_admin(auth.uid()) THEN
    RETURN jsonb_build_object('ok', false, 'error', 'not_allowed');
  END IF;
  IF p_reason IS NULL OR trim(p_reason) = '' THEN
    RETURN jsonb_build_object('ok', false, 'error', 'reason_required');
  END IF;
  IF p_seats IS NULL OR p_seats <= 0 THEN
    RETURN jsonb_build_object('ok', false, 'error', 'invalid_seats');
  END IF;

  SELECT * INTO v_sub FROM public.subscriptions WHERE school_id = p_school_id;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'error', 'subscription_not_found');
  END IF;

  -- NUNCA grava mp_payment_id/mp_status aqui — contract_type marca esta
  -- assinatura como fora do fluxo de pagamento processado pela
  -- plataforma, pra reconciliação nunca confundir os dois.
  UPDATE public.subscriptions SET
    plan = p_plan, seats_included = p_seats, contract_type = 'assisted_manual',
    current_period_start = now(), current_period_end = now() + interval '30 days'
  WHERE id = v_sub.id;

  v_result := public.transition_subscription_status(
    v_sub.id, 'active', 'Provisionamento assistido: ' || p_reason, 'admin'
  );
  RETURN v_result || jsonb_build_object('school_id', p_school_id, 'plan', p_plan, 'seats', p_seats);
END; $$;
GRANT EXECUTE ON FUNCTION public.admin_provision_pilot(text, public.subscription_plan, integer, text) TO authenticated;
