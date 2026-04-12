
-- User preferences for accessibility persistence
CREATE TABLE public.user_preferences (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE,
  high_contrast BOOLEAN NOT NULL DEFAULT false,
  large_text BOOLEAN NOT NULL DEFAULT false,
  reduced_motion BOOLEAN NOT NULL DEFAULT false,
  privacy_mode BOOLEAN NOT NULL DEFAULT false,
  reading_mode BOOLEAN NOT NULL DEFAULT false,
  color_blind_mode TEXT DEFAULT NULL,
  preferred_check_in_time TEXT DEFAULT NULL,
  notification_enabled BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.user_preferences ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own preferences" ON public.user_preferences FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own preferences" ON public.user_preferences FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own preferences" ON public.user_preferences FOR UPDATE USING (auth.uid() = user_id);

-- Daily login bonus tracking
CREATE TABLE public.daily_login_bonus (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  login_date DATE NOT NULL DEFAULT CURRENT_DATE,
  consecutive_day INTEGER NOT NULL DEFAULT 1,
  xp_earned INTEGER NOT NULL DEFAULT 0,
  coins_earned INTEGER NOT NULL DEFAULT 0,
  loot_box_type TEXT DEFAULT NULL,
  gems_earned INTEGER NOT NULL DEFAULT 0,
  week_start DATE NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, login_date)
);

ALTER TABLE public.daily_login_bonus ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own login bonus" ON public.daily_login_bonus FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own login bonus" ON public.daily_login_bonus FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Streak repair log
CREATE TABLE public.streak_repairs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  repaired_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  coins_spent INTEGER NOT NULL,
  streak_restored_to INTEGER NOT NULL,
  month_year TEXT NOT NULL DEFAULT to_char(now(), 'YYYY-MM')
);

ALTER TABLE public.streak_repairs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own streak repairs" ON public.streak_repairs FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own streak repairs" ON public.streak_repairs FOR INSERT WITH CHECK (auth.uid() = user_id);

-- AlegrIA cross-session memory
CREATE TABLE public.alegria_memory (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  memory_type TEXT NOT NULL CHECK (memory_type IN ('factual', 'emotional', 'preference', 'goal', 'achievement', 'risk')),
  content TEXT NOT NULL,
  salience_score FLOAT NOT NULL DEFAULT 0.8,
  source_session_id UUID DEFAULT NULL,
  last_referenced TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.alegria_memory ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own memories" ON public.alegria_memory FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own memories" ON public.alegria_memory FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own memories" ON public.alegria_memory FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own memories" ON public.alegria_memory FOR DELETE USING (auth.uid() = user_id);

-- Indexes
CREATE INDEX idx_user_preferences_user ON public.user_preferences(user_id);
CREATE INDEX idx_daily_login_bonus_user ON public.daily_login_bonus(user_id, login_date DESC);
CREATE INDEX idx_streak_repairs_user_month ON public.streak_repairs(user_id, month_year);
CREATE INDEX idx_alegria_memory_user_salience ON public.alegria_memory(user_id, salience_score DESC);

-- RPC: Claim daily login bonus atomically
CREATE OR REPLACE FUNCTION public.claim_daily_login_bonus(p_user_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_today DATE := CURRENT_DATE;
  v_yesterday DATE := CURRENT_DATE - 1;
  v_week_start DATE;
  v_consecutive INTEGER := 1;
  v_last_bonus RECORD;
  v_xp INTEGER;
  v_coins INTEGER;
  v_gems INTEGER := 0;
  v_loot TEXT := NULL;
  v_rewards JSONB;
BEGIN
  -- Check if already claimed today
  IF EXISTS (SELECT 1 FROM daily_login_bonus WHERE user_id = p_user_id AND login_date = v_today) THEN
    RETURN jsonb_build_object('success', false, 'error', 'already_claimed');
  END IF;

  -- Get last bonus to determine consecutive day
  SELECT * INTO v_last_bonus FROM daily_login_bonus
    WHERE user_id = p_user_id ORDER BY login_date DESC LIMIT 1;

  IF v_last_bonus IS NOT NULL AND v_last_bonus.login_date = v_yesterday THEN
    v_consecutive := LEAST(v_last_bonus.consecutive_day + 1, 7);
    v_week_start := v_last_bonus.week_start;
  ELSE
    v_consecutive := 1;
    v_week_start := v_today;
  END IF;

  -- Progressive rewards D1-D7
  CASE v_consecutive
    WHEN 1 THEN v_xp := 30; v_coins := 5;
    WHEN 2 THEN v_xp := 50; v_coins := 8;
    WHEN 3 THEN v_xp := 75; v_coins := 10;
    WHEN 4 THEN v_xp := 100; v_coins := 15;
    WHEN 5 THEN v_xp := 150; v_coins := 20;
    WHEN 6 THEN v_xp := 200; v_coins := 30; v_loot := 'COMMON';
    WHEN 7 THEN v_xp := 500; v_coins := 75; v_gems := 1; v_loot := 'RARE';
    ELSE v_xp := 30; v_coins := 5;
  END CASE;

  -- Insert bonus record
  INSERT INTO daily_login_bonus (user_id, login_date, consecutive_day, xp_earned, coins_earned, loot_box_type, gems_earned, week_start)
  VALUES (p_user_id, v_today, v_consecutive, v_xp, v_coins, v_loot, v_gems, v_week_start);

  -- Update gamification stats
  UPDATE gamification_stats SET
    xp = xp + v_xp,
    coins = coins + v_coins,
    updated_at = now()
  WHERE user_id = p_user_id;

  RETURN jsonb_build_object(
    'success', true,
    'day', v_consecutive,
    'xp', v_xp,
    'coins', v_coins,
    'gems', v_gems,
    'loot_box', v_loot
  );
END;
$$;

-- RPC: Repair streak with coins
CREATE OR REPLACE FUNCTION public.repair_streak(p_user_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_current_month TEXT := to_char(now(), 'YYYY-MM');
  v_repairs_this_month INTEGER;
  v_cost INTEGER;
  v_stats RECORD;
BEGIN
  -- Count repairs this month
  SELECT COUNT(*) INTO v_repairs_this_month
  FROM streak_repairs WHERE user_id = p_user_id AND month_year = v_current_month;

  IF v_repairs_this_month >= 2 THEN
    RETURN jsonb_build_object('success', false, 'error', 'max_repairs_reached');
  END IF;

  -- Cost: 50 + 25 per previous repair this month
  v_cost := 50 + (v_repairs_this_month * 25);

  -- Check coins
  SELECT * INTO v_stats FROM gamification_stats WHERE user_id = p_user_id;
  IF v_stats IS NULL OR v_stats.coins < v_cost THEN
    RETURN jsonb_build_object('success', false, 'error', 'insufficient_coins', 'cost', v_cost);
  END IF;

  -- Deduct coins and restore streak
  UPDATE gamification_stats SET
    coins = coins - v_cost,
    streak = v_stats.longest_streak,
    updated_at = now()
  WHERE user_id = p_user_id;

  INSERT INTO streak_repairs (user_id, coins_spent, streak_restored_to, month_year)
  VALUES (p_user_id, v_cost, v_stats.longest_streak, v_current_month);

  RETURN jsonb_build_object(
    'success', true,
    'coins_spent', v_cost,
    'streak_restored', v_stats.longest_streak,
    'repairs_remaining', 2 - v_repairs_this_month - 1
  );
END;
$$;
