-- Sprint 1: Predictive Risk Engine
CREATE TABLE IF NOT EXISTS public.risk_predictions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  school_id text,
  risk_score integer NOT NULL CHECK (risk_score BETWEEN 0 AND 100),
  risk_tier text NOT NULL CHECK (risk_tier IN ('low','medium','high','critical')),
  signals jsonb NOT NULL DEFAULT '{}'::jsonb,
  recommendations jsonb NOT NULL DEFAULT '[]'::jsonb,
  model_version text NOT NULL DEFAULT 'v1.0',
  computed_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL DEFAULT (now() + interval '7 days')
);

CREATE INDEX idx_risk_predictions_user ON public.risk_predictions(user_id, computed_at DESC);
CREATE INDEX idx_risk_predictions_school ON public.risk_predictions(school_id, risk_tier);

ALTER TABLE public.risk_predictions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view own risk predictions"
ON public.risk_predictions FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "School staff view school risk predictions"
ON public.risk_predictions FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.profiles p
    JOIN public.user_roles ur ON ur.user_id = p.user_id
    WHERE p.user_id = auth.uid()
      AND p.school_id = risk_predictions.school_id
      AND ur.role IN ('gestor_escolar','professor_mentor','admin_rede')
  )
);

CREATE POLICY "System inserts risk predictions"
ON public.risk_predictions FOR INSERT
WITH CHECK (true);

CREATE TABLE IF NOT EXISTS public.risk_intervention_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  prediction_id uuid REFERENCES public.risk_predictions(id) ON DELETE SET NULL,
  intervention_type text NOT NULL,
  intervention_payload jsonb DEFAULT '{}'::jsonb,
  triggered_at timestamptz NOT NULL DEFAULT now(),
  acknowledged_at timestamptz,
  acknowledged_by uuid
);

CREATE INDEX idx_risk_intervention_user ON public.risk_intervention_log(user_id, triggered_at DESC);

ALTER TABLE public.risk_intervention_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Staff view interventions"
ON public.risk_intervention_log FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.user_roles ur
    WHERE ur.user_id = auth.uid()
      AND ur.role IN ('gestor_escolar','professor_mentor','admin_rede')
  )
);

CREATE POLICY "System inserts interventions"
ON public.risk_intervention_log FOR INSERT
WITH CHECK (true);

CREATE POLICY "Staff acknowledges interventions"
ON public.risk_intervention_log FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM public.user_roles ur
    WHERE ur.user_id = auth.uid()
      AND ur.role IN ('gestor_escolar','professor_mentor','admin_rede')
  )
);

CREATE TABLE IF NOT EXISTS public.model_performance_metrics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  model_name text NOT NULL,
  model_version text NOT NULL,
  metric_name text NOT NULL,
  metric_value numeric NOT NULL,
  sample_size integer,
  computed_at timestamptz NOT NULL DEFAULT now(),
  metadata jsonb DEFAULT '{}'::jsonb
);

ALTER TABLE public.model_performance_metrics ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins view model metrics"
ON public.model_performance_metrics FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = auth.uid() AND role = 'admin_rede'
  )
);

CREATE POLICY "System writes model metrics"
ON public.model_performance_metrics FOR INSERT
WITH CHECK (true);

-- Predict user risk with extended signals
CREATE OR REPLACE FUNCTION public.predict_user_risk(p_user_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_score integer := 0;
  v_tier text;
  v_signals jsonb;
  v_recommendations jsonb := '[]'::jsonb;
  v_school_id text;
  v_days_no_checkin integer;
  v_avg_mood numeric;
  v_streak integer;
  v_missions_14d integer;
  v_ai_safety_flags integer;
  v_diagnostic_risk numeric;
  v_prediction_id uuid;
BEGIN
  SELECT school_id INTO v_school_id FROM profiles WHERE user_id = p_user_id;

  -- Days since last check-in (max 14)
  SELECT COALESCE(EXTRACT(DAY FROM now() - MAX(created_at))::integer, 14)
  INTO v_days_no_checkin FROM check_ins WHERE user_id = p_user_id;
  v_score := v_score + LEAST(25, v_days_no_checkin * 2);

  -- Avg mood last 14 days (low mood = higher risk)
  SELECT COALESCE(AVG(mood), 3) INTO v_avg_mood
  FROM check_ins WHERE user_id = p_user_id AND created_at > now() - interval '14 days';
  IF v_avg_mood < 2.5 THEN v_score := v_score + 20;
  ELSIF v_avg_mood < 3 THEN v_score := v_score + 10; END IF;

  -- Streak signal
  SELECT COALESCE(streak, 0) INTO v_streak FROM gamification_stats WHERE user_id = p_user_id;
  IF v_streak = 0 THEN v_score := v_score + 10; END IF;

  -- Missions engagement
  SELECT COUNT(*) INTO v_missions_14d FROM missions_completed
  WHERE user_id = p_user_id AND completed_at > now() - interval '14 days';
  IF v_missions_14d = 0 THEN v_score := v_score + 15;
  ELSIF v_missions_14d < 3 THEN v_score := v_score + 8; END IF;

  -- AI safety flags (clinical concerns)
  SELECT COUNT(*) INTO v_ai_safety_flags FROM ai_interaction_log
  WHERE user_id = p_user_id AND safety_flag = true AND created_at > now() - interval '30 days';
  v_score := v_score + LEAST(20, v_ai_safety_flags * 7);

  -- Diagnostic risk (low PERMA scores)
  SELECT COALESCE(AVG(overall_score), 70) INTO v_diagnostic_risk
  FROM diagnostic_results WHERE user_id = p_user_id AND created_at > now() - interval '60 days';
  IF v_diagnostic_risk < 40 THEN v_score := v_score + 15;
  ELSIF v_diagnostic_risk < 55 THEN v_score := v_score + 8; END IF;

  v_score := LEAST(100, v_score);

  v_tier := CASE
    WHEN v_score >= 75 THEN 'critical'
    WHEN v_score >= 55 THEN 'high'
    WHEN v_score >= 30 THEN 'medium'
    ELSE 'low' END;

  v_signals := jsonb_build_object(
    'days_no_checkin', v_days_no_checkin,
    'avg_mood_14d', ROUND(v_avg_mood, 2),
    'streak', v_streak,
    'missions_14d', v_missions_14d,
    'ai_safety_flags_30d', v_ai_safety_flags,
    'diagnostic_score', ROUND(v_diagnostic_risk, 1)
  );

  -- Build evidence-based recommendations
  IF v_days_no_checkin > 5 THEN
    v_recommendations := v_recommendations || jsonb_build_object(
      'action','reengagement_nudge','priority','high',
      'description','Convite gentil para check-in de bem-estar');
  END IF;
  IF v_avg_mood < 2.5 THEN
    v_recommendations := v_recommendations || jsonb_build_object(
      'action','mentor_outreach','priority','critical',
      'description','Acolhimento pelo professor mentor em 24h');
  END IF;
  IF v_ai_safety_flags >= 2 THEN
    v_recommendations := v_recommendations || jsonb_build_object(
      'action','clinical_referral','priority','critical',
      'description','Encaminhamento clínico — protocolo NR-1');
  END IF;
  IF v_tier IN ('high','critical') AND v_missions_14d = 0 THEN
    v_recommendations := v_recommendations || jsonb_build_object(
      'action','collective_mission_invite','priority','medium',
      'description','Convite para missão coletiva de pertencimento');
  END IF;

  INSERT INTO risk_predictions (user_id, school_id, risk_score, risk_tier, signals, recommendations)
  VALUES (p_user_id, v_school_id, v_score, v_tier, v_signals, v_recommendations)
  RETURNING id INTO v_prediction_id;

  RETURN jsonb_build_object(
    'prediction_id', v_prediction_id,
    'risk_score', v_score,
    'risk_tier', v_tier,
    'signals', v_signals,
    'recommendations', v_recommendations,
    'computed_at', now()
  );
END;
$$;

-- Trigger automated intervention based on risk
CREATE OR REPLACE FUNCTION public.trigger_risk_intervention(p_prediction_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_pred risk_predictions%ROWTYPE;
  v_intervention_id uuid;
  v_action text;
BEGIN
  SELECT * INTO v_pred FROM risk_predictions WHERE id = p_prediction_id;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'error', 'prediction_not_found');
  END IF;

  v_action := CASE v_pred.risk_tier
    WHEN 'critical' THEN 'escalate_clinical'
    WHEN 'high' THEN 'mentor_alert'
    WHEN 'medium' THEN 'gentle_nudge'
    ELSE 'monitor' END;

  INSERT INTO risk_intervention_log (user_id, prediction_id, intervention_type, intervention_payload)
  VALUES (v_pred.user_id, p_prediction_id, v_action, v_pred.recommendations)
  RETURNING id INTO v_intervention_id;

  -- Notify user gently (low/medium) or staff (high/critical)
  IF v_pred.risk_tier IN ('low','medium') THEN
    INSERT INTO notifications (user_id, type, title, message, link_to)
    VALUES (v_pred.user_id, 'INFO', 'Como você está se sentindo? 💚',
      'Que tal um check-in rápido? Sua jornada importa.', '/check-in');
  ELSE
    -- Notify school mentors
    INSERT INTO notifications (user_id, type, title, message, link_to)
    SELECT ur.user_id, 'WARNING', 'Acompanhamento sugerido',
      'Um estudante pode precisar de acolhimento. Veja o painel preditivo.',
      '/admin/health'
    FROM user_roles ur
    JOIN profiles p ON p.user_id = ur.user_id
    WHERE p.school_id = v_pred.school_id
      AND ur.role IN ('professor_mentor','gestor_escolar')
    LIMIT 5;
  END IF;

  INSERT INTO audit_log (user_id, action, resource, metadata)
  VALUES (v_pred.user_id, 'risk_intervention_triggered', p_prediction_id::text,
    jsonb_build_object('tier', v_pred.risk_tier, 'action', v_action));

  RETURN jsonb_build_object(
    'success', true,
    'intervention_id', v_intervention_id,
    'action', v_action,
    'tier', v_pred.risk_tier
  );
END;
$$;