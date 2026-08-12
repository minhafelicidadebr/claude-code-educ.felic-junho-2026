-- 1. evidence_embeddings: restrict reads to evidence owner / school staff / admin
DROP POLICY IF EXISTS "Authenticated read embeddings" ON public.evidence_embeddings;

CREATE POLICY "Owners and school staff read embeddings"
ON public.evidence_embeddings
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.evidence_items ei
    WHERE ei.id = evidence_embeddings.evidence_id
      AND (
        ei.user_id = auth.uid()
        OR public.is_admin(auth.uid())
        OR (
          (public.has_role(auth.uid(), 'professor_mentor'::app_role)
            OR public.has_role(auth.uid(), 'gestor_escolar'::app_role))
          AND EXISTS (
            SELECT 1 FROM public.profiles p
            WHERE p.user_id = ei.user_id
              AND p.school_id IS NOT NULL
              AND p.school_id = public.get_user_school_id(auth.uid())
          )
        )
      )
  )
);

-- 2. SECURITY DEFINER hardening
DO $$
DECLARE
  f record;
  public_allowlist text[] := ARRAY[
    'get_invite_school_name','get_invite_for_intent','get_nr1_campaign_by_token',
    'submit_nr1_response','get_public_credential','get_platform_diagnostic_count',
    'redeem_invite_token','cleanup_old_public_rate_limits'
  ];
  internal_only text[] := ARRAY[
    '_copsoq_aggregate_school','activate_subscription_from_mp','cleanup_expired_stories',
    'cleanup_old_public_rate_limits','distribute_weekly_rewards','lgpd_anonymize_user',
    'get_nr1_campaign_raw_responses','validate_api_key','credit_referral',
    'compute_league_season_results','sync_team_members_for_team','sync_user_team_membership',
    'map_app_role_to_team_member_role','trigger_health_check_manual','update_mab_reward'
  ];
BEGIN
  FOR f IN
    SELECT p.oid, p.proname, pg_get_function_identity_arguments(p.oid) AS args,
           pg_get_function_result(p.oid) AS result
    FROM pg_proc p
    JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public' AND p.prosecdef
  LOOP
    -- trigger functions: never callable directly
    IF f.result = 'trigger' THEN
      EXECUTE format('REVOKE ALL ON FUNCTION public.%I(%s) FROM PUBLIC, anon, authenticated;', f.proname, f.args);
      CONTINUE;
    END IF;

    IF f.proname = ANY(internal_only) THEN
      EXECUTE format('REVOKE ALL ON FUNCTION public.%I(%s) FROM PUBLIC, anon, authenticated;', f.proname, f.args);
      EXECUTE format('GRANT EXECUTE ON FUNCTION public.%I(%s) TO service_role;', f.proname, f.args);
      CONTINUE;
    END IF;

    IF NOT (f.proname = ANY(public_allowlist)) THEN
      EXECUTE format('REVOKE ALL ON FUNCTION public.%I(%s) FROM PUBLIC, anon;', f.proname, f.args);
      EXECUTE format('GRANT EXECUTE ON FUNCTION public.%I(%s) TO authenticated, service_role;', f.proname, f.args);
    END IF;
  END LOOP;
END $$;