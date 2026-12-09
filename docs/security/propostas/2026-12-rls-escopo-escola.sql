-- =====================================================================
-- PROPOSTA (NÃO É MIGRATION). Não aplicar em produção.
--
-- Escopo por escola das policies de leitura USING (true) que expõem dado
-- de pessoa ou de turma entre escolas. Decisões e plano de rollout em
-- docs/security/PROPOSTA_RLS_ESCOPO_ESCOLA.md.
--
-- Caminho para virar migration: (1) decisões de produto marcadas com
-- DECISÃO abaixo, (2) aplicar na homologação (HA10), (3) rodar os casos de
-- teste do documento com dois usuários de escolas diferentes, (4) só então
-- copiar para supabase/migrations/ com timestamp novo.
--
-- Convenções do repo: profiles.school_id é text; get_user_school_id()
-- devolve text; tournament_participants.school_id e practice_remixes.school_id
-- são uuid (comparar com ::text).
-- =====================================================================

-- ---------------------------------------------------------------------
-- 0. Helpers SECURITY DEFINER (evitam recursão de RLS e leitura de
--    profiles alheios sob a RLS do chamador).
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.same_school_as(_other_user uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles mine
    JOIN public.profiles other ON other.school_id = mine.school_id
    WHERE mine.user_id = auth.uid()
      AND other.user_id = _other_user
      AND mine.school_id IS NOT NULL
  );
$$;

CREATE OR REPLACE FUNCTION public.my_school_in_tournament(_tournament_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.tournament_participants tp
    WHERE tp.tournament_id = _tournament_id
      AND tp.school_id::text = public.get_user_school_id(auth.uid())
  );
$$;

REVOKE ALL ON FUNCTION public.same_school_as(uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.my_school_in_tournament(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.same_school_as(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.my_school_in_tournament(uuid) TO authenticated;

-- ---------------------------------------------------------------------
-- 1. weekly_xp — XP semanal por pessoa. Leitura: a própria escola.
--    Ranking entre escolas, se existir, sai de RPC agregada sem user_id.
-- ---------------------------------------------------------------------
DROP POLICY IF EXISTS "Authenticated can view weekly XP leaderboard" ON public.weekly_xp;
CREATE POLICY "School members view weekly XP" ON public.weekly_xp
  FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.same_school_as(user_id) OR public.is_admin(auth.uid()));

-- ---------------------------------------------------------------------
-- 2. embaixadoria_assignments — sorteio de módulo por turma.
-- ---------------------------------------------------------------------
DROP POLICY IF EXISTS "Anyone can view assignments" ON public.embaixadoria_assignments;
CREATE POLICY "School members view assignments" ON public.embaixadoria_assignments
  FOR SELECT TO authenticated
  USING (school_id = public.get_user_school_id(auth.uid()) OR public.is_admin(auth.uid()));

-- ---------------------------------------------------------------------
-- 3/4. Torneios. DECISÃO: torneio é entre escolas. Proposta: cada escola
--      vê os participantes e resultados dos torneios de que participa.
-- ---------------------------------------------------------------------
DROP POLICY IF EXISTS "Read participants" ON public.tournament_participants;
CREATE POLICY "Participants of same tournament" ON public.tournament_participants
  FOR SELECT TO authenticated
  USING (public.my_school_in_tournament(tournament_id) OR public.is_admin(auth.uid()));

DROP POLICY IF EXISTS "Read results" ON public.tournament_results;
CREATE POLICY "Results of same tournament" ON public.tournament_results
  FOR SELECT TO authenticated
  USING (public.my_school_in_tournament(tournament_id) OR public.is_admin(auth.uid()));

-- ---------------------------------------------------------------------
-- 5. boss_damage_log — dano por pessoa numa batalha da escola.
-- ---------------------------------------------------------------------
DROP POLICY IF EXISTS "Anyone can view damage log" ON public.boss_damage_log;
CREATE POLICY "School members view damage log" ON public.boss_damage_log
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.boss_battles b
      WHERE b.id = boss_damage_log.battle_id
        AND b.school_id = public.get_user_school_id(auth.uid())
    )
    OR public.is_admin(auth.uid())
  );

-- ---------------------------------------------------------------------
-- 6. practice_likes — quem curtiu qual remix. DECISÃO: a vitrine é da
--    rede. Proposta: a linha (com user_id) só para a própria escola;
--    contagem pública via RPC agregada (sem user_id).
-- ---------------------------------------------------------------------
DROP POLICY IF EXISTS "Read likes" ON public.practice_likes;
CREATE POLICY "School members view likes" ON public.practice_likes
  FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.same_school_as(user_id) OR public.is_admin(auth.uid()));

-- ---------------------------------------------------------------------
-- 7. practice_replications — relato de replicação (texto livre + autor).
--    DECISÃO: expor à rede só após validação? Proposta conservadora:
--    própria escola; vitrine da rede via RPC que omite replicated_by.
-- ---------------------------------------------------------------------
DROP POLICY IF EXISTS "Anyone can view replications" ON public.practice_replications;
CREATE POLICY "School members view replications" ON public.practice_replications
  FOR SELECT TO authenticated
  USING (school_id = public.get_user_school_id(auth.uid()) OR public.is_admin(auth.uid()));

-- ---------------------------------------------------------------------
-- 8. league_transitions — subida/descida de liga por turma.
-- ---------------------------------------------------------------------
DROP POLICY IF EXISTS "Todos os autenticados leem transições" ON public.league_transitions;
CREATE POLICY "School members view league transitions" ON public.league_transitions
  FOR SELECT TO authenticated
  USING (school_id = public.get_user_school_id(auth.uid()) OR public.is_admin(auth.uid()));

-- ---------------------------------------------------------------------
-- 9. story_reactions — hoje inclui anon (policy sem TO).
-- ---------------------------------------------------------------------
DROP POLICY IF EXISTS "users_view_reactions" ON public.story_reactions;
CREATE POLICY "School members view reactions" ON public.story_reactions
  FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.same_school_as(user_id) OR public.is_admin(auth.uid()));

-- ---------------------------------------------------------------------
-- 10. school_nodes — diretório de escolas (nome, lema, XP, certificação).
--     Proposta: manter leitura autenticada (mapa e ranking da rede) e
--     tirar anon. O cadastro passa a usar só list_signup_schools(), que
--     existe em produção mas não está nas migrations (paridade).
-- ---------------------------------------------------------------------
DROP POLICY IF EXISTS "Anon can view school nodes for signup" ON public.school_nodes;

CREATE OR REPLACE FUNCTION public.list_signup_schools()
RETURNS TABLE (id uuid, school_id text, node_name text)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT sn.id, sn.school_id, sn.node_name
  FROM public.school_nodes sn
  ORDER BY sn.node_name;
$$;
GRANT EXECUTE ON FUNCTION public.list_signup_schools() TO anon, authenticated;
-- Conferir a definição real em produção antes: se divergir, manter a de
-- produção e só versioná-la.

-- ---------------------------------------------------------------------
-- 11. Hardening: trigger_health_check_manual sem search_path fixo.
-- ---------------------------------------------------------------------
ALTER FUNCTION public.trigger_health_check_manual() SET search_path = public;
