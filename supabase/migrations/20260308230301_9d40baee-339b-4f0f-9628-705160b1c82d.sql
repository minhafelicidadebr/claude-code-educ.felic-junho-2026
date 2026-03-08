
-- ============================================
-- REDE DO BEM-ESTAR: FUNDAÇÃO COLETIVA
-- Temporadas, Escolas (Nós), Turmas
-- ============================================

-- 1. Enum for season phases
CREATE TYPE public.season_phase AS ENUM ('mensurar', 'educar', 'transformar', 'evoluir');

-- 2. Seasons (Temporadas de 10 semanas)
CREATE TABLE public.seasons (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name text NOT NULL,
    description text,
    phase season_phase NOT NULL DEFAULT 'mensurar',
    chapter_number integer NOT NULL DEFAULT 0,
    chapter_title text,
    antagonist text,
    start_date date NOT NULL,
    end_date date NOT NULL,
    is_active boolean NOT NULL DEFAULT false,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

-- 3. School Nodes (Escolas como Nós da Rede)
CREATE TABLE public.school_nodes (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    school_id text NOT NULL UNIQUE,
    node_name text NOT NULL,
    node_motto text,
    certification_level text DEFAULT 'none' CHECK (certification_level IN ('none', 'bronze', 'prata', 'ouro')),
    total_xp integer NOT NULL DEFAULT 0,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

-- 4. Class Teams (Turmas com XP coletivo)
CREATE TABLE public.class_teams (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    class_id text NOT NULL,
    school_id text NOT NULL,
    name text NOT NULL,
    level integer NOT NULL DEFAULT 1,
    collective_xp integer NOT NULL DEFAULT 0,
    season_id uuid REFERENCES public.seasons(id),
    ambassador_module text,
    badge_ids text[] DEFAULT '{}',
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE(class_id, school_id)
);

-- 5. Class Team Members (link users to teams)
CREATE TABLE public.class_team_members (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    team_id uuid REFERENCES public.class_teams(id) ON DELETE CASCADE NOT NULL,
    user_id uuid NOT NULL,
    role text NOT NULL DEFAULT 'member' CHECK (role IN ('member', 'leader', 'ambassador', 'connector')),
    joined_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE(team_id, user_id)
);

-- 6. Collective Missions (turma-level missions)
CREATE TABLE public.collective_missions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    team_id uuid REFERENCES public.class_teams(id) ON DELETE CASCADE NOT NULL,
    mission_id text NOT NULL,
    season_id uuid REFERENCES public.seasons(id),
    status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'expired')),
    xp_earned integer NOT NULL DEFAULT 0,
    evidence_url text,
    evidence_notes text,
    completed_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE(team_id, mission_id, season_id)
);

-- ============================================
-- RLS POLICIES
-- ============================================

ALTER TABLE public.seasons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.school_nodes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.class_teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.class_team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.collective_missions ENABLE ROW LEVEL SECURITY;

-- Seasons: readable by all authenticated
CREATE POLICY "Anyone can view active seasons" ON public.seasons
    FOR SELECT TO authenticated USING (true);

CREATE POLICY "Admins can manage seasons" ON public.seasons
    FOR ALL TO authenticated USING (is_admin(auth.uid()));

-- School Nodes: readable by all, managed by admins/gestors
CREATE POLICY "Anyone can view school nodes" ON public.school_nodes
    FOR SELECT TO authenticated USING (true);

CREATE POLICY "Admins can manage school nodes" ON public.school_nodes
    FOR ALL TO authenticated USING (is_admin(auth.uid()) OR has_role(auth.uid(), 'gestor_escolar'));

-- Class Teams: readable by all (for leaderboards), managed by admins/gestors
CREATE POLICY "Anyone can view class teams" ON public.class_teams
    FOR SELECT TO authenticated USING (true);

CREATE POLICY "Admins and gestors can manage teams" ON public.class_teams
    FOR ALL TO authenticated USING (is_admin(auth.uid()) OR has_role(auth.uid(), 'gestor_escolar'));

-- Class Team Members: view own team, admins see all
CREATE POLICY "Users can view team members" ON public.class_team_members
    FOR SELECT TO authenticated USING (true);

CREATE POLICY "Admins can manage team members" ON public.class_team_members
    FOR ALL TO authenticated USING (is_admin(auth.uid()) OR has_role(auth.uid(), 'gestor_escolar'));

-- Collective Missions: team members can view and complete
CREATE POLICY "Users can view collective missions" ON public.collective_missions
    FOR SELECT TO authenticated USING (true);

CREATE POLICY "Team members can create missions" ON public.collective_missions
    FOR INSERT TO authenticated WITH CHECK (
        EXISTS (SELECT 1 FROM public.class_team_members WHERE team_id = collective_missions.team_id AND user_id = auth.uid())
    );

CREATE POLICY "Team members can update missions" ON public.collective_missions
    FOR UPDATE TO authenticated USING (
        EXISTS (SELECT 1 FROM public.class_team_members WHERE team_id = collective_missions.team_id AND user_id = auth.uid())
    );

-- ============================================
-- TRIGGERS
-- ============================================

CREATE TRIGGER update_seasons_updated_at
    BEFORE UPDATE ON public.seasons
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_school_nodes_updated_at
    BEFORE UPDATE ON public.school_nodes
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_class_teams_updated_at
    BEFORE UPDATE ON public.class_teams
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to add XP to team when individual earns XP
CREATE OR REPLACE FUNCTION public.propagate_xp_to_team()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
    v_team_id uuid;
    v_school_id text;
BEGIN
    -- Find user's team
    SELECT ctm.team_id INTO v_team_id
    FROM public.class_team_members ctm
    WHERE ctm.user_id = NEW.user_id
    LIMIT 1;
    
    IF v_team_id IS NOT NULL THEN
        -- Add XP to team
        UPDATE public.class_teams
        SET collective_xp = collective_xp + NEW.amount
        WHERE id = v_team_id
        RETURNING school_id INTO v_school_id;
        
        -- Add XP to school node
        IF v_school_id IS NOT NULL THEN
            UPDATE public.school_nodes
            SET total_xp = total_xp + NEW.amount
            WHERE school_id = v_school_id;
        END IF;
    END IF;
    
    RETURN NEW;
END;
$$;

CREATE TRIGGER propagate_xp_to_team_trigger
    AFTER INSERT ON public.xp_history
    FOR EACH ROW EXECUTE FUNCTION propagate_xp_to_team();

-- Enable realtime for class_teams
ALTER PUBLICATION supabase_realtime ADD TABLE public.class_teams;
