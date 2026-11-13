DROP POLICY IF EXISTS "Signed-in users view items" ON public.quiz_item_bank;

DROP POLICY IF EXISTS "Read tournaments" ON public.tournaments;
CREATE POLICY "Read tournaments in own school" ON public.tournaments FOR SELECT TO authenticated
USING (public.is_admin(auth.uid()) OR created_by = auth.uid()
  OR public.get_user_school_id(created_by) = public.get_user_school_id(auth.uid()));

DROP POLICY IF EXISTS "Read brackets" ON public.tournament_brackets;
CREATE POLICY "Read brackets of visible tournaments" ON public.tournament_brackets FOR SELECT TO authenticated
USING (EXISTS (SELECT 1 FROM public.tournaments t WHERE t.id = tournament_brackets.tournament_id));

DROP POLICY IF EXISTS "Todos leem plan_features" ON public.plan_features;
CREATE POLICY "Admins leem plan_features" ON public.plan_features FOR SELECT TO authenticated
USING (public.is_admin(auth.uid()));

DROP POLICY IF EXISTS "credential_public_views_auth_insert" ON public.credential_public_views;
CREATE POLICY "credential_public_views_auth_insert" ON public.credential_public_views FOR INSERT TO authenticated
WITH CHECK (credential_id IS NOT NULL AND EXISTS (SELECT 1 FROM public.verifiable_credentials v WHERE v.id = credential_public_views.credential_id));

DROP POLICY IF EXISTS "landing_events_auth_insert" ON public.landing_events;
CREATE POLICY "landing_events_auth_insert" ON public.landing_events FOR INSERT TO authenticated
WITH CHECK (anon_id IS NOT NULL AND length(anon_id::text) <= 100 AND event_type IS NOT NULL AND length(event_type) <= 100 AND (page IS NULL OR length(page) <= 300));

DROP POLICY IF EXISTS "Todos os autenticados leem transições" ON public.league_transitions;
CREATE POLICY "Escola lê suas transições" ON public.league_transitions FOR SELECT TO authenticated
USING (public.is_admin(auth.uid()) OR school_id = public.get_user_school_id(auth.uid()));

DROP POLICY IF EXISTS "radar_leads_auth_insert" ON public.radar_leads;

DROP POLICY IF EXISTS "Anyone can view active seasons" ON public.seasons;
CREATE POLICY "Members view active seasons" ON public.seasons FOR SELECT TO authenticated
USING (is_active = true OR public.is_admin(auth.uid()));

DROP POLICY IF EXISTS "Anyone can view quest chains" ON public.quest_chains;
CREATE POLICY "School members view quest chains" ON public.quest_chains FOR SELECT TO authenticated
USING (public.is_admin(auth.uid()) OR public.get_user_school_id(auth.uid()) IS NOT NULL);

DROP POLICY IF EXISTS "Anyone can view quest steps" ON public.quest_steps;
CREATE POLICY "View steps of visible chains" ON public.quest_steps FOR SELECT TO authenticated
USING (EXISTS (SELECT 1 FROM public.quest_chains c WHERE c.id = quest_steps.chain_id));