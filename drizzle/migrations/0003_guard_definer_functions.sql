CREATE OR REPLACE FUNCTION public._rpc_is_service() RETURNS boolean LANGUAGE sql STABLE SET search_path = public AS $$
  SELECT coalesce(auth.role(),'') = 'service_role' OR current_user IN ('postgres','service_role','supabase_admin');
$$;

CREATE OR REPLACE FUNCTION public._rpc_can_access_user(_target uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT public._rpc_is_service()
      OR (auth.uid() IS NOT NULL AND (
           auth.uid() = _target
        OR public.has_role(auth.uid(), 'admin_rede')
        OR ((public.has_role(auth.uid(), 'gestor_escolar') OR public.has_role(auth.uid(), 'professor_mentor'))
            AND public.get_user_school_id(auth.uid()) IS NOT NULL
            AND public.get_user_school_id(auth.uid()) = public.get_user_school_id(_target))));
$$;

CREATE OR REPLACE FUNCTION public._rpc_can_access_school(_school text) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT public._rpc_is_service()
      OR (auth.uid() IS NOT NULL AND (
           public.has_role(auth.uid(), 'admin_rede')
        OR public.get_user_school_id(auth.uid()) = _school));
$$;

REVOKE ALL ON FUNCTION public._rpc_can_access_user(uuid), public._rpc_can_access_school(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public._rpc_can_access_user(uuid), public._rpc_can_access_school(text) TO authenticated, service_role;

DO $do$
DECLARE r record; def text; g text;
BEGIN
  FOR r IN SELECT * FROM (VALUES
    ('claim_daily_login_bonus(uuid)', 'public._rpc_is_service() OR p_user_id = auth.uid()'),
    ('deal_boss_damage(uuid,uuid,text)', 'public._rpc_is_service() OR p_user_id = auth.uid()'),
    ('repair_streak(uuid)', 'public._rpc_is_service() OR p_user_id = auth.uid()'),
    ('send_social_gift(uuid,uuid,text,text)', 'public._rpc_is_service() OR p_sender_id = auth.uid()'),
    ('sm2_review_card(uuid,text,integer,integer)', 'public._rpc_is_service() OR p_user_id = auth.uid()'),
    ('next_best_content(uuid,text,integer)', 'public._rpc_is_service() OR p_user_id = auth.uid()'),
    ('get_user_weekly_rank(uuid)', 'public._rpc_can_access_user(p_user_id)'),
    ('get_user_rank_details(uuid)', 'public._rpc_can_access_user(p_user_id)'),
    ('compute_student_risk_score(uuid)', 'public._rpc_can_access_user(p_user_id)'),
    ('predict_user_risk(uuid)', 'public._rpc_can_access_user(p_user_id)'),
    ('trigger_risk_intervention(uuid)', 'public._rpc_is_service() OR (auth.uid() <> (SELECT rp.user_id FROM public.risk_predictions rp WHERE rp.id = p_prediction_id) AND public._rpc_can_access_user((SELECT rp.user_id FROM public.risk_predictions rp WHERE rp.id = p_prediction_id)))'),
    ('check_feature_access(text,text)', 'public._rpc_can_access_school(p_school_id)'),
    ('get_subscription_summary(text)', 'public._rpc_can_access_school(p_school_id)'),
    ('get_school_seat_usage(text)', 'public._rpc_can_access_school(p_school_id)'),
    ('get_audit_log_filtered(text,uuid,date,date,integer,integer)', 'public._rpc_is_service() OR public.has_role(auth.uid(), ''admin_rede'')'),
    ('update_quiz_theta(uuid,text,integer)', 'public._rpc_is_service() OR EXISTS (SELECT 1 FROM public.quiz_sessions qs WHERE qs.id = p_session_id AND qs.user_id = auth.uid())')
  ) AS t(sig, cond) LOOP
    def := pg_get_functiondef(('public.' || r.sig)::regprocedure);
    IF position('/*rpc_guard*/' in def) > 0 THEN CONTINUE; END IF;
    g := E'\nBEGIN\n  /*rpc_guard*/ IF NOT coalesce((' || r.cond || E'), false) THEN RAISE EXCEPTION ''forbidden'' USING ERRCODE = ''42501''; END IF;\n';
    def := regexp_replace(def, E'\\nBEGIN\\n', g);
    EXECUTE def;
  END LOOP;
END $do$;

CREATE OR REPLACE FUNCTION public.get_invite_for_intent(p_reference text)
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE v public.purchase_intents%ROWTYPE;
BEGIN
  IF length(coalesce(p_reference,'')) < 16 THEN RETURN jsonb_build_object('ok', false); END IF;
  SELECT * INTO v FROM public.purchase_intents WHERE external_reference = p_reference;
  IF NOT FOUND THEN RETURN jsonb_build_object('ok', false); END IF;
  RETURN jsonb_build_object(
    'ok', true, 'status', v.status,
    'invite_token', CASE WHEN v.status = 'paid' THEN v.invite_token END,
    'school_name', v.school_name);
END $function$;

CREATE OR REPLACE FUNCTION public.get_class_leaderboard(p_class_id text, p_limit integer DEFAULT 20)
 RETURNS TABLE(rank bigint, user_id uuid, name text, avatar_id text, xp_earned integer)
 LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
  SELECT ROW_NUMBER() OVER (ORDER BY w.xp_earned DESC), w.user_id, p.name, p.avatar_id, w.xp_earned
  FROM public.weekly_xp w
  JOIN public.profiles p ON p.user_id = w.user_id
  WHERE w.week_start = date_trunc('week', CURRENT_DATE)::DATE
    AND p.class_id = p_class_id
    AND public._rpc_can_access_school(p.school_id)
  ORDER BY w.xp_earned DESC
  LIMIT LEAST(GREATEST(p_limit, 1), 100);
$function$;

CREATE OR REPLACE FUNCTION public.get_network_health_scores()
 RETURNS TABLE(school_id text, node_name text, score numeric, churn_risk text, dau_7d integer, mau integer, total_users integer, last_computed date)
 LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
  SELECT sn.school_id, sn.node_name, COALESCE(hs.score, 0)::numeric, COALESCE(hs.churn_risk, 'critical'),
    COALESCE(hs.dau_7d, 0), COALESCE(hs.mau, 0), COALESCE(hs.total_users, 0), hs.computed_at
  FROM public.school_nodes sn
  LEFT JOIN public.school_health_scores hs
    ON hs.school_id = sn.school_id
   AND hs.computed_at = (SELECT MAX(computed_at) FROM public.school_health_scores WHERE school_id = sn.school_id)
  WHERE public._rpc_is_service() OR public.has_role(auth.uid(), 'admin_rede')
  ORDER BY COALESCE(hs.score, 0) ASC;
$function$;

CREATE OR REPLACE FUNCTION public.get_school_role_distribution(p_school_id text)
 RETURNS TABLE(role text, count bigint)
 LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
  SELECT ur.role::text, COUNT(*)::bigint
  FROM public.user_roles ur
  JOIN public.profiles p ON p.user_id = ur.user_id
  WHERE p.school_id = p_school_id AND public._rpc_can_access_school(p_school_id)
  GROUP BY ur.role ORDER BY count DESC;
$function$;

CREATE OR REPLACE FUNCTION public.search_evidence_semantic(query_embedding vector, match_threshold double precision DEFAULT 0.75, match_count integer DEFAULT 5)
 RETURNS TABLE(evidence_id uuid, excerpt text, similarity double precision)
 LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
  SELECT ee.evidence_id, ee.content_excerpt, 1 - (ee.embedding <=> query_embedding) AS similarity
  FROM public.evidence_embeddings ee
  JOIN public.evidence_items ei ON ei.id = ee.evidence_id
  WHERE ei.status = 'approved'
    AND (ei.user_id = auth.uid() OR public._rpc_can_access_school(ei.school_id::text))
    AND 1 - (ee.embedding <=> query_embedding) > match_threshold
  ORDER BY ee.embedding <=> query_embedding LIMIT LEAST(GREATEST(match_count, 1), 50);
$function$;