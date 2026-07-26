-- ═══════════════════════════════════════════════════════════════════
-- Plano Master Plus, Onda 5 · 5B — State machine de assinatura
--
-- Hoje subscriptions.status é texto livre sem CHECK, sem histórico de
-- transição, e activate_subscription_from_mp muda o status direto via
-- INSERT ... ON CONFLICT DO UPDATE, sem validar se a transição faz
-- sentido nem deixar rastro de por quê. Esta migration fecha isso.
--
-- Vocabulário: mantém as 4 strings já em uso no código (trial/active/
-- cancelled/suspended — grafia britânica, como já estava) em vez das
-- sugeridas no brief (trialing/canceled) — "ajustando ao modelo
-- existente" é orientação explícita do founder; trocar a grafia
-- quebraria check_feature_access, useSubscription.ts e AdminBilling.tsx
-- sem ganho nenhum. Adiciona 5 estados novos, aditivos: draft,
-- pending_payment, past_due, expired, refunded.
--
-- Segurança: transition_subscription_status NÃO tem GRANT EXECUTE pra
-- authenticated/anon — só é chamável de dentro de outra função
-- SECURITY DEFINER (ex.: activate_subscription_from_mp) ou por
-- service_role. Isto é deliberado: se qualquer usuário logado pudesse
-- chamar a RPC direto com p_origin='webhook', ele auto-promoveria a
-- própria assinatura pra 'active' de graça (p_origin é um parâmetro,
-- não pode ser a fonte de autorização). Ações administrativas (Onda
-- 5E) ganham RPCs próprias, estreitas, com is_admin()/tenant check
-- embutido, que chamam esta função com origin FIXO no código — nunca
-- repassado do cliente.
-- ═══════════════════════════════════════════════════════════════════

ALTER TABLE public.subscriptions
  ADD COLUMN IF NOT EXISTS last_webhook_event_at timestamptz;

-- Sem dado real em nenhum banco ainda (nenhuma migration deste plano foi
-- aplicada) — seguro adicionar CHECK direto, sem NOT VALID. Se este
-- repo algum dia tiver staging com valores fora da lista, validar antes
-- de aplicar (nunca às cegas).
ALTER TABLE public.subscriptions
  ADD CONSTRAINT subscriptions_status_valid CHECK (
    status IN ('draft', 'pending_payment', 'trial', 'active', 'past_due', 'suspended', 'cancelled', 'expired', 'refunded')
  );

CREATE TABLE public.subscription_transitions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  subscription_id uuid NOT NULL REFERENCES public.subscriptions(id) ON DELETE CASCADE,
  from_status text,
  to_status text NOT NULL,
  reason text,
  origin text NOT NULL CHECK (origin IN ('webhook', 'admin', 'system')),
  provider_event_ref text,
  correlation_id text,
  actor_user_id uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.subscription_transitions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins leem todas transitions" ON public.subscription_transitions
  FOR SELECT TO authenticated USING (public.is_admin(auth.uid()));
CREATE POLICY "Gestores leem transitions da propria escola" ON public.subscription_transitions
  FOR SELECT TO authenticated USING (
    EXISTS (
      SELECT 1 FROM public.subscriptions s
      WHERE s.id = subscription_transitions.subscription_id
        AND s.school_id = public.get_user_school_id(auth.uid())
    )
  );
-- Sem policy de INSERT/UPDATE/DELETE: só a RPC abaixo (SECURITY DEFINER,
-- sem GRANT a client) escreve. Histórico é append-only por construção.

CREATE INDEX IF NOT EXISTS idx_subscription_transitions_sub ON public.subscription_transitions(subscription_id, created_at DESC);

-- ── Matriz de transições válidas ─────────────────────────────────────
-- from = to é sempre válido (replay idempotente, ex.: renovação que
-- mantém 'active' mas atualiza current_period_end).
CREATE OR REPLACE FUNCTION public.is_valid_subscription_transition(p_from text, p_to text)
RETURNS boolean LANGUAGE sql IMMUTABLE AS $$
  SELECT p_from = p_to OR (p_from, p_to) IN (
    ('draft', 'pending_payment'), ('draft', 'cancelled'),
    ('pending_payment', 'trial'), ('pending_payment', 'active'),
    ('pending_payment', 'cancelled'), ('pending_payment', 'expired'),
    ('trial', 'active'), ('trial', 'expired'), ('trial', 'cancelled'), ('trial', 'suspended'),
    ('active', 'past_due'), ('active', 'suspended'), ('active', 'cancelled'), ('active', 'refunded'),
    ('past_due', 'active'), ('past_due', 'suspended'), ('past_due', 'cancelled'),
    ('suspended', 'active'), ('suspended', 'cancelled'), ('suspended', 'expired'),
    ('cancelled', 'active'), -- reativação por novo pagamento aprovado é legítima
    ('expired', 'active'), ('expired', 'cancelled')
    -- 'refunded' é terminal: sem saída — reativar depois de reembolso
    -- é uma NOVA compra, não uma transição da mesma assinatura.
  );
$$;

-- ── transition_subscription_status — único lugar que escreve status ──
CREATE OR REPLACE FUNCTION public.transition_subscription_status(
  p_subscription_id uuid,
  p_new_status text,
  p_reason text,
  p_origin text,
  p_correlation_id text DEFAULT NULL,
  p_provider_event_ref text DEFAULT NULL,
  p_provider_event_at timestamptz DEFAULT NULL
) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_sub record;
BEGIN
  IF p_origin NOT IN ('webhook', 'admin', 'system') THEN
    RETURN jsonb_build_object('ok', false, 'error', 'invalid_origin');
  END IF;

  SELECT * INTO v_sub FROM public.subscriptions WHERE id = p_subscription_id FOR UPDATE;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'error', 'subscription_not_found');
  END IF;

  IF p_origin = 'admin' AND NOT public.is_admin(auth.uid()) THEN
    RETURN jsonb_build_object('ok', false, 'error', 'not_allowed');
  END IF;

  -- Guard fora-de-ordem: evento de webhook mais antigo (ou igual) que o
  -- último já processado nunca regride o estado — só registra e sai.
  IF p_origin = 'webhook' AND p_provider_event_at IS NOT NULL
     AND v_sub.last_webhook_event_at IS NOT NULL
     AND p_provider_event_at <= v_sub.last_webhook_event_at THEN
    INSERT INTO public.subscription_transitions
      (subscription_id, from_status, to_status, reason, origin, provider_event_ref, correlation_id)
      VALUES (p_subscription_id, v_sub.status, v_sub.status,
              'rejected_out_of_order' || COALESCE(': ' || p_reason, ''), p_origin, p_provider_event_ref, p_correlation_id);
    RETURN jsonb_build_object('ok', false, 'error', 'out_of_order_event', 'current_status', v_sub.status);
  END IF;

  IF NOT public.is_valid_subscription_transition(v_sub.status, p_new_status) THEN
    INSERT INTO public.subscription_transitions
      (subscription_id, from_status, to_status, reason, origin, provider_event_ref, correlation_id)
      VALUES (p_subscription_id, v_sub.status, p_new_status,
              'rejected_invalid_transition' || COALESCE(': ' || p_reason, ''), p_origin, p_provider_event_ref, p_correlation_id);
    RETURN jsonb_build_object('ok', false, 'error', 'invalid_transition', 'from', v_sub.status, 'to', p_new_status);
  END IF;

  UPDATE public.subscriptions SET
    status = p_new_status,
    updated_at = now(),
    last_webhook_event_at = CASE WHEN p_origin = 'webhook' THEN COALESCE(p_provider_event_at, now()) ELSE last_webhook_event_at END
  WHERE id = p_subscription_id;

  INSERT INTO public.subscription_transitions
    (subscription_id, from_status, to_status, reason, origin, provider_event_ref, correlation_id, actor_user_id)
    VALUES (p_subscription_id, v_sub.status, p_new_status, p_reason, p_origin, p_provider_event_ref, p_correlation_id,
            CASE WHEN p_origin = 'admin' THEN auth.uid() ELSE NULL END);

  RETURN jsonb_build_object('ok', true, 'from', v_sub.status, 'to', p_new_status);
END; $$;
-- Sem GRANT EXECUTE a authenticated/anon — ver comentário no topo do arquivo.

-- ── activate_subscription_from_mp — reescrita pra usar a state machine
-- e o seats_quantity persistido na intent (Onda 5A) em vez do CASE
-- hardcoded que divergia de get_school_seat_usage.
CREATE OR REPLACE FUNCTION public.activate_subscription_from_mp(
  p_external_reference text,
  p_mp_payment_id text,
  p_mp_status text
) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_intent public.purchase_intents%ROWTYPE;
  v_school_id text;
  v_token text;
  v_seats int;
  v_sub_id uuid;
  v_trial_days int;
BEGIN
  SELECT * INTO v_intent FROM public.purchase_intents
    WHERE external_reference = p_external_reference FOR UPDATE;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'error', 'intent_not_found');
  END IF;

  -- idempotência (mesmo guard de antes, preservado)
  IF v_intent.status = 'paid' AND v_intent.school_id IS NOT NULL THEN
    RETURN jsonb_build_object('ok', true, 'idempotent', true,
      'school_id', v_intent.school_id, 'invite_token', v_intent.invite_token);
  END IF;

  IF p_mp_status NOT IN ('approved', 'authorized') THEN
    UPDATE public.purchase_intents
      SET status = 'failed', mp_payment_id = p_mp_payment_id,
          mp_status = p_mp_status, updated_at = now()
      WHERE id = v_intent.id;
    RETURN jsonb_build_object('ok', false, 'error', 'payment_not_approved');
  END IF;

  -- Seats provisionados = quantidade REALMENTE comprada (seats_quantity,
  -- gravado na intent pela cotação server-side em compute_purchase_quote).
  -- Fallback pro default do catálogo só pra intents antigas (pré-Onda 5,
  -- sem seats_quantity) — nunca um número inventado ad-hoc.
  v_seats := v_intent.seats_quantity;
  IF v_seats IS NULL THEN
    SELECT seats_included_default INTO v_seats FROM public.plan_catalog_versions
      WHERE plan = v_intent.plan AND status = 'active' ORDER BY version DESC LIMIT 1;
    v_seats := COALESCE(v_seats, 50);
  END IF;

  SELECT trial_days INTO v_trial_days FROM public.plan_catalog_versions
    WHERE plan = v_intent.plan AND status = 'active' ORDER BY version DESC LIMIT 1;

  -- cria a escola
  v_school_id := lower(regexp_replace(v_intent.school_name, '[^a-zA-Z0-9]', '-', 'g'))
                 || '-' || substr(gen_random_uuid()::text, 1, 6);
  INSERT INTO public.school_nodes(school_id, node_name, city, state, inep_code)
    VALUES (v_school_id, v_intent.school_name, v_intent.city, v_intent.state, v_intent.inep_code);

  -- on_school_created_provision_free (trigger existente) já insere uma
  -- subscription 'trial'/'free' pra este school_id — a atualizamos pro
  -- plano/seats realmente comprados via a state machine, nunca com um
  -- INSERT ... ON CONFLICT solto que pulava o histórico de transição.
  SELECT id INTO v_sub_id FROM public.subscriptions WHERE school_id = v_school_id;

  UPDATE public.subscriptions SET
    plan = v_intent.plan,
    seats_included = v_seats,
    current_period_start = now(),
    current_period_end = now() + interval '30 days',
    mp_payment_id = p_mp_payment_id, mp_status = p_mp_status,
    activated_at = now(), invoice_email = v_intent.admin_email
  WHERE id = v_sub_id;

  PERFORM public.transition_subscription_status(
    v_sub_id, 'active', 'Pagamento aprovado via Mercado Pago', 'webhook',
    p_external_reference, p_mp_payment_id, now()
  );

  -- gera convite do admin (gestor_escolar) — válido 30 dias
  INSERT INTO public.invite_tokens(school_id, email, role, invited_by, expires_at, note)
    VALUES (v_school_id, v_intent.admin_email, 'gestor_escolar',
            '00000000-0000-0000-0000-000000000000'::uuid,
            now() + interval '30 days',
            'Convite automático pós-pagamento MP ' || p_mp_payment_id)
    RETURNING token INTO v_token;

  UPDATE public.purchase_intents
    SET status = 'paid', paid_at = now(), mp_payment_id = p_mp_payment_id,
        mp_status = p_mp_status, school_id = v_school_id,
        invite_token = v_token, updated_at = now()
    WHERE id = v_intent.id;

  RETURN jsonb_build_object('ok', true, 'school_id', v_school_id, 'invite_token', v_token, 'seats_included', v_seats);
END $$;
