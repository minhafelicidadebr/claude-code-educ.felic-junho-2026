CREATE OR REPLACE FUNCTION public.get_class_dashboard_stats(p_class_id text)
 RETURNS TABLE(total_members bigint, avg_xp numeric, total_checkins bigint, avg_mood numeric, avg_energy numeric, total_missions bigint, total_practices bigint)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  WITH allowed AS (
    SELECT (
      public._rpc_is_service()
      OR public.has_role(auth.uid(), 'admin_rede'::app_role)
      OR EXISTS (SELECT 1 FROM public.profiles me WHERE me.user_id = auth.uid() AND me.class_id = p_class_id)
      OR EXISTS (
        SELECT 1 FROM public.profiles me
        WHERE me.user_id = auth.uid()
          AND (public.has_role(auth.uid(), 'gestor_escolar'::app_role) OR public.has_role(auth.uid(), 'professor_mentor'::app_role))
          AND me.school_id IS NOT NULL
          AND EXISTS (SELECT 1 FROM public.profiles c WHERE c.class_id = p_class_id AND c.school_id = me.school_id)
      )
    ) AS ok
  )
  SELECT
    (SELECT COUNT(*) FROM public.profiles WHERE class_id = p_class_id),
    (SELECT ROUND(AVG(gs.xp), 0) FROM public.gamification_stats gs JOIN public.profiles p ON p.user_id = gs.user_id WHERE p.class_id = p_class_id),
    (SELECT COUNT(*) FROM public.check_ins ci JOIN public.profiles p ON p.user_id = ci.user_id WHERE p.class_id = p_class_id),
    (SELECT ROUND(AVG(ci.mood)::numeric, 2) FROM public.check_ins ci JOIN public.profiles p ON p.user_id = ci.user_id WHERE p.class_id = p_class_id AND ci.check_in_date >= CURRENT_DATE - INTERVAL '7 days'),
    (SELECT ROUND(AVG(ci.energy)::numeric, 2) FROM public.check_ins ci JOIN public.profiles p ON p.user_id = ci.user_id WHERE p.class_id = p_class_id AND ci.check_in_date >= CURRENT_DATE - INTERVAL '7 days'),
    (SELECT COUNT(*) FROM public.missions_completed mc JOIN public.profiles p ON p.user_id = mc.user_id WHERE p.class_id = p_class_id),
    (SELECT COUNT(*) FROM public.practice_progress pp JOIN public.profiles p ON p.user_id = pp.user_id WHERE p.class_id = p_class_id AND pp.status = 'completed')
  FROM allowed WHERE allowed.ok;
$function$;

DROP POLICY IF EXISTS "Network admins manage api keys" ON public.api_keys;
CREATE POLICY "Network admins manage api keys" ON public.api_keys
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin_rede'::app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin_rede'::app_role));
CREATE POLICY "School managers manage own school api keys" ON public.api_keys
  FOR ALL TO authenticated
  USING (auth.uid() = created_by AND public.has_role(auth.uid(), 'gestor_escolar'::app_role) AND school_id::text = public.get_user_school_id(auth.uid()))
  WITH CHECK (auth.uid() = created_by AND public.has_role(auth.uid(), 'gestor_escolar'::app_role) AND school_id::text = public.get_user_school_id(auth.uid()));

DROP POLICY IF EXISTS "wwp_wallet_insert_own" ON public.wwp_ift_wallet;
DROP POLICY IF EXISTS "wwp_wallet_update_own" ON public.wwp_ift_wallet;