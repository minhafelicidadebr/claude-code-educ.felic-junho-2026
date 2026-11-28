-- =====================================================================
-- PROPOSTA — NÃO APLICADA. NÃO EXECUTAR.
-- C0: impedir que o cadastro conceda papel privilegiado a partir de
-- metadados enviados pelo usuário (raw_user_meta_data->>'role').
-- Preparado em 22/11/2026. Análise, compatibilidade e reversão:
-- docs/security/C0_ANALISE_E_PROPOSTA.md. Casos: mesma análise, §6.
--
-- Não copiar para supabase/migrations/ sem: (1) revisão com
-- supabase-rls-security-definer-auditor; (2) decisões D1–D3 da análise;
-- (3) prova em banco ISOLADO pelo procedimento de homologação (BLOCKED).
-- Não altera contas nem papéis existentes. Não muda configuração de Auth.
--
-- Contratos usados [CONFIRMADOS no repositório]:
--   auth.users(id, email, raw_user_meta_data); trigger on_auth_user_created
--   AFTER INSERT → public.handle_new_user() (20260320160028).
--   public.profiles(user_id UNIQUE, name, email, school_id text, class_id text).
--   public.user_roles(user_id, role app_role, granted_by uuid, UNIQUE(user_id, role)).
--   public.gamification_stats(user_id UNIQUE).
--   public.notifications(user_id, type notification_type, title, message).
--   public.invite_tokens(id, token UNIQUE, school_id, email NULL, role text,
--     expires_at, used_at, used_by, revoked_at, invited_by).
--   public.school_nodes(school_id UNIQUE), public.class_teams(class_id, school_id).
-- =====================================================================

BEGIN;

-- ---------------------------------------------------------------------
-- 1 · Nova handle_new_user  [PROPOSTO]
--
-- Diferenças em relação à versão atual (20260320160028):
--   a) Papel NUNCA vem de raw_user_meta_data->>'role'. Sem convite válido,
--      o papel é sempre 'estudante' (lista de autocadastro: D1).
--   b) Convite é consumido AQUI, no servidor, com NEW.id — substitui a
--      chamada do cliente a consume_invite_token logo após o signUp
--      (Auth.tsx:166), que hoje depende de EXECUTE sem sessão.
--      Se o convite tiver e-mail, ele precisa coincidir (case-insensitive).
--   c) new_school_name é IGNORADO: criação de escola fica só em
--      create_school_with_admin (SetupEscola) ou provisionamento admin (D2).
--   d) school_id/class_id autodeclarados só são aceitos para o papel de
--      autocadastro e só se existirem (school_nodes / class_teams da mesma
--      escola). Isso preserva o comportamento atual do onboarding até C1;
--      não o torna seguro (ver C1 no memo).
--   e) search_path = '' e nomes qualificados.
--   f) Sem escrita em contas existentes; atua só em novos cadastros.
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  -- D1: papéis aceitos sem convite. Proposta: só 'estudante'.
  c_self_signup_role CONSTANT public.app_role := 'estudante';
  v_role public.app_role := c_self_signup_role;
  v_school_id text := NULL;
  v_class_id text := NULL;
  v_token text := NULLIF(btrim(NEW.raw_user_meta_data->>'invite_token'), '');
  v_inv public.invite_tokens%ROWTYPE;
  v_invited boolean := false;
BEGIN
  -- (b) Convite válido define papel e escola; o resto dos metadados é ignorado.
  IF v_token IS NOT NULL THEN
    SELECT * INTO v_inv
      FROM public.invite_tokens
     WHERE token = v_token
       AND used_at IS NULL
       AND revoked_at IS NULL
       AND expires_at > now()
     FOR UPDATE;
    IF FOUND
       AND (v_inv.email IS NULL OR lower(btrim(v_inv.email)) = lower(btrim(NEW.email)))
       AND v_inv.role <> 'admin_rede'                       -- defesa em profundidade
       AND v_inv.role = ANY (enum_range(NULL::public.app_role)::text[])  -- evita abortar o cadastro por cast inválido
    THEN
      v_role := v_inv.role::public.app_role;
      v_school_id := v_inv.school_id;
      v_invited := true;
      UPDATE public.invite_tokens SET used_at = now(), used_by = NEW.id WHERE id = v_inv.id;
    END IF;
    -- Convite inválido/expirado/de outro e-mail: segue como autocadastro.
  END IF;

  -- (d) Escola/turma autodeclaradas: só para autocadastro e só se existirem.
  IF NOT v_invited THEN
    SELECT sn.school_id INTO v_school_id
      FROM public.school_nodes sn
     WHERE sn.school_id = NULLIF(NEW.raw_user_meta_data->>'school_id', '');
    IF v_school_id IS NOT NULL THEN
      SELECT ct.class_id INTO v_class_id
        FROM public.class_teams ct
       WHERE ct.school_id = v_school_id
         AND ct.class_id = NULLIF(NEW.raw_user_meta_data->>'class_id', '')
       LIMIT 1;
    END IF;
  END IF;

  INSERT INTO public.profiles (user_id, name, email, school_id, class_id)
  VALUES (
    NEW.id,
    COALESCE(NULLIF(btrim(NEW.raw_user_meta_data->>'name'), ''), split_part(NEW.email, '@', 1)),
    NEW.email,
    v_school_id,
    v_class_id
  )
  ON CONFLICT (user_id) DO NOTHING;

  INSERT INTO public.gamification_stats (user_id)
  VALUES (NEW.id)
  ON CONFLICT (user_id) DO NOTHING;

  INSERT INTO public.user_roles (user_id, role, granted_by)
  VALUES (NEW.id, v_role, CASE WHEN v_invited THEN v_inv.invited_by ELSE NULL END)
  ON CONFLICT (user_id, role) DO NOTHING;

  INSERT INTO public.notifications (user_id, type, title, message)
  VALUES (
    NEW.id,
    'SUCCESS',
    'Bem-vindo à Rede do Bem-Estar! 🎉',
    'Sua jornada de florescimento começa agora. Complete seu primeiro check-in para ganhar XP!'
  );

  RETURN NEW;
END;
$function$;

-- Função de gatilho: ninguém chama diretamente.
REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;

-- O gatilho existente (on_auth_user_created) continua apontando para a
-- função; CREATE OR REPLACE mantém o vínculo. Nada a recriar.

-- ---------------------------------------------------------------------
-- 2 · consume_invite_token sem sessão  [PROPOSTO — ETAPA POSTERIOR]
--
-- Hoje a guarda é "IF auth.uid() IS NOT NULL AND p_user_id <> auth.uid()".
-- Chamadas SEM sessão (auth.uid() NULL) passam e podem aplicar um convite
-- válido a QUALQUER p_user_id. O fluxo atual depende disso (Auth.tsx).
-- Depois que (1) estiver em produção e o cliente deixar de chamar a
-- função no cadastro, aplicar em migration separada:
--
--   REVOKE EXECUTE ON FUNCTION public.consume_invite_token(text, uuid) FROM PUBLIC, anon;
--
-- e trocar a guarda para exigir sessão:
--   IF auth.uid() IS NULL OR p_user_id <> auth.uid() THEN … 'not_allowed'
--
-- NÃO incluído aqui como comando ativo: aplicar antes de (1) quebraria o
-- cadastro por convite com confirmação de e-mail. Ver D3.
-- ---------------------------------------------------------------------

-- ---------------------------------------------------------------------
-- 3 · O que esta proposta NÃO faz
--   - Não remove nem rebaixa papéis existentes (revisão humana, passo 5
--     do roteiro C0).
--   - Não muda configuração de Auth (cadastro público, confirmação de
--     e-mail, provedores) — itens 1.1–1.3 ainda NÃO VERIFICADOS.
--   - Não restringe create_school_with_admin (autoprovisionamento de
--     escola nova com papel gestor_escolar): decisão D2.
--   - Não torna seguro o vínculo autodeclarado de escola do estudante (C1).
-- ---------------------------------------------------------------------

COMMIT;

-- =====================================================================
-- REVERSÃO (forward-only: como NOVA migration, não editando esta)
--   Restaurar o corpo de public.handle_new_user() de
--   supabase/migrations/20260320160028_d3f221ae-7e1f-4f05-8062-0fee4038931e.sql
--   (CREATE OR REPLACE com o texto daquela versão). Isso devolve o
--   comportamento VULNERÁVEL; usar só se o cadastro quebrar e, de
--   preferência, com o cadastro público desligado durante a janela.
--   Contas criadas no intervalo mantêm o papel recebido ('estudante' ou o
--   do convite); nada precisa ser desfeito nelas.
-- =====================================================================
