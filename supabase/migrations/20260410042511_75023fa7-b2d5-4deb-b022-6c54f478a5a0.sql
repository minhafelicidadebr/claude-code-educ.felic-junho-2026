
-- ═══════════════════════════════════════════
-- AI CHAT SESSIONS
-- ═══════════════════════════════════════════
CREATE TABLE IF NOT EXISTS public.ai_chat_sessions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  title TEXT NOT NULL DEFAULT 'Nova conversa',
  dynamic_type TEXT NOT NULL DEFAULT 'chatbot',
  messages_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  message_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.ai_chat_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own chat sessions" ON public.ai_chat_sessions
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_chat_sessions_user ON public.ai_chat_sessions(user_id, updated_at DESC);

-- ═══════════════════════════════════════════
-- SCOPED LEADERBOARDS
-- ═══════════════════════════════════════════
CREATE OR REPLACE FUNCTION public.get_school_leaderboard(p_school_id TEXT, p_limit INTEGER DEFAULT 20)
RETURNS TABLE(rank BIGINT, user_id UUID, name TEXT, avatar_id TEXT, xp_earned INTEGER, class_id TEXT)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT
    ROW_NUMBER() OVER (ORDER BY w.xp_earned DESC),
    w.user_id, p.name, p.avatar_id, w.xp_earned, p.class_id
  FROM public.weekly_xp w
  JOIN public.profiles p ON p.user_id = w.user_id
  WHERE w.week_start = date_trunc('week', CURRENT_DATE)::DATE
    AND p.school_id = p_school_id
  ORDER BY w.xp_earned DESC
  LIMIT p_limit;
$$;

CREATE OR REPLACE FUNCTION public.get_class_leaderboard(p_class_id TEXT, p_limit INTEGER DEFAULT 20)
RETURNS TABLE(rank BIGINT, user_id UUID, name TEXT, avatar_id TEXT, xp_earned INTEGER)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT
    ROW_NUMBER() OVER (ORDER BY w.xp_earned DESC),
    w.user_id, p.name, p.avatar_id, w.xp_earned
  FROM public.weekly_xp w
  JOIN public.profiles p ON p.user_id = w.user_id
  WHERE w.week_start = date_trunc('week', CURRENT_DATE)::DATE
    AND p.class_id = p_class_id
  ORDER BY w.xp_earned DESC
  LIMIT p_limit;
$$;

CREATE OR REPLACE FUNCTION public.get_user_rank_details(p_user_id UUID)
RETURNS JSONB
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  v_school TEXT;
  v_class TEXT;
  v_xp INTEGER;
  v_global BIGINT;
  v_school_rank BIGINT;
  v_class_rank BIGINT;
  v_week DATE;
BEGIN
  v_week := date_trunc('week', CURRENT_DATE)::DATE;

  SELECT school_id, class_id INTO v_school, v_class
  FROM public.profiles WHERE user_id = p_user_id;

  SELECT xp_earned INTO v_xp
  FROM public.weekly_xp
  WHERE user_id = p_user_id AND week_start = v_week;

  IF v_xp IS NULL THEN v_xp := 0; END IF;

  SELECT COUNT(*) + 1 INTO v_global
  FROM public.weekly_xp
  WHERE week_start = v_week AND xp_earned > v_xp;

  IF v_school IS NOT NULL THEN
    SELECT COUNT(*) + 1 INTO v_school_rank
    FROM public.weekly_xp w
    JOIN public.profiles p ON p.user_id = w.user_id
    WHERE w.week_start = v_week AND p.school_id = v_school AND w.xp_earned > v_xp;
  END IF;

  IF v_class IS NOT NULL THEN
    SELECT COUNT(*) + 1 INTO v_class_rank
    FROM public.weekly_xp w
    JOIN public.profiles p ON p.user_id = w.user_id
    WHERE w.week_start = v_week AND p.class_id = v_class AND w.xp_earned > v_xp;
  END IF;

  RETURN jsonb_build_object(
    'global_rank', COALESCE(v_global, 0),
    'school_rank', v_school_rank,
    'class_rank', v_class_rank,
    'xp_earned', v_xp,
    'school_id', v_school,
    'class_id', v_class
  );
END;
$$;
