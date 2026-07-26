-- ═══════════════════════════════════════════════════════════════════
-- Plano Master Plus, Onda 4 · Onboarding institucional
--
-- §1: onboarding_state + onboarding_events — fonte server-side de
--     verdade do progresso institucional. Substitui a UI atual, que
--     hoje só navega entre steps locais sem persistir nada (SetupEscola
--     .tsx: "Concluir Setup" no passo 4 é decorativo — toast + navigate,
--     zero escrita). Tenant-scoped (PK = school_id), auditável
--     (onboarding_events é append-only), idempotente (cada step só é
--     marcado uma vez — chamadas repetidas são no-op), resiliente a
--     reload (UI sempre lê o estado real do banco, nunca localStorage).
--
-- §2: ACHADO DE SEGURANÇA — nem a policy de INSERT em invite_tokens nem
--     bulk_create_invites restringem qual `role` pode ser concedido.
--     Um gestor_escolar comum podia convidar alguém com role='admin_rede'
--     — a pessoa convidada, ao resgatar o token via redeem_invite_token,
--     viraria admin da PLATAFORMA inteira (não só da escola do gestor).
--     Corrigido: gestor_escolar só pode convidar para roles de escola
--     (nunca admin_rede); só admin_rede pode conceder admin_rede.
--
-- §3: redeem_invite_token tinha uma race condition que consume_invite_
--     token (Onda 0, mesmo repo) já não tinha — SELECT sem FOR UPDATE
--     permite, em teoria, duas requisições concorrentes resgatarem o
--     mesmo token antes de qualquer uma commitar o UPDATE. Corrigido com
--     FOR UPDATE, mesmo padrão do irmão já hardened.
--
-- Nenhuma migration anterior é editada (imutáveis); tudo aqui é aditivo.
-- Não aplicada em nenhum banco — não existe staging (EXTERNAL_ACTIONS.md).
-- ═══════════════════════════════════════════════════════════════════

-- ── §1a · onboarding_state ────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.onboarding_state (
  school_id text PRIMARY KEY REFERENCES public.school_nodes(school_id) ON DELETE CASCADE,
  identity_configured_at timestamptz,
  admin_linked_at timestamptz,
  members_added_at timestamptz,
  first_unit_created_at timestamptz,
  first_campaign_configured_at timestamptz,
  first_campaign_published_at timestamptz,
  completed_at timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.onboarding_state ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Escola le proprio onboarding_state" ON public.onboarding_state
  FOR SELECT TO authenticated
  USING (
    school_id IN (SELECT school_id FROM public.profiles WHERE user_id = auth.uid())
    OR public.is_admin(auth.uid())
  );
-- Sem policy de INSERT/UPDATE/DELETE para authenticated — só a RPC
-- SECURITY DEFINER abaixo escreve aqui. Client nunca marca step como
-- concluído diretamente (isso seria "mostrar concluído sem confirmação
-- server-side" via um caminho lateral).

-- ── §1b · onboarding_events — trilha auditável, append-only ────────
CREATE TABLE IF NOT EXISTS public.onboarding_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id text NOT NULL REFERENCES public.school_nodes(school_id) ON DELETE CASCADE,
  step text NOT NULL,
  actor_user_id uuid,
  already_done boolean NOT NULL DEFAULT false,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.onboarding_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Escola le proprios onboarding_events" ON public.onboarding_events
  FOR SELECT TO authenticated
  USING (
    school_id IN (SELECT school_id FROM public.profiles WHERE user_id = auth.uid())
    OR public.is_admin(auth.uid())
  );
-- Mesma regra: sem INSERT direto do client, só via RPC.

CREATE INDEX IF NOT EXISTS idx_onboarding_events_school ON public.onboarding_events(school_id, created_at DESC);

-- ── §1c · advance_onboarding_step — idempotente, tenant-scoped ─────
-- p_step é uma das 6 chaves fixas abaixo. Chamar de novo um step já
-- concluído é NO-OP (idempotência real) — não sobrescreve o timestamp
-- original nem duplica o "concluído".
CREATE OR REPLACE FUNCTION public.advance_onboarding_step(p_school_id text, p_step text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_caller_school text;
  v_already boolean := false;
  v_col text;
BEGIN
  IF auth.uid() IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'auth_required');
  END IF;

  v_caller_school := public.get_user_school_id(auth.uid());
  IF NOT (public.is_admin(auth.uid()) OR (v_caller_school IS NOT NULL AND v_caller_school = p_school_id)) THEN
    RETURN jsonb_build_object('success', false, 'error', 'not_allowed');
  END IF;

  v_col := CASE p_step
    WHEN 'identity_configured' THEN 'identity_configured_at'
    WHEN 'admin_linked' THEN 'admin_linked_at'
    WHEN 'members_added' THEN 'members_added_at'
    WHEN 'first_unit_created' THEN 'first_unit_created_at'
    WHEN 'first_campaign_configured' THEN 'first_campaign_configured_at'
    WHEN 'first_campaign_published' THEN 'first_campaign_published_at'
    ELSE NULL
  END;
  IF v_col IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'invalid_step');
  END IF;

  INSERT INTO public.onboarding_state (school_id) VALUES (p_school_id)
    ON CONFLICT (school_id) DO NOTHING;

  EXECUTE format(
    'SELECT %I IS NOT NULL FROM public.onboarding_state WHERE school_id = $1', v_col
  ) INTO v_already USING p_school_id;

  IF NOT v_already THEN
    EXECUTE format(
      'UPDATE public.onboarding_state SET %I = now(), updated_at = now() WHERE school_id = $1', v_col
    ) USING p_school_id;
  END IF;

  INSERT INTO public.onboarding_events (school_id, step, actor_user_id, already_done)
    VALUES (p_school_id, p_step, auth.uid(), v_already);

  RETURN jsonb_build_object('success', true, 'step', p_step, 'already_done', v_already);
END; $$;
GRANT EXECUTE ON FUNCTION public.advance_onboarding_step(text, text) TO authenticated;

-- ── §1d · get_onboarding_progress — snapshot completo + próxima ação ─
-- "Elegibilidade de primeiro resultado" é COMPUTADA (checa dado real de
-- check_ins), nunca uma flag que alguém marca manualmente — é isso que
-- garante "nunca mostrar concluído antes da confirmação server-side"
-- também para esse passo específico.
CREATE OR REPLACE FUNCTION public.get_onboarding_progress(p_school_id text)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_caller_school text;
  v_state record;
  v_response_count integer;
  v_first_result_eligible boolean;
  v_next_action text;
BEGIN
  v_caller_school := public.get_user_school_id(auth.uid());
  IF NOT (public.is_admin(auth.uid()) OR (v_caller_school IS NOT NULL AND v_caller_school = p_school_id)) THEN
    RETURN jsonb_build_object('error', 'not_allowed');
  END IF;

  SELECT * INTO v_state FROM public.onboarding_state WHERE school_id = p_school_id;

  SELECT COUNT(DISTINCT ci.user_id) INTO v_response_count
    FROM public.check_ins ci
    JOIN public.profiles p ON p.user_id = ci.user_id
    WHERE p.school_id = p_school_id;
  -- k-anon: só "elegível" com >= 5 respondentes distintos, mesmo clamp do resto do produto.
  v_first_result_eligible := COALESCE(v_response_count, 0) >= 5;

  v_next_action := CASE
    WHEN v_state IS NULL OR v_state.identity_configured_at IS NULL THEN 'configurar_identidade'
    WHEN v_state.admin_linked_at IS NULL THEN 'vincular_administrador'
    WHEN v_state.members_added_at IS NULL THEN 'importar_ou_convidar_membros'
    WHEN v_state.first_unit_created_at IS NULL THEN 'criar_primeira_turma'
    WHEN v_state.first_campaign_configured_at IS NULL THEN 'configurar_primeira_campanha'
    WHEN v_state.first_campaign_published_at IS NULL THEN 'publicar_primeira_campanha'
    WHEN NOT v_first_result_eligible THEN 'aguardar_respostas'
    ELSE 'concluido'
  END;

  RETURN jsonb_build_object(
    'school_id', p_school_id,
    'identity_configured', v_state.identity_configured_at IS NOT NULL,
    'admin_linked', v_state.admin_linked_at IS NOT NULL,
    'members_added', v_state.members_added_at IS NOT NULL,
    'first_unit_created', v_state.first_unit_created_at IS NOT NULL,
    'first_campaign_configured', v_state.first_campaign_configured_at IS NOT NULL,
    'first_campaign_published', v_state.first_campaign_published_at IS NOT NULL,
    'first_result_eligible', v_first_result_eligible,
    'response_count', COALESCE(v_response_count, 0),
    'completed', v_next_action = 'concluido',
    'next_action', v_next_action
  );
END; $$;
GRANT EXECUTE ON FUNCTION public.get_onboarding_progress(text) TO authenticated;

-- ── §2 · invite_tokens: role concedido nunca pode ser admin_rede
--        a não ser que o CRIADOR do convite já seja admin_rede ────────
DROP POLICY IF EXISTS "Gestores criam convites" ON public.invite_tokens;
CREATE POLICY "Gestores criam convites" ON public.invite_tokens
  FOR INSERT TO authenticated
  WITH CHECK (
    school_id IN (SELECT school_id FROM public.profiles WHERE user_id = auth.uid())
    AND (
      public.is_admin(auth.uid())
      OR (public.has_role(auth.uid(), 'gestor_escolar') AND role <> 'admin_rede')
    )
  );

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
  -- Onda 4: só admin_rede pode convidar como admin_rede — gestor_escolar
  -- comum nunca concede o papel mais privilegiado da plataforma.
  IF p_role = 'admin_rede' AND NOT public.is_admin(auth.uid()) THEN
    RETURN jsonb_build_object('success',false,'error','role_nao_permitido');
  END IF;
  v_usage := public.get_school_seat_usage(p_school_id);
  v_available := (v_usage->>'available')::integer;
  IF array_length(p_emails,1) > v_available THEN
    RETURN jsonb_build_object('success',false,'error','Cotas insuficientes','available',v_available,'requested',array_length(p_emails,1));
  END IF;
  FOREACH v_email IN ARRAY p_emails LOOP
    v_email := lower(trim(v_email));
    CONTINUE WHEN v_email = '' OR v_email !~ '^[^@]+@[^@]+\.[^@]+$';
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

-- ── §3 · redeem_invite_token: FOR UPDATE (fecha race condition) ────
CREATE OR REPLACE FUNCTION public.redeem_invite_token(p_token text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_inv record;
  v_old_school text;
BEGIN
  IF auth.uid() IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'auth_required');
  END IF;

  SELECT * INTO v_inv FROM public.invite_tokens
   WHERE token = p_token
     AND used_at IS NULL
     AND revoked_at IS NULL
     AND expires_at > now()
   FOR UPDATE;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'error', 'Token invalido ou expirado');
  END IF;

  SELECT school_id INTO v_old_school
    FROM public.profiles WHERE user_id = auth.uid();

  UPDATE public.invite_tokens SET used_at = now(), used_by = auth.uid()
   WHERE id = v_inv.id;
  UPDATE public.profiles SET school_id = v_inv.school_id
   WHERE user_id = auth.uid();

  IF v_old_school IS DISTINCT FROM v_inv.school_id THEN
    DELETE FROM public.user_roles
     WHERE user_id = auth.uid()
       AND role IN ('gestor_escolar', 'professor_mentor')
       AND role <> v_inv.role::app_role;
  END IF;

  INSERT INTO public.user_roles (user_id, role)
  VALUES (auth.uid(), v_inv.role::app_role)
  ON CONFLICT (user_id, role) DO NOTHING;

  RETURN jsonb_build_object('success', true, 'school_id', v_inv.school_id, 'role', v_inv.role);
END; $$;

-- ── Verificação (staging, quando existir) ───────────────────────────
-- 1. Como gestor_escolar comum: SELECT bulk_create_invites(<minha escola>, ARRAY['x@y.com'], 'admin_rede')
--    → {"success":false,"error":"role_nao_permitido"}
-- 2. Como gestor_escolar comum: INSERT INTO invite_tokens (school_id, role, invited_by) VALUES (<minha escola>, 'admin_rede', auth.uid())
--    → rejeitado pela RLS policy (0 rows / erro de policy)
-- 3. advance_onboarding_step chamado 2x seguidas com o mesmo step → segunda chamada retorna already_done=true, timestamp não muda
-- 4. Escola com < 5 check-ins: get_onboarding_progress → first_result_eligible=false
-- 5. Escola com >= 5 check-ins de usuários distintos: first_result_eligible=true
