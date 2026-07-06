
-- ============= radar_leads =============
CREATE TABLE public.radar_leads (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  school_name TEXT NOT NULL,
  contact_name TEXT NOT NULL,
  email TEXT NOT NULL,
  staff_count INTEGER NOT NULL CHECK (staff_count BETWEEN 1 AND 10000),
  answers JSONB NOT NULL,
  maturity_level SMALLINT NOT NULL CHECK (maturity_level BETWEEN 1 AND 5),
  score_breakdown JSONB NOT NULL,
  utm JSONB NOT NULL DEFAULT '{}'::jsonb,
  ip_hash TEXT,
  user_agent TEXT,
  converted_at TIMESTAMPTZ
);
GRANT INSERT ON public.radar_leads TO anon;
GRANT SELECT, INSERT, UPDATE ON public.radar_leads TO authenticated;
GRANT ALL ON public.radar_leads TO service_role;
ALTER TABLE public.radar_leads ENABLE ROW LEVEL SECURITY;

-- Anon pode INSERIR mas não ler
CREATE POLICY "radar_leads_anon_insert" ON public.radar_leads
  FOR INSERT TO anon WITH CHECK (true);
CREATE POLICY "radar_leads_auth_insert" ON public.radar_leads
  FOR INSERT TO authenticated WITH CHECK (true);
-- Apenas admin_rede pode ler/atualizar
CREATE POLICY "radar_leads_admin_select" ON public.radar_leads
  FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin_rede'::app_role));
CREATE POLICY "radar_leads_admin_update" ON public.radar_leads
  FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin_rede'::app_role));

CREATE INDEX idx_radar_leads_created_at ON public.radar_leads (created_at DESC);
CREATE INDEX idx_radar_leads_maturity ON public.radar_leads (maturity_level);

-- ============= radar_rate_limits =============
CREATE TABLE public.radar_rate_limits (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  ip_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  action TEXT NOT NULL DEFAULT 'submit'
);
GRANT ALL ON public.radar_rate_limits TO service_role;
ALTER TABLE public.radar_rate_limits ENABLE ROW LEVEL SECURITY;
-- Nenhuma policy: só service_role acessa.
CREATE INDEX idx_radar_rate_limits_ip_time ON public.radar_rate_limits (ip_hash, created_at DESC);

-- ============= radar_email_queue =============
CREATE TABLE public.radar_email_queue (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  lead_id UUID NOT NULL REFERENCES public.radar_leads(id) ON DELETE CASCADE,
  send_at TIMESTAMPTZ NOT NULL,
  template TEXT NOT NULL,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  sent_at TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'queued' CHECK (status IN ('queued','sent','failed'))
);
GRANT SELECT ON public.radar_email_queue TO authenticated;
GRANT ALL ON public.radar_email_queue TO service_role;
ALTER TABLE public.radar_email_queue ENABLE ROW LEVEL SECURITY;
CREATE POLICY "radar_email_queue_admin_select" ON public.radar_email_queue
  FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin_rede'::app_role));

CREATE INDEX idx_radar_email_queue_send_at ON public.radar_email_queue (status, send_at);
