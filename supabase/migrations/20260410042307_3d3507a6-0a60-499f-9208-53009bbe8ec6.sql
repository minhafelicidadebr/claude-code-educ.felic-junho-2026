
-- ═══════════════════════════════════════════
-- STORE PURCHASES TABLE
-- ═══════════════════════════════════════════
CREATE TABLE IF NOT EXISTS public.store_purchases (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  item_id TEXT NOT NULL,
  item_category TEXT NOT NULL,
  price_paid INTEGER NOT NULL DEFAULT 0,
  purchased_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, item_id)
);

ALTER TABLE public.store_purchases ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own purchases"
  ON public.store_purchases FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own purchases"
  ON public.store_purchases FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- ═══════════════════════════════════════════
-- WEEKLY REWARDS TABLE
-- ═══════════════════════════════════════════
CREATE TABLE IF NOT EXISTS public.weekly_rewards (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  week_start DATE NOT NULL,
  rank INTEGER NOT NULL,
  coins_awarded INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, week_start)
);

ALTER TABLE public.weekly_rewards ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own weekly rewards"
  ON public.weekly_rewards FOR SELECT
  USING (auth.uid() = user_id);

-- ═══════════════════════════════════════════
-- PURCHASE FUNCTION (atomic transaction)
-- ═══════════════════════════════════════════
CREATE OR REPLACE FUNCTION public.purchase_store_item(
  p_item_id TEXT,
  p_item_category TEXT,
  p_price INTEGER
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID;
  v_current_coins INTEGER;
BEGIN
  v_user_id := auth.uid();
  IF v_user_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Não autenticado');
  END IF;

  -- Check if already owned
  IF EXISTS(SELECT 1 FROM public.store_purchases WHERE user_id = v_user_id AND item_id = p_item_id) THEN
    RETURN jsonb_build_object('success', false, 'error', 'Item já adquirido');
  END IF;

  -- Get current coins
  SELECT coins INTO v_current_coins
  FROM public.gamification_stats
  WHERE user_id = v_user_id;

  IF v_current_coins IS NULL OR v_current_coins < p_price THEN
    RETURN jsonb_build_object('success', false, 'error', 'Moedas insuficientes', 'coins', COALESCE(v_current_coins, 0));
  END IF;

  -- Deduct coins
  UPDATE public.gamification_stats
  SET coins = coins - p_price, updated_at = now()
  WHERE user_id = v_user_id;

  -- Insert purchase
  INSERT INTO public.store_purchases (user_id, item_id, item_category, price_paid)
  VALUES (v_user_id, p_item_id, p_item_category, p_price);

  -- Audit log
  INSERT INTO public.audit_log (user_id, action, resource, metadata)
  VALUES (v_user_id, 'store_purchase', p_item_id,
    jsonb_build_object('category', p_item_category, 'price', p_price));

  -- XP bonus for purchase
  INSERT INTO public.xp_history (user_id, amount, source, description)
  VALUES (v_user_id, 25, 'store_purchase', 'Compra na Loja: ' || p_item_id);

  UPDATE public.gamification_stats
  SET xp = xp + 25
  WHERE user_id = v_user_id;

  RETURN jsonb_build_object(
    'success', true,
    'new_coins', v_current_coins - p_price,
    'item_id', p_item_id
  );
END;
$$;

-- ═══════════════════════════════════════════
-- WEEKLY REWARD DISTRIBUTION FUNCTION
-- ═══════════════════════════════════════════
CREATE OR REPLACE FUNCTION public.distribute_weekly_rewards()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_week DATE;
  v_entry RECORD;
  v_coins INTEGER;
  v_count INTEGER := 0;
BEGIN
  v_week := date_trunc('week', CURRENT_DATE - INTERVAL '7 days')::DATE;

  -- Skip if already distributed
  IF EXISTS(SELECT 1 FROM public.weekly_rewards WHERE week_start = v_week LIMIT 1) THEN
    RETURN jsonb_build_object('success', false, 'error', 'Recompensas já distribuídas para esta semana');
  END IF;

  FOR v_entry IN
    SELECT user_id, xp_earned,
      ROW_NUMBER() OVER (ORDER BY xp_earned DESC) AS rnk
    FROM public.weekly_xp
    WHERE week_start = v_week AND xp_earned > 0
    ORDER BY xp_earned DESC
    LIMIT 20
  LOOP
    -- Reward tiers: 1st=100, 2nd=75, 3rd=50, 4-10=25, 11-20=10
    v_coins := CASE
      WHEN v_entry.rnk = 1 THEN 100
      WHEN v_entry.rnk = 2 THEN 75
      WHEN v_entry.rnk = 3 THEN 50
      WHEN v_entry.rnk <= 10 THEN 25
      ELSE 10
    END;

    INSERT INTO public.weekly_rewards (user_id, week_start, rank, coins_awarded)
    VALUES (v_entry.user_id, v_week, v_entry.rnk, v_coins);

    UPDATE public.gamification_stats
    SET coins = coins + v_coins
    WHERE user_id = v_entry.user_id;

    INSERT INTO public.notifications (user_id, type, title, message, link_to)
    VALUES (v_entry.user_id, 'SUCCESS',
      '🏆 Recompensa Semanal!',
      'Você ficou em ' || v_entry.rnk || 'º lugar e ganhou ' || v_coins || ' moedas!',
      '/scoreboard');

    v_count := v_count + 1;
  END LOOP;

  RETURN jsonb_build_object('success', true, 'rewarded', v_count, 'week', v_week);
END;
$$;

-- Index for performance
CREATE INDEX IF NOT EXISTS idx_store_purchases_user ON public.store_purchases(user_id);
CREATE INDEX IF NOT EXISTS idx_weekly_rewards_user ON public.weekly_rewards(user_id);

-- Enable realtime for store_purchases
ALTER PUBLICATION supabase_realtime ADD TABLE public.store_purchases;
