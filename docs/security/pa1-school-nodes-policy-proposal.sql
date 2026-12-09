-- =====================================================================
-- PROPOSTA — NÃO APLICADA. NÃO EXECUTAR. NÃO ESTÁ PRONTA PARA APLICAR.
-- PA1: fechar a escrita ampla em public.school_nodes e alinhar a leitura
-- ao estado confirmado em produção.
-- Preparado em 23/11/2026; revisado em 23/11/2026. Análise, decisões
-- PB1–PB4 e casos: docs/security/PA1_POLICY_ESCOLAS.md
--
-- Bloqueios antes de qualquer cópia para supabase/migrations/:
--   (1) H2 — prova em banco isolado (homologação BLOCKED);
--   (2) decisões PB1–PB4;
--   (3) T5 (perfil muda o próprio school_id) corrigido ANTES ou JUNTO;
--   (4) origem desconhecida da policy de leitura de produção
--       ("Members view own school node", ausente do repositório);
--   (5) revisão final com supabase-rls-security-definer-auditor.
--
-- Estado de referência:
--   [R] repositório (20260308230301, 20260320131233):
--     SELECT  "Anyone can view school nodes"        authenticated USING (true)
--     SELECT  "Anon can view school nodes for signup" anon        USING (true)
--     ALL     "Admins can manage school nodes"       authenticated
--             USING (is_admin(auth.uid()) OR has_role(auth.uid(),'gestor_escolar'))
--             sem WITH CHECK.
--   [P] produção (leitura de catálogo autorizada pela proprietária, 23/11):
--     ALL     "Admins can manage school nodes" — igual ao repositório (PA1);
--     SELECT  "Members view own school node" PERMISSIVE authenticated
--             USING (school_id = get_user_school_id(auth.uid()) OR is_admin(auth.uid()))
--             — NÃO está no repositório; as duas SELECT do repositório NÃO
--             existem em produção.
--     anon e authenticated com TODOS os privilégios de tabela (SELECT,
--     INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER); UPDATE em
--     todas as 16 colunas.
--   Os DROP ... IF EXISTS abaixo fazem a migration produzir o MESMO estado
--   final partindo do repositório (banco recriado) ou de produção.
--
-- Gravadores pelo cliente [R]: AdminUsers.tsx:276 (INSERT, admin);
--   Certificacao.tsx:255 (UPDATE certification_level, sem conferir erro).
-- Gravadores SECURITY DEFINER (não afetados): propagate_xp_to_team,
--   create_school_with_admin, activate_subscription_from_mp,
--   handle_new_user (legado).
-- Variante padrão abaixo = recomendações PB1-A, PB2-A, PB3-A, PB4-A.
-- =====================================================================

BEGIN;

-- 0 · LEITURA — estado de produção, sem leitura para visitantes.
DROP POLICY IF EXISTS "Anyone can view school nodes" ON public.school_nodes;
DROP POLICY IF EXISTS "Anon can view school nodes for signup" ON public.school_nodes;
DROP POLICY IF EXISTS "Members view own school node" ON public.school_nodes;
CREATE POLICY "Members view own school node" ON public.school_nodes
  AS PERMISSIVE
  FOR SELECT TO authenticated
  USING (
    school_id = public.get_user_school_id(auth.uid())
    OR public.is_admin(auth.uid())
  );
-- PB4-A: sem leitura anônima também no privilégio (defesa além da RLS).
REVOKE SELECT ON public.school_nodes FROM PUBLIC, anon;

-- 1 · ESCRITA — remove a policy ampla (PA1).
DROP POLICY IF EXISTS "Admins can manage school nodes" ON public.school_nodes;

-- 2 · admin_rede: UPDATE de qualquer escola (colunas limitadas no §4).
DROP POLICY IF EXISTS "school_nodes_admin_update" ON public.school_nodes;
CREATE POLICY "school_nodes_admin_update" ON public.school_nodes
  FOR UPDATE TO authenticated
  USING (public.is_admin(auth.uid()))
  WITH CHECK (public.is_admin(auth.uid()));

-- 3 · gestor_escolar: UPDATE só da PRÓPRIA escola (colunas limitadas no §4).
--     Depende de T5: sem ele, o gestor troca o próprio profiles.school_id.
DROP POLICY IF EXISTS "school_nodes_gestor_update_own" ON public.school_nodes;
CREATE POLICY "school_nodes_gestor_update_own" ON public.school_nodes
  FOR UPDATE TO authenticated
  USING (
    public.has_role(auth.uid(), 'gestor_escolar')
    AND school_id = public.get_user_school_id(auth.uid())
  )
  WITH CHECK (
    public.has_role(auth.uid(), 'gestor_escolar')
    AND school_id = public.get_user_school_id(auth.uid())
  );
-- UPDATE pela API exige também visibilidade por SELECT: o §0 dá ao admin
-- todas as escolas e ao gestor a própria — coerente com §2 e §3.

-- PB1-A: SEM policy de INSERT nem de DELETE para clientes.
--   Escola nova só por função SECURITY DEFINER (RPC D2-B, checkout).
--   Exclusão de escola (CASCADE em subscriptions, onboarding_state,
--   onboarding_events, csv_import_batches; SET NULL em purchase_intents;
--   órfãos em tabelas sem FK) só por procedimento administrativo.
--   Variante PB1-B (NÃO recomendada; mantém AdminUsers "criar escola"):
--   -- CREATE POLICY "school_nodes_admin_insert" ON public.school_nodes
--   --   FOR INSERT TO authenticated WITH CHECK (public.is_admin(auth.uid()));
--   -- GRANT INSERT ON public.school_nodes TO authenticated;

-- 4 · Privilégios de escrita (defesa além da RLS).
--   TRUNCATE não é filtrado por RLS; REFERENCES permite criar FK que
--   bloqueia exclusões; TRIGGER permite anexar gatilhos — nenhum é usado
--   por clientes [R]. Revogar todos.
REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER
  ON public.school_nodes FROM PUBLIC, anon, authenticated;
--   PB3-A: cliente só altera dados descritivos. Ficam FORA: school_id,
--   total_xp, certification_level (PB2-A), inep_code, ra_code, ra_name,
--   org_id, created_at, updated_at (o gatilho BEFORE UPDATE ajusta
--   updated_at sem exigir privilégio de coluna).
GRANT UPDATE (node_name, node_motto, city, state, logo_url, primary_color)
  ON public.school_nodes TO authenticated;

COMMIT;

-- =====================================================================
-- Efeitos esperados (ver casos no documento):
--   - Certificacao.tsx:255 passa a falhar por permissão (PB2-A); hoje o
--     erro não é conferido. Produção: 0 escolas com selo (23/11).
--   - AdminUsers.tsx:276 passa a falhar por permissão (PB1-A); a tela
--     mostra o erro. Criar escola: só pela RPC D2-B.
--   - Leitura: nenhuma mudança efetiva em produção (§0 recria a policy
--     existente); em banco recriado pelo repositório, a leitura pública
--     deixa de existir.
--
-- REVERSÃO (forward-only: como NOVA migration)
--   DROP das policies de UPDATE; recriar "Admins can manage school nodes"
--   como em 20260308230301:100 (reabre PA1 — só com decisão explícita);
--   GRANT dos privilégios revogados. A leitura (§0) NÃO deve ser revertida
--   para USING (true) sem decisão sobre exposição da base de escolas.
-- =====================================================================
