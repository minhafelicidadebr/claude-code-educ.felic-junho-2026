-- PROPOSAL ONLY — review and test before creating a canonical migration.
-- Do not run this file with psql, Supabase CLI, or any database connection.
--
-- Candidate scope: retain the documented public school directory, but prevent
-- school managers from writing other schools; limit partner contact data to
-- the actor's own school or the network administrator.
--
-- Preconditions before adoption:
-- 1. Confirm authenticated grants for these tables in a disposable database.
-- 2. Prove users cannot update their own profiles.school_id/class_id through
--    the Data API; get_user_school_id() trusts profiles.school_id.
-- 3. Ratify whether partner/family app roles need another authenticated link.
-- 4. Add pgTAP/API allow-and-deny cases for each operation and cross-school pair.
-- 5. Separately resolve collective_missions state transitions: the existing
--    permissive team-member UPDATE and mentor-validation UPDATE policies OR
--    together. Do not draft a replacement until writable columns, allowed
--    transitions, and the validation actor are agreed and tested.

DROP POLICY IF EXISTS "Admins can manage school nodes" ON public.school_nodes;
CREATE POLICY "Admins and gestors manage own school node"
  ON public.school_nodes FOR ALL TO authenticated
  USING (
    public.is_admin(auth.uid())
    OR (
      public.has_role(auth.uid(), 'gestor_escolar'::public.app_role)
      AND school_id = public.get_user_school_id(auth.uid())
    )
  )
  WITH CHECK (
    public.is_admin(auth.uid())
    OR (
      public.has_role(auth.uid(), 'gestor_escolar'::public.app_role)
      AND school_id = public.get_user_school_id(auth.uid())
    )
  );

-- Keep authenticated signup able to read the intended public directory:
-- "Anyone can view school nodes" is intentionally not dropped here.

DROP POLICY IF EXISTS "Authenticated can view partners" ON public.territory_partners;
CREATE POLICY "School members view own school partners"
  ON public.territory_partners FOR SELECT TO authenticated
  USING (
    public.is_admin(auth.uid())
    OR school_id = public.get_user_school_id(auth.uid())
  );

DROP POLICY IF EXISTS "Gestors can manage partners" ON public.territory_partners;
CREATE POLICY "Gestors manage own school partners"
  ON public.territory_partners FOR ALL TO authenticated
  USING (
    public.is_admin(auth.uid())
    OR (
      public.has_role(auth.uid(), 'gestor_escolar'::public.app_role)
      AND school_id = public.get_user_school_id(auth.uid())
    )
  )
  WITH CHECK (
    public.is_admin(auth.uid())
    OR (
      public.has_role(auth.uid(), 'gestor_escolar'::public.app_role)
      AND school_id = public.get_user_school_id(auth.uid())
    )
  );
