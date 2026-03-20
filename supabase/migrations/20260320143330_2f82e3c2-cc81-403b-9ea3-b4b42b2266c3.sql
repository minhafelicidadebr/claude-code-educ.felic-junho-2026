
-- Fix security definer view by making it SECURITY INVOKER (default)
DROP VIEW IF EXISTS public.turma_perma_aggregated;
CREATE VIEW public.turma_perma_aggregated
WITH (security_invoker = true) AS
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
