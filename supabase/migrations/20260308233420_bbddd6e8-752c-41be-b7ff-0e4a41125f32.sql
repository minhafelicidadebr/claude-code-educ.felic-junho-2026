
-- Aggregate PERMA scores by school
CREATE OR REPLACE FUNCTION public.get_school_perma_averages(p_school_id text)
RETURNS TABLE(factor text, avg_score numeric, respondents bigint)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
  SELECT 
    f.key as factor,
    ROUND(AVG((f.value)::numeric), 2) as avg_score,
    COUNT(DISTINCT dr.user_id) as respondents
  FROM public.diagnostic_results dr
  JOIN public.profiles p ON p.user_id = dr.user_id
  CROSS JOIN LATERAL jsonb_each(dr.scores) f
  WHERE p.school_id = p_school_id
  GROUP BY f.key
  ORDER BY f.key;
$$;

-- Aggregate class-level stats
CREATE OR REPLACE FUNCTION public.get_class_dashboard_stats(p_class_id text)
RETURNS TABLE(
  total_members bigint,
  avg_xp numeric,
  total_checkins bigint,
  avg_mood numeric,
  avg_energy numeric,
  total_missions bigint,
  total_practices bigint
)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
  SELECT
    (SELECT COUNT(*) FROM public.profiles WHERE class_id = p_class_id),
    (SELECT ROUND(AVG(gs.xp), 0) FROM public.gamification_stats gs JOIN public.profiles p ON p.user_id = gs.user_id WHERE p.class_id = p_class_id),
    (SELECT COUNT(*) FROM public.check_ins ci JOIN public.profiles p ON p.user_id = ci.user_id WHERE p.class_id = p_class_id),
    (SELECT ROUND(AVG(ci.mood)::numeric, 2) FROM public.check_ins ci JOIN public.profiles p ON p.user_id = ci.user_id WHERE p.class_id = p_class_id AND ci.check_in_date >= CURRENT_DATE - INTERVAL '7 days'),
    (SELECT ROUND(AVG(ci.energy)::numeric, 2) FROM public.check_ins ci JOIN public.profiles p ON p.user_id = ci.user_id WHERE p.class_id = p_class_id AND ci.check_in_date >= CURRENT_DATE - INTERVAL '7 days'),
    (SELECT COUNT(*) FROM public.missions_completed mc JOIN public.profiles p ON p.user_id = mc.user_id WHERE p.class_id = p_class_id),
    (SELECT COUNT(*) FROM public.practice_progress pp JOIN public.profiles p ON p.user_id = pp.user_id WHERE p.class_id = p_class_id AND pp.status = 'completed')
  ;
$$;

-- School-level aggregation
CREATE OR REPLACE FUNCTION public.get_school_dashboard_stats(p_school_id text)
RETURNS TABLE(
  total_members bigint,
  total_teams bigint,
  total_xp bigint,
  avg_mood numeric,
  avg_energy numeric,
  total_missions bigint,
  total_practices bigint,
  certification_level text
)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
  SELECT
    (SELECT COUNT(*) FROM public.profiles WHERE school_id = p_school_id),
    (SELECT COUNT(*) FROM public.class_teams WHERE school_id = p_school_id),
    (SELECT COALESCE(SUM(gs.xp), 0)::bigint FROM public.gamification_stats gs JOIN public.profiles p ON p.user_id = gs.user_id WHERE p.school_id = p_school_id),
    (SELECT ROUND(AVG(ci.mood)::numeric, 2) FROM public.check_ins ci JOIN public.profiles p ON p.user_id = ci.user_id WHERE p.school_id = p_school_id AND ci.check_in_date >= CURRENT_DATE - INTERVAL '7 days'),
    (SELECT ROUND(AVG(ci.energy)::numeric, 2) FROM public.check_ins ci JOIN public.profiles p ON p.user_id = ci.user_id WHERE p.school_id = p_school_id AND ci.check_in_date >= CURRENT_DATE - INTERVAL '7 days'),
    (SELECT COUNT(*) FROM public.missions_completed mc JOIN public.profiles p ON p.user_id = mc.user_id WHERE p.school_id = p_school_id),
    (SELECT COUNT(*) FROM public.practice_progress pp JOIN public.profiles p ON p.user_id = pp.user_id WHERE p.school_id = p_school_id AND pp.status = 'completed'),
    (SELECT COALESCE(sn.certification_level, 'none') FROM public.school_nodes sn WHERE sn.school_id = p_school_id LIMIT 1)
  ;
$$;

-- Network-level aggregation (admin only)
CREATE OR REPLACE FUNCTION public.get_network_dashboard_stats()
RETURNS TABLE(
  total_schools bigint,
  total_teams bigint,
  total_users bigint,
  total_xp bigint,
  avg_mood numeric,
  total_missions bigint,
  total_practices bigint
)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
  SELECT
    (SELECT COUNT(DISTINCT school_id) FROM public.school_nodes),
    (SELECT COUNT(*) FROM public.class_teams),
    (SELECT COUNT(*) FROM public.profiles),
    (SELECT COALESCE(SUM(xp), 0)::bigint FROM public.gamification_stats),
    (SELECT ROUND(AVG(mood)::numeric, 2) FROM public.check_ins WHERE check_in_date >= CURRENT_DATE - INTERVAL '7 days'),
    (SELECT COUNT(*) FROM public.missions_completed),
    (SELECT COUNT(*) FROM public.practice_progress WHERE status = 'completed')
  ;
$$;
