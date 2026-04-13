
-- =============================================
-- BOSS BATTLES SYSTEM
-- =============================================
CREATE TABLE public.boss_battles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  school_id TEXT NOT NULL,
  class_id TEXT,
  season_chapter INTEGER NOT NULL DEFAULT 1,
  antagonist_id TEXT NOT NULL,
  antagonist_name TEXT NOT NULL,
  antagonist_emoji TEXT NOT NULL DEFAULT '👾',
  max_hp INTEGER NOT NULL,
  current_hp INTEGER NOT NULL,
  starts_at TIMESTAMPTZ NOT NULL,
  ends_at TIMESTAMPTZ NOT NULL,
  status TEXT NOT NULL DEFAULT 'scheduled',
  winner_summary JSONB DEFAULT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_boss_battles_school_status ON public.boss_battles(school_id, status);
CREATE INDEX idx_boss_battles_active ON public.boss_battles(status, ends_at);
ALTER TABLE public.boss_battles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view boss battles" ON public.boss_battles FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins manage boss battles" ON public.boss_battles FOR ALL TO authenticated USING (is_admin(auth.uid())) WITH CHECK (is_admin(auth.uid()));

CREATE TABLE public.boss_damage_log (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  battle_id UUID NOT NULL REFERENCES boss_battles(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  action_type TEXT NOT NULL,
  damage_dealt INTEGER NOT NULL,
  xp_bonus INTEGER NOT NULL DEFAULT 0,
  dealt_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_damage_log_battle ON public.boss_damage_log(battle_id, dealt_at DESC);
CREATE INDEX idx_damage_log_user ON public.boss_damage_log(user_id, battle_id);
ALTER TABLE public.boss_damage_log ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view damage log" ON public.boss_damage_log FOR SELECT TO authenticated USING (true);
CREATE POLICY "System inserts damage" ON public.boss_damage_log FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.deal_boss_damage(
  p_user_id UUID, p_battle_id UUID, p_action_type TEXT
) RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_battle boss_battles%ROWTYPE;
  v_damage INTEGER;
  v_new_hp INTEGER;
  v_victory BOOLEAN := false;
  v_xp_bonus INTEGER;
BEGIN
  SELECT * INTO v_battle FROM boss_battles WHERE id = p_battle_id AND status = 'active' FOR UPDATE NOWAIT;
  IF NOT FOUND THEN RETURN jsonb_build_object('success', false, 'error', 'battle_not_active'); END IF;
  IF now() > v_battle.ends_at THEN
    UPDATE boss_battles SET status = 'defeat' WHERE id = p_battle_id;
    RETURN jsonb_build_object('success', false, 'error', 'battle_expired');
  END IF;
  IF EXISTS (SELECT 1 FROM boss_damage_log WHERE user_id = p_user_id AND battle_id = p_battle_id AND action_type = p_action_type AND dealt_at > now() - interval '1 hour') THEN
    RETURN jsonb_build_object('success', false, 'error', 'throttled');
  END IF;
  v_damage := CASE p_action_type WHEN 'checkin' THEN 1 WHEN 'mission_easy' THEN 2 WHEN 'mission_medium' THEN 3 WHEN 'mission_hard' THEN 5 WHEN 'diagnostic_start' THEN 8 WHEN 'diagnostic_complete' THEN 15 WHEN 'collective_mission' THEN 4 ELSE 1 END;
  v_xp_bonus := v_damage * 10;
  v_new_hp := GREATEST(0, v_battle.current_hp - v_damage);
  v_victory := (v_new_hp = 0);
  UPDATE boss_battles SET current_hp = v_new_hp, status = CASE WHEN v_victory THEN 'victory' ELSE status END,
    winner_summary = CASE WHEN v_victory THEN (SELECT jsonb_build_object('victory_at', now(), 'total_participants', COUNT(DISTINCT user_id), 'total_damage', SUM(damage_dealt)) FROM boss_damage_log WHERE battle_id = p_battle_id) ELSE winner_summary END
  WHERE id = p_battle_id;
  INSERT INTO boss_damage_log (battle_id, user_id, action_type, damage_dealt, xp_bonus) VALUES (p_battle_id, p_user_id, p_action_type, v_damage, v_xp_bonus);
  UPDATE gamification_stats SET xp = xp + v_xp_bonus, updated_at = now() WHERE user_id = p_user_id;
  RETURN jsonb_build_object('success', true, 'damage_dealt', v_damage, 'xp_bonus', v_xp_bonus, 'boss_current_hp', v_new_hp, 'boss_max_hp', v_battle.max_hp, 'victory', v_victory, 'hp_percent', ROUND((v_new_hp::NUMERIC / v_battle.max_hp) * 100));
END;
$$;

-- =============================================
-- QUEST CHAINS
-- =============================================
CREATE TABLE public.quest_chains (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  perma_factor TEXT NOT NULL,
  total_steps INTEGER NOT NULL,
  completion_badge_id TEXT NOT NULL,
  completion_xp_bonus INTEGER NOT NULL DEFAULT 300,
  completion_gems INTEGER NOT NULL DEFAULT 2,
  unlock_level INTEGER NOT NULL DEFAULT 1,
  featured BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.quest_chains ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view quest chains" ON public.quest_chains FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins manage quest chains" ON public.quest_chains FOR ALL TO authenticated USING (is_admin(auth.uid())) WITH CHECK (is_admin(auth.uid()));

CREATE TABLE public.quest_steps (
  id TEXT PRIMARY KEY,
  chain_id TEXT NOT NULL REFERENCES quest_chains(id) ON DELETE CASCADE,
  step_number INTEGER NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  xp_reward INTEGER NOT NULL DEFAULT 50,
  requires_reflection BOOLEAN NOT NULL DEFAULT false,
  requires_social BOOLEAN NOT NULL DEFAULT false,
  requires_evidence BOOLEAN NOT NULL DEFAULT false,
  completion_condition JSONB NOT NULL DEFAULT '{}'::jsonb,
  narrative_reveal TEXT NOT NULL DEFAULT '',
  UNIQUE(chain_id, step_number)
);
ALTER TABLE public.quest_steps ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view quest steps" ON public.quest_steps FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins manage quest steps" ON public.quest_steps FOR ALL TO authenticated USING (is_admin(auth.uid())) WITH CHECK (is_admin(auth.uid()));

CREATE TABLE public.user_quest_progress (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  chain_id TEXT NOT NULL REFERENCES quest_chains(id) ON DELETE CASCADE,
  current_step INTEGER NOT NULL DEFAULT 1,
  completed_steps JSONB NOT NULL DEFAULT '[]'::jsonb,
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at TIMESTAMPTZ,
  UNIQUE(user_id, chain_id)
);
CREATE INDEX idx_quest_progress_user ON public.user_quest_progress(user_id, completed_at);
ALTER TABLE public.user_quest_progress ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own quest progress" ON public.user_quest_progress FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- =============================================
-- SOCIAL GIFTING
-- =============================================
CREATE TABLE public.social_gifts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  sender_id UUID NOT NULL,
  recipient_id UUID NOT NULL,
  message TEXT,
  coins_cost INTEGER NOT NULL DEFAULT 30,
  xp_granted INTEGER NOT NULL DEFAULT 50,
  gift_type TEXT NOT NULL DEFAULT 'energia',
  sent_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  read_at TIMESTAMPTZ,
  CONSTRAINT no_self_gift CHECK (sender_id != recipient_id)
);
CREATE INDEX idx_gifts_recipient ON social_gifts(recipient_id, read_at);
CREATE INDEX idx_gifts_sender_today ON social_gifts(sender_id, sent_at);
ALTER TABLE public.social_gifts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users view own gifts" ON public.social_gifts FOR SELECT TO authenticated USING (auth.uid() = sender_id OR auth.uid() = recipient_id);
CREATE POLICY "Users send gifts" ON public.social_gifts FOR INSERT TO authenticated WITH CHECK (auth.uid() = sender_id);
CREATE POLICY "Users mark gifts read" ON public.social_gifts FOR UPDATE TO authenticated USING (auth.uid() = recipient_id);

CREATE OR REPLACE FUNCTION public.send_social_gift(
  p_sender_id UUID, p_recipient_id UUID, p_message TEXT DEFAULT NULL, p_gift_type TEXT DEFAULT 'energia'
) RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_today_count INTEGER; v_sender_coins INTEGER;
BEGIN
  IF p_sender_id = p_recipient_id THEN RETURN jsonb_build_object('success', false, 'error', 'no_self_gift'); END IF;
  SELECT COUNT(*) INTO v_today_count FROM social_gifts WHERE sender_id = p_sender_id AND sent_at > date_trunc('day', now());
  IF v_today_count >= 3 THEN RETURN jsonb_build_object('success', false, 'error', 'daily_limit_reached'); END IF;
  SELECT coins INTO v_sender_coins FROM gamification_stats WHERE user_id = p_sender_id;
  IF COALESCE(v_sender_coins, 0) < 30 THEN RETURN jsonb_build_object('success', false, 'error', 'insufficient_coins'); END IF;
  UPDATE gamification_stats SET coins = coins - 30, xp = xp + 20, updated_at = now() WHERE user_id = p_sender_id;
  UPDATE gamification_stats SET xp = xp + 50, updated_at = now() WHERE user_id = p_recipient_id;
  INSERT INTO social_gifts (sender_id, recipient_id, message, gift_type) VALUES (p_sender_id, p_recipient_id, p_message, p_gift_type);
  INSERT INTO notifications (user_id, type, title, message) VALUES (p_recipient_id, 'SUCCESS', 'Presente recebido! 🎁', COALESCE(p_message, 'Alguém enviou energia para você! +50 XP'));
  RETURN jsonb_build_object('success', true, 'coins_spent', 30, 'xp_bonus_sender', 20, 'gifts_remaining_today', 2 - v_today_count);
END;
$$;

-- =============================================
-- LGPD COMPLIANCE
-- =============================================
CREATE TABLE public.lgpd_consent_events (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  consent_type TEXT NOT NULL,
  granted BOOLEAN NOT NULL,
  ip_hash TEXT NOT NULL DEFAULT '',
  user_agent_hash TEXT NOT NULL DEFAULT '',
  terms_version TEXT NOT NULL DEFAULT '1.0',
  guardian_id UUID DEFAULT NULL,
  is_minor BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_consent_user ON lgpd_consent_events(user_id, consent_type, created_at DESC);
ALTER TABLE public.lgpd_consent_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own consent" ON public.lgpd_consent_events FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admins view all consent" ON public.lgpd_consent_events FOR SELECT TO authenticated USING (is_admin(auth.uid()));

CREATE TABLE public.lgpd_data_requests (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  request_type TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  completed_at TIMESTAMPTZ,
  download_url TEXT,
  download_expires_at TIMESTAMPTZ,
  rejection_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_data_requests_user ON lgpd_data_requests(user_id, status);
ALTER TABLE public.lgpd_data_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own requests" ON public.lgpd_data_requests FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admins view all requests" ON public.lgpd_data_requests FOR SELECT TO authenticated USING (is_admin(auth.uid()));

CREATE TABLE public.guardian_consents (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  minor_user_id UUID NOT NULL,
  guardian_name TEXT NOT NULL,
  guardian_email TEXT NOT NULL,
  guardian_cpf_hash TEXT NOT NULL DEFAULT '',
  relationship TEXT NOT NULL DEFAULT '',
  consented_at TIMESTAMPTZ,
  token TEXT NOT NULL UNIQUE DEFAULT encode(gen_random_bytes(24), 'hex'),
  token_expires_at TIMESTAMPTZ NOT NULL DEFAULT (now() + interval '48 hours'),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.guardian_consents ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users view own guardian consent" ON public.guardian_consents FOR SELECT TO authenticated USING (minor_user_id = auth.uid());
CREATE POLICY "Admins manage guardian consents" ON public.guardian_consents FOR ALL TO authenticated USING (is_admin(auth.uid())) WITH CHECK (is_admin(auth.uid()));

CREATE OR REPLACE FUNCTION public.lgpd_anonymize_user(p_user_id UUID)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_anon_id TEXT := 'anon_' || substr(md5(p_user_id::text), 1, 8);
BEGIN
  UPDATE profiles SET name = v_anon_id, email = v_anon_id || '@deleted.local', avatar_id = 'default', bio = NULL, updated_at = now() WHERE user_id = p_user_id;
  DELETE FROM check_ins WHERE user_id = p_user_id;
  DELETE FROM ai_chat_sessions WHERE user_id = p_user_id;
  DELETE FROM alegria_memory WHERE user_id = p_user_id;
  DELETE FROM diagnostic_results WHERE user_id = p_user_id;
  DELETE FROM lgpd_consent_events WHERE user_id = p_user_id;
  INSERT INTO audit_log (user_id, action, resource, metadata) VALUES (p_user_id, 'lgpd_anonymization', 'user', jsonb_build_object('anonymized_at', now(), 'anon_id', v_anon_id));
  RETURN jsonb_build_object('success', true, 'anon_id', v_anon_id);
END;
$$;

-- =============================================
-- AI USAGE LOG & RATE LIMITING
-- =============================================
CREATE TABLE public.ai_usage_log (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  school_id TEXT,
  plan_id TEXT NOT NULL DEFAULT 'free',
  dynamic_type TEXT NOT NULL,
  model_used TEXT NOT NULL,
  input_tokens INTEGER NOT NULL DEFAULT 0,
  output_tokens INTEGER NOT NULL DEFAULT 0,
  cost_usd NUMERIC(10,6) NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_ai_usage_user_month ON ai_usage_log(user_id, created_at);
ALTER TABLE public.ai_usage_log ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users view own usage" ON public.ai_usage_log FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "System inserts usage" ON public.ai_usage_log FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admins view all usage" ON public.ai_usage_log FOR SELECT TO authenticated USING (is_admin(auth.uid()));

CREATE OR REPLACE FUNCTION public.check_ai_rate_limit(p_user_id UUID, p_plan_id TEXT DEFAULT 'free')
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_monthly_calls INTEGER;
  v_daily_calls INTEGER;
  v_monthly_limit INTEGER;
  v_daily_limit INTEGER;
BEGIN
  v_monthly_limit := CASE p_plan_id WHEN 'free' THEN 60 WHEN 'starter' THEN 200 WHEN 'pro' THEN 500 ELSE 300 END;
  v_daily_limit := CASE p_plan_id WHEN 'free' THEN 5 WHEN 'starter' THEN 15 WHEN 'pro' THEN 40 ELSE 25 END;
  SELECT COUNT(*) INTO v_monthly_calls FROM ai_usage_log WHERE user_id = p_user_id AND created_at > date_trunc('month', now());
  SELECT COUNT(*) INTO v_daily_calls FROM ai_usage_log WHERE user_id = p_user_id AND created_at > date_trunc('day', now());
  RETURN jsonb_build_object(
    'allowed', (v_monthly_calls < v_monthly_limit AND v_daily_calls < v_daily_limit),
    'monthly_used', v_monthly_calls, 'monthly_limit', v_monthly_limit,
    'daily_used', v_daily_calls, 'daily_limit', v_daily_limit,
    'usage_pct', ROUND((v_monthly_calls::NUMERIC / v_monthly_limit) * 100)
  );
END;
$$;

-- =============================================
-- SM-2 SPACED REPETITION
-- =============================================
CREATE TABLE public.sm2_cards (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  card_id TEXT NOT NULL,
  card_type TEXT NOT NULL DEFAULT 'flashcard',
  perma_factor TEXT,
  repetition_count INTEGER NOT NULL DEFAULT 0,
  easiness_factor NUMERIC(4,2) NOT NULL DEFAULT 2.50,
  interval_days INTEGER NOT NULL DEFAULT 1,
  next_review_date DATE NOT NULL DEFAULT CURRENT_DATE + 1,
  last_quality INTEGER,
  accumulated_off_days INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, card_id)
);
CREATE INDEX idx_sm2_due ON sm2_cards(user_id, next_review_date);
CREATE INDEX idx_sm2_perma ON sm2_cards(user_id, perma_factor);
ALTER TABLE public.sm2_cards ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own cards" ON public.sm2_cards FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE TABLE public.sm2_reviews (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  card_id TEXT NOT NULL,
  quality INTEGER NOT NULL,
  response_time_ms INTEGER,
  ef_before NUMERIC(4,2),
  ef_after NUMERIC(4,2),
  interval_assigned INTEGER NOT NULL,
  reviewed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_sm2_reviews_user ON sm2_reviews(user_id, reviewed_at DESC);
ALTER TABLE public.sm2_reviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own reviews" ON public.sm2_reviews FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.sm2_review_card(
  p_user_id UUID, p_card_id TEXT, p_quality INTEGER, p_response_time_ms INTEGER DEFAULT NULL
) RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_card sm2_cards%ROWTYPE;
  v_new_ef NUMERIC(4,2);
  v_new_interval INTEGER;
  v_new_reps INTEGER;
  v_xp INTEGER;
  v_next DATE;
BEGIN
  SELECT * INTO v_card FROM sm2_cards WHERE user_id = p_user_id AND card_id = p_card_id FOR UPDATE;
  IF NOT FOUND THEN
    INSERT INTO sm2_cards (user_id, card_id) VALUES (p_user_id, p_card_id) RETURNING * INTO v_card;
  END IF;
  IF p_quality >= 3 THEN
    v_new_reps := v_card.repetition_count + 1;
    v_new_interval := CASE v_new_reps WHEN 1 THEN 1 WHEN 2 THEN 6 ELSE ROUND(v_card.interval_days * v_card.easiness_factor)::INTEGER END;
  ELSE
    v_new_reps := 0; v_new_interval := 1;
  END IF;
  v_new_ef := GREATEST(1.3, LEAST(2.5, v_card.easiness_factor + 0.1 - (5 - p_quality) * (0.08 + (5 - p_quality) * 0.02)));
  v_next := CURRENT_DATE + v_new_interval;
  v_xp := CASE WHEN v_card.repetition_count = 0 THEN 10 WHEN p_quality >= 4 THEN 5 ELSE 8 END;
  UPDATE sm2_cards SET repetition_count = v_new_reps, easiness_factor = v_new_ef, interval_days = v_new_interval, next_review_date = v_next, last_quality = p_quality, updated_at = now() WHERE user_id = p_user_id AND card_id = p_card_id;
  INSERT INTO sm2_reviews (user_id, card_id, quality, response_time_ms, ef_before, ef_after, interval_assigned) VALUES (p_user_id, p_card_id, p_quality, p_response_time_ms, v_card.easiness_factor, v_new_ef, v_new_interval);
  UPDATE gamification_stats SET xp = xp + v_xp, updated_at = now() WHERE user_id = p_user_id;
  RETURN jsonb_build_object('success', true, 'new_interval_days', v_new_interval, 'new_ef', v_new_ef, 'next_review', v_next, 'xp_earned', v_xp, 'graduated', (v_new_reps >= 3));
END;
$$;

-- =============================================
-- QUIZ ADAPTIVE (PSEUDO-IRT)
-- =============================================
CREATE TABLE public.quiz_item_bank (
  id TEXT PRIMARY KEY,
  perma_factor TEXT NOT NULL,
  difficulty_tier TEXT NOT NULL DEFAULT 'medium',
  pseudo_difficulty NUMERIC(3,1) NOT NULL DEFAULT 0.0,
  question_text TEXT NOT NULL,
  options JSONB NOT NULL DEFAULT '[]'::jsonb,
  correct_index INTEGER NOT NULL DEFAULT 0,
  explanation TEXT NOT NULL DEFAULT '',
  scientific_source TEXT,
  times_presented INTEGER NOT NULL DEFAULT 0,
  times_correct INTEGER NOT NULL DEFAULT 0,
  avg_response_time_ms INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_item_bank_factor_difficulty ON quiz_item_bank(perma_factor, difficulty_tier);
ALTER TABLE public.quiz_item_bank ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view items" ON public.quiz_item_bank FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins manage items" ON public.quiz_item_bank FOR ALL TO authenticated USING (is_admin(auth.uid())) WITH CHECK (is_admin(auth.uid()));

CREATE TABLE public.quiz_sessions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  perma_factor TEXT,
  session_type TEXT NOT NULL DEFAULT 'adaptive',
  theta_start NUMERIC(4,2) NOT NULL DEFAULT 0.0,
  theta_end NUMERIC(4,2) DEFAULT 0.0,
  items_presented INTEGER NOT NULL DEFAULT 0,
  items_correct INTEGER NOT NULL DEFAULT 0,
  xp_earned INTEGER NOT NULL DEFAULT 0,
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at TIMESTAMPTZ
);
ALTER TABLE public.quiz_sessions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own sessions" ON public.quiz_sessions FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE TABLE public.quiz_responses (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  session_id UUID NOT NULL REFERENCES quiz_sessions(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  item_id TEXT NOT NULL,
  selected_index INTEGER NOT NULL,
  correct BOOLEAN NOT NULL DEFAULT false,
  response_time_ms INTEGER,
  theta_before NUMERIC(4,2),
  theta_after NUMERIC(4,2),
  responded_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_responses_session ON quiz_responses(session_id);
ALTER TABLE public.quiz_responses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own responses" ON public.quiz_responses FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.update_quiz_theta(
  p_session_id UUID, p_item_id TEXT, p_selected_index INTEGER
) RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_session quiz_sessions%ROWTYPE;
  v_item quiz_item_bank%ROWTYPE;
  v_correct BOOLEAN;
  v_new_theta NUMERIC(4,2);
  v_step NUMERIC(3,2);
  v_xp INTEGER;
BEGIN
  SELECT * INTO v_session FROM quiz_sessions WHERE id = p_session_id FOR UPDATE;
  SELECT * INTO v_item FROM quiz_item_bank WHERE id = p_item_id;
  IF NOT FOUND THEN RETURN jsonb_build_object('success', false, 'error', 'item_not_found'); END IF;
  v_correct := (p_selected_index = v_item.correct_index);
  v_step := CASE v_item.difficulty_tier WHEN 'easy' THEN 0.2 WHEN 'medium' THEN 0.3 ELSE 0.5 END;
  v_new_theta := GREATEST(-2.0, LEAST(2.0, COALESCE(v_session.theta_end, 0) + (CASE WHEN v_correct THEN v_step ELSE -v_step END)));
  v_xp := CASE WHEN v_correct THEN CASE v_item.difficulty_tier WHEN 'easy' THEN 10 WHEN 'medium' THEN 15 ELSE 20 END ELSE 3 END;
  UPDATE quiz_sessions SET theta_end = v_new_theta, items_presented = items_presented + 1, items_correct = items_correct + CASE WHEN v_correct THEN 1 ELSE 0 END, xp_earned = xp_earned + v_xp WHERE id = p_session_id;
  INSERT INTO quiz_responses (session_id, user_id, item_id, selected_index, correct, theta_before, theta_after) VALUES (p_session_id, v_session.user_id, p_item_id, p_selected_index, v_correct, v_session.theta_end, v_new_theta);
  UPDATE quiz_item_bank SET times_presented = times_presented + 1, times_correct = times_correct + CASE WHEN v_correct THEN 1 ELSE 0 END WHERE id = p_item_id;
  UPDATE gamification_stats SET xp = xp + v_xp, updated_at = now() WHERE user_id = v_session.user_id;
  RETURN jsonb_build_object('correct', v_correct, 'new_theta', v_new_theta, 'next_difficulty', CASE WHEN v_new_theta < -0.5 THEN 'easy' WHEN v_new_theta < 0.5 THEN 'medium' ELSE 'hard' END, 'xp_earned', v_xp, 'explanation', v_item.explanation);
END;
$$;

-- =============================================
-- CONCEPT MASTERY (KNOWLEDGE GRAPH)
-- =============================================
CREATE TABLE public.concept_mastery (
  user_id UUID NOT NULL,
  concept_id TEXT NOT NULL,
  mastery_level NUMERIC(3,2) NOT NULL DEFAULT 0.0,
  confidence NUMERIC(3,2) NOT NULL DEFAULT 0.5,
  reviews_count INTEGER NOT NULL DEFAULT 0,
  last_reviewed TIMESTAMPTZ,
  PRIMARY KEY (user_id, concept_id)
);
ALTER TABLE public.concept_mastery ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own mastery" ON public.concept_mastery FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- =============================================
-- PROFESSOR COPILOT - RISK SCORE
-- =============================================
CREATE OR REPLACE FUNCTION public.compute_student_risk_score(p_user_id UUID)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_score INTEGER := 0;
  v_days_no_checkin INTEGER;
  v_streak INTEGER;
  v_missions_14d INTEGER;
  v_ai_sessions_14d INTEGER;
BEGIN
  SELECT COALESCE(EXTRACT(DAY FROM now() - MAX(created_at))::INTEGER, 14) INTO v_days_no_checkin FROM check_ins WHERE user_id = p_user_id;
  v_score := v_score + LEAST(30, v_days_no_checkin * 2);
  SELECT COALESCE(streak, 0) INTO v_streak FROM gamification_stats WHERE user_id = p_user_id;
  IF v_streak = 0 THEN v_score := v_score + 15; END IF;
  SELECT COUNT(*) INTO v_missions_14d FROM missions_completed WHERE user_id = p_user_id AND completed_at > now() - interval '14 days';
  IF v_missions_14d = 0 THEN v_score := v_score + 20; ELSIF v_missions_14d < 3 THEN v_score := v_score + 10; END IF;
  SELECT COUNT(*) INTO v_ai_sessions_14d FROM ai_chat_sessions WHERE user_id = p_user_id AND created_at > now() - interval '14 days';
  IF v_ai_sessions_14d = 0 THEN v_score := v_score + 10; END IF;
  v_score := LEAST(100, v_score);
  RETURN jsonb_build_object('user_id', p_user_id, 'risk_score', v_score, 'risk_tier', CASE WHEN v_score >= 61 THEN 'high' WHEN v_score >= 31 THEN 'medium' ELSE 'low' END,
    'signals', jsonb_build_object('days_no_checkin', v_days_no_checkin, 'streak_zero', v_streak = 0, 'missions_14d', v_missions_14d, 'ai_sessions_14d', v_ai_sessions_14d),
    'computed_at', now());
END;
$$;

-- =============================================
-- REFERRALS (VIRAL LOOP)
-- =============================================
CREATE TABLE public.referrals (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  referrer_id UUID NOT NULL,
  referred_id UUID,
  share_type TEXT NOT NULL DEFAULT 'passport',
  clicked_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  converted_at TIMESTAMPTZ,
  xp_credited INTEGER DEFAULT 0
);
CREATE INDEX idx_referrals_referrer ON referrals(referrer_id, converted_at);
ALTER TABLE public.referrals ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users view own referrals" ON public.referrals FOR SELECT TO authenticated USING (auth.uid() = referrer_id);
CREATE POLICY "System inserts referrals" ON public.referrals FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Admins view all referrals" ON public.referrals FOR SELECT TO authenticated USING (is_admin(auth.uid()));

CREATE OR REPLACE FUNCTION public.credit_referral(p_referred_id UUID)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_referrer_id UUID;
BEGIN
  SELECT referrer_id INTO v_referrer_id FROM referrals WHERE referred_id = p_referred_id AND converted_at IS NULL LIMIT 1;
  IF v_referrer_id IS NOT NULL THEN
    UPDATE gamification_stats SET xp = xp + 200, coins = coins + 50, updated_at = now() WHERE user_id = v_referrer_id;
    UPDATE referrals SET converted_at = now(), xp_credited = 200 WHERE referred_id = p_referred_id AND converted_at IS NULL;
    INSERT INTO notifications (user_id, type, title, message) VALUES (v_referrer_id, 'SUCCESS', 'Seu convite funcionou! 🌱', 'Alguém que você convidou acabou de se juntar. +200 XP!');
  END IF;
END;
$$;

-- Enable realtime for boss battles
ALTER PUBLICATION supabase_realtime ADD TABLE public.boss_battles;
ALTER PUBLICATION supabase_realtime ADD TABLE public.boss_damage_log;
