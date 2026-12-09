
-- Helper: raise unless condition
CREATE OR REPLACE FUNCTION public._rpc_assert(_ok boolean)
RETURNS boolean LANGUAGE plpgsql IMMUTABLE SET search_path = public AS $$
BEGIN
  IF NOT coalesce(_ok, false) THEN RAISE EXCEPTION 'forbidden' USING ERRCODE = '42501'; END IF;
  RETURN true;
END $$;
GRANT EXECUTE ON FUNCTION public._rpc_assert(boolean) TO authenticated, service_role;

-- Inject guards into existing functions
DO $do$
DECLARE r record; def text; cond text; lang text;
BEGIN
  FOR r IN SELECT * FROM (VALUES
    ('compute_school_health_score', 'public._rpc_is_service() OR public.has_role(auth.uid(),''admin_rede'') OR (public.get_user_school_id(auth.uid()) = p_school_id AND public.has_role(auth.uid(),''gestor_escolar''))'),
    ('get_school_engagement_timeseries', 'public._rpc_can_access_school(p_school_id)'),
    ('get_school_perma_averages', 'public._rpc_can_access_school(p_school_id)'),
    ('get_school_dashboard_stats', 'public._rpc_can_access_school(p_school_id)'),
    ('compute_school_cert_snapshot', 'public._rpc_can_access_school(p_school_id)'),
    ('get_school_leaderboard', 'public._rpc_can_access_school(p_school_id)'),
    ('get_copsoq_school_scores', 'public._rpc_can_access_school(p_school_id)'),
    ('calculate_completion_rates', 'public._rpc_is_service() OR public.has_role(auth.uid(),''admin_rede'') OR (public.get_user_school_id(auth.uid()) = p_school_id AND (public.has_role(auth.uid(),''gestor_escolar'') OR public.has_role(auth.uid(),''professor_mentor'')))'),
    ('get_network_dashboard_stats', 'public._rpc_is_service() OR public.has_role(auth.uid(),''admin_rede'')'),
    ('get_ai_observatory_summary', 'public._rpc_is_service() OR public.has_role(auth.uid(),''admin_rede'')'),
    ('get_ai_safety_timeline', 'public._rpc_is_service() OR public.has_role(auth.uid(),''admin_rede'')'),
    ('get_ai_dynamics_breakdown', 'public._rpc_is_service() OR public.has_role(auth.uid(),''admin_rede'')'),
    ('check_ai_rate_limit', 'public._rpc_is_service() OR p_user_id = auth.uid()'),
    ('get_org_dashboard', 'public._rpc_is_service() OR public.has_role(auth.uid(),''admin_rede'') OR EXISTS (SELECT 1 FROM public.org_members om WHERE om.org_id = p_org_id AND om.user_id = auth.uid())'),
    ('deal_boss_damage', 'public._rpc_is_service() OR EXISTS (SELECT 1 FROM public.boss_battles bb WHERE bb.id = p_battle_id AND public.get_user_school_id(auth.uid()) = bb.school_id::text)')
  ) AS t(fn, cond)
  LOOP
    SELECT pg_get_functiondef(p.oid), l.lanname INTO def, lang
      FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace JOIN pg_language l ON l.oid = p.prolang
     WHERE n.nspname = 'public' AND p.proname = r.fn;
    IF def IS NULL THEN RAISE EXCEPTION 'missing function %', r.fn; END IF;
    IF position('/*rpc_guard2*/' in def) > 0 THEN CONTINUE; END IF;
    IF lang = 'sql' THEN
      def := regexp_replace(def, 'AS \$function\$', 'AS $function$ /*rpc_guard2*/ SELECT public._rpc_assert(' || r.cond || ');');
    ELSE
      def := regexp_replace(def, '\nBEGIN\s*\n', E'\nBEGIN\n  /*rpc_guard2*/ PERFORM public._rpc_assert(' || r.cond || E');\n');
    END IF;
    IF position('/*rpc_guard2*/' in def) = 0 THEN RAISE EXCEPTION 'guard not injected in %', r.fn; END IF;
    EXECUTE def;
  END LOOP;
END $do$;

-- Badge award helper is internal (used by triggers only)
REVOKE EXECUTE ON FUNCTION public.award_badge_if_not_exists(uuid, text) FROM PUBLIC, anon, authenticated;

-- School creation: only invited managers or network admins
CREATE OR REPLACE FUNCTION public.create_school_with_admin(p_school_name text, p_school_motto text DEFAULT NULL::text, p_city text DEFAULT 'Brasilia'::text, p_state text DEFAULT 'DF'::text, p_inep_code text DEFAULT NULL::text, p_admin_user_id uuid DEFAULT NULL::uuid)
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE v_sid text; v_uid uuid; v_caller uuid; v_current_school text; v_is_admin boolean;
BEGIN
  v_caller := auth.uid();
  IF v_caller IS NULL THEN RETURN jsonb_build_object('success', false, 'error', 'auth_required'); END IF;
  v_is_admin := public.has_role(v_caller, 'admin_rede');
  IF NOT v_is_admin AND NOT public.has_role(v_caller, 'gestor_escolar') THEN
    RETURN jsonb_build_object('success', false, 'error', 'not_allowed');
  END IF;
  IF p_admin_user_id IS NOT NULL AND p_admin_user_id <> v_caller AND NOT v_is_admin THEN
    RETURN jsonb_build_object('success', false, 'error', 'not_allowed');
  END IF;
  v_uid := COALESCE(p_admin_user_id, v_caller);
  SELECT school_id INTO v_current_school FROM public.profiles WHERE user_id = v_uid;
  IF v_current_school IS NOT NULL AND NOT v_is_admin THEN
    RETURN jsonb_build_object('success', false, 'error', 'already_in_school');
  END IF;
  v_sid := lower(regexp_replace(p_school_name, '[^a-zA-Z0-9]', '-', 'g')) || '-' || substr(gen_random_uuid()::text, 1, 6);
  INSERT INTO public.school_nodes (school_id, node_name, node_motto, city, state, inep_code)
  VALUES (v_sid, p_school_name, p_school_motto, p_city, p_state, p_inep_code);
  UPDATE public.profiles SET school_id = v_sid WHERE user_id = v_uid;
  INSERT INTO public.user_roles (user_id, role) VALUES (v_uid, 'gestor_escolar') ON CONFLICT (user_id, role) DO NOTHING;
  INSERT INTO public.audit_log (user_id, action, resource, metadata)
  VALUES (v_caller, 'school_created', v_sid, jsonb_build_object('school_name', p_school_name, 'admin_user', v_uid));
  RETURN jsonb_build_object('success', true, 'school_id', v_sid);
END; $function$;

-- Server-side store catalog
CREATE TABLE IF NOT EXISTS public.store_catalog (
  item_id text PRIMARY KEY,
  price integer NOT NULL CHECK (price > 0)
);
GRANT SELECT ON public.store_catalog TO authenticated;
GRANT ALL ON public.store_catalog TO service_role;
ALTER TABLE public.store_catalog ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Signed-in users read catalog" ON public.store_catalog FOR SELECT TO authenticated USING (auth.uid() IS NOT NULL);
INSERT INTO public.store_catalog (item_id, price) VALUES
('avatar-phoenix',500),('avatar-lotus',350),('avatar-wolf',350),('avatar-tree',200),('avatar-star',200),('avatar-wave',200),('avatar-sun',100),('avatar-moon',100),
('theme-aurora',750),('theme-sunset',450),('theme-forest',450),('theme-ocean',300),('theme-cosmos',300),('theme-cherry',150),
('badge-zen-master',1000),('badge-happiness-guru',800),('badge-flow-artist',400),('badge-heart-connector',400),('badge-purpose-finder',400),('badge-goal-crusher',250),('badge-vitality-champion',250),('badge-early-bird',100),('badge-night-owl',100),
('powerup-xp-boost',200),('powerup-streak-shield',150),('powerup-coin-magnet',100)
ON CONFLICT (item_id) DO UPDATE SET price = EXCLUDED.price;

CREATE OR REPLACE FUNCTION public.purchase_store_item(p_item_id text, p_item_category text, p_price integer)
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE v_user_id uuid; v_current_coins integer; v_price integer;
BEGIN
  v_user_id := auth.uid();
  IF v_user_id IS NULL THEN RETURN jsonb_build_object('success', false, 'error', 'Não autenticado'); END IF;
  SELECT price INTO v_price FROM public.store_catalog WHERE item_id = p_item_id;
  IF v_price IS NULL THEN RETURN jsonb_build_object('success', false, 'error', 'Item inválido'); END IF;
  IF EXISTS(SELECT 1 FROM public.store_purchases WHERE user_id = v_user_id AND item_id = p_item_id) THEN
    RETURN jsonb_build_object('success', false, 'error', 'Item já adquirido');
  END IF;
  SELECT coins INTO v_current_coins FROM public.gamification_stats WHERE user_id = v_user_id FOR UPDATE;
  IF v_current_coins IS NULL OR v_current_coins < v_price THEN
    RETURN jsonb_build_object('success', false, 'error', 'Moedas insuficientes', 'coins', COALESCE(v_current_coins, 0));
  END IF;
  UPDATE public.gamification_stats SET coins = coins - v_price, updated_at = now() WHERE user_id = v_user_id;
  INSERT INTO public.store_purchases (user_id, item_id, item_category, price_paid) VALUES (v_user_id, p_item_id, left(p_item_category, 50), v_price);
  INSERT INTO public.audit_log (user_id, action, resource, metadata) VALUES (v_user_id, 'store_purchase', p_item_id, jsonb_build_object('category', p_item_category, 'price', v_price));
  INSERT INTO public.xp_history (user_id, amount, source, description) VALUES (v_user_id, 25, 'store_purchase', 'Compra na Loja: ' || p_item_id);
  UPDATE public.gamification_stats SET xp = xp + 25 WHERE user_id = v_user_id;
  RETURN jsonb_build_object('success', true, 'new_coins', v_current_coins - v_price, 'item_id', p_item_id);
END; $function$;

-- Is the current statement issued directly by an end-user (not inside a privileged function)?
CREATE OR REPLACE FUNCTION public._is_end_user_write()
RETURNS boolean LANGUAGE sql STABLE SECURITY INVOKER SET search_path = public AS $$
  SELECT current_user IN ('authenticated', 'anon');
$$;

-- gamification_stats: protected counters cannot be written directly by users
CREATE OR REPLACE FUNCTION public.protect_gamification_stats()
RETURNS trigger LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
BEGIN
  IF public._is_end_user_write() THEN
    IF TG_OP = 'UPDATE' THEN
      NEW.xp := OLD.xp; NEW.coins := OLD.coins; NEW.streak := OLD.streak;
      NEW.longest_streak := OLD.longest_streak; NEW.total_check_ins := OLD.total_check_ins;
      NEW.last_check_in_date := OLD.last_check_in_date; NEW.user_id := OLD.user_id;
    ELSE
      NEW.xp := 0; NEW.coins := 0; NEW.streak := 0; NEW.longest_streak := 0; NEW.total_check_ins := 0; NEW.last_check_in_date := NULL;
    END IF;
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS a_protect_gamification_stats ON public.gamification_stats;
CREATE TRIGGER a_protect_gamification_stats BEFORE INSERT OR UPDATE ON public.gamification_stats
  FOR EACH ROW EXECUTE FUNCTION public.protect_gamification_stats();

-- xp_history: bounded client XP, applied server-side
CREATE OR REPLACE FUNCTION public._apply_client_xp(_uid uuid, _amount integer)
RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  UPDATE public.gamification_stats SET xp = xp + _amount, updated_at = now() WHERE user_id = _uid;
$$;
REVOKE EXECUTE ON FUNCTION public._apply_client_xp(uuid, integer) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.limit_client_xp()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_today integer;
BEGIN
  IF NEW.amount IS NULL OR NEW.amount < 1 OR NEW.amount > 500 THEN
    RAISE EXCEPTION 'invalid_xp_amount' USING ERRCODE = '22023';
  END IF;
  SELECT coalesce(sum(amount), 0) INTO v_today FROM public.xp_history
   WHERE user_id = NEW.user_id AND created_at >= date_trunc('day', now());
  IF v_today + NEW.amount > 1500 THEN
    RAISE EXCEPTION 'daily_xp_limit' USING ERRCODE = '22023';
  END IF;
  RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.limit_client_xp() FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.guard_client_xp()
RETURNS trigger LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
BEGIN
  IF public._is_end_user_write() THEN
    IF TG_WHEN = 'BEFORE' THEN
      IF NEW.amount IS NULL OR NEW.amount < 1 OR NEW.amount > 500 THEN
        RAISE EXCEPTION 'invalid_xp_amount' USING ERRCODE = '22023';
      END IF;
      IF (SELECT coalesce(sum(amount),0) FROM public.xp_history WHERE user_id = NEW.user_id AND created_at >= date_trunc('day', now())) + NEW.amount > 1500 THEN
        RAISE EXCEPTION 'daily_xp_limit' USING ERRCODE = '22023';
      END IF;
    ELSE
      PERFORM public._apply_client_xp(NEW.user_id, NEW.amount);
    END IF;
  END IF;
  RETURN NEW;
END $$;
DROP FUNCTION IF EXISTS public.limit_client_xp();
DROP TRIGGER IF EXISTS a_guard_client_xp ON public.xp_history;
CREATE TRIGGER a_guard_client_xp BEFORE INSERT ON public.xp_history FOR EACH ROW EXECUTE FUNCTION public.guard_client_xp();
DROP TRIGGER IF EXISTS a_apply_client_xp ON public.xp_history;
CREATE TRIGGER a_apply_client_xp AFTER INSERT ON public.xp_history FOR EACH ROW EXECUTE FUNCTION public.guard_client_xp();
GRANT EXECUTE ON FUNCTION public._is_end_user_write() TO authenticated, anon;

-- badges & battle damage only via server functions/triggers
DROP POLICY IF EXISTS "System can insert badges" ON public.badges_earned;
DROP POLICY IF EXISTS "System inserts damage" ON public.boss_damage_log;

-- check-ins: date must be today (±1 day for timezone/offline sync)
CREATE OR REPLACE FUNCTION public.guard_check_in_date()
RETURNS trigger LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
BEGIN
  IF public._is_end_user_write() THEN
    IF NEW.check_in_date IS NULL OR NEW.check_in_date < current_date - 1 OR NEW.check_in_date > current_date + 1 THEN
      NEW.check_in_date := current_date;
    END IF;
    NEW.sentiment_score := NULL; NEW.emotion_primary := NULL; NEW.sentiment_analyzed_at := NULL;
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS a_guard_check_in_date ON public.check_ins;
CREATE TRIGGER a_guard_check_in_date BEFORE INSERT ON public.check_ins FOR EACH ROW EXECUTE FUNCTION public.guard_check_in_date();

-- best practices: only reviewers publish
CREATE OR REPLACE FUNCTION public.guard_best_practice_status()
RETURNS trigger LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
BEGIN
  IF public._is_end_user_write() AND NOT (public.is_admin(auth.uid()) OR public.has_role(auth.uid(),'professor_mentor') OR public.has_role(auth.uid(),'gestor_escolar')) THEN
    IF TG_OP = 'INSERT' THEN
      IF NEW.status IN ('published','featured') THEN NEW.status := 'pending_review'; END IF;
      NEW.reviewed_by := NULL; NEW.reviewed_at := NULL; NEW.published_at := NULL;
    ELSE
      IF NEW.status IN ('published','featured') AND OLD.status IS DISTINCT FROM NEW.status THEN NEW.status := OLD.status; END IF;
      NEW.reviewed_by := OLD.reviewed_by; NEW.reviewed_at := OLD.reviewed_at; NEW.published_at := OLD.published_at;
    END IF;
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS a_guard_best_practice_status ON public.best_practices;
CREATE TRIGGER a_guard_best_practice_status BEFORE INSERT OR UPDATE ON public.best_practices FOR EACH ROW EXECUTE FUNCTION public.guard_best_practice_status();

-- collective missions: only mentors/managers complete or validate
CREATE OR REPLACE FUNCTION public.guard_collective_mission()
RETURNS trigger LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
BEGIN
  IF public._is_end_user_write() AND NOT (public.is_admin(auth.uid()) OR public.has_role(auth.uid(),'professor_mentor') OR public.has_role(auth.uid(),'gestor_escolar')) THEN
    IF TG_OP = 'INSERT' THEN
      IF NEW.status IN ('completed','validated') THEN NEW.status := 'active'; END IF;
      NEW.xp_earned := 0; NEW.completed_at := NULL; NEW.validated_by := NULL; NEW.validated_at := NULL; NEW.validation_notes := NULL;
    ELSE
      IF NEW.status IN ('completed','validated') AND OLD.status IS DISTINCT FROM NEW.status THEN NEW.status := OLD.status; END IF;
      NEW.xp_earned := OLD.xp_earned; NEW.completed_at := OLD.completed_at; NEW.validated_by := OLD.validated_by;
      NEW.validated_at := OLD.validated_at; NEW.validation_notes := OLD.validation_notes;
    END IF;
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS a_guard_collective_mission ON public.collective_missions;
CREATE TRIGGER a_guard_collective_mission BEFORE INSERT OR UPDATE ON public.collective_missions FOR EACH ROW EXECUTE FUNCTION public.guard_collective_mission();

-- embaixadoria content: only mentors/managers publish
CREATE OR REPLACE FUNCTION public.guard_embaixadoria_content()
RETURNS trigger LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
BEGIN
  IF public._is_end_user_write() AND NOT (public.is_admin(auth.uid()) OR public.has_role(auth.uid(),'professor_mentor') OR public.has_role(auth.uid(),'gestor_escolar')) THEN
    IF TG_OP = 'INSERT' THEN
      IF NEW.status IN ('published','approved') THEN NEW.status := 'draft'; END IF;
      NEW.xp_awarded := 0; NEW.reviewed_by := NULL; NEW.reviewed_at := NULL; NEW.review_notes := NULL; NEW.published_at := NULL;
    ELSE
      IF NEW.status IN ('published','approved') AND OLD.status IS DISTINCT FROM NEW.status THEN NEW.status := OLD.status; END IF;
      NEW.xp_awarded := OLD.xp_awarded; NEW.reviewed_by := OLD.reviewed_by; NEW.reviewed_at := OLD.reviewed_at;
      NEW.review_notes := OLD.review_notes; NEW.published_at := OLD.published_at;
    END IF;
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS a_guard_embaixadoria_content ON public.embaixadoria_content;
CREATE TRIGGER a_guard_embaixadoria_content BEFORE INSERT OR UPDATE ON public.embaixadoria_content FOR EACH ROW EXECUTE FUNCTION public.guard_embaixadoria_content();

-- NR-1 plans cannot start completed/evidenced
CREATE OR REPLACE FUNCTION public.guard_nr1_plan_insert()
RETURNS trigger LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
BEGIN
  IF public._is_end_user_write() AND NEW.status IN ('evidenciada','concluida') THEN
    NEW.status := 'backlog';
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS a_guard_nr1_plan_insert ON public.nr1_action_plans;
CREATE TRIGGER a_guard_nr1_plan_insert BEFORE INSERT ON public.nr1_action_plans FOR EACH ROW EXECUTE FUNCTION public.guard_nr1_plan_insert();

-- certification awards: admins only
DROP POLICY IF EXISTS "Gestores e admins inserem awards" ON public.certification_awards;
CREATE POLICY "Admins inserem awards" ON public.certification_awards FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin_rede'));

-- API keys: managers cannot raise their quota
CREATE OR REPLACE FUNCTION public.guard_api_key_quota()
RETURNS trigger LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
BEGIN
  IF public._is_end_user_write() AND NOT public.has_role(auth.uid(), 'admin_rede') THEN
    IF TG_OP = 'INSERT' THEN NEW.rate_limit_per_minute := 60;
    ELSE NEW.rate_limit_per_minute := OLD.rate_limit_per_minute; END IF;
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS a_guard_api_key_quota ON public.api_keys;
CREATE TRIGGER a_guard_api_key_quota BEFORE INSERT OR UPDATE ON public.api_keys FOR EACH ROW EXECUTE FUNCTION public.guard_api_key_quota();
