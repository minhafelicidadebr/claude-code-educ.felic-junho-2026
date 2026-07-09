-- ═══════════════════════════════════════════════════════════════════
-- ONDA 0 · SECURITY HARDENING (forward-only)
-- Auditoria 2026-07-09. Fecha, nesta ordem:
--   §1 backdoor admin com credencial commitada + convite estático DEV
--   §2 leak cross-tenant nas tabelas de gamificação coletiva
--   §3 escalada de privilégio via create_school_with_admin
--   §4 cadeia de papel obsoleto via redeem_invite_token (+ revoked_at)
--   §5 consume_invite_token aceitando p_user_id arbitrário
--   §6 SECURITY DEFINER sem search_path + health-check aberto
-- Nenhuma migration anterior é editada (imutáveis); tudo aqui é aditivo.
-- ═══════════════════════════════════════════════════════════════════

-- ── §1 · Neutralizar backdoor admin ─────────────────────────────────
-- 20260529181632 criou 'fluxo9d@gmail.com' com senha em texto no repo e
-- papel admin_rede (re-resetando a senha a cada execução). 20260612184146
-- fez backfill do mesmo user por UUID. Aqui: remove papéis elevados,
-- embaralha a senha (aleatória, irrecuperável) e bane a conta.
-- Não deletamos o auth.users para não arriscar FKs de dados históricos.
DO $$
DECLARE
  v_uid uuid;
BEGIN
  FOR v_uid IN
    SELECT DISTINCT s.u FROM (
      SELECT id AS u FROM auth.users WHERE email = 'fluxo9d@gmail.com'
      UNION
      SELECT 'a4892dbc-430c-4f8a-b25c-a4bb1eecf8b6'::uuid
    ) s
    WHERE EXISTS (SELECT 1 FROM auth.users au WHERE au.id = s.u)
  LOOP
    DELETE FROM public.user_roles
     WHERE user_id = v_uid AND role IN ('admin_rede', 'gestor_escolar');

    UPDATE auth.users
       SET encrypted_password = crypt(encode(gen_random_bytes(32), 'hex'), gen_salt('bf')),
           banned_until = 'infinity'
     WHERE id = v_uid;
  END LOOP;
END $$;

-- Convite estático 'DEV-ADMIN-2026' (admin_rede, válido 10 anos): revogar.
-- Obs.: o redeem_invite_token antigo NÃO checava revoked_at (corrigido no §4),
-- por isso também expiramos.
UPDATE public.invite_tokens
   SET expires_at = now(),
       revoked_at = COALESCE(revoked_at, now()),
       note = COALESCE(note, '') || ' [revogado: hardening 2026-07-09]'
 WHERE token = 'DEV-ADMIN-2026';

-- ── §2 · Isolamento por escola nas tabelas coletivas ────────────────
-- 20260308230301 criou SELECT USING (true): qualquer autenticado lia o
-- roster user↔turma e evidências de missões de TODAS as escolas (dados
-- de menores — LGPD art. 14). Todo o frontend já filtra pela própria
-- escola (useClassTeam, useMultiLevelDashboard, LeagueBadge), então
-- escopar não quebra nenhuma tela.
-- school_nodes fica como está por decisão de produto: é o diretório
-- público da rede (sem dado pessoal) usado pelo mapa territorial e pelo
-- formulário de cadastro (policy anon de 20260320131233).

DROP POLICY IF EXISTS "Users can view team members" ON public.class_team_members;
CREATE POLICY "Members visible within own school"
ON public.class_team_members
FOR SELECT TO authenticated
USING (
  public.is_admin(auth.uid())
  OR user_id = auth.uid()
  OR EXISTS (
    SELECT 1 FROM public.class_teams ct
    WHERE ct.id = class_team_members.team_id
      AND ct.school_id = public.get_user_school_id(auth.uid())
  )
);

DROP POLICY IF EXISTS "Anyone can view class teams" ON public.class_teams;
CREATE POLICY "Teams visible within own school"
ON public.class_teams
FOR SELECT TO authenticated
USING (
  public.is_admin(auth.uid())
  OR school_id = public.get_user_school_id(auth.uid())
);

DROP POLICY IF EXISTS "Users can view collective missions" ON public.collective_missions;
CREATE POLICY "Missions visible within own school"
ON public.collective_missions
FOR SELECT TO authenticated
USING (
  public.is_admin(auth.uid())
  OR EXISTS (
    SELECT 1 FROM public.class_teams ct
    WHERE ct.id = collective_missions.team_id
      AND ct.school_id = public.get_user_school_id(auth.uid())
  )
);

-- ── §3 · create_school_with_admin: fechar a escalada ────────────────
-- Antes: GRANT a authenticated, aceitava p_admin_user_id ARBITRÁRIO
-- (qualquer estudante promovia qualquer user_id a gestor_escolar) e
-- deixava quem já pertence a uma escola criar outra e virar gestor.
-- Agora: exige sessão; p_admin_user_id só para admin_rede; quem já tem
-- escola não cria outra (fecha a cadeia fake-escola→convite→gestor real).
-- Assinatura preservada — SetupEscola.tsx continua funcionando.
CREATE OR REPLACE FUNCTION public.create_school_with_admin(
  p_school_name text,
  p_school_motto text DEFAULT NULL,
  p_city text DEFAULT 'Brasilia',
  p_state text DEFAULT 'DF',
  p_inep_code text DEFAULT NULL,
  p_admin_user_id uuid DEFAULT NULL
)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_sid text;
  v_uid uuid;
  v_caller uuid;
  v_current_school text;
BEGIN
  v_caller := auth.uid();
  IF v_caller IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'auth_required');
  END IF;

  IF p_admin_user_id IS NOT NULL
     AND p_admin_user_id <> v_caller
     AND NOT public.is_admin(v_caller) THEN
    RETURN jsonb_build_object('success', false, 'error', 'not_allowed');
  END IF;

  v_uid := COALESCE(p_admin_user_id, v_caller);

  SELECT school_id INTO v_current_school
    FROM public.profiles WHERE user_id = v_uid;
  IF v_current_school IS NOT NULL AND NOT public.is_admin(v_caller) THEN
    RETURN jsonb_build_object('success', false, 'error', 'already_in_school');
  END IF;

  v_sid := lower(regexp_replace(p_school_name, '[^a-zA-Z0-9]', '-', 'g'))
           || '-' || substr(gen_random_uuid()::text, 1, 6);
  INSERT INTO public.school_nodes (school_id, node_name, node_motto, city, state, inep_code)
  VALUES (v_sid, p_school_name, p_school_motto, p_city, p_state, p_inep_code);
  UPDATE public.profiles SET school_id = v_sid WHERE user_id = v_uid;
  INSERT INTO public.user_roles (user_id, role)
  VALUES (v_uid, 'gestor_escolar')
  ON CONFLICT (user_id, role) DO NOTHING;
  INSERT INTO public.audit_log (user_id, action, resource, metadata)
  VALUES (v_caller, 'school_created', v_sid,
          jsonb_build_object('school_name', p_school_name, 'admin_user', v_uid));
  RETURN jsonb_build_object('success', true, 'school_id', v_sid);
END; $$;

-- ── §4 · redeem_invite_token: revoked_at + papéis por escola ────────
-- Antes: ignorava revoked_at (um convite revogado seguia resgatável) e
-- ao trocar de escola PRESERVAVA papéis de staff da escola anterior —
-- gestor de escola fake continuava gestor ao entrar numa escola real.
-- Papéis de staff são por escola: trocar de escola remove os que o
-- convite não concede.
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
     AND expires_at > now();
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

-- ── §5 · consume_invite_token: vincular ao chamador ─────────────────
-- Antes: GRANT a authenticated com p_user_id LIVRE — qualquer logado
-- podia consumir um convite EM NOME de outro usuário (inclusive apagando
-- os papéis do alvo, pois a função substitui user_roles).
-- Agora: authenticated só consome para si; service_role (auth.uid() nulo,
-- usado pelas edge functions) segue com o comportamento original.
CREATE OR REPLACE FUNCTION public.consume_invite_token(p_token text, p_user_id uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $function$
DECLARE
  v_inv public.invite_tokens%ROWTYPE;
  v_role app_role;
BEGIN
  IF auth.uid() IS NOT NULL AND p_user_id <> auth.uid() THEN
    RETURN jsonb_build_object('ok', false, 'error', 'not_allowed');
  END IF;

  SELECT * INTO v_inv FROM public.invite_tokens
    WHERE token = p_token AND used_at IS NULL AND revoked_at IS NULL AND expires_at > now()
    FOR UPDATE;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'error', 'invalid_or_expired');
  END IF;

  v_role := v_inv.role::app_role;

  INSERT INTO public.profiles (user_id, name, email, school_id)
  VALUES (
    p_user_id,
    COALESCE((SELECT split_part(email, '@', 1) FROM auth.users WHERE id = p_user_id), 'Novo usuário'),
    (SELECT email FROM auth.users WHERE id = p_user_id),
    v_inv.school_id
  )
  ON CONFLICT (user_id) DO UPDATE SET school_id = EXCLUDED.school_id;

  DELETE FROM public.user_roles WHERE user_id = p_user_id;
  INSERT INTO public.user_roles (user_id, role) VALUES (p_user_id, v_role)
  ON CONFLICT (user_id, role) DO NOTHING;

  INSERT INTO public.gamification_stats (user_id) VALUES (p_user_id)
  ON CONFLICT (user_id) DO NOTHING;

  UPDATE public.invite_tokens SET used_at = now(), used_by = p_user_id
    WHERE id = v_inv.id;

  RETURN jsonb_build_object('ok', true,
    'school_id', v_inv.school_id, 'role', v_inv.role, 'email', v_inv.email);
END $function$;

-- ── §6 · SECURITY DEFINER: search_path fixo + health-check com gate ─
-- Contra hijack de search_path (as 3 primeiras não tinham SET).
ALTER FUNCTION public.get_uptime_pct(integer) SET search_path = public, pg_temp;
ALTER FUNCTION public.get_p95_by_endpoint(integer) SET search_path = public, pg_temp;
ALTER FUNCTION public.cleanup_old_sre_snapshots() SET search_path = public, pg_temp;

-- trigger_health_check_manual: era GRANT authenticated sem checagem —
-- qualquer logado disparava POSTs internos com o service key da config.
-- Agora exige admin_rede (o painel /admin/saude é ADMIN_ONLY).
CREATE OR REPLACE FUNCTION public.trigger_health_check_manual()
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE
  supabase_url text;
  service_key text;
  result jsonb;
BEGIN
  IF NOT public.is_admin(auth.uid()) THEN
    RETURN jsonb_build_object('success', false, 'error', 'admin_only');
  END IF;

  supabase_url := current_setting('app.supabase_url', true);
  service_key := current_setting('app.service_role_key', true);

  IF supabase_url IS NULL OR service_key IS NULL THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', 'Configurações app.supabase_url ou app.service_role_key não definidas'
    );
  END IF;

  SELECT net.http_post(
    url := supabase_url || '/functions/v1/sre-health-check',
    headers := jsonb_build_object(
      'Authorization', 'Bearer ' || service_key,
      'Content-Type', 'application/json'
    ),
    body := '{}'::jsonb
  ) INTO result;

  RETURN result;
END;
$$;

-- ── Verificação (rodar em staging após aplicar) ─────────────────────
-- 1. Backdoor: SELECT banned_until FROM auth.users WHERE email='fluxo9d@gmail.com';
--    → 'infinity'. SELECT * FROM user_roles WHERE user_id='a4892dbc-...' → sem admin_rede.
-- 2. Token: SELECT revoked_at, expires_at FROM invite_tokens WHERE token='DEV-ADMIN-2026';
--    → ambos preenchidos/no passado.
-- 3. Cross-tenant (como user da escola A):
--    SELECT count(*) FROM class_team_members ctm JOIN class_teams ct ON ct.id=ctm.team_id
--     WHERE ct.school_id <> get_user_school_id(auth.uid());  → 0
-- 4. Escalada: SELECT create_school_with_admin('X', NULL,NULL,NULL,NULL,'<outro-uuid>');
--    como não-admin → {"success":false,"error":"not_allowed"}.
