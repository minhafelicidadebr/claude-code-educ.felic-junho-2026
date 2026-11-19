-- Campaign results contain grouped scores only. The item snapshot is tied to
-- the local COPSOQ II short/medium banks and checked against them in tests.
CREATE FUNCTION public.get_nr1_campaign_dimension_aggregates(p_campaign_id uuid)
RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  campaign public.nr1_campaigns%ROWTYPE;
  result jsonb;
BEGIN
  SELECT c.* INTO campaign
  FROM public.nr1_campaigns c
  WHERE c.id = p_campaign_id AND EXISTS (
    SELECT 1 FROM public.org_members m
    WHERE m.org_id = c.org_id AND m.user_id = auth.uid()
      AND m.role IN ('org_admin','admin_rede','gestor_escolar','rh','sst','admin')
  );

  IF NOT FOUND THEN
    RETURN jsonb_build_object('status', 'not_authorized');
  END IF;
  IF campaign.instrument_id <> 'copsoq-ii' OR campaign.version NOT IN ('short', 'medium') THEN
    RETURN jsonb_build_object('status', 'unsupported_instrument');
  END IF;
  IF campaign.status <> 'closed' THEN
    RETURN jsonb_build_object('status', 'collection_open');
  END IF;

  WITH item_bank(version, dimension, reverse_score, item_ids) AS (
    VALUES
      ('short', 'quantitative_demands', false, 'q1 q2'),
      ('short', 'work_pace', false, 'q3'),
      ('short', 'cognitive_demands', false, 'q4 q5'),
      ('short', 'emotional_demands', false, 'q6'),
      ('short', 'influence', true, 'q7'),
      ('short', 'development', true, 'q8 q9'),
      ('short', 'predictability', true, 'q10 q11'),
      ('short', 'role_clarity', true, 'q12'),
      ('short', 'rewards', true, 'q13 q14'),
      ('short', 'social_support_sup', true, 'q15'),
      ('short', 'community', true, 'q16'),
      ('short', 'leadership_quality', true, 'q17 q18'),
      ('short', 'vertical_trust', true, 'q19 q20'),
      ('short', 'justice', true, 'q21 q22'),
      ('short', 'self_efficacy', true, 'q23'),
      ('short', 'meaning', true, 'q24 q25'),
      ('short', 'commitment', true, 'q26'),
      ('short', 'satisfaction', true, 'q27'),
      ('short', 'insecurity', false, 'q28'),
      ('short', 'general_health', false, 'q29'),
      ('short', 'work_family', false, 'q30 q31'),
      ('short', 'sleep', false, 'q32'),
      ('short', 'burnout', false, 'q33 q34'),
      ('short', 'stress', false, 'q35 q36'),
      ('short', 'depressive', false, 'q37'),
      ('short', 'offensive_behaviors', false, 'q38 q39 q40 q41'),
      ('medium', 'quantitative_demands', false, 'm1 m2 m3'),
      ('medium', 'work_pace', false, 'm4'),
      ('medium', 'cognitive_demands', false, 'm5 m6 m7'),
      ('medium', 'emotional_demands', false, 'm8'),
      ('medium', 'influence', true, 'm9 m10 m11 m12'),
      ('medium', 'development', true, 'm13 m14 m15'),
      ('medium', 'predictability', true, 'm16 m17'),
      ('medium', 'role_clarity', true, 'm18 m19 m20'),
      ('medium', 'rewards', true, 'm21 m22 m23'),
      ('medium', 'role_conflicts', false, 'm24 m25 m26'),
      ('medium', 'social_support_col', true, 'm27 m28 m29'),
      ('medium', 'social_support_sup', true, 'm30 m31 m32'),
      ('medium', 'community', true, 'm33 m34 m35'),
      ('medium', 'leadership_quality', true, 'm36 m37 m38 m39'),
      ('medium', 'horizontal_trust', false, 'm40 m41'),
      ('medium', 'horizontal_trust', true, 'm42'),
      ('medium', 'vertical_trust', true, 'm43 m44'),
      ('medium', 'vertical_trust', false, 'm45'),
      ('medium', 'justice', true, 'm46 m47 m48'),
      ('medium', 'self_efficacy', true, 'm49 m50'),
      ('medium', 'meaning', true, 'm51 m52 m53'),
      ('medium', 'commitment', true, 'm54 m55'),
      ('medium', 'satisfaction', true, 'm56 m57 m58 m59'),
      ('medium', 'insecurity', false, 'm60'),
      ('medium', 'general_health', false, 'm61'),
      ('medium', 'work_family', false, 'm62 m63 m64'),
      ('medium', 'sleep', false, 'm65 m66'),
      ('medium', 'burnout', false, 'm67 m68'),
      ('medium', 'stress', false, 'm69 m70'),
      ('medium', 'depressive', false, 'm71 m72'),
      ('medium', 'offensive_behaviors', false, 'm73 m74 m75 m76')
  ), items AS (
    SELECT b.dimension, b.reverse_score, unnest(string_to_array(b.item_ids, ' ')) AS item_id
    FROM item_bank b WHERE b.version = campaign.version
  ), responses AS (
    SELECT DISTINCT ON (r.session_hash)
      r.id, coalesce(nullif(btrim(r.sector), ''), '(não informado)') AS sector, r.answers
    FROM public.nr1_responses r
    WHERE r.campaign_id = campaign.id AND r.completed
      AND nullif(btrim(r.session_hash), '') IS NOT NULL
    ORDER BY r.session_hash, r.submitted_at, r.id
  ), response_count AS (
    SELECT count(*)::integer AS n FROM responses
  ), dimensions AS (
    SELECT r.id, r.sector, i.dimension, count(*)::integer AS items,
      avg(CASE WHEN a.value NOT IN ('1'::jsonb, '2'::jsonb, '3'::jsonb, '4'::jsonb, '5'::jsonb) THEN NULL
               WHEN i.reverse_score THEN (5 - a.value::numeric) * 25
               ELSE (a.value::numeric - 1) * 25 END) AS score
    FROM responses r CROSS JOIN items i
    CROSS JOIN LATERAL (SELECT r.answers -> i.item_id AS value) a
    GROUP BY r.id, r.sector, i.dimension
    HAVING count(*) FILTER (WHERE a.value IN ('1'::jsonb, '2'::jsonb, '3'::jsonb, '4'::jsonb, '5'::jsonb)) = count(*)
  ), overall AS (
    SELECT d.dimension, count(*)::integer AS n, max(d.items) AS items,
      round(avg(d.score))::integer AS risk_score
    FROM dimensions d GROUP BY d.dimension HAVING count(*) >= 5
  ), sectors AS (
    SELECT d.sector, d.dimension, count(*)::integer AS n, max(d.items) AS items,
      round(avg(d.score))::integer AS risk_score
    FROM dimensions d GROUP BY d.sector, d.dimension
  ), sector_eligible_dimensions AS (
    -- Withhold the full partition if subtraction would reveal a small cell.
    SELECT s.dimension FROM sectors s GROUP BY s.dimension
    HAVING count(*) > 1 AND min(s.n) >= 5
  ), published_sectors AS (
    SELECT s.sector, jsonb_agg(
      jsonb_build_object('id', s.dimension, 'n', s.n, 'itemCount', s.items, 'riskScore', s.risk_score)
      ORDER BY s.dimension
    ) AS subscales
    FROM sectors s JOIN sector_eligible_dimensions e USING (dimension)
    GROUP BY s.sector
  )
  SELECT CASE
    WHEN c.n < 5 THEN jsonb_build_object('status', 'insufficient_sample', 'min_cell_size', 5)
    WHEN NOT EXISTS (SELECT 1 FROM overall) THEN jsonb_build_object('status', 'no_eligible_dimensions')
    ELSE jsonb_build_object(
      'status', 'ready', 'campaign_version', campaign.version,
      'scoring_version', 'copsoq-ii-campaign-v1', 'response_count', c.n,
      'subscales', (SELECT jsonb_agg(
        jsonb_build_object('id', o.dimension, 'n', o.n, 'itemCount', o.items, 'riskScore', o.risk_score)
        ORDER BY o.dimension) FROM overall o),
      'sectors', coalesce((SELECT jsonb_agg(
        jsonb_build_object('sector', s.sector, 'subscales', s.subscales)
        ORDER BY s.sector) FROM published_sectors s), '[]'::jsonb)
    )
  END INTO result FROM response_count c;
  RETURN result;
END;
$function$;

REVOKE ALL ON FUNCTION public.get_nr1_campaign_dimension_aggregates(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_nr1_campaign_dimension_aggregates(uuid) TO authenticated;

REVOKE SELECT ON public.nr1_responses FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.get_nr1_campaign_raw_responses(uuid) FROM PUBLIC, anon, authenticated;

-- Keep the published population stable across repeated result requests.
CREATE FUNCTION public.guard_nr1_campaign_result_scope()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $function$
BEGIN
  IF (OLD.status = 'closed' AND NEW.status <> 'closed')
     OR (OLD.status = 'active' AND NEW.status = 'draft')
     OR (OLD.status <> 'draft' AND (
       NEW.org_id IS DISTINCT FROM OLD.org_id
       OR NEW.instrument_id IS DISTINCT FROM OLD.instrument_id
       OR NEW.version IS DISTINCT FROM OLD.version
     )) THEN
    RAISE EXCEPTION 'Campaign scope is locked after collection starts';
  END IF;
  RETURN NEW;
END;
$function$;

REVOKE ALL ON FUNCTION public.guard_nr1_campaign_result_scope() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER nr1_campaign_result_scope
BEFORE UPDATE ON public.nr1_campaigns
FOR EACH ROW EXECUTE FUNCTION public.guard_nr1_campaign_result_scope();

CREATE FUNCTION public.guard_nr1_response_campaign_status()
RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = ''
AS $function$
BEGIN
  -- Lock against closing the campaign while the response is being accepted.
  PERFORM 1 FROM public.nr1_campaigns c
  WHERE c.id = NEW.campaign_id AND c.status = 'active'
  FOR SHARE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Campaign is closed for collection';
  END IF;
  RETURN NEW;
END;
$function$;

REVOKE ALL ON FUNCTION public.guard_nr1_response_campaign_status() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER nr1_response_campaign_status
BEFORE INSERT ON public.nr1_responses
FOR EACH ROW EXECUTE FUNCTION public.guard_nr1_response_campaign_status();
