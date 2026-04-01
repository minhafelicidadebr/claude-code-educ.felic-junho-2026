
CREATE TYPE public.subscription_plan AS ENUM ('free', 'starter', 'pro', 'rede', 'enterprise');

CREATE TABLE public.subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id text NOT NULL REFERENCES public.school_nodes(school_id) ON DELETE CASCADE,
  plan public.subscription_plan NOT NULL DEFAULT 'free',
  status text NOT NULL DEFAULT 'trial',
  trial_ends_at timestamptz,
  current_period_start timestamptz NOT NULL DEFAULT now(),
  current_period_end timestamptz NOT NULL DEFAULT now() + interval '30 days',
  cancel_at_period_end boolean NOT NULL DEFAULT false,
  seats_included integer NOT NULL DEFAULT 50,
  seats_used integer NOT NULL DEFAULT 0,
  contract_type text NOT NULL DEFAULT 'subscription',
  contract_ref text, invoice_email text, billing_name text, billing_cnpj text,
  asaas_customer_id text, asaas_subscription_id text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(school_id)
);
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins leem todas subscriptions" ON public.subscriptions FOR SELECT TO authenticated USING (public.is_admin(auth.uid()));
CREATE POLICY "Gestores leem propria subscription" ON public.subscriptions FOR SELECT TO authenticated USING (school_id IN (SELECT school_id FROM public.profiles WHERE user_id = auth.uid()));
CREATE POLICY "Apenas admins modificam subscriptions" ON public.subscriptions FOR ALL TO authenticated USING (public.is_admin(auth.uid()));

CREATE TABLE public.plan_features (
  plan public.subscription_plan NOT NULL,
  feature_key text NOT NULL,
  enabled boolean NOT NULL DEFAULT true,
  limit_value integer,
  PRIMARY KEY (plan, feature_key)
);
ALTER TABLE public.plan_features ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Todos leem plan_features" ON public.plan_features FOR SELECT TO authenticated USING (true);

INSERT INTO public.plan_features (plan, feature_key, enabled, limit_value) VALUES
('free','max_users',true,50),('free','max_classes',true,2),('free','max_seasons',true,1),
('free','ia_mentora',true,null),('free','diagnostics_perma',true,null),
('free','diagnostics_via',false,null),('free','diagnostics_copsoq',false,null),
('free','nr1_compliance',false,null),('free','pdf_reports',false,null),
('free','api_access',false,null),('free','white_label',false,null),
('starter','max_users',true,150),('starter','max_classes',true,5),
('starter','max_seasons',true,2),('starter','ia_mentora',true,null),
('starter','diagnostics_perma',true,null),('starter','diagnostics_via',true,null),
('starter','diagnostics_copsoq',false,null),('starter','nr1_compliance',false,null),
('starter','pdf_reports',true,null),('starter','api_access',false,null),
('starter','white_label',false,null),
('pro','max_users',true,null),('pro','max_classes',true,null),
('pro','max_seasons',true,null),('pro','ia_mentora',true,null),
('pro','diagnostics_perma',true,null),('pro','diagnostics_via',true,null),
('pro','diagnostics_copsoq',true,null),('pro','nr1_compliance',true,null),
('pro','pdf_reports',true,null),('pro','api_access',false,null),
('pro','white_label',false,null),
('rede','max_users',true,null),('rede','max_classes',true,null),
('rede','max_seasons',true,null),('rede','ia_mentora',true,null),
('rede','diagnostics_perma',true,null),('rede','diagnostics_via',true,null),
('rede','diagnostics_copsoq',true,null),('rede','nr1_compliance',true,null),
('rede','pdf_reports',true,null),('rede','api_access',true,null),
('rede','white_label',true,null);

CREATE TABLE public.invoices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  subscription_id uuid NOT NULL REFERENCES public.subscriptions(id),
  school_id text NOT NULL,
  amount_cents integer NOT NULL,
  currency text NOT NULL DEFAULT 'BRL',
  status text NOT NULL DEFAULT 'pending',
  due_date date NOT NULL,
  paid_at timestamptz,
  asaas_payment_id text,
  description text,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins leem todas invoices" ON public.invoices FOR SELECT TO authenticated USING (public.is_admin(auth.uid()));
CREATE POLICY "Gestores leem invoices da escola" ON public.invoices FOR SELECT TO authenticated USING (school_id IN (SELECT school_id FROM public.profiles WHERE user_id = auth.uid()));

CREATE OR REPLACE FUNCTION public.check_feature_access(p_school_id text, p_feature_key text)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE v_plan public.subscription_plan; v_status text; v_enabled boolean; v_limit integer;
BEGIN
  SELECT plan, status INTO v_plan, v_status FROM public.subscriptions WHERE school_id = p_school_id;
  IF NOT FOUND THEN RETURN jsonb_build_object('allowed', true, 'plan', 'free', 'trial', true, 'message', 'Trial gratuito ativo'); END IF;
  IF v_status IN ('cancelled', 'suspended') THEN RETURN jsonb_build_object('allowed', false, 'plan', v_plan, 'reason', 'subscription_inactive'); END IF;
  SELECT enabled, limit_value INTO v_enabled, v_limit FROM public.plan_features WHERE plan = v_plan AND feature_key = p_feature_key;
  RETURN jsonb_build_object('allowed', COALESCE(v_enabled, false), 'plan', v_plan, 'limit', v_limit, 'status', v_status);
END; $$;
GRANT EXECUTE ON FUNCTION public.check_feature_access(text, text) TO authenticated;

CREATE OR REPLACE FUNCTION public.get_subscription_summary(p_school_id text)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE v_sub record; v_features jsonb;
BEGIN
  SELECT * INTO v_sub FROM public.subscriptions WHERE school_id = p_school_id;
  IF NOT FOUND THEN RETURN jsonb_build_object('plan','free','status','trial','features','{}'::jsonb); END IF;
  SELECT jsonb_object_agg(feature_key, jsonb_build_object('enabled',enabled,'limit',limit_value)) INTO v_features FROM public.plan_features WHERE plan = v_sub.plan;
  RETURN jsonb_build_object('plan', v_sub.plan, 'status', v_sub.status, 'seats_used', v_sub.seats_used, 'seats_included', v_sub.seats_included,
    'trial_ends_at', v_sub.trial_ends_at, 'current_period_end', v_sub.current_period_end, 'contract_type', v_sub.contract_type, 'features', COALESCE(v_features, '{}'::jsonb));
END; $$;
GRANT EXECUTE ON FUNCTION public.get_subscription_summary(text) TO authenticated;

CREATE OR REPLACE FUNCTION public.on_school_created_provision_free()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.subscriptions (school_id, plan, status, trial_ends_at, current_period_end, seats_included)
  VALUES (NEW.school_id, 'free', 'trial', now() + interval '30 days', now() + interval '30 days', 50)
  ON CONFLICT (school_id) DO NOTHING;
  RETURN NEW;
END; $$;
CREATE TRIGGER on_school_node_created AFTER INSERT ON public.school_nodes
  FOR EACH ROW EXECUTE FUNCTION public.on_school_created_provision_free();
