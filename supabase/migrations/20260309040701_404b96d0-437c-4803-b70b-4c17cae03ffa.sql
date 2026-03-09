-- Fix the ambiguous "xp_earned" column reference in get_user_weekly_rank
CREATE OR REPLACE FUNCTION public.get_user_weekly_rank(p_user_id uuid)
 RETURNS TABLE(global_rank bigint, school_rank bigint, class_rank bigint, xp_earned integer)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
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
    SELECT p.school_id, p.class_id INTO v_user_school, v_user_class
    FROM public.profiles p WHERE p.user_id = p_user_id;
    
    -- Get user's weekly XP (alias the table column clearly)
    SELECT COALESCE(wx.xp_earned, 0) INTO v_user_xp
    FROM public.weekly_xp wx
    WHERE wx.user_id = p_user_id AND wx.week_start = v_week_start;
    
    IF v_user_xp IS NULL THEN
        v_user_xp := 0;
    END IF;
    
    -- Calculate global rank
    SELECT COUNT(*) + 1 INTO v_global_rank
    FROM public.weekly_xp wx
    WHERE wx.week_start = v_week_start AND wx.xp_earned > v_user_xp;
    
    -- Calculate school rank
    IF v_user_school IS NOT NULL THEN
        SELECT COUNT(*) + 1 INTO v_school_rank
        FROM public.weekly_xp wx
        JOIN public.profiles p ON p.user_id = wx.user_id
        WHERE wx.week_start = v_week_start 
        AND p.school_id = v_user_school 
        AND wx.xp_earned > v_user_xp;
    ELSE
        v_school_rank := NULL;
    END IF;
    
    -- Calculate class rank
    IF v_user_class IS NOT NULL THEN
        SELECT COUNT(*) + 1 INTO v_class_rank
        FROM public.weekly_xp wx
        JOIN public.profiles p ON p.user_id = wx.user_id
        WHERE wx.week_start = v_week_start 
        AND p.class_id = v_user_class 
        AND wx.xp_earned > v_user_xp;
    ELSE
        v_class_rank := NULL;
    END IF;
    
    RETURN QUERY SELECT v_global_rank, v_school_rank, v_class_rank, v_user_xp;
END;
$function$;