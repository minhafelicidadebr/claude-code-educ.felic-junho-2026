-- ═══════════════════════════════════════════════════════════════════
-- Plano Master Plus, Onda 3 · Fecha vazamento cross-tenant confirmado
-- em revisão de segurança (skill supabase-rls-security-definer-auditor):
--
--   check_feature_access(p_school_id, p_feature_key) e
--   get_subscription_summary(p_school_id) são SECURITY DEFINER,
--   GRANT EXECUTE TO authenticated, e usavam p_school_id CRU vindo do
--   caller sem NENHUMA validação — qualquer usuário autenticado de
--   QUALQUER escola podia consultar plano/seats/trial/features de
--   QUALQUER OUTRA escola só sabendo (ou adivinhando) o school_id.
--   check_feature_access não tem consumidor no client hoje (só existe
--   em types.ts) mas é uma RPC pública chamável direto via SDK/REST,
--   independente da UI usar ou não.
--
-- Correção: reusa o padrão já estabelecido em 20260709180000
-- (is_admin(auth.uid()) OR school_id = get_user_school_id(auth.uid())),
-- o mesmo guard aplicado às policies de class_teams/collective_missions —
-- MAS com uma diferença deliberada: lá é uma policy RLS `USING`, onde
-- NULL na expressão já significa "linha invisível" (fail-closed nativo
-- do Postgres). Aqui é `IF NOT (...) THEN ...` dentro de PL/pgSQL, e
-- PL/pgSQL trata condição NULL num IF como FALSE — ou seja, o mesmo
-- boolean traduzido ingenuamente para IF teria o efeito OPOSTO do
-- pretendido: usuário SEM escola (get_user_school_id retorna NULL) faz
-- `p_school_id = NULL` → NULL, `false OR NULL` → NULL, `NOT NULL` → NULL,
-- e o IF trata isso como falso — o bloco de negação não roda, e a
-- função segue e RETORNA o dado de qualquer school_id pedido. Por isso
-- o school_id do chamador é resolvido numa variável e comparado com
-- `IS NOT NULL AND ... = ...` explícito abaixo, nunca um `=` cru contra
-- possível NULL. Assinatura preservada — o único consumidor real
-- (useSubscription.ts) sempre passa o próprio school_id, intacto.
--
-- Bônus: purchase_intents tinha uma policy de INSERT público irrestrito
-- (anon/authenticated, WITH CHECK true) que nenhum fluxo legítimo
-- precisa — a única escrita real é via edge function mp-create-preference
-- (service_role, já contorna RLS por definição). Removida.
--
-- Nenhuma migration anterior é editada (imutáveis); tudo aqui é aditivo.
-- Não testado contra banco real ainda — não existe staging (ver
-- .claude/autonomy/EXTERNAL_ACTIONS.md). Aplicar em staging e rodar teste
-- adversarial cross-tenant antes de considerar isto PROVEN.
-- ═══════════════════════════════════════════════════════════════════

CREATE OR REPLACE FUNCTION public.check_feature_access(p_school_id text, p_feature_key text)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_plan public.subscription_plan; v_status text; v_enabled boolean; v_limit integer;
  v_caller_school text;
BEGIN
  v_caller_school := public.get_user_school_id(auth.uid());
  IF NOT (
    public.is_admin(auth.uid())
    OR (v_caller_school IS NOT NULL AND p_school_id = v_caller_school)
  ) THEN
    RETURN jsonb_build_object('allowed', false, 'error', 'not_allowed');
  END IF;

  SELECT plan, status INTO v_plan, v_status FROM public.subscriptions WHERE school_id = p_school_id;
  IF NOT FOUND THEN RETURN jsonb_build_object('allowed', true, 'plan', 'free', 'trial', true, 'message', 'Trial gratuito ativo'); END IF;
  IF v_status IN ('cancelled', 'suspended') THEN RETURN jsonb_build_object('allowed', false, 'plan', v_plan, 'reason', 'subscription_inactive'); END IF;
  SELECT enabled, limit_value INTO v_enabled, v_limit FROM public.plan_features WHERE plan = v_plan AND feature_key = p_feature_key;
  RETURN jsonb_build_object('allowed', COALESCE(v_enabled, false), 'plan', v_plan, 'limit', v_limit, 'status', v_status);
END; $$;

CREATE OR REPLACE FUNCTION public.get_subscription_summary(p_school_id text)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_sub record; v_features jsonb;
  v_caller_school text;
BEGIN
  v_caller_school := public.get_user_school_id(auth.uid());
  IF NOT (
    public.is_admin(auth.uid())
    OR (v_caller_school IS NOT NULL AND p_school_id = v_caller_school)
  ) THEN
    RETURN jsonb_build_object('plan', 'free', 'status', 'not_allowed', 'features', '{}'::jsonb);
  END IF;

  SELECT * INTO v_sub FROM public.subscriptions WHERE school_id = p_school_id;
  IF NOT FOUND THEN RETURN jsonb_build_object('plan','free','status','trial','features','{}'::jsonb); END IF;
  SELECT jsonb_object_agg(feature_key, jsonb_build_object('enabled',enabled,'limit',limit_value)) INTO v_features FROM public.plan_features WHERE plan = v_sub.plan;
  RETURN jsonb_build_object('plan', v_sub.plan, 'status', v_sub.status, 'seats_used', v_sub.seats_used, 'seats_included', v_sub.seats_included,
    'trial_ends_at', v_sub.trial_ends_at, 'current_period_end', v_sub.current_period_end, 'contract_type', v_sub.contract_type, 'features', COALESCE(v_features, '{}'::jsonb));
END; $$;

-- GRANT já existia (CREATE OR REPLACE preserva privilégios do OID) —
-- reafirmado por clareza/idempotência, mesma convenção do resto do repo.
GRANT EXECUTE ON FUNCTION public.check_feature_access(text, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_subscription_summary(text) TO authenticated;

-- ── purchase_intents: remove INSERT público redundante ──────────────
DROP POLICY IF EXISTS "Qualquer um cria intent" ON public.purchase_intents;

-- ── Verificação de privilégio (colada no rodapé, convenção do repo) ──
-- Rodar manualmente contra staging quando existir:
--   SELECT has_function_privilege('authenticated', 'public.get_subscription_summary(text)', 'EXECUTE'); -- esperado: true
--   SELECT has_function_privilege('authenticated', 'public.check_feature_access(text,text)', 'EXECUTE'); -- esperado: true
--   SELECT count(*) FROM pg_policies WHERE tablename = 'purchase_intents' AND policyname = 'Qualquer um cria intent'; -- esperado: 0
--
-- Teste adversarial cross-tenant (rodar como usuário autenticado da escola A):
--   SELECT get_subscription_summary('escola-b'); -- esperado: status "not_allowed", nenhum dado de billing real
--   SELECT check_feature_access('escola-b', 'ai_mentor'); -- esperado: allowed=false, error "not_allowed"
--
-- Teste do bug de nulidade corrigido (rodar como usuário SEM school_id
-- em profiles — get_user_school_id(auth.uid()) retorna NULL):
--   SELECT get_subscription_summary('escola-qualquer'); -- esperado: status "not_allowed", NUNCA dado real
--   (antes da correção, este caso vazava — ver comentário no topo do arquivo)
--
-- Versão executável/versionada destes testes (contra staging real, quando
-- existir): scripts/security-tests/cross-tenant-adversarial.ts
