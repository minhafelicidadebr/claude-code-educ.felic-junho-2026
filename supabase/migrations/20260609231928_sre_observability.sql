-- ============================================================
-- SRE-01: Observabilidade & SLA — Game da Felicidade NR-1
-- Migration: supabase/migrations/20260609231928_sre_observability.sql
-- ============================================================

-- ── 1. Tabela de métricas de latência por endpoint ───────────────
CREATE TABLE IF NOT EXISTS public.sre_latency_snapshots (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  captured_at     timestamptz NOT NULL DEFAULT now(),
  endpoint        text NOT NULL,           -- ex: '/api/compliance-score'
  p50_ms          integer,
  p95_ms          integer,
  p99_ms          integer,
  error_rate_pct  numeric(5,2),            -- 0.00–100.00
  sample_count    integer NOT NULL DEFAULT 0,
  org_id          uuid REFERENCES public.organizations(id) ON DELETE SET NULL
);

ALTER TABLE public.sre_latency_snapshots ENABLE ROW LEVEL SECURITY;

CREATE POLICY "admin_rede can read latency snapshots"
  ON public.sre_latency_snapshots FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles ur
      WHERE ur.user_id = auth.uid()
        AND ur.role = 'admin_rede'
    )
  );

-- Apenas edge functions (service role) podem inserir
CREATE POLICY "service role can insert latency snapshots"
  ON public.sre_latency_snapshots FOR INSERT
  WITH CHECK (auth.role() = 'service_role');

-- ── 2. Tabela de eventos de incidente ────────────────────────────
CREATE TABLE IF NOT EXISTS public.sre_incidents (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  started_at      timestamptz NOT NULL DEFAULT now(),
  resolved_at     timestamptz,
  severity        text NOT NULL CHECK (severity IN ('P1','P2','P3','P4')),
  title           text NOT NULL,
  description     text,
  affected_orgs   uuid[],                  -- array de org_ids afetados
  root_cause      text,
  resolution      text,
  created_by      uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  -- SLA accounting
  downtime_minutes integer GENERATED ALWAYS AS (
    CASE
      WHEN resolved_at IS NOT NULL
        THEN EXTRACT(EPOCH FROM (resolved_at - started_at))::integer / 60
      ELSE NULL
    END
  ) STORED
);

ALTER TABLE public.sre_incidents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "admin_rede can manage incidents"
  ON public.sre_incidents FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles ur
      WHERE ur.user_id = auth.uid()
        AND ur.role = 'admin_rede'
    )
  );

-- ── 3. Tabela de SLA por organização ─────────────────────────────
CREATE TABLE IF NOT EXISTS public.sre_sla_records (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id          uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  period_start    date NOT NULL,
  period_end      date NOT NULL,
  target_uptime   numeric(6,3) NOT NULL DEFAULT 99.500,  -- %
  actual_uptime   numeric(6,3),
  total_minutes   integer NOT NULL DEFAULT 43200,        -- 30 dias = 43 200 min
  downtime_minutes integer NOT NULL DEFAULT 0,
  incidents_p1    integer NOT NULL DEFAULT 0,
  incidents_p2    integer NOT NULL DEFAULT 0,
  sla_met         boolean GENERATED ALWAYS AS (
    CASE
      WHEN actual_uptime IS NOT NULL
        THEN actual_uptime >= target_uptime
      ELSE NULL
    END
  ) STORED,
  computed_at     timestamptz NOT NULL DEFAULT now(),
  UNIQUE (org_id, period_start)
);

ALTER TABLE public.sre_sla_records ENABLE ROW LEVEL SECURITY;

CREATE POLICY "org members can read own SLA"
  ON public.sre_sla_records FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.org_members om
      WHERE om.user_id = auth.uid()
        AND om.org_id = sre_sla_records.org_id
    )
  );

CREATE POLICY "service role can upsert SLA records"
  ON public.sre_sla_records FOR ALL
  USING (auth.role() = 'service_role');

-- ── 4. Tabela de health checks das edge functions ─────────────────
CREATE TABLE IF NOT EXISTS public.sre_function_health (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  checked_at      timestamptz NOT NULL DEFAULT now(),
  function_name   text NOT NULL,
  status          text NOT NULL CHECK (status IN ('ok','degraded','down')),
  response_ms     integer,
  error_message   text,
  http_status     integer
);

ALTER TABLE public.sre_function_health ENABLE ROW LEVEL SECURITY;

CREATE POLICY "admin_rede can read function health"
  ON public.sre_function_health FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles ur
      WHERE ur.user_id = auth.uid()
        AND ur.role = 'admin_rede'
    )
  );

CREATE POLICY "service role can insert function health"
  ON public.sre_function_health FOR INSERT
  WITH CHECK (auth.role() = 'service_role');

-- ── 5. RPC: retorna uptime calculado dos últimos N dias ──────────
CREATE OR REPLACE FUNCTION public.get_uptime_pct(p_days integer DEFAULT 30)
RETURNS numeric
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT
    ROUND(
      100.0 - (
        COALESCE(SUM(downtime_minutes), 0)::numeric
        / (p_days * 24 * 60)
        * 100
      ),
      3
    )
  FROM public.sre_incidents
  WHERE started_at >= now() - (p_days || ' days')::interval
    AND severity IN ('P1','P2');
$$;

-- ── 6. RPC: retorna P95 médio das últimas 24h por endpoint ───────
CREATE OR REPLACE FUNCTION public.get_p95_by_endpoint(p_hours integer DEFAULT 24)
RETURNS TABLE(
  endpoint text,
  avg_p95_ms numeric,
  max_p95_ms integer,
  sample_count bigint
)
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT
    endpoint,
    ROUND(AVG(p95_ms), 0) AS avg_p95_ms,
    MAX(p95_ms)            AS max_p95_ms,
    SUM(sample_count)      AS sample_count
  FROM public.sre_latency_snapshots
  WHERE captured_at >= now() - (p_hours || ' hours')::interval
  GROUP BY endpoint
  ORDER BY avg_p95_ms DESC NULLS LAST;
$$;

-- ── 7. Índices de performance ─────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_sre_latency_captured_at
  ON public.sre_latency_snapshots (captured_at DESC);

CREATE INDEX IF NOT EXISTS idx_sre_incidents_started_at
  ON public.sre_incidents (started_at DESC);

CREATE INDEX IF NOT EXISTS idx_sre_function_health_checked_at
  ON public.sre_function_health (function_name, checked_at DESC);

-- ── 8. Auto-cleanup: manter apenas 90 dias de snapshots ──────────
CREATE OR REPLACE FUNCTION public.cleanup_old_sre_snapshots()
RETURNS void
LANGUAGE sql
SECURITY DEFINER
AS $$
  DELETE FROM public.sre_latency_snapshots
  WHERE captured_at < now() - interval '90 days';
  
  DELETE FROM public.sre_function_health
  WHERE checked_at < now() - interval '90 days';
$$;
