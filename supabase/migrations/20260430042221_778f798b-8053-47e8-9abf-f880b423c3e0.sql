-- Enums
CREATE TYPE public.nr1_action_status AS ENUM ('backlog','planejada','em_andamento','evidenciada','concluida');
CREATE TYPE public.nr1_action_priority AS ENUM ('P1','P2','P3');
CREATE TYPE public.nr1_evidence_kind AS ENUM ('documento','foto','ata','metrica','observacao_humana');

-- nr1_action_plans (school_id é TEXT para casar com profiles.school_id)
CREATE TABLE public.nr1_action_plans (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  school_id TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  driver_id INTEGER NOT NULL,
  driver_name TEXT NOT NULL,
  copsoq_subscale TEXT NOT NULL,
  owner_role TEXT NOT NULL,
  owner_scope TEXT NOT NULL,
  status public.nr1_action_status NOT NULL DEFAULT 'backlog',
  priority public.nr1_action_priority NOT NULL DEFAULT 'P2',
  due_at TIMESTAMPTZ NOT NULL,
  expected_evidence TEXT NOT NULL,
  requires_human_validation BOOLEAN NOT NULL DEFAULT false,
  validation_role TEXT,
  source_recommendation_id TEXT,
  created_by UUID NOT NULL DEFAULT auth.uid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_nr1_action_plans_school ON public.nr1_action_plans(school_id);
CREATE INDEX idx_nr1_action_plans_status ON public.nr1_action_plans(school_id, status);

-- nr1_action_evidences
CREATE TABLE public.nr1_action_evidences (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  action_id UUID NOT NULL REFERENCES public.nr1_action_plans(id) ON DELETE CASCADE,
  kind public.nr1_evidence_kind NOT NULL,
  description TEXT NOT NULL,
  validated_by_role TEXT,
  attached_by UUID NOT NULL DEFAULT auth.uid(),
  attached_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_nr1_action_evidences_action ON public.nr1_action_evidences(action_id);

-- Trigger updated_at
CREATE TRIGGER set_nr1_action_plans_updated_at
BEFORE UPDATE ON public.nr1_action_plans
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- RLS
ALTER TABLE public.nr1_action_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.nr1_action_evidences ENABLE ROW LEVEL SECURITY;

-- Helper: same-school
CREATE OR REPLACE FUNCTION public.user_belongs_to_school(_school_id TEXT)
RETURNS BOOLEAN
LANGUAGE SQL STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE user_id = auth.uid() AND school_id = _school_id
  )
$$;

-- Helper: management role
CREATE OR REPLACE FUNCTION public.user_is_school_manager(_school_id TEXT)
RETURNS BOOLEAN
LANGUAGE SQL STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles ur
    JOIN public.profiles p ON p.user_id = ur.user_id
    WHERE ur.user_id = auth.uid()
      AND p.school_id = _school_id
      AND ur.role IN ('admin_rede','gestor_escolar')
  )
$$;

-- Policies: action_plans
CREATE POLICY "members can view school plans"
ON public.nr1_action_plans FOR SELECT TO authenticated
USING (public.user_belongs_to_school(school_id));

CREATE POLICY "managers can insert school plans"
ON public.nr1_action_plans FOR INSERT TO authenticated
WITH CHECK (public.user_is_school_manager(school_id));

CREATE POLICY "managers can update school plans"
ON public.nr1_action_plans FOR UPDATE TO authenticated
USING (public.user_is_school_manager(school_id))
WITH CHECK (public.user_is_school_manager(school_id));

CREATE POLICY "managers can delete school plans"
ON public.nr1_action_plans FOR DELETE TO authenticated
USING (public.user_is_school_manager(school_id));

-- Policies: evidences
CREATE POLICY "members can view evidences"
ON public.nr1_action_evidences FOR SELECT TO authenticated
USING (EXISTS (
  SELECT 1 FROM public.nr1_action_plans p
  WHERE p.id = action_id AND public.user_belongs_to_school(p.school_id)
));

CREATE POLICY "managers can insert evidences"
ON public.nr1_action_evidences FOR INSERT TO authenticated
WITH CHECK (EXISTS (
  SELECT 1 FROM public.nr1_action_plans p
  WHERE p.id = action_id AND public.user_is_school_manager(p.school_id)
));

CREATE POLICY "managers can delete evidences"
ON public.nr1_action_evidences FOR DELETE TO authenticated
USING (EXISTS (
  SELECT 1 FROM public.nr1_action_plans p
  WHERE p.id = action_id AND public.user_is_school_manager(p.school_id)
));