-- ============================================================
-- SPRINT 16: BIAS AUDIT & FAIRNESS DASHBOARD
-- ============================================================

CREATE TABLE IF NOT EXISTS public.demographic_attributes (
  user_id uuid PRIMARY KEY,
  gender text,
  race_self_declared text,
  region text,
  age_bracket text,
  socioeconomic_bracket text,
  consent_given boolean NOT NULL DEFAULT false,
  consent_at timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.demographic_attributes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "users_manage_own_demographics" ON public.demographic_attributes;
CREATE POLICY "users_manage_own_demographics" ON public.demographic_attributes
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "admin_rede_read_aggregated_demographics" ON public.demographic_attributes;
CREATE POLICY "admin_rede_read_aggregated_demographics" ON public.demographic_attributes
  FOR SELECT USING (public.has_role(auth.uid(), 'admin_rede'::app_role));

CREATE TABLE IF NOT EXISTS public.fairness_audits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  audit_type text NOT NULL,
  scope text NOT NULL DEFAULT 'global',
  scope_id text,
  metric_name text NOT NULL,
  protected_attribute text NOT NULL,
  reference_group text NOT NULL,
  comparison_group text NOT NULL,
  reference_value numeric NOT NULL,
  comparison_value numeric NOT NULL,
  disparate_impact_ratio numeric,
  statistical_parity_diff numeric,
  sample_size_ref integer NOT NULL,
  sample_size_cmp integer NOT NULL,
  alert_triggered boolean NOT NULL DEFAULT false,
  threshold_pct numeric NOT NULL DEFAULT 10.0,
  computed_at timestamptz NOT NULL DEFAULT now(),
  metadata jsonb DEFAULT '{}'::jsonb
);
ALTER TABLE public.fairness_audits ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "admin_rede_read_fairness_audits" ON public.fairness_audits;
CREATE POLICY "admin_rede_read_fairness_audits" ON public.fairness_audits
  FOR SELECT USING (public.has_role(auth.uid(), 'admin_rede'::app_role));

CREATE INDEX IF NOT EXISTS idx_fairness_audits_computed ON public.fairness_audits (computed_at DESC);
CREATE INDEX IF NOT EXISTS idx_fairness_audits_alert ON public.fairness_audits (alert_triggered) WHERE alert_triggered = true;

CREATE TABLE IF NOT EXISTS public.fairness_findings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  audit_id uuid NOT NULL REFERENCES public.fairness_audits(id) ON DELETE CASCADE,
  severity text NOT NULL CHECK (severity IN ('info', 'warning', 'critical')),
  title text NOT NULL,
  description text NOT NULL,
  recommended_action text,
  acknowledged_by uuid,
  acknowledged_at timestamptz,
  resolved_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.fairness_findings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "admin_rede_manage_fairness_findings" ON public.fairness_findings;
CREATE POLICY "admin_rede_manage_fairness_findings" ON public.fairness_findings
  FOR ALL USING (public.has_role(auth.uid(), 'admin_rede'::app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin_rede'::app_role));

-- ============================================================
-- SPRINT 17: LGPD DATA EXPORT PORTAL (Art. 18)
-- ============================================================

ALTER TABLE public.lgpd_data_requests
  ADD COLUMN IF NOT EXISTS requested_at timestamptz NOT NULL DEFAULT now(),
  ADD COLUMN IF NOT EXISTS processing_started_at timestamptz,
  ADD COLUMN IF NOT EXISTS expires_at timestamptz NOT NULL DEFAULT (now() + interval '30 days'),
  ADD COLUMN IF NOT EXISTS reason text,
  ADD COLUMN IF NOT EXISTS metadata jsonb DEFAULT '{}'::jsonb;

ALTER TABLE public.lgpd_data_requests ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "users_manage_own_lgpd_requests" ON public.lgpd_data_requests;
CREATE POLICY "users_manage_own_lgpd_requests" ON public.lgpd_data_requests
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "admin_rede_read_lgpd_requests" ON public.lgpd_data_requests;
CREATE POLICY "admin_rede_read_lgpd_requests" ON public.lgpd_data_requests
  FOR SELECT USING (public.has_role(auth.uid(), 'admin_rede'::app_role));

CREATE INDEX IF NOT EXISTS idx_lgpd_requests_user_status ON public.lgpd_data_requests (user_id, status);
CREATE INDEX IF NOT EXISTS idx_lgpd_requests_expires ON public.lgpd_data_requests (expires_at) WHERE status IN ('ready', 'delivered');

CREATE TABLE IF NOT EXISTS public.lgpd_export_artifacts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id uuid NOT NULL REFERENCES public.lgpd_data_requests(id) ON DELETE CASCADE,
  artifact_type text NOT NULL CHECK (artifact_type IN ('json', 'csv_zip', 'pdf_summary')),
  storage_path text NOT NULL,
  file_size_bytes bigint NOT NULL DEFAULT 0,
  sha256_hash text,
  download_count integer NOT NULL DEFAULT 0,
  last_downloaded_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.lgpd_export_artifacts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "users_read_own_lgpd_artifacts" ON public.lgpd_export_artifacts;
CREATE POLICY "users_read_own_lgpd_artifacts" ON public.lgpd_export_artifacts
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.lgpd_data_requests r WHERE r.id = request_id AND r.user_id = auth.uid())
  );

CREATE OR REPLACE FUNCTION public.request_lgpd_export(p_request_type text, p_reason text DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_existing uuid;
  v_new_id uuid;
BEGIN
  IF v_uid IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'unauthenticated');
  END IF;
  IF p_request_type NOT IN ('export', 'deletion', 'rectification', 'portability', 'access') THEN
    RETURN jsonb_build_object('success', false, 'error', 'invalid_request_type');
  END IF;
  SELECT id INTO v_existing FROM public.lgpd_data_requests
  WHERE user_id = v_uid AND request_type = p_request_type AND status IN ('pending', 'processing') LIMIT 1;
  IF v_existing IS NOT NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'request_already_pending', 'request_id', v_existing);
  END IF;
  INSERT INTO public.lgpd_data_requests (user_id, request_type, reason)
  VALUES (v_uid, p_request_type, p_reason) RETURNING id INTO v_new_id;
  INSERT INTO public.audit_log (user_id, action, resource, metadata)
  VALUES (v_uid, 'lgpd_request_created', p_request_type, jsonb_build_object('request_id', v_new_id, 'reason', p_reason));
  RETURN jsonb_build_object('success', true, 'request_id', v_new_id, 'expires_in_days', 30);
END;
$$;

-- ============================================================
-- SPRINT 18: VERIFIABLE CREDENTIALS (W3C VC / Open Badges 3.0)
-- ============================================================

CREATE TABLE IF NOT EXISTS public.verifiable_credentials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  credential_type text NOT NULL,
  subject_user_id uuid NOT NULL,
  issuer_id text NOT NULL DEFAULT 'did:web:rededobemestar.org',
  issuer_name text NOT NULL DEFAULT 'Rede do Bem-Estar',
  school_id text,
  credential_subject jsonb NOT NULL,
  achievement_id text NOT NULL,
  achievement_name text NOT NULL,
  achievement_description text,
  achievement_criteria text,
  evidence_refs jsonb DEFAULT '[]'::jsonb,
  issued_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz,
  proof_jwt text NOT NULL,
  proof_type text NOT NULL DEFAULT 'JsonWebSignature2020',
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'revoked', 'expired', 'suspended')),
  vc_json jsonb NOT NULL,
  open_badge_v3_json jsonb,
  public_share_id text UNIQUE DEFAULT encode(gen_random_bytes(12), 'hex'),
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.verifiable_credentials ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "subjects_read_own_credentials" ON public.verifiable_credentials;
CREATE POLICY "subjects_read_own_credentials" ON public.verifiable_credentials
  FOR SELECT USING (auth.uid() = subject_user_id);

DROP POLICY IF EXISTS "public_read_active_credentials_by_share_id" ON public.verifiable_credentials;
CREATE POLICY "public_read_active_credentials_by_share_id" ON public.verifiable_credentials
  FOR SELECT USING (status = 'active' AND public_share_id IS NOT NULL);

DROP POLICY IF EXISTS "admins_issue_credentials" ON public.verifiable_credentials;
CREATE POLICY "admins_issue_credentials" ON public.verifiable_credentials
  FOR INSERT WITH CHECK (
    public.has_role(auth.uid(), 'admin_rede'::app_role)
    OR public.has_role(auth.uid(), 'gestor_escolar'::app_role)
  );

CREATE INDEX IF NOT EXISTS idx_vc_subject ON public.verifiable_credentials (subject_user_id, status);
CREATE INDEX IF NOT EXISTS idx_vc_share_id ON public.verifiable_credentials (public_share_id) WHERE status = 'active';
CREATE INDEX IF NOT EXISTS idx_vc_school ON public.verifiable_credentials (school_id, issued_at DESC);

CREATE TABLE IF NOT EXISTS public.credential_revocations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  credential_id uuid NOT NULL REFERENCES public.verifiable_credentials(id) ON DELETE CASCADE,
  revoked_by uuid NOT NULL,
  revocation_reason text NOT NULL,
  revoked_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.credential_revocations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "admins_manage_revocations" ON public.credential_revocations;
CREATE POLICY "admins_manage_revocations" ON public.credential_revocations
  FOR ALL USING (
    public.has_role(auth.uid(), 'admin_rede'::app_role)
    OR public.has_role(auth.uid(), 'gestor_escolar'::app_role)
  ) WITH CHECK (
    public.has_role(auth.uid(), 'admin_rede'::app_role)
    OR public.has_role(auth.uid(), 'gestor_escolar'::app_role)
  );

CREATE TABLE IF NOT EXISTS public.credential_shares (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  credential_id uuid NOT NULL REFERENCES public.verifiable_credentials(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  platform text NOT NULL CHECK (platform IN ('linkedin', 'email', 'twitter', 'whatsapp', 'direct_link', 'qr_code')),
  shared_at timestamptz NOT NULL DEFAULT now(),
  metadata jsonb DEFAULT '{}'::jsonb
);
ALTER TABLE public.credential_shares ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "users_manage_own_shares" ON public.credential_shares;
CREATE POLICY "users_manage_own_shares" ON public.credential_shares
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_credential_shares_credential ON public.credential_shares (credential_id, shared_at DESC);

CREATE OR REPLACE FUNCTION public.handle_credential_revocation()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  UPDATE public.verifiable_credentials SET status = 'revoked' WHERE id = NEW.credential_id;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_credential_revocation ON public.credential_revocations;
CREATE TRIGGER trg_credential_revocation
  AFTER INSERT ON public.credential_revocations
  FOR EACH ROW EXECUTE FUNCTION public.handle_credential_revocation();