-- ═══════════════════════════════════════════════════════════════════
-- FIX · Coluna de join errada nas policies de escopo por escola
-- ───────────────────────────────────────────────────────────────────
-- A migration 20260526180557 escopou mentor/gestor por escola usando
--   EXISTS (SELECT 1 FROM profiles p WHERE p.id = <tabela>.user_id ...)
-- mas `profiles.id` é PK surrogate (gen_random_uuid) e `<tabela>.user_id`
-- é `auth.users.id`. Colunas diferentes → o EXISTS nunca casa. Efeitos:
--   • evidence_items / practice_progress: mentor/gestor deixaram de ver
--     as evidências e o progresso da PRÓPRIA escola (feature silenciosa-
--     mente morta — fail-closed, sem vazamento).
--   • prova_rede_progress: a policy anterior (20260525150842) permitia a
--     QUALQUER mentor/gestor ler o progresso de TODAS as escolas; a
--     20260526180557 tentou fechar isso por escola mas quebrou — então
--     aqui o fix também elimina esse leak residual cross-escola.
-- Coluna correta: `p.user_id` — o mesmo padrão de get_user_school_id()
-- e da migration irmã 20260525150842. Forward-only; nada anterior é
-- editado. Semântica idêntica à intenção de 20260526180557, só o join.
-- ═══════════════════════════════════════════════════════════════════

-- ── evidence_items ──────────────────────────────────────────────────
DROP POLICY IF EXISTS "Mentors view school evidence" ON public.evidence_items;
CREATE POLICY "Mentors view school evidence"
ON public.evidence_items
FOR SELECT TO authenticated
USING (
  is_admin(auth.uid())
  OR (
    (has_role(auth.uid(), 'professor_mentor'::app_role) OR has_role(auth.uid(), 'gestor_escolar'::app_role))
    AND EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.user_id = evidence_items.user_id
        AND p.school_id IS NOT NULL
        AND p.school_id = public.get_user_school_id(auth.uid())
    )
  )
);

-- ── practice_progress ───────────────────────────────────────────────
DROP POLICY IF EXISTS "Gestores view school practice progress" ON public.practice_progress;
CREATE POLICY "Gestores view school practice progress"
ON public.practice_progress
FOR SELECT TO authenticated
USING (
  has_role(auth.uid(), 'admin_rede'::app_role)
  OR (
    has_role(auth.uid(), 'gestor_escolar'::app_role)
    AND EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.user_id = practice_progress.user_id
        AND p.school_id IS NOT NULL
        AND p.school_id = public.get_user_school_id(auth.uid())
    )
  )
);

-- ── prova_rede_progress ─────────────────────────────────────────────
DROP POLICY IF EXISTS "View prova rede self or same-school staff" ON public.prova_rede_progress;
CREATE POLICY "View prova rede self or same-school staff"
ON public.prova_rede_progress
FOR SELECT TO authenticated
USING (
  auth.uid() = user_id
  OR is_admin(auth.uid())
  OR (
    (has_role(auth.uid(), 'professor_mentor'::app_role) OR has_role(auth.uid(), 'gestor_escolar'::app_role))
    AND EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.user_id = prova_rede_progress.user_id
        AND p.school_id IS NOT NULL
        AND p.school_id = public.get_user_school_id(auth.uid())
    )
  )
);

-- ── Verificação (staging) ───────────────────────────────────────────
-- Como gestor da escola A (com aluno da escola A que enviou evidência):
--   SELECT count(*) FROM evidence_items;            -- > 0 (antes: 0)
-- Como gestor da escola A, tentando ver escola B:
--   SELECT count(*) FROM prova_rede_progress prp
--    JOIN profiles p ON p.user_id = prp.user_id
--    WHERE p.school_id <> get_user_school_id(auth.uid());  -- = 0
