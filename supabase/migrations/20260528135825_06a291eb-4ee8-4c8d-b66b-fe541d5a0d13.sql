-- Sprint 4 — Manager-only secure RPC returning raw answers with N>=5 guard.
CREATE OR REPLACE FUNCTION public.get_nr1_campaign_raw_responses(p_campaign_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_count integer;
  v_rows jsonb;
  v_campaign public.nr1_campaigns%ROWTYPE;
BEGIN
  -- AuthZ: must be manager of campaign's org
  SELECT c.* INTO v_campaign
  FROM public.nr1_campaigns c
  WHERE c.id = p_campaign_id;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('error','not_found');
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.org_members m
    WHERE m.org_id = v_campaign.org_id
      AND m.user_id = auth.uid()
      AND m.role IN ('org_admin','admin_rede','gestor_escolar','rh','sst','admin')
  ) THEN
    RETURN jsonb_build_object('error','not_authorized');
  END IF;

  SELECT COUNT(*) INTO v_count
  FROM public.nr1_responses
  WHERE campaign_id = p_campaign_id AND completed = true;

  IF v_count < 5 THEN
    RETURN jsonb_build_object(
      'status','insufficient_sample',
      'response_count', v_count,
      'min_cell_size', 5
    );
  END IF;

  SELECT jsonb_agg(jsonb_build_object(
    'sector', COALESCE(sector,'(não informado)'),
    'answers', answers,
    'submitted_at', submitted_at,
    'duration_sec', duration_sec,
    'device_type', device_type
  ))
  INTO v_rows
  FROM public.nr1_responses
  WHERE campaign_id = p_campaign_id AND completed = true;

  RETURN jsonb_build_object(
    'status','ready',
    'campaign_id', p_campaign_id,
    'campaign_title', v_campaign.title,
    'campaign_version', v_campaign.version,
    'response_count', v_count,
    'min_cell_size', 5,
    'rows', COALESCE(v_rows, '[]'::jsonb)
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_nr1_campaign_raw_responses(uuid) TO authenticated;