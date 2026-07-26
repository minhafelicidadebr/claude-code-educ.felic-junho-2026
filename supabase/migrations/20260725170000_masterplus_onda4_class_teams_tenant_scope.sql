-- ═══════════════════════════════════════════════════════════════════
-- Plano Master Plus, Onda 4 · Fecha gap cross-tenant em class_teams
--
-- Achado ao religar SetupEscola.tsx (passo "primeira turma"): as
-- policies originais (20260308230301) são FOR ALL role-only, sem
-- escopo de escola:
--   class_teams:         USING (is_admin OR has_role(gestor_escolar))
--   class_team_members:  USING (is_admin OR has_role(gestor_escolar))
-- Isso permite que QUALQUER gestor_escolar (de qualquer escola)
-- INSERT/UPDATE/DELETE turmas e vínculos de OUTRA escola via API
-- direta — o hardening de 20260709180000 corrigiu só o SELECT
-- (criou "Teams visible within own school" / "Members visible within
-- own school"), não tocou nas policies de escrita. Mesma classe de
-- gap dos achados anteriores (RPC subscriptions, invite role).
-- ═══════════════════════════════════════════════════════════════════

DROP POLICY IF EXISTS "Admins and gestors can manage teams" ON public.class_teams;
CREATE POLICY "Gestores gerenciam turmas da propria escola" ON public.class_teams
  FOR ALL TO authenticated
  USING (
    public.is_admin(auth.uid())
    OR (public.has_role(auth.uid(), 'gestor_escolar') AND school_id = public.get_user_school_id(auth.uid()))
  )
  WITH CHECK (
    public.is_admin(auth.uid())
    OR (public.has_role(auth.uid(), 'gestor_escolar') AND school_id = public.get_user_school_id(auth.uid()))
  );

DROP POLICY IF EXISTS "Admins can manage team members" ON public.class_team_members;
CREATE POLICY "Gestores gerenciam membros da propria escola" ON public.class_team_members
  FOR ALL TO authenticated
  USING (
    public.is_admin(auth.uid())
    OR (
      public.has_role(auth.uid(), 'gestor_escolar')
      AND EXISTS (
        SELECT 1 FROM public.class_teams ct
        WHERE ct.id = class_team_members.team_id
          AND ct.school_id = public.get_user_school_id(auth.uid())
      )
    )
  )
  WITH CHECK (
    public.is_admin(auth.uid())
    OR (
      public.has_role(auth.uid(), 'gestor_escolar')
      AND EXISTS (
        SELECT 1 FROM public.class_teams ct
        WHERE ct.id = class_team_members.team_id
          AND ct.school_id = public.get_user_school_id(auth.uid())
      )
    )
  );
