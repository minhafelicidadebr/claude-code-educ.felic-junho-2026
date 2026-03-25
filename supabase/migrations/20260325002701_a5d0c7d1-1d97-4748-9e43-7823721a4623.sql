
CREATE OR REPLACE FUNCTION public.get_school_engagement_timeseries(
  p_school_id text,
  p_weeks     integer DEFAULT 10
)
RETURNS TABLE(week_label text, checkins bigint, missions bigint, week_start date)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  WITH weeks AS (
    SELECT
      date_trunc('week', CURRENT_DATE - (n || ' weeks')::interval)::date AS week_start,
      'S' || (p_weeks - n) AS week_label
    FROM generate_series(0, p_weeks - 1) n
  )
  SELECT
    w.week_label,
    COUNT(DISTINCT ci.id)::bigint AS checkins,
    COUNT(DISTINCT mc.id)::bigint AS missions,
    w.week_start
  FROM weeks w
  LEFT JOIN public.check_ins ci
    ON date_trunc('week', ci.check_in_date::timestamp)::date = w.week_start
   AND EXISTS(SELECT 1 FROM public.profiles p
              WHERE p.user_id = ci.user_id AND p.school_id = p_school_id)
  LEFT JOIN public.missions_completed mc
    ON date_trunc('week', mc.completed_at)::date = w.week_start
   AND EXISTS(SELECT 1 FROM public.profiles p
              WHERE p.user_id = mc.user_id AND p.school_id = p_school_id)
  GROUP BY w.week_label, w.week_start
  ORDER BY w.week_start ASC;
$$;

CREATE OR REPLACE FUNCTION public.get_school_role_distribution(p_school_id text)
RETURNS TABLE(role text, count bigint)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT ur.role::text, COUNT(*)::bigint
  FROM public.user_roles ur
  JOIN public.profiles p ON p.user_id = ur.user_id
  WHERE p.school_id = p_school_id
  GROUP BY ur.role ORDER BY count DESC;
$$;

GRANT EXECUTE ON FUNCTION public.get_school_engagement_timeseries(text, integer) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_school_role_distribution(text) TO authenticated;
