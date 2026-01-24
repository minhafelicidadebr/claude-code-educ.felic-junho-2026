-- Function to award badge if not already earned
CREATE OR REPLACE FUNCTION public.award_badge_if_not_exists(
    p_user_id UUID,
    p_badge_id TEXT
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
    INSERT INTO public.badges_earned (user_id, badge_id)
    VALUES (p_user_id, p_badge_id)
    ON CONFLICT DO NOTHING;
    
    -- Create notification for badge earned
    IF FOUND THEN
        INSERT INTO public.notifications (user_id, type, title, message, link_to)
        VALUES (
            p_user_id,
            'SUCCESS',
            '🏆 Nova Conquista Desbloqueada!',
            'Você conquistou um novo badge! Confira seu perfil para ver.',
            '/perfil'
        );
    END IF;
END;
$$;

-- Trigger function for first check-in and streak badges
CREATE OR REPLACE FUNCTION public.check_checkin_badges()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
    total_checkins INTEGER;
    current_streak INTEGER;
    early_checkins INTEGER;
BEGIN
    -- Get current stats
    SELECT total_check_ins, streak INTO total_checkins, current_streak
    FROM public.gamification_stats
    WHERE user_id = NEW.user_id;
    
    -- Count early check-ins (before 8 AM) - simplified check using created_at time
    SELECT COUNT(*) INTO early_checkins
    FROM public.check_ins
    WHERE user_id = NEW.user_id
    AND EXTRACT(HOUR FROM created_at) < 8;
    
    -- First check-in badge (b2 - Investigador) - repurposing for first check-in
    -- Using a new badge ID for first check-in
    IF total_checkins = 1 THEN
        PERFORM award_badge_if_not_exists(NEW.user_id, 'first_checkin');
    END IF;
    
    -- 7-day streak badge (b4 - Mente Blindada)
    IF current_streak >= 7 THEN
        PERFORM award_badge_if_not_exists(NEW.user_id, 'b4');
    END IF;
    
    -- Early bird badge (b6 - Madrugador) - 5 early check-ins
    IF early_checkins >= 5 THEN
        PERFORM award_badge_if_not_exists(NEW.user_id, 'b6');
    END IF;
    
    RETURN NEW;
END;
$$;

-- Create trigger for check-in badges
DROP TRIGGER IF EXISTS trigger_check_checkin_badges ON public.check_ins;
CREATE TRIGGER trigger_check_checkin_badges
    AFTER INSERT ON public.check_ins
    FOR EACH ROW
    EXECUTE FUNCTION public.check_checkin_badges();

-- Trigger function for mission completion badges
CREATE OR REPLACE FUNCTION public.check_mission_badges()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
    total_missions INTEGER;
    social_missions INTEGER;
BEGIN
    -- Count total completed missions
    SELECT COUNT(*) INTO total_missions
    FROM public.missions_completed
    WHERE user_id = NEW.user_id;
    
    -- Count social missions (m2, m7 - connection-related missions)
    SELECT COUNT(*) INTO social_missions
    FROM public.missions_completed
    WHERE user_id = NEW.user_id
    AND mission_id IN ('m2', 'm7');
    
    -- First mission badge (b1 - Primeiros Passos)
    IF total_missions = 1 THEN
        PERFORM award_badge_if_not_exists(NEW.user_id, 'b1');
    END IF;
    
    -- Social connector badge (b3) - 3 social missions
    IF social_missions >= 3 THEN
        PERFORM award_badge_if_not_exists(NEW.user_id, 'b3');
    END IF;
    
    RETURN NEW;
END;
$$;

-- Create trigger for mission badges
DROP TRIGGER IF EXISTS trigger_check_mission_badges ON public.missions_completed;
CREATE TRIGGER trigger_check_mission_badges
    AFTER INSERT ON public.missions_completed
    FOR EACH ROW
    EXECUTE FUNCTION public.check_mission_badges();

-- Trigger function for diagnostic completion badges
CREATE OR REPLACE FUNCTION public.check_diagnostic_badges()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
    total_diagnostics INTEGER;
BEGIN
    -- Count total diagnostics
    SELECT COUNT(*) INTO total_diagnostics
    FROM public.diagnostic_results
    WHERE user_id = NEW.user_id;
    
    -- First diagnostic badge (b2 - Investigador)
    IF total_diagnostics = 1 THEN
        PERFORM award_badge_if_not_exists(NEW.user_id, 'b2');
    END IF;
    
    RETURN NEW;
END;
$$;

-- Create trigger for diagnostic badges
DROP TRIGGER IF EXISTS trigger_check_diagnostic_badges ON public.diagnostic_results;
CREATE TRIGGER trigger_check_diagnostic_badges
    AFTER INSERT ON public.diagnostic_results
    FOR EACH ROW
    EXECUTE FUNCTION public.check_diagnostic_badges();

-- Trigger function for academy progress badges
CREATE OR REPLACE FUNCTION public.check_academy_badges()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
    completed_courses INTEGER;
BEGIN
    -- Only check when content is marked as completed
    IF NEW.completed = true AND (OLD IS NULL OR OLD.completed = false) THEN
        -- Count unique completed courses (at least one content completed per course)
        SELECT COUNT(DISTINCT course_id) INTO completed_courses
        FROM public.academy_progress
        WHERE user_id = NEW.user_id
        AND completed = true;
        
        -- First course completion badge
        IF completed_courses >= 1 THEN
            PERFORM award_badge_if_not_exists(NEW.user_id, 'first_course');
        END IF;
    END IF;
    
    RETURN NEW;
END;
$$;

-- Create trigger for academy badges
DROP TRIGGER IF EXISTS trigger_check_academy_badges ON public.academy_progress;
CREATE TRIGGER trigger_check_academy_badges
    AFTER INSERT OR UPDATE ON public.academy_progress
    FOR EACH ROW
    EXECUTE FUNCTION public.check_academy_badges();

-- Add unique constraint to prevent duplicate badges
ALTER TABLE public.badges_earned 
ADD CONSTRAINT unique_user_badge UNIQUE (user_id, badge_id);