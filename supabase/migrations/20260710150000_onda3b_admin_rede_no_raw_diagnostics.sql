-- ═══════════════════════════════════════════════════════════════════
-- ONDA 3b · admin_rede sem acesso a linha crua de diagnostic_results
-- ───────────────────────────────────────────────────────────────────
-- A Onda 3 fechou o SELECT de gestor_escolar em diagnostic_results, mas
-- manteve admin_rede com SELECT total (todas as linhas/colunas, de
-- qualquer escola) — "operador da plataforma", candidato a Onda 3b
-- (comentário na migration 20260710120000).
--
-- Auditoria do uso real: o único consumidor desse acesso amplo é
-- useSystemHealth.tsx, que só faz um COUNT (`select('id', {count:'exact',
-- head:true})`) para o painel /admin/saude — nunca lê user_id nem scores.
-- As demais necessidades analíticas de admin_rede já passam pelas RPCs
-- k-anon da Onda 3 (get_copsoq_aggregated_scores etc., que aceitam
-- p_school_id=NULL = visão de rede inteira).
--
-- Esta migration: fecha o SELECT direto (nenhum papel humano lê linha
-- crua de diagnostic_results além do titular) e expõe uma RPC de
-- contagem pura para o health dashboard continuar funcionando.
-- Forward-only; nada anterior é editado.
-- ═══════════════════════════════════════════════════════════════════

DROP POLICY IF EXISTS "Admins can view diagnostic results" ON public.diagnostic_results;

-- Contagem pura (sem user_id, sem scores) para o painel de saúde da
-- plataforma. SECURITY DEFINER porque o titular do dashboard (admin_rede)
-- não tem mais SELECT direto na tabela para contar sozinho.
CREATE OR REPLACE FUNCTION public.get_platform_diagnostic_count()
RETURNS bigint
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE v_count bigint;
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin_rede'::app_role) THEN
    RAISE EXCEPTION 'unauthorized: requires admin_rede';
  END IF;
  SELECT COUNT(*) INTO v_count FROM public.diagnostic_results;
  RETURN v_count;
END $$;
REVOKE ALL ON FUNCTION public.get_platform_diagnostic_count() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_platform_diagnostic_count() TO authenticated;

INSERT INTO supabase_migrations.schema_migrations (version, name)
VALUES ('20260710150000', 'onda3b_admin_rede_no_raw_diagnostics')
ON CONFLICT (version) DO NOTHING;

-- ── Verificação (staging) ───────────────────────────────────────────
-- 1. Como admin_rede: SELECT * FROM diagnostic_results LIMIT 1; → 0 linhas
--    (só o titular continua vendo a própria linha).
-- 2. Como admin_rede: SELECT get_platform_diagnostic_count(); → contagem
--    total, igual ao que o painel /admin/saude mostrava antes.
-- 3. Como não-admin: SELECT get_platform_diagnostic_count(); → exception.
