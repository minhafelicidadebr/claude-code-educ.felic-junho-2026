-- Tighten Sprint 1 policies
DROP POLICY IF EXISTS "System inserts risk predictions" ON public.risk_predictions;
CREATE POLICY "Authenticated inserts risk predictions"
ON public.risk_predictions FOR INSERT
TO authenticated
WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "System inserts interventions" ON public.risk_intervention_log;
CREATE POLICY "Authenticated inserts interventions"
ON public.risk_intervention_log FOR INSERT
TO authenticated
WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Staff acknowledges interventions" ON public.risk_intervention_log;
CREATE POLICY "Staff acknowledges interventions"
ON public.risk_intervention_log FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.user_roles ur
    WHERE ur.user_id = auth.uid()
      AND ur.role IN ('gestor_escolar','professor_mentor','admin_rede')
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.user_roles ur
    WHERE ur.user_id = auth.uid()
      AND ur.role IN ('gestor_escolar','professor_mentor','admin_rede')
  )
);

DROP POLICY IF EXISTS "System writes model metrics" ON public.model_performance_metrics;
CREATE POLICY "Admins write model metrics"
ON public.model_performance_metrics FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = auth.uid() AND role = 'admin_rede'
  )
);