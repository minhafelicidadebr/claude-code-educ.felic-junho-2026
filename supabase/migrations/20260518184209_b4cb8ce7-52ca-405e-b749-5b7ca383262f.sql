-- Sprint 7 — Adiciona sinal de sentimento ao Predictive Risk Engine
CREATE OR REPLACE FUNCTION public.predict_user_risk(p_user_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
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
  v_avg_sentiment numeric;
  v_negative_emotions_14d integer;
  v_prediction_id uuid;
BEGIN
  SELECT school_id INTO v_school_id FROM profiles WHERE user_id = p_user_id;

  SELECT COALESCE(EXTRACT(DAY FROM now() - MAX(created_at))::integer, 14)
  INTO v_days_no_checkin FROM check_ins WHERE user_id = p_user_id;
  v_score := v_score + LEAST(25, v_days_no_checkin * 2);

  SELECT COALESCE(AVG(mood), 3) INTO v_avg_mood
  FROM check_ins WHERE user_id = p_user_id AND created_at > now() - interval '14 days';
  IF v_avg_mood < 2.5 THEN v_score := v_score + 20;
  ELSIF v_avg_mood < 3 THEN v_score := v_score + 10; END IF;

  SELECT COALESCE(streak, 0) INTO v_streak FROM gamification_stats WHERE user_id = p_user_id;
  IF v_streak = 0 THEN v_score := v_score + 10; END IF;

  SELECT COUNT(*) INTO v_missions_14d FROM missions_completed
  WHERE user_id = p_user_id AND completed_at > now() - interval '14 days';
  IF v_missions_14d = 0 THEN v_score := v_score + 15;
  ELSIF v_missions_14d < 3 THEN v_score := v_score + 8; END IF;

  SELECT COUNT(*) INTO v_ai_safety_flags FROM ai_interaction_log
  WHERE user_id = p_user_id AND safety_flag = true AND created_at > now() - interval '30 days';
  v_score := v_score + LEAST(20, v_ai_safety_flags * 7);

  SELECT COALESCE(AVG(overall_score), 70) INTO v_diagnostic_risk
  FROM diagnostic_results WHERE user_id = p_user_id AND created_at > now() - interval '60 days';
  IF v_diagnostic_risk < 40 THEN v_score := v_score + 15;
  ELSIF v_diagnostic_risk < 55 THEN v_score := v_score + 8; END IF;

  -- Sprint 7 — Sinal NLP: sentimento médio últimos 14 dias
  SELECT AVG(sentiment_score) INTO v_avg_sentiment
  FROM check_ins
  WHERE user_id = p_user_id
    AND sentiment_score IS NOT NULL
    AND created_at > now() - interval '14 days';

  IF v_avg_sentiment IS NOT NULL THEN
    IF v_avg_sentiment <= -0.5 THEN v_score := v_score + 18;
    ELSIF v_avg_sentiment <= -0.2 THEN v_score := v_score + 10;
    ELSIF v_avg_sentiment <= 0 THEN v_score := v_score + 4; END IF;
  END IF;

  -- Sprint 7 — Contagem de emoções negativas registradas
  SELECT COUNT(*) INTO v_negative_emotions_14d
  FROM check_ins
  WHERE user_id = p_user_id
    AND emotion_primary IN ('tristeza','ansiedade','raiva','medo','exaustao')
    AND created_at > now() - interval '14 days';
  IF v_negative_emotions_14d >= 5 THEN v_score := v_score + 10;
  ELSIF v_negative_emotions_14d >= 3 THEN v_score := v_score + 5; END IF;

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
    'diagnostic_score', ROUND(v_diagnostic_risk, 1),
    'avg_sentiment_14d', CASE WHEN v_avg_sentiment IS NULL THEN NULL ELSE ROUND(v_avg_sentiment, 2) END,
    'negative_emotions_14d', v_negative_emotions_14d
  );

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
  IF v_avg_sentiment IS NOT NULL AND v_avg_sentiment <= -0.3 THEN
    v_recommendations := v_recommendations || jsonb_build_object(
      'action','empathic_listening','priority','high',
      'description','Sentimento negativo persistente — agendar escuta empática');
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
$function$;