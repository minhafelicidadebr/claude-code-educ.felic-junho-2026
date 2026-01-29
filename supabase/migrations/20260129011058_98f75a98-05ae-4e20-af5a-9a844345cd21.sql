-- Weekly XP tracking table
CREATE TABLE public.weekly_xp (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL,
    week_start DATE NOT NULL,
    xp_earned INTEGER NOT NULL DEFAULT 0,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    UNIQUE(user_id, week_start)
);

-- Enable RLS
ALTER TABLE public.weekly_xp ENABLE ROW LEVEL SECURITY;

-- RLS policies
CREATE POLICY "Users can view all weekly XP for leaderboard"
ON public.weekly_xp FOR SELECT
USING (true);

CREATE POLICY "System can insert weekly XP"
ON public.weekly_xp FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "System can update weekly XP"
ON public.weekly_xp FOR UPDATE
USING (auth.uid() = user_id);

-- Index for fast leaderboard queries
CREATE INDEX idx_weekly_xp_week_start ON public.weekly_xp(week_start);
CREATE INDEX idx_weekly_xp_ranking ON public.weekly_xp(week_start, xp_earned DESC);

-- Function to track weekly XP automatically
CREATE OR REPLACE FUNCTION public.track_weekly_xp()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_week_start DATE;
BEGIN
    -- Get the Monday of current week
    v_week_start := date_trunc('week', CURRENT_DATE)::DATE;
    
    -- Upsert weekly XP
    INSERT INTO public.weekly_xp (user_id, week_start, xp_earned)
    VALUES (NEW.user_id, v_week_start, NEW.amount)
    ON CONFLICT (user_id, week_start) 
    DO UPDATE SET 
        xp_earned = weekly_xp.xp_earned + NEW.amount,
        updated_at = now();
    
    RETURN NEW;
END;
$$;

-- Trigger on xp_history
CREATE TRIGGER trigger_track_weekly_xp
    AFTER INSERT ON public.xp_history
    FOR EACH ROW
    EXECUTE FUNCTION public.track_weekly_xp();

-- Function to get weekly leaderboard (Top 10)
CREATE OR REPLACE FUNCTION public.get_weekly_leaderboard(p_limit INTEGER DEFAULT 10)
RETURNS TABLE (
    rank BIGINT,
    user_id UUID,
    name TEXT,
    avatar_id TEXT,
    xp_earned INTEGER,
    school_id TEXT,
    class_id TEXT
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT 
        ROW_NUMBER() OVER (ORDER BY w.xp_earned DESC) as rank,
        w.user_id,
        p.name,
        p.avatar_id,
        w.xp_earned,
        p.school_id,
        p.class_id
    FROM public.weekly_xp w
    JOIN public.profiles p ON p.user_id = w.user_id
    WHERE w.week_start = date_trunc('week', CURRENT_DATE)::DATE
    ORDER BY w.xp_earned DESC
    LIMIT p_limit;
$$;

-- Function to get user's weekly rank
CREATE OR REPLACE FUNCTION public.get_user_weekly_rank(p_user_id UUID)
RETURNS TABLE (
    global_rank BIGINT,
    school_rank BIGINT,
    class_rank BIGINT,
    xp_earned INTEGER
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_week_start DATE;
    v_user_school TEXT;
    v_user_class TEXT;
    v_user_xp INTEGER;
    v_global_rank BIGINT;
    v_school_rank BIGINT;
    v_class_rank BIGINT;
BEGIN
    v_week_start := date_trunc('week', CURRENT_DATE)::DATE;
    
    -- Get user's school and class
    SELECT school_id, class_id INTO v_user_school, v_user_class
    FROM public.profiles WHERE user_id = p_user_id;
    
    -- Get user's weekly XP
    SELECT COALESCE(xp_earned, 0) INTO v_user_xp
    FROM public.weekly_xp 
    WHERE user_id = p_user_id AND week_start = v_week_start;
    
    IF v_user_xp IS NULL THEN
        v_user_xp := 0;
    END IF;
    
    -- Calculate global rank
    SELECT COUNT(*) + 1 INTO v_global_rank
    FROM public.weekly_xp
    WHERE week_start = v_week_start AND xp_earned > v_user_xp;
    
    -- Calculate school rank
    IF v_user_school IS NOT NULL THEN
        SELECT COUNT(*) + 1 INTO v_school_rank
        FROM public.weekly_xp w
        JOIN public.profiles p ON p.user_id = w.user_id
        WHERE w.week_start = v_week_start 
        AND p.school_id = v_user_school 
        AND w.xp_earned > v_user_xp;
    ELSE
        v_school_rank := NULL;
    END IF;
    
    -- Calculate class rank
    IF v_user_class IS NOT NULL THEN
        SELECT COUNT(*) + 1 INTO v_class_rank
        FROM public.weekly_xp w
        JOIN public.profiles p ON p.user_id = w.user_id
        WHERE w.week_start = v_week_start 
        AND p.class_id = v_user_class 
        AND w.xp_earned > v_user_xp;
    ELSE
        v_class_rank := NULL;
    END IF;
    
    RETURN QUERY SELECT v_global_rank, v_school_rank, v_class_rank, v_user_xp;
END;
$$;

-- Enable realtime for weekly_xp
ALTER PUBLICATION supabase_realtime ADD TABLE public.weekly_xp;