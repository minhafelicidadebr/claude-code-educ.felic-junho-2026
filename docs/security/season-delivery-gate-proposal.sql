-- =====================================================================
-- PROPOSTA — NÃO APLICADA. NÃO EXECUTAR.
-- Gates T5 e T4b–d para a fatia "Sua semana" (entregas da temporada).
-- Preparado em 21/11/2026 (Incremento 4). Não é migration: não copiar para
-- supabase/migrations/ sem revisão (supabase-rls-security-definer-auditor),
-- decisão das pendências da PARTE C e prova em banco ISOLADO conforme
-- docs/engineering/local-homologation-procedure.md (hoje BLOCKED).
-- Não rodar com psql, Supabase CLI, SQL editor ou qualquer conexão.
--
-- Casos allow/deny correspondentes: season-delivery-gate-cases.md
-- Classificação usada nos comentários:
--   [CONFIRMADO] objeto/coluna/regra existente, lido em migrations e em
--                src/integrations/supabase/types.ts (leitura estática).
--   [PROPOSTO]   objeto/coluna/regra nova, sujeito a revisão.
--   [PENDENTE]   falta contrato; o SQL falha fechado até a decisão.
--
-- Contratos reais usados ([CONFIRMADO]):
--   public.evidence_items(id uuid, user_id uuid, school_id text NULL,
--     season_id uuid NULL, scope_type text, scope_id text NULL, title text,
--     notes text, status text — sem CHECK, submitted_at timestamptz,
--     updated_at timestamptz, …) com RLS ativo.
--   public.evidence_reviews(id, evidence_id uuid FK, reviewer_id uuid,
--     decision text, notes text, rubric_snapshot jsonb, decided_at, created_at).
--   public.class_teams(id uuid, class_id text, school_id text, season_id uuid,
--     UNIQUE(class_id, school_id)).
--   public.class_team_members(team_id uuid, user_id uuid, role text CHECK IN
--     ('member','leader','ambassador','connector')).
--   public.profiles(user_id uuid, school_id text, class_id text).
--   public.user_roles(user_id, role app_role, UNIQUE(user_id, role)).
--   app_role = admin_rede | gestor_escolar | professor_mentor |
--     lider_estudantil | estudante | familia | parceiro | funcionario.
--   public.has_role(uuid, app_role), public.is_admin(uuid) (= admin_rede),
--   public.get_user_school_id(uuid) → profiles.school_id (SECURITY DEFINER).
--   public.seasons(id uuid, is_active boolean, …) — escopo GLOBAL.
--   public.school_nodes(school_id text UNIQUE).
-- =====================================================================

BEGIN;

-- =====================================================================
-- PARTE A — usa somente objetos existentes  [regras PROPOSTAS sobre
-- contratos CONFIRMADOS]
-- =====================================================================

-- A1 · T5 — trava troca de escola/turma pelo próprio usuário.
-- Hoje: "Users can update their own profile" (20260525150842) = USING
-- (auth.uid() = user_id), sem WITH CHECK nem trigger de coluna; todo escopo
-- por escola deriva de get_user_school_id() → profiles.school_id.
-- Regra: uma vez preenchidos, school_id/class_id NÃO mudam por escrita
-- direta da API (current_user = 'authenticated'), exceto admin_rede.
-- Caminhos de servidor continuam permitidos: funções SECURITY DEFINER
-- executam como o dono (current_user ≠ 'authenticated'), p.ex. o fluxo
-- [CONFIRMADO] public.redeem_invite_token(text), que grava
-- profiles.school_id ao aceitar convite; service_role idem.
-- (Revisão de 21/11: a 1ª versão usava auth.uid() IS NOT NULL e teria
-- bloqueado a troca de escola por convite.)
-- O PRIMEIRO vínculo (OLD NULL) continua permitido porque o onboarding o
-- grava hoje — ver PENDENTE C1 (vínculo autodeclarado).
CREATE OR REPLACE FUNCTION public.guard_profile_school_class_link()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF (NEW.school_id IS DISTINCT FROM OLD.school_id
      OR NEW.class_id IS DISTINCT FROM OLD.class_id)
     AND (OLD.school_id IS NOT NULL OR OLD.class_id IS NOT NULL)
     AND current_user = 'authenticated'          -- só escrita direta da API
     AND NOT public.is_admin(auth.uid())
  THEN
    RAISE EXCEPTION 'profile_link_locked' USING ERRCODE = '42501';
  END IF;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.guard_profile_school_class_link() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS guard_profile_school_class_link ON public.profiles;
CREATE TRIGGER guard_profile_school_class_link
  BEFORE UPDATE OF school_id, class_id ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.guard_profile_school_class_link();

-- A2 · T4d — função SECURITY DEFINER exposta a anônimo.
-- Hoje: GRANT EXECUTE ON sync_user_team_membership(uuid) TO anon (20260321001618).
REVOKE EXECUTE ON FUNCTION public.sync_user_team_membership(uuid) FROM anon;
-- Manter authenticated exige revisão separada: a função aceita QUALQUER
-- _user_id. Ver PENDENTE C2.

-- A3 · T4c — linhas de entrega da temporada não aceitam escrita direta.
-- Políticas RESTRICTIVE somam-se (AND) às permissivas existentes
-- ("Users can insert own evidence", "Users can update own evidence"),
-- que continuam valendo para os demais scope_type (práticas etc.).
-- Escrita de linhas 'season_delivery' só pelas funções da PARTE B,
-- que rodam como dono da tabela.
DROP POLICY IF EXISTS "Season deliveries: no direct insert" ON public.evidence_items;
CREATE POLICY "Season deliveries: no direct insert" ON public.evidence_items
  AS RESTRICTIVE FOR INSERT TO authenticated
  WITH CHECK (scope_type <> 'season_delivery');

DROP POLICY IF EXISTS "Season deliveries: no direct update" ON public.evidence_items;
CREATE POLICY "Season deliveries: no direct update" ON public.evidence_items
  AS RESTRICTIVE FOR UPDATE TO authenticated
  USING (scope_type <> 'season_delivery')
  WITH CHECK (scope_type <> 'season_delivery');

DROP POLICY IF EXISTS "Season deliveries: no direct delete" ON public.evidence_items;
CREATE POLICY "Season deliveries: no direct delete" ON public.evidence_items
  AS RESTRICTIVE FOR DELETE TO authenticated
  USING (scope_type <> 'season_delivery');

-- A4 · T4b — revisões de entregas da temporada não aceitam INSERT direto.
-- Hoje "Reviewers can insert reviews" permite a qualquer mentor/gestor de
-- qualquer escola. A restrição vale só para revisões de linhas
-- 'season_delivery'; o vazamento nos demais escopos fica registrado como
-- achado separado (fora desta fatia).
DROP POLICY IF EXISTS "Season delivery reviews: no direct insert" ON public.evidence_reviews;
CREATE POLICY "Season delivery reviews: no direct insert" ON public.evidence_reviews
  AS RESTRICTIVE FOR INSERT TO authenticated
  WITH CHECK (
    NOT EXISTS (
      SELECT 1 FROM public.evidence_items ei
      WHERE ei.id = evidence_reviews.evidence_id
        AND ei.scope_type = 'season_delivery'
    )
  );
-- Sem UPDATE/DELETE permissivos em evidence_reviews hoje → histórico
-- append-only para authenticated. [CONFIRMADO por ausência de policy;
-- verificar grants efetivos em banco isolado]

-- =====================================================================
-- PARTE B — objetos NOVOS  [PROPOSTO]
-- =====================================================================

-- B1 · Colunas da entrega (nulas para os demais scope_type).
ALTER TABLE public.evidence_items
  ADD COLUMN IF NOT EXISTS class_team_id uuid REFERENCES public.class_teams(id) ON DELETE RESTRICT,
  ADD COLUMN IF NOT EXISTS required boolean,
  ADD COLUMN IF NOT EXISTS depends_on uuid;  -- FK adicionada após B3

-- B2 · Forma obrigatória de uma linha 'season_delivery'. NOT VALID: não
-- valida linhas antigas (contagem por scope_type em banco ainda NÃO
-- CONFIRMADA); VALIDATE em passo posterior, após inspeção.
ALTER TABLE public.evidence_items
  DROP CONSTRAINT IF EXISTS evidence_items_season_delivery_shape;
ALTER TABLE public.evidence_items
  ADD CONSTRAINT evidence_items_season_delivery_shape CHECK (
    scope_type <> 'season_delivery' OR (
      school_id IS NOT NULL
      AND season_id IS NOT NULL
      AND class_team_id IS NOT NULL
      AND required IS NOT NULL
      AND scope_id ~ '^(P0|S0[1-9]|S10|R0):E[0-9]{2}$'
      AND status IN ('available','draft','submitted','in_review','needs_revision','approved')
    )
  ) NOT VALID;

-- Mesmo ID por entrega: uma linha por (estudante, temporada, etapa:marco).
-- Repetição de provisionamento falha por unicidade em vez de duplicar.
CREATE UNIQUE INDEX IF NOT EXISTS evidence_items_season_delivery_key
  ON public.evidence_items (user_id, season_id, scope_id)
  WHERE scope_type = 'season_delivery';
CREATE INDEX IF NOT EXISTS evidence_items_season_delivery_class
  ON public.evidence_items (class_team_id, season_id, scope_id)
  WHERE scope_type = 'season_delivery';

-- B3 · Dependências por escola (ex.: devolutiva de S02).
-- A REGRA "gestão libera a devolutiva" é proposta pedagógica (não ratificada).
CREATE TABLE IF NOT EXISTS public.season_delivery_dependencies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id text NOT NULL REFERENCES public.school_nodes(school_id) ON DELETE CASCADE,
  season_id uuid NOT NULL REFERENCES public.seasons(id) ON DELETE CASCADE,
  scope_id text NOT NULL,
  label text NOT NULL,
  owner_role public.app_role NOT NULL CHECK (owner_role = 'gestor_escolar'),
  resolved_at timestamptz,
  resolved_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (school_id, season_id, scope_id)
);
ALTER TABLE public.season_delivery_dependencies ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.season_delivery_dependencies FROM PUBLIC, anon;
REVOKE INSERT, UPDATE, DELETE ON public.season_delivery_dependencies FROM authenticated;
GRANT SELECT ON public.season_delivery_dependencies TO authenticated;
DROP POLICY IF EXISTS "Dependencies visible within own school" ON public.season_delivery_dependencies;
CREATE POLICY "Dependencies visible within own school" ON public.season_delivery_dependencies
  FOR SELECT TO authenticated
  USING (school_id = public.get_user_school_id(auth.uid()));

ALTER TABLE public.evidence_items
  DROP CONSTRAINT IF EXISTS evidence_items_depends_on_fkey;
ALTER TABLE public.evidence_items
  ADD CONSTRAINT evidence_items_depends_on_fkey
  FOREIGN KEY (depends_on) REFERENCES public.season_delivery_dependencies(id) ON DELETE RESTRICT;

-- B4 · Catálogo de critérios da rubrica por etapa:marco. O CONTEÚDO da
-- rubrica (critérios, escala 0–3, aceite ≥ 2) é PROPOSTO; a tabela só
-- permite verificar completude no servidor.
CREATE TABLE IF NOT EXISTS public.season_delivery_rubrics (
  scope_id text PRIMARY KEY,
  criteria text[] NOT NULL CHECK (cardinality(criteria) > 0),
  min_level smallint NOT NULL CHECK (min_level BETWEEN 0 AND 3),
  version text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.season_delivery_rubrics ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.season_delivery_rubrics FROM PUBLIC, anon;
REVOKE INSERT, UPDATE, DELETE ON public.season_delivery_rubrics FROM authenticated;
GRANT SELECT ON public.season_delivery_rubrics TO authenticated;
DROP POLICY IF EXISTS "Rubrics readable" ON public.season_delivery_rubrics;
CREATE POLICY "Rubrics readable" ON public.season_delivery_rubrics
  FOR SELECT TO authenticated USING (true);

-- B5 · Leitura de linhas de entrega: RESTRICTIVE (AND) com as permissivas
-- existentes. Para 'season_delivery': dono, ou mentor ATRIBUÍDO à turma da
-- linha na mesma escola. Gestão e admin NÃO leem conteúdo individual
-- (usam B9, agregado). Demais scope_type: sem mudança.
CREATE OR REPLACE FUNCTION public.season_delivery_is_class_mentor(p_class_team_id uuid, p_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  -- [PENDENTE C3] Não há contrato confirmado de atribuição docente:
  -- class_team_members.role não aceita 'mentor' (CHECK original) e o sync
  -- deriva de profiles.class_id (um por perfil). Até a decisão, FALHA
  -- FECHADO: nenhum professor é tratado como mentor de turma.
  SELECT false
$$;
REVOKE ALL ON FUNCTION public.season_delivery_is_class_mentor(uuid, uuid) FROM PUBLIC, anon, authenticated;

DROP POLICY IF EXISTS "Season deliveries: scoped read" ON public.evidence_items;
CREATE POLICY "Season deliveries: scoped read" ON public.evidence_items
  AS RESTRICTIVE FOR SELECT TO authenticated
  USING (
    scope_type <> 'season_delivery'
    OR user_id = auth.uid()
    OR (
      school_id = public.get_user_school_id(auth.uid())
      AND public.has_role(auth.uid(), 'professor_mentor')
      AND public.season_delivery_is_class_mentor(class_team_id, auth.uid())
    )
  );

DROP POLICY IF EXISTS "Season delivery reviews: scoped read" ON public.evidence_reviews;
CREATE POLICY "Season delivery reviews: scoped read" ON public.evidence_reviews
  AS RESTRICTIVE FOR SELECT TO authenticated
  USING (
    NOT EXISTS (
      SELECT 1 FROM public.evidence_items ei
      WHERE ei.id = evidence_reviews.evidence_id AND ei.scope_type = 'season_delivery'
    )
    OR EXISTS (
      SELECT 1 FROM public.evidence_items ei
      WHERE ei.id = evidence_reviews.evidence_id
        AND (
          ei.user_id = auth.uid()
          OR (
            ei.school_id = public.get_user_school_id(auth.uid())
            AND public.has_role(auth.uid(), 'professor_mentor')
            AND public.season_delivery_is_class_mentor(ei.class_team_id, auth.uid())
          )
        )
    )
  );

-- B6 · Ações do estudante (somente a própria linha).
-- Padrão de todas as funções: auth obrigatório; linha travada (FOR UPDATE)
-- para serializar concorrência; estado esperado informado pelo cliente
-- (otimista) → 'stale_state' se outra ação chegou antes; fora do escopo →
-- 'not_found_or_out_of_scope' (mesma resposta para inexistente e alheio);
-- transição fora da regra → 'invalid_transition'. Mesma regra de
-- src/lib/season-delivery/delivery.ts.
CREATE OR REPLACE FUNCTION public.season_delivery_student_action(
  p_evidence_id uuid,
  p_action text,              -- 'start' | 'save_draft' | 'submit'
  p_expected_status text,
  p_text text DEFAULT NULL
)
RETURNS public.evidence_items
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v public.evidence_items;
  v_dep_resolved timestamptz;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'not_authenticated' USING ERRCODE = '42501';
  END IF;
  IF p_action NOT IN ('start', 'save_draft', 'submit') THEN
    RAISE EXCEPTION 'invalid_input' USING ERRCODE = '22023';
  END IF;

  SELECT * INTO v FROM public.evidence_items
   WHERE id = p_evidence_id AND scope_type = 'season_delivery'
   FOR UPDATE;
  IF NOT FOUND
     OR v.user_id <> v_uid
     OR v.school_id IS DISTINCT FROM public.get_user_school_id(v_uid)
  THEN
    RAISE EXCEPTION 'not_found_or_out_of_scope' USING ERRCODE = '42501';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.seasons s WHERE s.id = v.season_id AND s.is_active) THEN
    RAISE EXCEPTION 'season_inactive' USING ERRCODE = '55000';
  END IF;
  IF v.status IS DISTINCT FROM p_expected_status THEN
    RAISE EXCEPTION 'stale_state' USING ERRCODE = '40001';
  END IF;

  IF p_action = 'start' THEN
    IF v.status <> 'available' THEN
      RAISE EXCEPTION 'invalid_transition' USING ERRCODE = '22023';
    END IF;
    IF v.depends_on IS NOT NULL THEN
      SELECT d.resolved_at INTO v_dep_resolved
        FROM public.season_delivery_dependencies d
       WHERE d.id = v.depends_on AND d.school_id = v.school_id;
      IF v_dep_resolved IS NULL THEN
        RAISE EXCEPTION 'dependency_pending' USING ERRCODE = '55000';
      END IF;
    END IF;
    UPDATE public.evidence_items SET status = 'draft', notes = NULL, updated_at = now()
     WHERE id = v.id RETURNING * INTO v;

  ELSIF p_action = 'save_draft' THEN
    IF v.status NOT IN ('draft', 'needs_revision') THEN
      RAISE EXCEPTION 'invalid_transition' USING ERRCODE = '22023';
    END IF;
    IF p_text IS NULL OR btrim(p_text) = '' OR length(p_text) > 5000 THEN
      RAISE EXCEPTION 'invalid_input' USING ERRCODE = '22023';
    END IF;
    UPDATE public.evidence_items SET status = 'draft', notes = btrim(p_text), updated_at = now()
     WHERE id = v.id RETURNING * INTO v;

  ELSE -- submit
    IF v.status <> 'draft' OR coalesce(btrim(v.notes), '') = '' THEN
      RAISE EXCEPTION 'invalid_transition' USING ERRCODE = '22023';
    END IF;
    UPDATE public.evidence_items SET status = 'submitted', submitted_at = now(), updated_at = now()
     WHERE id = v.id RETURNING * INTO v;
  END IF;

  RETURN v;
END;
$$;
REVOKE ALL ON FUNCTION public.season_delivery_student_action(uuid, text, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.season_delivery_student_action(uuid, text, text, text) TO authenticated;

-- B7 · Decisão do professor (append-only em evidence_reviews).
CREATE OR REPLACE FUNCTION public.review_season_delivery(
  p_evidence_id uuid,
  p_decision text,            -- 'in_review' | 'needs_revision' | 'approved'
  p_expected_status text,
  p_notes text DEFAULT NULL,
  p_rubric jsonb DEFAULT NULL
)
RETURNS public.evidence_reviews
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v public.evidence_items;
  v_rubric public.season_delivery_rubrics;
  v_review public.evidence_reviews;
  v_key text;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'not_authenticated' USING ERRCODE = '42501';
  END IF;
  IF p_decision NOT IN ('in_review', 'needs_revision', 'approved') THEN
    RAISE EXCEPTION 'invalid_input' USING ERRCODE = '22023';
  END IF;

  SELECT * INTO v FROM public.evidence_items
   WHERE id = p_evidence_id AND scope_type = 'season_delivery'
   FOR UPDATE;
  IF NOT FOUND
     OR v.user_id = v_uid                                      -- não revisa a própria
     OR v.school_id IS DISTINCT FROM public.get_user_school_id(v_uid)
     OR NOT public.has_role(v_uid, 'professor_mentor')
     OR NOT public.season_delivery_is_class_mentor(v.class_team_id, v_uid)  -- PENDENTE C3 → falso
  THEN
    RAISE EXCEPTION 'not_found_or_out_of_scope' USING ERRCODE = '42501';
  END IF;
  IF v.status IS DISTINCT FROM p_expected_status THEN
    RAISE EXCEPTION 'stale_state' USING ERRCODE = '40001';
  END IF;

  IF p_decision = 'in_review' AND v.status <> 'submitted' THEN
    RAISE EXCEPTION 'invalid_transition' USING ERRCODE = '22023';
  END IF;
  IF p_decision IN ('needs_revision', 'approved') AND v.status <> 'in_review' THEN
    RAISE EXCEPTION 'invalid_transition' USING ERRCODE = '22023';
  END IF;
  IF p_decision = 'needs_revision'
     AND (p_notes IS NULL OR btrim(p_notes) = '' OR length(p_notes) > 2000) THEN
    RAISE EXCEPTION 'invalid_input' USING ERRCODE = '22023';
  END IF;
  IF p_decision = 'approved' THEN
    SELECT * INTO v_rubric FROM public.season_delivery_rubrics r WHERE r.scope_id = v.scope_id;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'rubric_not_configured' USING ERRCODE = '55000';  -- falha fechado
    END IF;
    IF p_rubric IS NULL OR jsonb_typeof(p_rubric) <> 'object' THEN
      RAISE EXCEPTION 'invalid_input' USING ERRCODE = '22023';
    END IF;
    FOREACH v_key IN ARRAY v_rubric.criteria LOOP
      IF NOT (p_rubric ? v_key)
         OR jsonb_typeof(p_rubric -> v_key) <> 'number'
         OR (p_rubric ->> v_key)::numeric NOT IN (0, 1, 2, 3)
         OR (p_rubric ->> v_key)::numeric < v_rubric.min_level
      THEN
        RAISE EXCEPTION 'rubric_incomplete_or_below_min' USING ERRCODE = '22023';
      END IF;
    END LOOP;
  END IF;

  INSERT INTO public.evidence_reviews (evidence_id, reviewer_id, decision, notes, rubric_snapshot, decided_at)
  VALUES (
    v.id, v_uid, p_decision,
    CASE WHEN p_decision = 'needs_revision' THEN btrim(p_notes) ELSE NULL END,
    CASE WHEN p_decision = 'approved' THEN p_rubric || jsonb_build_object('_rubric_version', v_rubric.version) ELSE NULL END,
    now()
  )
  RETURNING * INTO v_review;

  UPDATE public.evidence_items SET status = p_decision, updated_at = now() WHERE id = v.id;
  RETURN v_review;
END;
$$;
REVOKE ALL ON FUNCTION public.review_season_delivery(uuid, text, text, text, jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.review_season_delivery(uuid, text, text, text, jsonb) TO authenticated;

-- B8 · Gestão resolve dependência só da própria escola. Repetição falha
-- (não reescreve autor/horário).
CREATE OR REPLACE FUNCTION public.authorize_season_dependency(p_dependency_id uuid)
RETURNS public.season_delivery_dependencies
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_uid uuid := auth.uid();
  d public.season_delivery_dependencies;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'not_authenticated' USING ERRCODE = '42501';
  END IF;
  SELECT * INTO d FROM public.season_delivery_dependencies WHERE id = p_dependency_id FOR UPDATE;
  IF NOT FOUND
     OR d.school_id IS DISTINCT FROM public.get_user_school_id(v_uid)
     OR NOT public.has_role(v_uid, d.owner_role)
  THEN
    RAISE EXCEPTION 'not_found_or_out_of_scope' USING ERRCODE = '42501';
  END IF;
  IF d.resolved_at IS NOT NULL THEN
    RAISE EXCEPTION 'already_resolved' USING ERRCODE = '55000';
  END IF;
  UPDATE public.season_delivery_dependencies
     SET resolved_at = now(), resolved_by = v_uid
   WHERE id = d.id RETURNING * INTO d;
  RETURN d;
END;
$$;
REVOKE ALL ON FUNCTION public.authorize_season_dependency(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.authorize_season_dependency(uuid) TO authenticated;

-- B9 · Leitura agregada da gestão: contagens por estado, sem texto, sem
-- user_id. Limiar mínimo de grupo: PENDENTE C5 (DM05).
CREATE OR REPLACE FUNCTION public.season_delivery_counts(p_season_id uuid, p_scope_id text)
RETURNS TABLE (status text, total bigint)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_school text;
BEGIN
  IF v_uid IS NULL OR NOT public.has_role(v_uid, 'gestor_escolar') THEN
    RAISE EXCEPTION 'not_found_or_out_of_scope' USING ERRCODE = '42501';
  END IF;
  v_school := public.get_user_school_id(v_uid);
  IF v_school IS NULL THEN
    RAISE EXCEPTION 'no_school_link' USING ERRCODE = '42501';
  END IF;
  RETURN QUERY
    SELECT ei.status, count(*)::bigint
      FROM public.evidence_items ei
     WHERE ei.scope_type = 'season_delivery'
       AND ei.school_id = v_school
       AND ei.season_id = p_season_id
       AND ei.scope_id = p_scope_id
     GROUP BY ei.status;
END;
$$;
REVOKE ALL ON FUNCTION public.season_delivery_counts(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.season_delivery_counts(uuid, text) TO authenticated;

-- =====================================================================
-- PARTE C — PENDÊNCIAS (nenhum SQL; cada uma bloqueia a homologação)
-- =====================================================================
-- C1 · Primeiro vínculo de escola/turma: hoje autodeclarado no onboarding
--      (src/pages/Onboarding.tsx:269-270) a partir de listas públicas.
--      A1 só impede TROCAR depois. Decisão institucional: exigir convite ou
--      atribuição pela gestão? Até lá, quem escolhe a escola na entrada
--      herda o escopo dela.
-- C2 · sync_user_team_membership(uuid) para authenticated aceita qualquer
--      _user_id; revisar se deve operar só sobre auth.uid() ou só servidor.
-- C3 · Atribuição docente (professor ↔ turma): sem contrato confirmado.
--      Opções: (a) ampliar o CHECK de class_team_members.role para 'mentor'
--      e definir quem grava; (b) tabela própria de atribuição por gestão.
--      Também: professor com várias turmas (profiles.class_id é único).
--      Enquanto pendente, B5/B7 FALHAM FECHADO (nenhum professor revisa).
-- C4 · Provisionamento das linhas 'available' na abertura da etapa: quem
--      executa (job/RPC da gestão), qual roster define "obrigatória"
--      (membros da turma? dispensas? alternativa educativa?), e como
--      tratar entrada tardia. Sem isso não há linha para agir.
-- C5 · Limiar mínimo de grupo para contagens da gestão (DM05) e se
--      admin_rede recebe agregado da rede (DM08).
-- C6 · Etapa vigente no servidor: seasons é global e não há calendário
--      persistido por escola; as funções checam só seasons.is_active,
--      não se a etapa S01/S02 está aberta. Requer calendário por escola.
-- C7 · Rubrica: conteúdo (critérios, escala, mínimo 2) é proposta;
--      B4 só armazena a versão aprovada quando houver.
-- C8 · Revisões de evidence_items de OUTROS scope_type continuam com as
--      policies amplas de 20260325004735 — achado fora desta fatia.

COMMIT;
