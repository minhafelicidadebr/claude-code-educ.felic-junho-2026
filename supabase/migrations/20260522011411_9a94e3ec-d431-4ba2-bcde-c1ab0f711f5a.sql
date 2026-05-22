
-- 1) Estender subscriptions com campos do Mercado Pago
ALTER TABLE public.subscriptions
  ADD COLUMN IF NOT EXISTS mp_preference_id text,
  ADD COLUMN IF NOT EXISTS mp_payment_id text,
  ADD COLUMN IF NOT EXISTS mp_status text,
  ADD COLUMN IF NOT EXISTS activated_at timestamptz;

CREATE INDEX IF NOT EXISTS idx_subscriptions_mp_payment ON public.subscriptions(mp_payment_id);

-- 2) Tabela de intenção de compra (pré-cadastro)
CREATE TABLE IF NOT EXISTS public.purchase_intents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  external_reference text NOT NULL UNIQUE DEFAULT encode(gen_random_bytes(18),'hex'),
  school_name text NOT NULL,
  admin_email text NOT NULL,
  admin_name text NOT NULL,
  plan public.subscription_plan NOT NULL,
  amount_brl numeric(10,2) NOT NULL,
  city text DEFAULT 'Brasília',
  state text DEFAULT 'DF',
  inep_code text,
  mp_preference_id text,
  mp_payment_id text,
  status text NOT NULL DEFAULT 'pending', -- pending | paid | failed | expired
  paid_at timestamptz,
  school_id text REFERENCES public.school_nodes(school_id) ON DELETE SET NULL,
  invite_token text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.purchase_intents ENABLE ROW LEVEL SECURITY;

-- Admins Lovable veem tudo
CREATE POLICY "Admins leem purchase_intents"
  ON public.purchase_intents FOR SELECT TO authenticated
  USING (public.is_admin(auth.uid()));

-- Inserção pública (qualquer visitante pode iniciar compra)
CREATE POLICY "Qualquer um cria intent"
  ON public.purchase_intents FOR INSERT TO anon, authenticated
  WITH CHECK (true);

CREATE INDEX IF NOT EXISTS idx_intents_status ON public.purchase_intents(status);
CREATE INDEX IF NOT EXISTS idx_intents_email ON public.purchase_intents(admin_email);

-- 3) RPC: ativar assinatura via webhook MP (security definer)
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
BEGIN
  SELECT * INTO v_intent FROM public.purchase_intents
    WHERE external_reference = p_external_reference FOR UPDATE;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'error', 'intent_not_found');
  END IF;

  -- idempotência
  IF v_intent.status = 'paid' AND v_intent.school_id IS NOT NULL THEN
    RETURN jsonb_build_object('ok', true, 'idempotent', true,
      'school_id', v_intent.school_id, 'invite_token', v_intent.invite_token);
  END IF;

  IF p_mp_status NOT IN ('approved','authorized') THEN
    UPDATE public.purchase_intents
      SET status = 'failed', mp_payment_id = p_mp_payment_id,
          mp_status = p_mp_status, updated_at = now()
      WHERE id = v_intent.id;
    RETURN jsonb_build_object('ok', false, 'error', 'payment_not_approved');
  END IF;

  -- cria a escola
  v_school_id := lower(regexp_replace(v_intent.school_name,'[^a-zA-Z0-9]','-','g'))
                 || '-' || substr(gen_random_uuid()::text,1,6);
  INSERT INTO public.school_nodes(school_id, node_name, city, state, inep_code)
    VALUES (v_school_id, v_intent.school_name, v_intent.city, v_intent.state, v_intent.inep_code);

  v_seats := CASE v_intent.plan
    WHEN 'free' THEN 25 WHEN 'starter' THEN 100
    WHEN 'pro' THEN 500 WHEN 'rede' THEN 2000
    ELSE 50 END;

  INSERT INTO public.subscriptions(
    school_id, plan, status, current_period_start, current_period_end,
    seats_included, mp_payment_id, mp_status, activated_at, invoice_email)
  VALUES (
    v_school_id, v_intent.plan, 'active', now(), now() + interval '30 days',
    v_seats, p_mp_payment_id, p_mp_status, now(), v_intent.admin_email)
  ON CONFLICT (school_id) DO UPDATE SET
    plan = EXCLUDED.plan, status = 'active',
    current_period_end = EXCLUDED.current_period_end,
    mp_payment_id = EXCLUDED.mp_payment_id,
    mp_status = EXCLUDED.mp_status, activated_at = now();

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

  RETURN jsonb_build_object('ok', true, 'school_id', v_school_id, 'invite_token', v_token);
END $$;

-- 4) RPC: consumir invite token no signup
CREATE OR REPLACE FUNCTION public.consume_invite_token(p_token text, p_user_id uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_inv public.invite_tokens%ROWTYPE;
BEGIN
  SELECT * INTO v_inv FROM public.invite_tokens
    WHERE token = p_token AND used_at IS NULL AND expires_at > now() FOR UPDATE;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'error', 'invalid_or_expired');
  END IF;

  UPDATE public.invite_tokens SET used_at = now(), used_by = p_user_id
    WHERE id = v_inv.id;

  RETURN jsonb_build_object('ok', true,
    'school_id', v_inv.school_id, 'role', v_inv.role, 'email', v_inv.email);
END $$;

-- 5) RPC pública: buscar invite por reference (página de sucesso)
CREATE OR REPLACE FUNCTION public.get_invite_for_intent(p_reference text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v public.purchase_intents%ROWTYPE;
BEGIN
  SELECT * INTO v FROM public.purchase_intents WHERE external_reference = p_reference;
  IF NOT FOUND THEN RETURN jsonb_build_object('ok', false); END IF;
  RETURN jsonb_build_object(
    'ok', true, 'status', v.status, 'invite_token', v.invite_token,
    'school_name', v.school_name, 'admin_email', v.admin_email, 'plan', v.plan);
END $$;

GRANT EXECUTE ON FUNCTION public.get_invite_for_intent(text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.consume_invite_token(text, uuid) TO authenticated;
