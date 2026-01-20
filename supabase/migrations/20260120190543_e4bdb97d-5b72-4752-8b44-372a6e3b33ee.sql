
-- ============================================
-- REDE DO BEM-ESTAR - COMPLETE DATABASE SCHEMA
-- Premium MVP with Full Data Persistence
-- ============================================

-- 1. ENUM TYPES
-- ============================================
CREATE TYPE public.app_role AS ENUM ('admin_rede', 'gestor_escolar', 'professor_mentor', 'lider_estudantil', 'estudante', 'familia', 'parceiro', 'funcionario');
CREATE TYPE public.mission_category AS ENUM ('DAILY', 'WEEKLY', 'SPECIAL');
CREATE TYPE public.perma_factor AS ENUM ('P', 'E', 'R', 'M', 'A', 'V');
CREATE TYPE public.difficulty_level AS ENUM ('EASY', 'MEDIUM', 'HARD');
CREATE TYPE public.badge_rarity AS ENUM ('COMMON', 'RARE', 'EPIC', 'LEGENDARY');
CREATE TYPE public.notification_type AS ENUM ('SUCCESS', 'INFO', 'WARNING', 'MENTOR');
CREATE TYPE public.content_type AS ENUM ('VIDEO', 'ARTICLE', 'EXERCISE', 'QUIZ', 'REFLECTION');
CREATE TYPE public.league_type AS ENUM ('A', 'B');

-- 2. PROFILES TABLE
-- ============================================
CREATE TABLE public.profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
    name TEXT NOT NULL,
    email TEXT,
    avatar_id TEXT,
    school_id TEXT,
    class_id TEXT,
    league league_type DEFAULT 'A',
    has_completed_onboarding BOOLEAN DEFAULT FALSE,
    bio TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- 3. USER ROLES TABLE (Separate for security)
-- ============================================
CREATE TABLE public.user_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    role app_role NOT NULL DEFAULT 'estudante',
    granted_by UUID REFERENCES auth.users(id),
    granted_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
    UNIQUE (user_id, role)
);

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- 4. GAMIFICATION STATS TABLE
-- ============================================
CREATE TABLE public.gamification_stats (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
    xp INTEGER DEFAULT 0 NOT NULL CHECK (xp >= 0),
    coins INTEGER DEFAULT 0 NOT NULL CHECK (coins >= 0),
    streak INTEGER DEFAULT 0 NOT NULL CHECK (streak >= 0),
    longest_streak INTEGER DEFAULT 0 NOT NULL CHECK (longest_streak >= 0),
    total_check_ins INTEGER DEFAULT 0 NOT NULL CHECK (total_check_ins >= 0),
    last_check_in_date DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

ALTER TABLE public.gamification_stats ENABLE ROW LEVEL SECURITY;

-- 5. CHECK-INS TABLE
-- ============================================
CREATE TABLE public.check_ins (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    mood INTEGER NOT NULL CHECK (mood >= 1 AND mood <= 5),
    energy INTEGER NOT NULL CHECK (energy >= 1 AND energy <= 5),
    note TEXT,
    check_in_date DATE DEFAULT CURRENT_DATE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
    UNIQUE (user_id, check_in_date)
);

ALTER TABLE public.check_ins ENABLE ROW LEVEL SECURITY;

-- 6. BADGES EARNED TABLE
-- ============================================
CREATE TABLE public.badges_earned (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    badge_id TEXT NOT NULL,
    earned_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
    UNIQUE (user_id, badge_id)
);

ALTER TABLE public.badges_earned ENABLE ROW LEVEL SECURITY;

-- 7. MISSIONS COMPLETED TABLE
-- ============================================
CREATE TABLE public.missions_completed (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    mission_id TEXT NOT NULL,
    xp_earned INTEGER DEFAULT 0 NOT NULL,
    completed_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
    UNIQUE (user_id, mission_id)
);

ALTER TABLE public.missions_completed ENABLE ROW LEVEL SECURITY;

-- 8. DIAGNOSTIC RESULTS TABLE
-- ============================================
CREATE TABLE public.diagnostic_results (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    survey_id TEXT NOT NULL,
    scores JSONB NOT NULL DEFAULT '{}',
    overall_score NUMERIC(5,2) NOT NULL CHECK (overall_score >= 0 AND overall_score <= 100),
    answers JSONB NOT NULL DEFAULT '{}',
    time_spent INTEGER DEFAULT 0,
    completed_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

ALTER TABLE public.diagnostic_results ENABLE ROW LEVEL SECURITY;

-- 9. ACADEMY PROGRESS TABLE
-- ============================================
CREATE TABLE public.academy_progress (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    course_id TEXT NOT NULL,
    module_id TEXT NOT NULL,
    content_id TEXT NOT NULL,
    completed BOOLEAN DEFAULT FALSE,
    progress_percent INTEGER DEFAULT 0 CHECK (progress_percent >= 0 AND progress_percent <= 100),
    time_spent INTEGER DEFAULT 0,
    quiz_score NUMERIC(5,2),
    completed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
    UNIQUE (user_id, content_id)
);

ALTER TABLE public.academy_progress ENABLE ROW LEVEL SECURITY;

-- 10. XP HISTORY TABLE (for tracking XP gains)
-- ============================================
CREATE TABLE public.xp_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    amount INTEGER NOT NULL,
    source TEXT NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

ALTER TABLE public.xp_history ENABLE ROW LEVEL SECURITY;

-- 11. NOTIFICATIONS TABLE
-- ============================================
CREATE TABLE public.notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    type notification_type NOT NULL DEFAULT 'INFO',
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    link_to TEXT,
    read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- 12. STORE PURCHASES TABLE
-- ============================================
CREATE TABLE public.store_purchases (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    item_id TEXT NOT NULL,
    item_type TEXT NOT NULL,
    coins_spent INTEGER NOT NULL CHECK (coins_spent > 0),
    purchased_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

ALTER TABLE public.store_purchases ENABLE ROW LEVEL SECURITY;

-- ============================================
-- SECURITY DEFINER FUNCTIONS
-- ============================================

-- Function to check if user has a specific role
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.user_roles
        WHERE user_id = _user_id
          AND role = _role
    )
$$;

-- Function to get user's primary role
CREATE OR REPLACE FUNCTION public.get_user_role(_user_id UUID)
RETURNS app_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT role
    FROM public.user_roles
    WHERE user_id = _user_id
    ORDER BY granted_at ASC
    LIMIT 1
$$;

-- Function to check if user is admin
CREATE OR REPLACE FUNCTION public.is_admin(_user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.user_roles
        WHERE user_id = _user_id
          AND role = 'admin_rede'
    )
$$;

-- ============================================
-- TRIGGER FUNCTIONS
-- ============================================

-- Auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Create profile and stats on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    -- Create profile
    INSERT INTO public.profiles (user_id, name, email)
    VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
        NEW.email
    );
    
    -- Create gamification stats
    INSERT INTO public.gamification_stats (user_id)
    VALUES (NEW.id);
    
    -- Assign default role (estudante)
    INSERT INTO public.user_roles (user_id, role)
    VALUES (NEW.id, 'estudante');
    
    -- Welcome notification
    INSERT INTO public.notifications (user_id, type, title, message)
    VALUES (
        NEW.id,
        'SUCCESS',
        'Bem-vindo à Rede do Bem-Estar! 🎉',
        'Sua jornada de florescimento começa agora. Complete seu primeiro check-in para ganhar XP!'
    );
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Update streak on check-in
CREATE OR REPLACE FUNCTION public.handle_check_in()
RETURNS TRIGGER AS $$
DECLARE
    last_date DATE;
    current_streak INTEGER;
    longest INTEGER;
BEGIN
    -- Get current stats
    SELECT last_check_in_date, streak, longest_streak
    INTO last_date, current_streak, longest
    FROM public.gamification_stats
    WHERE user_id = NEW.user_id;
    
    -- Calculate new streak
    IF last_date IS NULL OR NEW.check_in_date - last_date > 1 THEN
        -- Reset streak if more than 1 day gap
        current_streak := 1;
    ELSIF NEW.check_in_date - last_date = 1 THEN
        -- Increment streak if consecutive day
        current_streak := current_streak + 1;
    END IF;
    -- If same day, streak stays the same
    
    -- Update longest streak if needed
    IF current_streak > longest THEN
        longest := current_streak;
    END IF;
    
    -- Update gamification stats
    UPDATE public.gamification_stats
    SET 
        streak = current_streak,
        longest_streak = longest,
        total_check_ins = total_check_ins + 1,
        last_check_in_date = NEW.check_in_date,
        updated_at = now()
    WHERE user_id = NEW.user_id;
    
    -- Add XP for check-in (15 XP base + 5 per streak day, max 50 bonus)
    INSERT INTO public.xp_history (user_id, amount, source, description)
    VALUES (
        NEW.user_id,
        15 + LEAST(current_streak * 5, 50),
        'check_in',
        'Check-in diário (streak: ' || current_streak || ')'
    );
    
    -- Update total XP
    UPDATE public.gamification_stats
    SET xp = xp + 15 + LEAST(current_streak * 5, 50)
    WHERE user_id = NEW.user_id;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Handle XP history changes
CREATE OR REPLACE FUNCTION public.handle_xp_change()
RETURNS TRIGGER AS $$
BEGIN
    -- Coins: 1 coin per 100 XP
    UPDATE public.gamification_stats
    SET coins = xp / 100
    WHERE user_id = NEW.user_id;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- ============================================
-- TRIGGERS
-- ============================================

-- Updated_at triggers
CREATE TRIGGER update_profiles_updated_at
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_gamification_stats_updated_at
    BEFORE UPDATE ON public.gamification_stats
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_academy_progress_updated_at
    BEFORE UPDATE ON public.academy_progress
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

-- New user trigger
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_new_user();

-- Check-in trigger
CREATE TRIGGER on_check_in_created
    AFTER INSERT ON public.check_ins
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_check_in();

-- XP change trigger
CREATE TRIGGER on_xp_history_created
    AFTER INSERT ON public.xp_history
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_xp_change();

-- ============================================
-- ROW LEVEL SECURITY POLICIES
-- ============================================

-- PROFILES POLICIES
CREATE POLICY "Users can view their own profile"
    ON public.profiles FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own profile"
    ON public.profiles FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all profiles"
    ON public.profiles FOR SELECT
    USING (public.is_admin(auth.uid()));

CREATE POLICY "Gestores can view school profiles"
    ON public.profiles FOR SELECT
    USING (
        public.has_role(auth.uid(), 'gestor_escolar') AND
        school_id = (SELECT school_id FROM public.profiles WHERE user_id = auth.uid())
    );

-- USER ROLES POLICIES
CREATE POLICY "Users can view their own roles"
    ON public.user_roles FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Admins can manage all roles"
    ON public.user_roles FOR ALL
    USING (public.is_admin(auth.uid()));

-- GAMIFICATION STATS POLICIES
CREATE POLICY "Users can view their own stats"
    ON public.gamification_stats FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own stats"
    ON public.gamification_stats FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all stats"
    ON public.gamification_stats FOR SELECT
    USING (public.is_admin(auth.uid()));

-- CHECK-INS POLICIES
CREATE POLICY "Users can view their own check-ins"
    ON public.check_ins FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own check-ins"
    ON public.check_ins FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Gestores can view class check-ins"
    ON public.check_ins FOR SELECT
    USING (
        public.has_role(auth.uid(), 'gestor_escolar') OR
        public.has_role(auth.uid(), 'professor_mentor')
    );

-- BADGES EARNED POLICIES
CREATE POLICY "Users can view their own badges"
    ON public.badges_earned FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "System can insert badges"
    ON public.badges_earned FOR INSERT
    WITH CHECK (auth.uid() = user_id);

-- MISSIONS COMPLETED POLICIES
CREATE POLICY "Users can view their own completed missions"
    ON public.missions_completed FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can complete missions"
    ON public.missions_completed FOR INSERT
    WITH CHECK (auth.uid() = user_id);

-- DIAGNOSTIC RESULTS POLICIES
CREATE POLICY "Users can view their own diagnostic results"
    ON public.diagnostic_results FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own diagnostic results"
    ON public.diagnostic_results FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Gestores can view aggregate diagnostics"
    ON public.diagnostic_results FOR SELECT
    USING (
        public.has_role(auth.uid(), 'gestor_escolar') OR
        public.has_role(auth.uid(), 'admin_rede')
    );

-- ACADEMY PROGRESS POLICIES
CREATE POLICY "Users can view their own academy progress"
    ON public.academy_progress FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own academy progress"
    ON public.academy_progress FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own academy progress"
    ON public.academy_progress FOR UPDATE
    USING (auth.uid() = user_id);

-- XP HISTORY POLICIES
CREATE POLICY "Users can view their own XP history"
    ON public.xp_history FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "System can insert XP history"
    ON public.xp_history FOR INSERT
    WITH CHECK (auth.uid() = user_id);

-- NOTIFICATIONS POLICIES
CREATE POLICY "Users can view their own notifications"
    ON public.notifications FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own notifications"
    ON public.notifications FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "System can create notifications"
    ON public.notifications FOR INSERT
    WITH CHECK (auth.uid() = user_id OR public.is_admin(auth.uid()));

-- STORE PURCHASES POLICIES
CREATE POLICY "Users can view their own purchases"
    ON public.store_purchases FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can make purchases"
    ON public.store_purchases FOR INSERT
    WITH CHECK (auth.uid() = user_id);

-- ============================================
-- INDEXES FOR PERFORMANCE
-- ============================================
CREATE INDEX idx_profiles_user_id ON public.profiles(user_id);
CREATE INDEX idx_profiles_school_id ON public.profiles(school_id);
CREATE INDEX idx_user_roles_user_id ON public.user_roles(user_id);
CREATE INDEX idx_gamification_stats_user_id ON public.gamification_stats(user_id);
CREATE INDEX idx_gamification_stats_xp ON public.gamification_stats(xp DESC);
CREATE INDEX idx_check_ins_user_id ON public.check_ins(user_id);
CREATE INDEX idx_check_ins_date ON public.check_ins(check_in_date DESC);
CREATE INDEX idx_badges_earned_user_id ON public.badges_earned(user_id);
CREATE INDEX idx_missions_completed_user_id ON public.missions_completed(user_id);
CREATE INDEX idx_diagnostic_results_user_id ON public.diagnostic_results(user_id);
CREATE INDEX idx_diagnostic_results_survey ON public.diagnostic_results(survey_id);
CREATE INDEX idx_academy_progress_user_id ON public.academy_progress(user_id);
CREATE INDEX idx_academy_progress_content ON public.academy_progress(content_id);
CREATE INDEX idx_xp_history_user_id ON public.xp_history(user_id);
CREATE INDEX idx_notifications_user_id ON public.notifications(user_id);
CREATE INDEX idx_notifications_unread ON public.notifications(user_id) WHERE read = FALSE;
CREATE INDEX idx_store_purchases_user_id ON public.store_purchases(user_id);
