DROP POLICY IF EXISTS "Anyone can view school nodes" ON public.school_nodes;
CREATE POLICY "Members view own school node" ON public.school_nodes
  FOR SELECT TO authenticated
  USING (school_id = public.get_user_school_id(auth.uid()) OR public.is_admin(auth.uid()));