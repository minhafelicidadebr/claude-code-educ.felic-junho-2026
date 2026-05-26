
-- evidence_items: restrict mentor/gestor view to same-school
DROP POLICY IF EXISTS "Mentors can view school evidence" ON public.evidence_items;
CREATE POLICY "Mentors view school evidence"
ON public.evidence_items
FOR SELECT
TO authenticated
USING (
  is_admin(auth.uid())
  OR (
    (has_role(auth.uid(), 'professor_mentor'::app_role) OR has_role(auth.uid(), 'gestor_escolar'::app_role))
    AND EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = evidence_items.user_id
        AND p.school_id IS NOT NULL
        AND p.school_id = public.get_user_school_id(auth.uid())
    )
  )
);

-- practice_progress: scope gestor to own school
DROP POLICY IF EXISTS "Gestores can view all practice progress" ON public.practice_progress;
CREATE POLICY "Gestores view school practice progress"
ON public.practice_progress
FOR SELECT
TO authenticated
USING (
  has_role(auth.uid(), 'admin_rede'::app_role)
  OR (
    has_role(auth.uid(), 'gestor_escolar'::app_role)
    AND EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = practice_progress.user_id
        AND p.school_id IS NOT NULL
        AND p.school_id = public.get_user_school_id(auth.uid())
    )
  )
);

-- prova_rede_progress: scope mentor/gestor to same school
DROP POLICY IF EXISTS "View own prova rede or as mentor" ON public.prova_rede_progress;
CREATE POLICY "View prova rede self or same-school staff"
ON public.prova_rede_progress
FOR SELECT
TO authenticated
USING (
  auth.uid() = user_id
  OR is_admin(auth.uid())
  OR (
    (has_role(auth.uid(), 'professor_mentor'::app_role) OR has_role(auth.uid(), 'gestor_escolar'::app_role))
    AND EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = prova_rede_progress.user_id
        AND p.school_id IS NOT NULL
        AND p.school_id = public.get_user_school_id(auth.uid())
    )
  )
);
