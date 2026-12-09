-- =====================================================================
-- PROPOSTA — NÃO APLICADA. NÃO EXECUTAR. NÃO ESTÁ PRONTA PARA APLICAR.
-- H1 · Trilha de auditoria de papéis e de estado de contas.
-- Preparada em 23/11/2026. Contexto: docs/security/H1_PAUTA_DECISAO.md §9.
--
-- Motivo: em H1 não foi possível saber QUEM devolveu admin_rede à conta
-- demo nem quem a desbaniu. user_roles só guarda granted_at/granted_by da
-- última gravação; o log do Auth não vê SQL direto.
--
-- Natureza: DETECTIVA, não preventiva. Registra mudanças feitas por
-- qualquer caminho (app, RPC, painel, editor SQL, service_role).
-- Limite: quem tem papel de dono do banco (postgres/superuser) pode
-- desligar o gatilho ou apagar registros. A trilha dificulta e torna
-- visível, não impede.
--
-- Por que NÃO usar public.audit_log:
--   - user_id é NOT NULL; em SQL direto auth.uid() é NULL;
--   - a policy de INSERT de audit_log deixa qualquer autenticado inserir
--     linhas com o próprio user_id (RV5) — não é confiável como trilha.
--
-- Bloqueios antes de qualquer cópia para supabase/migrations/:
--   (1) H2 — prova em banco isolado (BLOCKED);
--   (2) revisão com supabase-rls-security-definer-auditor;
--   (3) decisão da proprietária sobre retenção (LGPD: guarda IDs de conta).
-- =====================================================================

BEGIN;

-- 1 · Tabela append-only, sem escrita por cliente.
CREATE TABLE IF NOT EXISTS public.security_change_log (
  id              bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  changed_at      timestamptz NOT NULL DEFAULT now(),
  source_table    text        NOT NULL CHECK (source_table IN ('user_roles', 'auth.users')),
  op              text        NOT NULL CHECK (op IN ('INSERT', 'UPDATE', 'DELETE')),
  target_user_id  uuid        NOT NULL,
  old_role        public.app_role,
  new_role        public.app_role,
  -- Só booleanos para auth.users: nunca guardar hash de senha nem e-mail.
  password_changed boolean,
  ban_changed      boolean,
  banned_now       boolean,
  -- Quem: auth.uid() (NULL = sem sessão do app: SQL, painel, service_role),
  -- papel de banco efetivo antes do SECURITY DEFINER e papel do JWT.
  actor_uid       uuid,
  db_role         text,
  session_role    text,
  jwt_role        text
);

ALTER TABLE public.security_change_log ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.security_change_log FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.security_change_log TO authenticated;

DROP POLICY IF EXISTS "security_change_log_admin_read" ON public.security_change_log;
CREATE POLICY "security_change_log_admin_read" ON public.security_change_log
  FOR SELECT TO authenticated
  USING (public.is_admin(auth.uid()));
-- Sem policy de INSERT/UPDATE/DELETE: só o gatilho (SECURITY DEFINER) grava.

-- 2 · Contexto do autor (usado nos dois gatilhos).
--   current_setting('role') devolve o papel definido pelo PostgREST
--   (authenticated/anon/service_role) mesmo dentro de SECURITY DEFINER;
--   session_user devolve o login real (authenticator, postgres, ...).

-- 3 · Gatilho em public.user_roles.
CREATE OR REPLACE FUNCTION public.log_user_roles_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.security_change_log
    (source_table, op, target_user_id, old_role, new_role,
     actor_uid, db_role, session_role, jwt_role)
  VALUES
    ('user_roles', TG_OP,
     COALESCE(NEW.user_id, OLD.user_id),
     CASE WHEN TG_OP IN ('UPDATE', 'DELETE') THEN OLD.role END,
     CASE WHEN TG_OP IN ('UPDATE', 'INSERT') THEN NEW.role END,
     auth.uid(),
     NULLIF(current_setting('role', true), 'none'),
     session_user::text,
     NULLIF(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role');
  RETURN NULL;  -- AFTER: valor ignorado
END;
$$;

REVOKE ALL ON FUNCTION public.log_user_roles_change() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_log_user_roles_change ON public.user_roles;
CREATE TRIGGER trg_log_user_roles_change
  AFTER INSERT OR UPDATE OR DELETE ON public.user_roles
  FOR EACH ROW EXECUTE FUNCTION public.log_user_roles_change();

-- 4 · Gatilho em auth.users: só senha e banimento, só booleanos.
--   Supabase permite gatilhos em auth.users (handle_new_user já usa).
CREATE OR REPLACE FUNCTION public.log_auth_user_security_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF NEW.encrypted_password IS DISTINCT FROM OLD.encrypted_password
     OR NEW.banned_until IS DISTINCT FROM OLD.banned_until THEN
    INSERT INTO public.security_change_log
      (source_table, op, target_user_id,
       password_changed, ban_changed, banned_now,
       actor_uid, db_role, session_role, jwt_role)
    VALUES
      ('auth.users', 'UPDATE', NEW.id,
       NEW.encrypted_password IS DISTINCT FROM OLD.encrypted_password,
       NEW.banned_until IS DISTINCT FROM OLD.banned_until,
       COALESCE(NEW.banned_until > now(), false),
       auth.uid(),
       NULLIF(current_setting('role', true), 'none'),
       session_user::text,
       NULLIF(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role');
  END IF;
  RETURN NULL;
END;
$$;

REVOKE ALL ON FUNCTION public.log_auth_user_security_change() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_log_auth_user_security_change ON auth.users;
CREATE TRIGGER trg_log_auth_user_security_change
  AFTER UPDATE OF encrypted_password, banned_until ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.log_auth_user_security_change();

COMMIT;

-- =====================================================================
-- Casos para H2 (todos a provar em banco isolado):
--   AT1  admin troca papel por AdminUsers        → 1 linha UPDATE, actor_uid = admin, session_role = authenticated
--   AT2  RPC SECURITY DEFINER troca papel        → actor_uid = chamador
--   AT3  UPDATE em user_roles pelo editor SQL    → actor_uid NULL, session_user = postgres (ou equivalente)
--   AT4  service_role (edge function)            → session_role/jwt_role = service_role
--   AT5  ban/unban pelo painel Auth              → linha auth.users, ban_changed = true
--   AT6  troca de senha (recovery ou painel)     → password_changed = true; NENHUM hash gravado
--   AT7  login comum (last_sign_in_at muda)      → NENHUMA linha (gatilho limitado às duas colunas)
--   AT8  authenticated tenta INSERT/UPDATE/DELETE no log → negado (sem privilégio)
--   AT9  não-admin faz SELECT no log             → 0 linhas
--   AT10 falha no gatilho                        → a mudança original também falha (mesma transação);
--                                                  avaliar se isso é aceitável para o cadastro (handle_new_user)
--   AT11 bulk/cascade (DELETE de auth.users)     → linhas DELETE de user_roles registradas
--
-- Retenção: decisão da proprietária (guarda IDs de conta; LGPD).
-- REVERSÃO (nova migration): DROP TRIGGER nos dois; manter a tabela
-- (histórico) salvo decisão explícita de apagar.
-- =====================================================================
