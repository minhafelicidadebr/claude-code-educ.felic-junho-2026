
-- ============================================================
-- NR-1 / COPSOQ II — Jornada do Colaborador (Sprints 1-3)
-- Tabelas com prefixo nr1_ para evitar colisão com schema existente
-- ============================================================

-- 1) CAMPAIGNS
CREATE TABLE IF NOT EXISTS public.nr1_campaigns (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  title text NOT NULL,
  instrument_id text NOT NULL DEFAULT 'copsoq-ii',
  version text NOT NULL DEFAULT 'short' CHECK (version IN ('short','medium','long')),
  vertical text NOT NULL DEFAULT 'enterprise' CHECK (vertical IN ('school','enterprise','public_sector','healthcare','community')),
  sectors text[] NOT NULL DEFAULT '{}',
  token text UNIQUE NOT NULL DEFAULT encode(gen_random_bytes(24), 'hex'),
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','active','closed')),
  total_headcount integer,
  target_adherence_pct integer NOT NULL DEFAULT 60,
  created_by uuid REFERENCES auth.users(id),
  starts_at timestamptz NOT NULL DEFAULT now(),
  ends_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_nr1_campaigns_org ON public.nr1_campaigns(org_id);
CREATE INDEX IF NOT EXISTS idx_nr1_campaigns_token ON public.nr1_campaigns(token);
CREATE INDEX IF NOT EXISTS idx_nr1_campaigns_status ON public.nr1_campaigns(status);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.nr1_campaigns TO authenticated;
GRANT ALL ON public.nr1_campaigns TO service_role;

ALTER TABLE public.nr1_campaigns ENABLE ROW LEVEL SECURITY;

CREATE POLICY "nr1_campaigns_org_managers_all"
ON public.nr1_campaigns
FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.org_members m
    WHERE m.org_id = nr1_campaigns.org_id
      AND m.user_id = auth.uid()
      AND m.role IN ('org_admin','admin_rede','gestor_escolar','rh','sst','admin')
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.org_members m
    WHERE m.org_id = nr1_campaigns.org_id
      AND m.user_id = auth.uid()
      AND m.role IN ('org_admin','admin_rede','gestor_escolar','rh','sst','admin')
  )
);

-- 2) RESPONSES
CREATE TABLE IF NOT EXISTS public.nr1_responses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id uuid NOT NULL REFERENCES public.nr1_campaigns(id) ON DELETE CASCADE,
  sector text,
  answers jsonb NOT NULL DEFAULT '{}'::jsonb,
  session_hash text,
  device_type text CHECK (device_type IN ('mobile','desktop','tablet','unknown')),
  duration_sec integer,
  completed boolean NOT NULL DEFAULT true,
  submitted_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_nr1_responses_campaign ON public.nr1_responses(campaign_id);
CREATE INDEX IF NOT EXISTS idx_nr1_responses_session ON public.nr1_responses(campaign_id, session_hash);

GRANT SELECT ON public.nr1_responses TO authenticated;
GRANT ALL ON public.nr1_responses TO service_role;

ALTER TABLE public.nr1_responses ENABLE ROW LEVEL SECURITY;

-- Apenas gestores da org da campanha podem ler agregadamente; sem INSERT/UPDATE/DELETE direto.
CREATE POLICY "nr1_responses_org_managers_select"
ON public.nr1_responses
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.nr1_campaigns c
    JOIN public.org_members m ON m.org_id = c.org_id
    WHERE c.id = nr1_responses.campaign_id
      AND m.user_id = auth.uid()
      AND m.role IN ('org_admin','admin_rede','gestor_escolar','rh','sst','admin')
  )
);

-- 3) RPC: get_nr1_campaign_by_token  (PUBLIC)
CREATE OR REPLACE FUNCTION public.get_nr1_campaign_by_token(p_token text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_result jsonb;
BEGIN
  SELECT jsonb_build_object(
    'id', c.id,
    'title', c.title,
    'instrument_id', c.instrument_id,
    'version', c.version,
    'vertical', c.vertical,
    'sectors', c.sectors,
    'status', c.status,
    'org_name', o.name,
    'org_logo_url', o.logo_url,
    'ends_at', c.ends_at,
    'target_adherence_pct', c.target_adherence_pct,
    'response_count', (
      SELECT COUNT(*) FROM public.nr1_responses r
      WHERE r.campaign_id = c.id AND r.completed = true
    )
  )
  INTO v_result
  FROM public.nr1_campaigns c
  JOIN public.organizations o ON o.id = c.org_id
  WHERE c.token = p_token
    AND c.status = 'active'
    AND (c.starts_at IS NULL OR c.starts_at <= now())
    AND (c.ends_at IS NULL OR c.ends_at >= now());

  RETURN COALESCE(v_result, jsonb_build_object('error','not_found_or_inactive'));
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_nr1_campaign_by_token(text) TO anon, authenticated;

-- 4) RPC: submit_nr1_response  (PUBLIC)
CREATE OR REPLACE FUNCTION public.submit_nr1_response(
  p_token text,
  p_sector text,
  p_answers jsonb,
  p_session_hash text,
  p_device_type text DEFAULT 'unknown',
  p_duration_sec integer DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_campaign public.nr1_campaigns%ROWTYPE;
  v_answer_count integer;
BEGIN
  SELECT * INTO v_campaign
  FROM public.nr1_campaigns
  WHERE token = p_token
    AND status = 'active'
    AND (starts_at IS NULL OR starts_at <= now())
    AND (ends_at IS NULL OR ends_at >= now());

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'error','campaign_not_available');
  END IF;

  IF p_answers IS NULL OR jsonb_typeof(p_answers) <> 'object' THEN
    RETURN jsonb_build_object('ok', false, 'error','invalid_answers');
  END IF;

  SELECT COUNT(*) INTO v_answer_count
  FROM jsonb_object_keys(p_answers);

  IF v_answer_count < 5 THEN
    RETURN jsonb_build_object('ok', false, 'error','too_few_answers');
  END IF;

  IF v_answer_count > 140 THEN
    RETURN jsonb_build_object('ok', false, 'error','too_many_answers');
  END IF;

  IF p_duration_sec IS NOT NULL AND p_duration_sec < 20 THEN
    RETURN jsonb_build_object('ok', false, 'error','duration_too_short');
  END IF;

  IF p_sector IS NOT NULL
     AND p_sector <> 'Prefiro não informar'
     AND array_length(v_campaign.sectors, 1) IS NOT NULL
     AND NOT (p_sector = ANY(v_campaign.sectors)) THEN
    RETURN jsonb_build_object('ok', false, 'error','invalid_sector');
  END IF;

  IF p_session_hash IS NOT NULL AND EXISTS (
    SELECT 1 FROM public.nr1_responses
    WHERE campaign_id = v_campaign.id AND session_hash = p_session_hash
  ) THEN
    RETURN jsonb_build_object('ok', false, 'error','already_submitted');
  END IF;

  INSERT INTO public.nr1_responses (
    campaign_id, sector, answers, session_hash, device_type, duration_sec, completed
  )
  VALUES (
    v_campaign.id,
    NULLIF(p_sector, 'Prefiro não informar'),
    p_answers,
    p_session_hash,
    COALESCE(p_device_type, 'unknown'),
    p_duration_sec,
    true
  );

  RETURN jsonb_build_object('ok', true);
END;
$$;

GRANT EXECUTE ON FUNCTION public.submit_nr1_response(text, text, jsonb, text, text, integer) TO anon, authenticated;

-- 5) RPC: get_nr1_campaign_results (AUTHENTICATED MANAGERS)
CREATE OR REPLACE FUNCTION public.get_nr1_campaign_results(p_campaign_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_count integer;
  v_by_sector jsonb;
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM public.nr1_campaigns c
    JOIN public.org_members m ON m.org_id = c.org_id
    WHERE c.id = p_campaign_id
      AND m.user_id = auth.uid()
      AND m.role IN ('org_admin','admin_rede','gestor_escolar','rh','sst','admin')
  ) THEN
    RETURN jsonb_build_object('error','not_authorized');
  END IF;

  SELECT COUNT(*) INTO v_count
  FROM public.nr1_responses
  WHERE campaign_id = p_campaign_id AND completed = true;

  IF v_count < 5 THEN
    RETURN jsonb_build_object(
      'response_count', v_count,
      'min_cell_size', 5,
      'status','insufficient_sample',
      'message','Resultados agregados serão exibidos após atingir a amostra mínima de 5 respostas.'
    );
  END IF;

  -- Agregação por setor com proteção N>=5
  SELECT jsonb_agg(jsonb_build_object(
    'sector', sector,
    'count', cnt
  ))
  INTO v_by_sector
  FROM (
    SELECT COALESCE(sector,'(não informado)') AS sector, COUNT(*) AS cnt
    FROM public.nr1_responses
    WHERE campaign_id = p_campaign_id AND completed = true
    GROUP BY sector
    HAVING COUNT(*) >= 5
  ) s;

  RETURN jsonb_build_object(
    'response_count', v_count,
    'min_cell_size', 5,
    'status','ready',
    'campaign_id', p_campaign_id,
    'by_sector', COALESCE(v_by_sector, '[]'::jsonb)
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_nr1_campaign_results(uuid) TO authenticated;

-- Trigger updated_at em nr1_campaigns
CREATE OR REPLACE FUNCTION public.update_nr1_campaigns_updated_at()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END;
$$;

DROP TRIGGER IF EXISTS trg_nr1_campaigns_updated_at ON public.nr1_campaigns;
CREATE TRIGGER trg_nr1_campaigns_updated_at
BEFORE UPDATE ON public.nr1_campaigns
FOR EACH ROW EXECUTE FUNCTION public.update_nr1_campaigns_updated_at();
