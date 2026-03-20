
-- P08: LGPD - Add consents column to profiles
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS consents JSONB DEFAULT '{}';

-- P08: LGPD - Audit log table
CREATE TABLE IF NOT EXISTS public.audit_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  action TEXT NOT NULL,
  resource TEXT,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

ALTER TABLE public.audit_log ENABLE ROW LEVEL SECURITY;

-- Only admins can view audit logs
CREATE POLICY "Admins can view audit logs"
  ON public.audit_log FOR SELECT
  TO authenticated
  USING (is_admin(auth.uid()));

-- System can insert audit logs
CREATE POLICY "System can insert audit logs"
  ON public.audit_log FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- P08: Aggregated view for PERMA data (min 5 respondents for privacy)
CREATE OR REPLACE VIEW public.turma_perma_aggregated AS
SELECT 
  p.class_id,
  p.school_id,
  COUNT(*) as respondentes,
  ROUND(AVG((dr.scores->>'P')::numeric), 1) as avg_p,
  ROUND(AVG((dr.scores->>'E')::numeric), 1) as avg_e,
  ROUND(AVG((dr.scores->>'R')::numeric), 1) as avg_r,
  ROUND(AVG((dr.scores->>'M')::numeric), 1) as avg_m,
  ROUND(AVG((dr.scores->>'A')::numeric), 1) as avg_a,
  ROUND(AVG((dr.scores->>'V')::numeric), 1) as avg_v,
  ROUND(AVG(dr.overall_score), 1) as avg_overall
FROM public.diagnostic_results dr
JOIN public.profiles p ON p.user_id = dr.user_id
WHERE p.class_id IS NOT NULL
GROUP BY p.class_id, p.school_id
HAVING COUNT(*) >= 5;
