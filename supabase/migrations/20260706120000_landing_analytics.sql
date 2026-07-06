-- ═══ TABELA: landing_events ═══
-- Analytics de visitante anônimo para páginas públicas (landing, /radar
-- quando existir). Deliberadamente separada de activation_events: aquela
-- tabela é escopo authenticated (auth.uid() = user_id) e mede ativação de
-- usuários matriculados; esta mede topo de funil de visitante sem conta.
-- Nenhum dado pessoal — anon_id é um UUID gerado no cliente (localStorage),
-- não vinculável a identidade real.
CREATE TABLE public.landing_events (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  anon_id     uuid NOT NULL,
  page        text NOT NULL,
  event_type  text NOT NULL,
  metadata    jsonb DEFAULT '{}'::jsonb,
  occurred_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.landing_events ENABLE ROW LEVEL SECURITY;

-- INSERT público: qualquer visitante (anon ou authenticated) pode registrar
-- um evento de página pública. Nunca SELECT público — só admin lê agregados.
CREATE POLICY "Qualquer visitante insere eventos de landing"
  ON public.landing_events FOR INSERT TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Admins leem eventos de landing"
  ON public.landing_events FOR SELECT TO authenticated
  USING (public.is_admin(auth.uid()));

CREATE INDEX idx_landing_events_type_time
  ON public.landing_events(event_type, occurred_at DESC);
CREATE INDEX idx_landing_events_anon
  ON public.landing_events(anon_id, occurred_at DESC);
