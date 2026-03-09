-- Sprint 31-33: ODS Projects, Best Practices, Events, Family/Partner Engagement

-- ODS Projects table for Transformar phase
CREATE TABLE public.ods_projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id uuid REFERENCES public.class_teams(id) ON DELETE CASCADE,
  school_id text NOT NULL,
  season_id uuid REFERENCES public.seasons(id) ON DELETE SET NULL,
  created_by uuid NOT NULL,
  
  -- Project identification
  title text NOT NULL,
  ods_primary integer NOT NULL CHECK (ods_primary BETWEEN 1 AND 17),
  ods_secondary integer[] DEFAULT '{}',
  
  -- Problem diagnosis
  problem_description text,
  priority_reason text,
  affected_audience text,
  
  -- SMART goal
  objective_smart text,
  actions jsonb DEFAULT '[]', -- Array of action items
  
  -- Timeline
  duration_weeks integer DEFAULT 2,
  start_date date,
  end_date date,
  
  -- Resources
  resources_needed jsonb DEFAULT '{}',
  partnerships_needed text,
  estimated_budget numeric(10,2) DEFAULT 0,
  
  -- Impact indicators
  success_metric text,
  baseline_value text,
  target_value text,
  final_value text,
  
  -- Risks
  risks jsonb DEFAULT '[]', -- Array of {risk, mitigation}
  
  -- Evidence
  evidence_types jsonb DEFAULT '[]',
  evidence_files text[] DEFAULT '{}',
  evidence_notes text,
  
  -- Status workflow
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'approved', 'in_progress', 'completed', 'archived')),
  approved_by uuid,
  approved_at timestamp with time zone,
  completed_at timestamp with time zone,
  
  -- XP and rewards
  xp_awarded integer DEFAULT 0,
  
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Best practices repository (Vitrine de Boas Práticas)
CREATE TABLE public.best_practices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id text NOT NULL,
  team_id uuid REFERENCES public.class_teams(id) ON DELETE SET NULL,
  created_by uuid NOT NULL,
  
  -- Practice identification
  title text NOT NULL,
  problem_solved text NOT NULL,
  solution_description text NOT NULL,
  step_by_step jsonb DEFAULT '[]', -- Array of steps
  
  -- Details
  time_required text,
  resources_needed text,
  cost_level text CHECK (cost_level IN ('low', 'medium', 'high')),
  scalability text,
  
  -- Evidence
  impact_indicator text,
  impact_result text,
  
  -- Accessibility
  accessibility_adaptations text,
  offline_version text,
  
  -- Categorization
  tags text[] DEFAULT '{}',
  ods_ids integer[] DEFAULT '{}',
  perma_factors text[] DEFAULT '{}',
  target_audience text[] DEFAULT '{}',
  
  -- Engagement
  views_count integer DEFAULT 0,
  likes_count integer DEFAULT 0,
  replications_count integer DEFAULT 0,
  
  -- Status
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'published', 'featured')),
  reviewed_by uuid,
  reviewed_at timestamp with time zone,
  published_at timestamp with time zone,
  
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Flash events (Eventos Relâmpago)
CREATE TABLE public.flash_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id text, -- NULL for network-wide
  season_id uuid REFERENCES public.seasons(id) ON DELETE SET NULL,
  created_by uuid NOT NULL,
  
  -- Event details
  title text NOT NULL,
  description text,
  event_type text NOT NULL CHECK (event_type IN ('flash_gratitude', 'flash_kindness', 'flash_silence', 'thematic_week', 'celebration', 'custom')),
  
  -- Timing
  start_at timestamp with time zone NOT NULL,
  end_at timestamp with time zone NOT NULL,
  announced_at timestamp with time zone,
  
  -- Requirements
  challenge_description text,
  evidence_required text,
  xp_reward integer DEFAULT 50,
  
  -- Participation
  target_audience text[] DEFAULT '{}',
  participation_count integer DEFAULT 0,
  
  -- Status
  status text NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'active', 'completed', 'cancelled')),
  
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Event participation tracking
CREATE TABLE public.event_participations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid REFERENCES public.flash_events(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  team_id uuid REFERENCES public.class_teams(id) ON DELETE SET NULL,
  
  -- Evidence
  evidence_type text,
  evidence_notes text,
  evidence_url text,
  
  -- Validation
  validated boolean DEFAULT false,
  validated_by uuid,
  validated_at timestamp with time zone,
  
  -- XP
  xp_earned integer DEFAULT 0,
  
  participated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Family engagement missions
CREATE TABLE public.family_missions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id text NOT NULL,
  team_id uuid REFERENCES public.class_teams(id) ON DELETE SET NULL,
  season_id uuid REFERENCES public.seasons(id) ON DELETE SET NULL,
  created_by uuid NOT NULL,
  
  -- Mission details
  title text NOT NULL,
  description text,
  duration_days integer DEFAULT 7,
  
  -- Challenge
  challenge_steps jsonb DEFAULT '[]',
  evidence_instructions text,
  
  -- Timing
  start_date date,
  end_date date,
  
  -- Rewards
  xp_reward integer DEFAULT 50,
  
  -- Status
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'completed', 'archived')),
  
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Family mission participations
CREATE TABLE public.family_mission_participations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  mission_id uuid REFERENCES public.family_missions(id) ON DELETE CASCADE,
  student_user_id uuid NOT NULL,
  family_member_name text,
  
  -- Evidence
  evidence_type text,
  evidence_notes text,
  completed_days integer DEFAULT 0,
  
  -- Status
  status text DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'completed', 'abandoned')),
  completed_at timestamp with time zone,
  
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Partner management
CREATE TABLE public.territory_partners (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id text NOT NULL,
  created_by uuid NOT NULL,
  
  -- Partner details
  name text NOT NULL,
  partner_type text CHECK (partner_type IN ('ubs', 'ong', 'cultural_center', 'library', 'company', 'university', 'other')),
  description text,
  contact_name text,
  contact_email text,
  contact_phone text,
  address text,
  
  -- Collaboration
  expertise_areas text[] DEFAULT '{}',
  collaboration_types text[] DEFAULT '{}', -- workshops, resources, events, mentoring
  
  -- Status
  status text DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'pending')),
  partnership_date date,
  
  -- Engagement
  events_participated integer DEFAULT 0,
  
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.ods_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.best_practices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.flash_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_participations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.family_missions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.family_mission_participations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.territory_partners ENABLE ROW LEVEL SECURITY;

-- RLS Policies for ods_projects
CREATE POLICY "Team members can view their projects" ON public.ods_projects
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM class_team_members WHERE team_id = ods_projects.team_id AND user_id = auth.uid())
    OR has_role(auth.uid(), 'gestor_escolar')
    OR is_admin(auth.uid())
  );

CREATE POLICY "Team members can create projects" ON public.ods_projects
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM class_team_members WHERE team_id = ods_projects.team_id AND user_id = auth.uid())
  );

CREATE POLICY "Team members can update their projects" ON public.ods_projects
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM class_team_members WHERE team_id = ods_projects.team_id AND user_id = auth.uid())
    OR has_role(auth.uid(), 'professor_mentor')
    OR has_role(auth.uid(), 'gestor_escolar')
    OR is_admin(auth.uid())
  );

-- RLS Policies for best_practices
CREATE POLICY "Anyone can view published practices" ON public.best_practices
  FOR SELECT USING (status = 'published' OR status = 'featured' OR created_by = auth.uid() OR is_admin(auth.uid()));

CREATE POLICY "Users can create practices" ON public.best_practices
  FOR INSERT WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Users can update their own practices" ON public.best_practices
  FOR UPDATE USING (created_by = auth.uid() OR is_admin(auth.uid()));

-- RLS Policies for flash_events
CREATE POLICY "Anyone can view active events" ON public.flash_events
  FOR SELECT USING (true);

CREATE POLICY "Mentors can create events" ON public.flash_events
  FOR INSERT WITH CHECK (
    has_role(auth.uid(), 'professor_mentor')
    OR has_role(auth.uid(), 'gestor_escolar')
    OR is_admin(auth.uid())
  );

CREATE POLICY "Mentors can update events" ON public.flash_events
  FOR UPDATE USING (
    created_by = auth.uid()
    OR has_role(auth.uid(), 'gestor_escolar')
    OR is_admin(auth.uid())
  );

-- RLS Policies for event_participations
CREATE POLICY "Users can view their participations" ON public.event_participations
  FOR SELECT USING (user_id = auth.uid() OR is_admin(auth.uid()));

CREATE POLICY "Users can participate in events" ON public.event_participations
  FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update their participation" ON public.event_participations
  FOR UPDATE USING (user_id = auth.uid() OR is_admin(auth.uid()));

-- RLS Policies for family_missions
CREATE POLICY "Anyone can view active missions" ON public.family_missions
  FOR SELECT USING (true);

CREATE POLICY "Mentors can create family missions" ON public.family_missions
  FOR INSERT WITH CHECK (
    has_role(auth.uid(), 'professor_mentor')
    OR has_role(auth.uid(), 'gestor_escolar')
    OR is_admin(auth.uid())
  );

CREATE POLICY "Mentors can update family missions" ON public.family_missions
  FOR UPDATE USING (
    created_by = auth.uid()
    OR has_role(auth.uid(), 'gestor_escolar')
    OR is_admin(auth.uid())
  );

-- RLS Policies for family_mission_participations
CREATE POLICY "Users can view their family participations" ON public.family_mission_participations
  FOR SELECT USING (student_user_id = auth.uid() OR is_admin(auth.uid()));

CREATE POLICY "Users can participate in family missions" ON public.family_mission_participations
  FOR INSERT WITH CHECK (student_user_id = auth.uid());

CREATE POLICY "Users can update their family participation" ON public.family_mission_participations
  FOR UPDATE USING (student_user_id = auth.uid());

-- RLS Policies for territory_partners
CREATE POLICY "Anyone can view partners" ON public.territory_partners
  FOR SELECT USING (true);

CREATE POLICY "Gestors can manage partners" ON public.territory_partners
  FOR ALL USING (
    has_role(auth.uid(), 'gestor_escolar')
    OR is_admin(auth.uid())
  );