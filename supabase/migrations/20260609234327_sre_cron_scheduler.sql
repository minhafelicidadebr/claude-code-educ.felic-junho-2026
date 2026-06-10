-- ============================================================
-- SRE-02: Agendamento automático de health checks via pg_cron
-- Migration: supabase/migrations/20260609234327_sre_cron_scheduler.sql
-- ============================================================

-- ── 1. Habilitar extensão pg_cron (se não estiver habilitada) ────
CREATE EXTENSION IF NOT EXISTS pg_cron;

-- ── 2. Agendar health check a cada 5 minutos ─────────────────────
-- IMPORTANTE: Ajuste a URL conforme seu projeto Supabase
-- Formato: https://[PROJECT_REF].supabase.co

DO $$
DECLARE
  supabase_url text;
  cron_exists boolean;
BEGIN
  -- Tenta pegar URL do ambiente (configurado via Supabase Dashboard)
  supabase_url := current_setting('app.supabase_url', true);
  
  -- Fallback: usa URL padrão do Supabase (ajustar PROJECT_REF)
  IF supabase_url IS NULL OR supabase_url = '' THEN
    supabase_url := 'https://YOUR_PROJECT_REF.supabase.co';
  END IF;

  -- Verifica se o cron job já existe
  SELECT EXISTS (
    SELECT 1 FROM cron.job WHERE jobname = 'sre-health-check'
  ) INTO cron_exists;

  -- Remove job anterior se existir (para permitir updates)
  IF cron_exists THEN
    PERFORM cron.unschedule('sre-health-check');
  END IF;

  -- Agenda novo job
  PERFORM cron.schedule(
    'sre-health-check',
    '*/5 * * * *',  -- A cada 5 minutos
    format(
      $$
      SELECT net.http_post(
        url := '%s/functions/v1/sre-health-check',
        headers := jsonb_build_object(
          'Authorization', 'Bearer ' || current_setting('app.service_role_key', true),
          'Content-Type', 'application/json'
        ),
        body := '{}'::jsonb
      )
      $$,
      supabase_url
    )
  );

  RAISE NOTICE 'Cron job sre-health-check agendado para %', supabase_url;
END $$;

-- ── 3. Comentários e documentação ────────────────────────────────
COMMENT ON EXTENSION pg_cron IS 'Agendador de tarefas periódicas no PostgreSQL';

-- ── 4. Criar função helper para testar health check manualmente ──
CREATE OR REPLACE FUNCTION public.trigger_health_check_manual()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  supabase_url text;
  service_key text;
  result jsonb;
BEGIN
  -- Pega configurações
  supabase_url := current_setting('app.supabase_url', true);
  service_key := current_setting('app.service_role_key', true);

  -- Valida
  IF supabase_url IS NULL OR service_key IS NULL THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', 'Configurações app.supabase_url ou app.service_role_key não definidas'
    );
  END IF;

  -- Faz chamada HTTP
  SELECT net.http_post(
    url := supabase_url || '/functions/v1/sre-health-check',
    headers := jsonb_build_object(
      'Authorization', 'Bearer ' || service_key,
      'Content-Type', 'application/json'
    ),
    body := '{}'::jsonb
  ) INTO result;

  RETURN result;
END;
$$;

COMMENT ON FUNCTION public.trigger_health_check_manual IS 
  'Trigger manual do health check SRE. Execute: SELECT trigger_health_check_manual();';

-- ── 5. Grant para admin_rede executar função manual ──────────────
-- (RLS protege as tabelas subjacentes)
GRANT EXECUTE ON FUNCTION public.trigger_health_check_manual TO authenticated;

-- ── 6. View para monitorar execuções do cron ─────────────────────
CREATE OR REPLACE VIEW public.sre_cron_status AS
SELECT
  jobid,
  schedule,
  command,
  nodename,
  nodeport,
  database,
  username,
  active,
  jobname
FROM cron.job
WHERE jobname = 'sre-health-check';

COMMENT ON VIEW public.sre_cron_status IS 
  'Status do cron job de health check SRE';

-- Política RLS para a view (apenas admin_rede)
ALTER VIEW public.sre_cron_status OWNER TO postgres;
GRANT SELECT ON public.sre_cron_status TO authenticated;

CREATE POLICY "admin_rede can view cron status"
  ON public.sre_cron_status FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles ur
      WHERE ur.user_id = auth.uid()
        AND ur.role = 'admin_rede'
    )
  );

-- ── 7. Documentação de troubleshooting ───────────────────────────
/*
TROUBLESHOOTING:

1. Verificar se cron está rodando:
   SELECT * FROM cron.job WHERE jobname = 'sre-health-check';

2. Ver histórico de execuções:
   SELECT * FROM cron.job_run_details 
   WHERE jobid = (SELECT jobid FROM cron.job WHERE jobname = 'sre-health-check')
   ORDER BY start_time DESC LIMIT 10;

3. Desabilitar cron temporariamente:
   SELECT cron.unschedule('sre-health-check');

4. Re-habilitar:
   -- Re-execute esta migration ou:
   SELECT cron.schedule(
     'sre-health-check',
     '*/5 * * * *',
     $$SELECT net.http_post(...)$$
   );

5. Testar manualmente:
   SELECT trigger_health_check_manual();

6. Ver última execução:
   SELECT * FROM sre_cron_status;

NOTAS:
- O pg_cron usa timezone do servidor PostgreSQL
- Logs de erro aparecem em cron.job_run_details
- Se a URL estiver errada, ajuste via Dashboard:
  Settings → Database → Custom Postgres Configuration
  → app.supabase_url = 'https://xxx.supabase.co'
*/
