
-- ============================================================
-- WWP Gamified Learning OS — Migration
-- Tree-of-Thoughts: tudo isolado em wwp_*, RLS por user_id, RPC server-side
-- ============================================================

-- 1. Carteira IFT
CREATE TABLE public.wwp_ift_wallet (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  ift_balance INTEGER NOT NULL DEFAULT 0,
  total_xp INTEGER NOT NULL DEFAULT 0,
  level INTEGER NOT NULL DEFAULT 1,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.wwp_ift_wallet ENABLE ROW LEVEL SECURITY;
CREATE POLICY "wwp_wallet_select_own" ON public.wwp_ift_wallet FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "wwp_wallet_insert_own" ON public.wwp_ift_wallet FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "wwp_wallet_update_own" ON public.wwp_ift_wallet FOR UPDATE USING (auth.uid() = user_id);

-- 2. Transações IFT
CREATE TABLE public.wwp_ift_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  action_id TEXT NOT NULL,
  driver_slug TEXT,
  ift_delta INTEGER NOT NULL,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.wwp_ift_transactions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "wwp_tx_select_own" ON public.wwp_ift_transactions FOR SELECT USING (auth.uid() = user_id);
CREATE INDEX idx_wwp_tx_user_date ON public.wwp_ift_transactions(user_id, created_at DESC);
CREATE INDEX idx_wwp_tx_action ON public.wwp_ift_transactions(user_id, action_id, created_at DESC);

-- 3. Progresso por dinâmica
CREATE TABLE public.wwp_dynamic_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  driver_slug TEXT NOT NULL,
  dynamic_id TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'started' CHECK (status IN ('started','in_progress','completed','mastered')),
  score INTEGER,
  attempts INTEGER NOT NULL DEFAULT 1,
  metadata JSONB DEFAULT '{}'::jsonb,
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at TIMESTAMPTZ,
  UNIQUE (user_id, driver_slug, dynamic_id)
);
ALTER TABLE public.wwp_dynamic_progress ENABLE ROW LEVEL SECURITY;
CREATE POLICY "wwp_prog_select_own" ON public.wwp_dynamic_progress FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "wwp_prog_insert_own" ON public.wwp_dynamic_progress FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "wwp_prog_update_own" ON public.wwp_dynamic_progress FOR UPDATE USING (auth.uid() = user_id);
CREATE INDEX idx_wwp_prog_user_driver ON public.wwp_dynamic_progress(user_id, driver_slug);

-- 4. Badges
CREATE TABLE public.wwp_badges_earned (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  badge_id TEXT NOT NULL,
  earned_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, badge_id)
);
ALTER TABLE public.wwp_badges_earned ENABLE ROW LEVEL SECURITY;
CREATE POLICY "wwp_badge_select_own" ON public.wwp_badges_earned FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "wwp_badge_insert_own" ON public.wwp_badges_earned FOR INSERT WITH CHECK (auth.uid() = user_id);

-- 5. Action Log (registro de ação real-world)
CREATE TABLE public.wwp_action_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  driver_slug TEXT NOT NULL,
  action_text TEXT NOT NULL,
  evidence_url TEXT,
  reflection TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.wwp_action_log ENABLE ROW LEVEL SECURITY;
CREATE POLICY "wwp_action_select_own" ON public.wwp_action_log FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "wwp_action_insert_own" ON public.wwp_action_log FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "wwp_action_delete_own" ON public.wwp_action_log FOR DELETE USING (auth.uid() = user_id);

-- 6. Streaks
CREATE TABLE public.wwp_streaks (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  current_streak INTEGER NOT NULL DEFAULT 0,
  longest_streak INTEGER NOT NULL DEFAULT 0,
  grace_days_left INTEGER NOT NULL DEFAULT 2,
  last_action_date DATE,
  opt_in BOOLEAN NOT NULL DEFAULT false,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.wwp_streaks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "wwp_streak_select_own" ON public.wwp_streaks FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "wwp_streak_upsert_own" ON public.wwp_streaks FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "wwp_streak_update_own" ON public.wwp_streaks FOR UPDATE USING (auth.uid() = user_id);

-- 7. Sessões AlegrIA WWP
CREATE TABLE public.wwp_chatbot_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  driver_slug TEXT NOT NULL DEFAULT 'global',
  messages JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.wwp_chatbot_sessions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "wwp_chat_select_own" ON public.wwp_chatbot_sessions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "wwp_chat_insert_own" ON public.wwp_chatbot_sessions FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "wwp_chat_update_own" ON public.wwp_chatbot_sessions FOR UPDATE USING (auth.uid() = user_id);
CREATE INDEX idx_wwp_chat_user_driver ON public.wwp_chatbot_sessions(user_id, driver_slug, updated_at DESC);

-- 8. Histórico de PDFs
CREATE TABLE public.wwp_pdf_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  driver_slug TEXT NOT NULL,
  pdf_type TEXT NOT NULL CHECK (pdf_type IN ('technical','poetry')),
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.wwp_pdf_history ENABLE ROW LEVEL SECURITY;
CREATE POLICY "wwp_pdf_select_own" ON public.wwp_pdf_history FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "wwp_pdf_insert_own" ON public.wwp_pdf_history FOR INSERT WITH CHECK (auth.uid() = user_id);

-- 9. ExplainWhy views (analytics pedagógicas)
CREATE TABLE public.wwp_explain_why_views (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  concept_id TEXT NOT NULL,
  driver_slug TEXT,
  viewed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.wwp_explain_why_views ENABLE ROW LEVEL SECURITY;
CREATE POLICY "wwp_ew_select_own" ON public.wwp_explain_why_views FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "wwp_ew_insert_own" ON public.wwp_explain_why_views FOR INSERT WITH CHECK (auth.uid() = user_id);

-- ============================================================
-- RPC: award_wwp_ift — credita IFT respeitando caps diários do JSON
-- ============================================================
CREATE OR REPLACE FUNCTION public.award_wwp_ift(
  p_action_id TEXT,
  p_driver_slug TEXT,
  p_ift_delta INTEGER,
  p_daily_cap INTEGER,
  p_metadata JSONB DEFAULT '{}'::jsonb
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_today_total INTEGER;
  v_new_balance INTEGER;
BEGIN
  IF v_uid IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'not_authenticated');
  END IF;

  -- Quanto já ganhou hoje nesta action
  SELECT COALESCE(SUM(ift_delta), 0)
    INTO v_today_total
    FROM public.wwp_ift_transactions
   WHERE user_id = v_uid
     AND action_id = p_action_id
     AND created_at >= date_trunc('day', now());

  IF v_today_total + p_ift_delta > p_daily_cap THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'daily_cap_reached', 'today_total', v_today_total, 'cap', p_daily_cap);
  END IF;

  -- Garante carteira
  INSERT INTO public.wwp_ift_wallet (user_id, ift_balance, total_xp)
  VALUES (v_uid, 0, 0)
  ON CONFLICT (user_id) DO NOTHING;

  -- Aplica
  INSERT INTO public.wwp_ift_transactions (user_id, action_id, driver_slug, ift_delta, metadata)
  VALUES (v_uid, p_action_id, p_driver_slug, p_ift_delta, p_metadata);

  UPDATE public.wwp_ift_wallet
     SET ift_balance = ift_balance + p_ift_delta,
         total_xp = total_xp + p_ift_delta,
         level = GREATEST(1, FLOOR((total_xp + p_ift_delta) / 100.0)::int + 1),
         updated_at = now()
   WHERE user_id = v_uid
   RETURNING ift_balance INTO v_new_balance;

  RETURN jsonb_build_object('ok', true, 'new_balance', v_new_balance, 'awarded', p_ift_delta);
END;
$$;

GRANT EXECUTE ON FUNCTION public.award_wwp_ift(TEXT, TEXT, INTEGER, INTEGER, JSONB) TO authenticated;
