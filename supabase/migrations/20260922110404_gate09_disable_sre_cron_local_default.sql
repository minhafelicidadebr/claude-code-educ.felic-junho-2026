-- ============================================================
-- Gate 0.9 — desabilitar por padrão o cron de health check em
-- QUALQUER banco novo criado a partir desta sequência de migrations
-- (incluindo o primeiro `supabase start` local).
--
-- Contexto: a migration 20260609234327_sre_cron_scheduler.sql agenda
-- (via `cron.schedule`, dentro da própria migration) um job recorrente
-- a cada 5 minutos que tenta `net.http_post` contra
-- `current_setting('app.supabase_url')` ou, na ausência desse GUC, um
-- placeholder ('https://YOUR_PROJECT_REF.supabase.co'). Isso significa
-- que o job já fica ativo no momento em que a sequência de migrations
-- termina de aplicar — antes de qualquer interação manual do
-- operador. Não é seguro depender de alguém lembrar de rodar
-- `cron.unschedule` DEPOIS do `supabase start`: entre o start e essa
-- ação manual, o job já teria oportunidade de disparar (o agendador
-- do pg_cron verifica a cada minuto).
--
-- Esta migration roda DEPOIS de 20260609234327 na mesma sequência
-- (timestamp maior) e remove o agendamento antes que o operador tenha
-- controle interativo do banco — ou seja, antes que exista qualquer
-- janela de tempo em que o job esteja agendado sem supervisão. Não
-- edita nem substitui a migration original (regra de imutabilidade
-- preservada — nenhuma migration histórica foi tocada).
--
-- Reversível e não destrutivo: não remove a extensão pg_cron, não
-- remove a função `trigger_health_check_manual` (chamada manual
-- continua disponível para quem quiser testar o health check de
-- propósito), não altera dados. Só remove o AGENDAMENTO automático.
--
-- Reativação consciente (quando `app.supabase_url`/`app.service_role_
-- key` estiverem configurados com valores reais de um ambiente de
-- staging/produção legítimo): reagendar explicitamente com
--   SELECT cron.schedule('sre-health-check', '*/5 * * * *', $$...$$);
-- usando o mesmo corpo de `20260609234327_sre_cron_scheduler.sql`,
-- nunca reativando "por engano" via re-execução de migration antiga
-- (que já é impossível pela regra forward-only).
-- ============================================================

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'pg_cron') THEN
    IF EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'sre-health-check') THEN
      PERFORM cron.unschedule('sre-health-check');
      RAISE NOTICE 'Gate 0.9: cron job sre-health-check desagendado por padrão neste banco (local/novo). Reagendar explicitamente quando app.supabase_url apontar para um endpoint real e autorizado.';
    END IF;
  END IF;
END $$;

COMMENT ON FUNCTION public.trigger_health_check_manual IS
  'Trigger manual do health check SRE. Execute: SELECT trigger_health_check_manual(); '
  'O agendamento automático (cron) fica desabilitado por padrão desde a migration '
  '20260922110404_gate09_disable_sre_cron_local_default.sql — reagendar explicitamente '
  'só em ambiente com app.supabase_url/app.service_role_key reais e autorizados.';
