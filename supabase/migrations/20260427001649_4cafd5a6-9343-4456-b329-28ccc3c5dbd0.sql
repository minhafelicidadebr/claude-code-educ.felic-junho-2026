DROP POLICY IF EXISTS "Authenticated inserts risk predictions" ON public.risk_predictions;
CREATE POLICY "Users insert own risk predictions"
ON public.risk_predictions FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Authenticated inserts interventions" ON public.risk_intervention_log;
CREATE POLICY "Staff or self inserts interventions"
ON public.risk_intervention_log FOR INSERT
TO authenticated
WITH CHECK (
  auth.uid() = user_id OR EXISTS (
    SELECT 1 FROM public.user_roles ur
    WHERE ur.user_id = auth.uid()
      AND ur.role IN ('gestor_escolar','professor_mentor','admin_rede')
  )
);