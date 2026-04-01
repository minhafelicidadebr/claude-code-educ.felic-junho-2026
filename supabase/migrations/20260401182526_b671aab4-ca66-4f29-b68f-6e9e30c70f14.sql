
CREATE TABLE public.organizations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), slug text NOT NULL UNIQUE, name text NOT NULL,
  type text NOT NULL DEFAULT 'network', subdomain text UNIQUE, logo_url text,
  primary_color text DEFAULT '#8B5CF6', accent_color text DEFAULT '#14B8A6',
  billing_email text, billing_cnpj text, contract_type text DEFAULT 'subscription',
  max_schools integer, created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.org_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  user_id uuid NOT NULL, role text NOT NULL DEFAULT 'viewer',
  invited_by uuid, accepted_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(), UNIQUE(org_id, user_id)
);
ALTER TABLE public.org_members ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins leem todas orgs" ON public.organizations FOR SELECT TO authenticated USING (public.is_admin(auth.uid()));
CREATE POLICY "Org admins leem propria org" ON public.organizations FOR SELECT TO authenticated USING (id IN (SELECT org_id FROM public.org_members WHERE user_id = auth.uid() AND role = 'org_admin'));
CREATE POLICY "Admins gerenciam orgs" ON public.organizations FOR ALL TO authenticated USING (public.is_admin(auth.uid()));
CREATE POLICY "Membros leem org_members" ON public.org_members FOR SELECT TO authenticated USING (user_id = auth.uid() OR org_id IN (SELECT om2.org_id FROM public.org_members om2 WHERE om2.user_id = auth.uid() AND om2.role = 'org_admin') OR public.is_admin(auth.uid()));

ALTER TABLE public.school_nodes ADD COLUMN IF NOT EXISTS org_id uuid REFERENCES public.organizations(id) ON DELETE SET NULL, ADD COLUMN IF NOT EXISTS logo_url text, ADD COLUMN IF NOT EXISTS primary_color text DEFAULT '#8B5CF6', ADD COLUMN IF NOT EXISTS city text, ADD COLUMN IF NOT EXISTS state text, ADD COLUMN IF NOT EXISTS inep_code text;
ALTER TABLE public.subscriptions ADD COLUMN IF NOT EXISTS org_id uuid REFERENCES public.organizations(id) ON DELETE SET NULL;

CREATE OR REPLACE FUNCTION public.get_org_dashboard(p_org_id uuid)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE v_ts bigint; v_tu bigint; v_tx bigint; v_am numeric; v_cs jsonb;
BEGIN
  SELECT COUNT(*) INTO v_ts FROM public.school_nodes WHERE org_id = p_org_id;
  SELECT COUNT(DISTINCT p.user_id) INTO v_tu FROM public.profiles p JOIN public.school_nodes sn ON sn.school_id = p.school_id WHERE sn.org_id = p_org_id;
  SELECT COALESCE(SUM(gs.xp),0) INTO v_tx FROM public.gamification_stats gs JOIN public.profiles p ON p.user_id = gs.user_id JOIN public.school_nodes sn ON sn.school_id = p.school_id WHERE sn.org_id = p_org_id;
  SELECT ROUND(AVG(ci.mood)::numeric,2) INTO v_am FROM public.check_ins ci JOIN public.profiles p ON p.user_id = ci.user_id JOIN public.school_nodes sn ON sn.school_id = p.school_id WHERE sn.org_id = p_org_id AND ci.check_in_date >= CURRENT_DATE - INTERVAL '7 days';
  SELECT jsonb_object_agg(COALESCE(s.cl,'none'),s.c) INTO v_cs FROM (SELECT certification_level cl, COUNT(*)::bigint c FROM public.school_nodes WHERE org_id = p_org_id GROUP BY certification_level) s;
  RETURN jsonb_build_object('total_schools',v_ts,'total_users',v_tu,'total_xp',v_tx,'avg_mood_7d',COALESCE(v_am,0),'cert_summary',COALESCE(v_cs,'{}'::jsonb));
END; $$;
GRANT EXECUTE ON FUNCTION public.get_org_dashboard(uuid) TO authenticated;

CREATE TABLE public.invite_tokens (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), token text NOT NULL UNIQUE DEFAULT encode(gen_random_bytes(24),'hex'),
  school_id text NOT NULL, email text, role text NOT NULL DEFAULT 'professor_mentor',
  invited_by uuid NOT NULL, expires_at timestamptz NOT NULL DEFAULT now() + interval '7 days',
  used_at timestamptz, used_by uuid, note text, created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.invite_tokens ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Gestores criam convites" ON public.invite_tokens FOR INSERT TO authenticated WITH CHECK (school_id IN (SELECT school_id FROM public.profiles WHERE user_id = auth.uid()) AND (public.has_role(auth.uid(),'gestor_escolar') OR public.is_admin(auth.uid())));
CREATE POLICY "Gestores leem convites" ON public.invite_tokens FOR SELECT TO authenticated USING (school_id IN (SELECT school_id FROM public.profiles WHERE user_id = auth.uid()) OR public.is_admin(auth.uid()));

CREATE TABLE public.csv_import_jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), school_id text NOT NULL, imported_by uuid NOT NULL,
  status text NOT NULL DEFAULT 'pending', total_rows integer DEFAULT 0, success_rows integer DEFAULT 0,
  error_rows integer DEFAULT 0, errors_json jsonb DEFAULT '[]'::jsonb, file_name text,
  started_at timestamptz, completed_at timestamptz, created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.csv_import_jobs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Gestores gerenciam imports" ON public.csv_import_jobs FOR ALL TO authenticated USING (school_id IN (SELECT school_id FROM public.profiles WHERE user_id = auth.uid()) OR public.is_admin(auth.uid()));

CREATE OR REPLACE FUNCTION public.create_school_with_admin(p_school_name text, p_school_motto text DEFAULT NULL, p_city text DEFAULT 'Brasilia', p_state text DEFAULT 'DF', p_inep_code text DEFAULT NULL, p_admin_user_id uuid DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_sid text; v_uid uuid;
BEGIN
  v_uid := COALESCE(p_admin_user_id, auth.uid());
  v_sid := lower(regexp_replace(p_school_name,'[^a-zA-Z0-9]','-','g')) || '-' || substr(gen_random_uuid()::text,1,6);
  INSERT INTO public.school_nodes (school_id, node_name, node_motto, city, state, inep_code) VALUES (v_sid, p_school_name, p_school_motto, p_city, p_state, p_inep_code);
  UPDATE public.profiles SET school_id = v_sid WHERE user_id = v_uid;
  INSERT INTO public.user_roles (user_id, role) VALUES (v_uid, 'gestor_escolar') ON CONFLICT (user_id, role) DO NOTHING;
  INSERT INTO public.audit_log (user_id, action, resource, metadata) VALUES (v_uid, 'school_created', v_sid, jsonb_build_object('school_name', p_school_name));
  RETURN jsonb_build_object('success', true, 'school_id', v_sid);
END; $$;
GRANT EXECUTE ON FUNCTION public.create_school_with_admin(text,text,text,text,text,uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.redeem_invite_token(p_token text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_inv record;
BEGIN
  SELECT * INTO v_inv FROM public.invite_tokens WHERE token = p_token AND used_at IS NULL AND expires_at > now();
  IF NOT FOUND THEN RETURN jsonb_build_object('success',false,'error','Token invalido ou expirado'); END IF;
  UPDATE public.invite_tokens SET used_at = now(), used_by = auth.uid() WHERE id = v_inv.id;
  UPDATE public.profiles SET school_id = v_inv.school_id WHERE user_id = auth.uid();
  INSERT INTO public.user_roles (user_id, role) VALUES (auth.uid(), v_inv.role::app_role) ON CONFLICT (user_id, role) DO NOTHING;
  RETURN jsonb_build_object('success',true,'school_id',v_inv.school_id,'role',v_inv.role);
END; $$;
GRANT EXECUTE ON FUNCTION public.redeem_invite_token(text) TO authenticated;

CREATE OR REPLACE FUNCTION public.get_invite_school_name(p_token text)
RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT sn.node_name FROM public.invite_tokens it JOIN public.school_nodes sn ON sn.school_id = it.school_id WHERE it.token = p_token AND it.used_at IS NULL AND it.expires_at > now() LIMIT 1;
$$;
GRANT EXECUTE ON FUNCTION public.get_invite_school_name(text) TO anon, authenticated;
