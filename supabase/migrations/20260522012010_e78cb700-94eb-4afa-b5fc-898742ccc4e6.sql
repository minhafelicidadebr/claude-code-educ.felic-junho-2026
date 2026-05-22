
-- Extend invite_tokens with revocation tracking
ALTER TABLE public.invite_tokens 
  ADD COLUMN IF NOT EXISTS revoked_at timestamptz,
  ADD COLUMN IF NOT EXISTS revoked_by uuid,
  ADD COLUMN IF NOT EXISTS resend_count integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS last_sent_at timestamptz;

CREATE INDEX IF NOT EXISTS idx_invite_tokens_school_status ON public.invite_tokens(school_id, used_at, revoked_at, expires_at);

-- UPDATE policy for gestores (revoke/resend)
DROP POLICY IF EXISTS "Gestores atualizam convites" ON public.invite_tokens;
CREATE POLICY "Gestores atualizam convites" ON public.invite_tokens
  FOR UPDATE TO authenticated
  USING (school_id IN (SELECT school_id FROM public.profiles WHERE user_id = auth.uid())
         AND (public.has_role(auth.uid(),'gestor_escolar') OR public.is_admin(auth.uid())))
  WITH CHECK (school_id IN (SELECT school_id FROM public.profiles WHERE user_id = auth.uid()));

-- RPC: revoke invite
CREATE OR REPLACE FUNCTION public.revoke_invite_token(p_token_id uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_school text;
BEGIN
  SELECT school_id INTO v_school FROM public.invite_tokens WHERE id = p_token_id;
  IF v_school IS NULL THEN RETURN jsonb_build_object('success',false,'error','Convite não encontrado'); END IF;
  IF NOT (v_school IN (SELECT school_id FROM public.profiles WHERE user_id = auth.uid())
         AND (public.has_role(auth.uid(),'gestor_escolar') OR public.is_admin(auth.uid()))) THEN
    RETURN jsonb_build_object('success',false,'error','Sem permissão');
  END IF;
  UPDATE public.invite_tokens
    SET revoked_at = now(), revoked_by = auth.uid()
    WHERE id = p_token_id AND used_at IS NULL AND revoked_at IS NULL;
  RETURN jsonb_build_object('success',true);
END; $$;
GRANT EXECUTE ON FUNCTION public.revoke_invite_token(uuid) TO authenticated;

-- RPC: seat usage summary
CREATE OR REPLACE FUNCTION public.get_school_seat_usage(p_school_id text)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_plan text;
  v_limit integer;
  v_active integer;
  v_pending integer;
BEGIN
  SELECT plan INTO v_plan FROM public.subscriptions WHERE school_id = p_school_id LIMIT 1;
  v_plan := COALESCE(v_plan, 'free');
  v_limit := CASE v_plan
    WHEN 'free' THEN 25
    WHEN 'starter' THEN 150
    WHEN 'pro' THEN 600
    WHEN 'rede' THEN 5000
    ELSE 25 END;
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

-- RPC: bulk create invites with seat check
CREATE OR REPLACE FUNCTION public.bulk_create_invites(
  p_school_id text,
  p_emails text[],
  p_role text DEFAULT 'professor_mentor',
  p_note text DEFAULT NULL
)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_usage jsonb;
  v_available integer;
  v_email text;
  v_token text;
  v_created jsonb := '[]'::jsonb;
  v_skipped jsonb := '[]'::jsonb;
BEGIN
  IF NOT (p_school_id IN (SELECT school_id FROM public.profiles WHERE user_id = auth.uid())
         AND (public.has_role(auth.uid(),'gestor_escolar') OR public.is_admin(auth.uid()))) THEN
    RETURN jsonb_build_object('success',false,'error','Sem permissão');
  END IF;
  v_usage := public.get_school_seat_usage(p_school_id);
  v_available := (v_usage->>'available')::integer;
  IF array_length(p_emails,1) > v_available THEN
    RETURN jsonb_build_object('success',false,'error','Cotas insuficientes','available',v_available,'requested',array_length(p_emails,1));
  END IF;
  FOREACH v_email IN ARRAY p_emails LOOP
    v_email := lower(trim(v_email));
    CONTINUE WHEN v_email = '' OR v_email !~ '^[^@]+@[^@]+\.[^@]+$';
    -- skip if already pending for same school+email
    IF EXISTS(SELECT 1 FROM public.invite_tokens WHERE school_id = p_school_id AND lower(email) = v_email AND used_at IS NULL AND revoked_at IS NULL AND expires_at > now()) THEN
      v_skipped := v_skipped || jsonb_build_object('email', v_email, 'reason', 'já convidado');
      CONTINUE;
    END IF;
    INSERT INTO public.invite_tokens (school_id, email, role, invited_by, note, last_sent_at)
      VALUES (p_school_id, v_email, p_role, auth.uid(), p_note, now())
      RETURNING token INTO v_token;
    v_created := v_created || jsonb_build_object('email', v_email, 'token', v_token);
  END LOOP;
  RETURN jsonb_build_object('success',true,'created',v_created,'skipped',v_skipped);
END; $$;
GRANT EXECUTE ON FUNCTION public.bulk_create_invites(text,text[],text,text) TO authenticated;
