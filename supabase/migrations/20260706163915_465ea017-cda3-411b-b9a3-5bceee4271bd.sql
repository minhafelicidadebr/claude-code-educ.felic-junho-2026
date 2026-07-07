
CREATE TABLE public.landing_events (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  anon_id UUID NOT NULL,
  page TEXT NOT NULL,
  event_type TEXT NOT NULL,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb
);
GRANT INSERT ON public.landing_events TO anon;
GRANT SELECT, INSERT ON public.landing_events TO authenticated;
GRANT ALL ON public.landing_events TO service_role;
ALTER TABLE public.landing_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "landing_events_anon_insert" ON public.landing_events
  FOR INSERT TO anon WITH CHECK (true);
CREATE POLICY "landing_events_auth_insert" ON public.landing_events
  FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "landing_events_admin_select" ON public.landing_events
  FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin_rede'::app_role));

CREATE INDEX idx_landing_events_page_type ON public.landing_events (page, event_type, created_at DESC);
CREATE INDEX idx_landing_events_anon ON public.landing_events (anon_id, created_at DESC);
