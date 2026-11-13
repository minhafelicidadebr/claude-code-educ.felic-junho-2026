-- weekly_xp
DROP POLICY IF EXISTS "Authenticated can view weekly XP leaderboard" ON public.weekly_xp;
CREATE POLICY "View weekly XP own or same school" ON public.weekly_xp FOR SELECT TO authenticated
USING (user_id = auth.uid() OR public.is_admin(auth.uid()) OR EXISTS (SELECT 1 FROM public.profiles p WHERE p.user_id = weekly_xp.user_id AND p.school_id = public.get_user_school_id(auth.uid())));

-- practice_likes
DROP POLICY IF EXISTS "Read likes" ON public.practice_likes;
CREATE POLICY "Read likes signed in" ON public.practice_likes FOR SELECT TO authenticated
USING (user_id = auth.uid() OR public.is_admin(auth.uid()) OR EXISTS (SELECT 1 FROM public.profiles p WHERE p.user_id = practice_likes.user_id AND p.school_id = public.get_user_school_id(auth.uid())));

-- boss_battles
DROP POLICY IF EXISTS "Anyone can view boss battles" ON public.boss_battles;
CREATE POLICY "View boss battles of own school" ON public.boss_battles FOR SELECT TO authenticated
USING (school_id IS NULL OR school_id = public.get_user_school_id(auth.uid()) OR public.is_admin(auth.uid()));

-- boss_damage_log
DROP POLICY IF EXISTS "Anyone can view damage log" ON public.boss_damage_log;
CREATE POLICY "View damage log of own school battles" ON public.boss_damage_log FOR SELECT TO authenticated
USING (user_id = auth.uid() OR public.is_admin(auth.uid()) OR EXISTS (SELECT 1 FROM public.boss_battles b WHERE b.id = boss_damage_log.battle_id AND (b.school_id IS NULL OR b.school_id = public.get_user_school_id(auth.uid()))));

-- practice_replications
DROP POLICY IF EXISTS "Anyone can view replications" ON public.practice_replications;
CREATE POLICY "View replications own school" ON public.practice_replications FOR SELECT TO authenticated
USING (replicated_by = auth.uid() OR school_id = public.get_user_school_id(auth.uid()) OR public.is_admin(auth.uid()));

-- flash_events
DROP POLICY IF EXISTS "Anyone can view active events" ON public.flash_events;
CREATE POLICY "View events own school" ON public.flash_events FOR SELECT TO authenticated
USING (school_id IS NULL OR school_id = public.get_user_school_id(auth.uid()) OR created_by = auth.uid() OR public.is_admin(auth.uid()));

-- family_missions
DROP POLICY IF EXISTS "Anyone can view active missions" ON public.family_missions;
CREATE POLICY "View family missions own school" ON public.family_missions FOR SELECT TO authenticated
USING (school_id IS NULL OR school_id = public.get_user_school_id(auth.uid()) OR created_by = auth.uid() OR public.is_admin(auth.uid()));

-- embaixadoria_assignments
DROP POLICY IF EXISTS "Anyone can view assignments" ON public.embaixadoria_assignments;
CREATE POLICY "View assignments own school" ON public.embaixadoria_assignments FOR SELECT TO authenticated
USING (school_id = public.get_user_school_id(auth.uid()) OR public.is_admin(auth.uid()));

-- territory_partners
DROP POLICY IF EXISTS "Authenticated can view partners" ON public.territory_partners;
CREATE POLICY "View partners own school" ON public.territory_partners FOR SELECT TO authenticated
USING (school_id IS NULL OR school_id = public.get_user_school_id(auth.uid()) OR created_by = auth.uid() OR public.is_admin(auth.uid()));

-- story_reactions
DROP POLICY IF EXISTS "users_view_reactions" ON public.story_reactions;
CREATE POLICY "users_view_reactions_scoped" ON public.story_reactions FOR SELECT TO authenticated
USING (user_id = auth.uid() OR public.is_admin(auth.uid()) OR EXISTS (SELECT 1 FROM public.stories s WHERE s.id = story_reactions.story_id AND (s.user_id = auth.uid() OR s.school_id = public.get_user_school_id(auth.uid()))));

-- tournaments
DROP POLICY IF EXISTS "Read participants" ON public.tournament_participants;
CREATE POLICY "Read participants of existing tournaments" ON public.tournament_participants FOR SELECT TO authenticated
USING (EXISTS (SELECT 1 FROM public.tournaments t WHERE t.id = tournament_participants.tournament_id));
DROP POLICY IF EXISTS "Read results" ON public.tournament_results;
CREATE POLICY "Read results of existing tournaments" ON public.tournament_results FOR SELECT TO authenticated
USING (EXISTS (SELECT 1 FROM public.tournaments t WHERE t.id = tournament_results.tournament_id));

-- quiz_item_bank
DROP POLICY IF EXISTS "Anyone can view items" ON public.quiz_item_bank;
CREATE POLICY "Signed-in users view items" ON public.quiz_item_bank FOR SELECT TO authenticated
USING (auth.uid() IS NOT NULL);

-- school_nodes: anon only via minimal RPC
DROP POLICY IF EXISTS "Anon can view school nodes for signup" ON public.school_nodes;
CREATE OR REPLACE FUNCTION public.list_signup_schools()
RETURNS TABLE(id uuid, school_id text, node_name text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT s.id, s.school_id::text, s.node_name::text FROM public.school_nodes s ORDER BY s.node_name
$$;
GRANT EXECUTE ON FUNCTION public.list_signup_schools() TO anon, authenticated;

-- credential_public_views
DROP POLICY IF EXISTS "credential_public_views_anon_insert" ON public.credential_public_views;
CREATE POLICY "credential_public_views_anon_insert" ON public.credential_public_views FOR INSERT TO anon
WITH CHECK (credential_id IS NOT NULL AND EXISTS (SELECT 1 FROM public.verifiable_credentials v WHERE v.id = credential_public_views.credential_id));

-- landing_events
DROP POLICY IF EXISTS "landing_events_anon_insert" ON public.landing_events;
CREATE POLICY "landing_events_anon_insert" ON public.landing_events FOR INSERT TO anon
WITH CHECK (anon_id IS NOT NULL AND length(anon_id::text) <= 100 AND event_type IS NOT NULL AND length(event_type::text) <= 100 AND (page IS NULL OR length(page::text) <= 300));

-- radar_leads: inserts only via radar-submit backend function
DROP POLICY IF EXISTS "radar_leads_anon_insert" ON public.radar_leads;