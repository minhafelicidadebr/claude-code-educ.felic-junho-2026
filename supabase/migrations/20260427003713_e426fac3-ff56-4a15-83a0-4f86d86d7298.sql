
-- Sprint 10: tighten agent_actions insert policy
DROP POLICY IF EXISTS "system_insert_actions" ON public.agent_actions;
CREATE POLICY "system_insert_actions" ON public.agent_actions FOR INSERT
  WITH CHECK (auth.uid() = user_id OR public.is_admin(auth.uid()));
