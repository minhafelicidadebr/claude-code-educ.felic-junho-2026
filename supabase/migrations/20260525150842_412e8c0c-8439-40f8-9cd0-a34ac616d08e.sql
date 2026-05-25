
-- 1) check_ins
DROP POLICY IF EXISTS "Gestores can view class check-ins" ON public.check_ins;
CREATE POLICY "Gestores can view class check-ins"
  ON public.check_ins FOR SELECT TO authenticated
  USING (
    (public.has_role(auth.uid(), 'gestor_escolar'::app_role)
     OR public.has_role(auth.uid(), 'professor_mentor'::app_role))
    AND user_id IN (
      SELECT p.user_id FROM public.profiles p
      WHERE p.school_id = public.get_user_school_id(auth.uid())
        AND p.school_id IS NOT NULL
    )
  );

-- 2) diagnostic_results
DROP POLICY IF EXISTS "Gestores can view aggregate diagnostics" ON public.diagnostic_results;
CREATE POLICY "Gestores can view aggregate diagnostics"
  ON public.diagnostic_results FOR SELECT TO authenticated
  USING (
    public.has_role(auth.uid(), 'admin_rede'::app_role)
    OR (
      public.has_role(auth.uid(), 'gestor_escolar'::app_role)
      AND user_id IN (
        SELECT p.user_id FROM public.profiles p
        WHERE p.school_id = public.get_user_school_id(auth.uid())
          AND p.school_id IS NOT NULL
      )
    )
  );

-- 3) sentiment_analysis_log
DROP POLICY IF EXISTS "Users view own sentiment" ON public.sentiment_analysis_log;
CREATE POLICY "Users view own sentiment"
  ON public.sentiment_analysis_log FOR SELECT TO authenticated
  USING (
    auth.uid() = user_id
    OR (
      public.has_role(auth.uid(), 'admin_rede'::app_role)
      AND user_id IN (
        SELECT p.user_id FROM public.profiles p
        WHERE p.school_id = public.get_user_school_id(auth.uid())
          AND p.school_id IS NOT NULL
      )
    )
  );

-- 4) subscriptions
DROP POLICY IF EXISTS "Gestores leem propria subscription" ON public.subscriptions;
CREATE POLICY "Gestores leem propria subscription"
  ON public.subscriptions FOR SELECT TO authenticated
  USING (
    public.has_role(auth.uid(), 'gestor_escolar'::app_role)
    AND school_id IN (
      SELECT p.school_id FROM public.profiles p
      WHERE p.user_id = auth.uid() AND p.school_id IS NOT NULL
    )
  );

-- 5) profiles
DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;
CREATE POLICY "Admins can view all profiles"
  ON public.profiles FOR SELECT TO authenticated
  USING (public.is_admin(auth.uid()));

DROP POLICY IF EXISTS "Gestores can view school profiles" ON public.profiles;
CREATE POLICY "Gestores can view school profiles"
  ON public.profiles FOR SELECT TO authenticated
  USING (
    public.has_role(auth.uid(), 'gestor_escolar'::app_role)
    AND school_id = public.get_user_school_id(auth.uid())
  );

DROP POLICY IF EXISTS "Users can view their own profile" ON public.profiles;
CREATE POLICY "Users can view their own profile"
  ON public.profiles FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;
CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE TO authenticated
  USING (auth.uid() = user_id);

-- 6) territory_partners
DROP POLICY IF EXISTS "Anyone can view partners" ON public.territory_partners;
CREATE POLICY "Authenticated can view partners"
  ON public.territory_partners FOR SELECT TO authenticated
  USING (true);

-- 7) embaixadoria_submissions
DROP POLICY IF EXISTS "Anyone can view approved submissions" ON public.embaixadoria_submissions;
CREATE POLICY "View approved or own submissions"
  ON public.embaixadoria_submissions FOR SELECT TO authenticated
  USING (
    status IN ('approved','published')
    OR auth.uid() = created_by
    OR public.has_role(auth.uid(), 'professor_mentor'::app_role)
    OR public.has_role(auth.uid(), 'gestor_escolar'::app_role)
    OR public.is_admin(auth.uid())
  );

-- 8) prova_rede_progress
DROP POLICY IF EXISTS "Users can view prova rede progress" ON public.prova_rede_progress;
CREATE POLICY "View own prova rede or as mentor"
  ON public.prova_rede_progress FOR SELECT TO authenticated
  USING (
    auth.uid() = user_id
    OR public.has_role(auth.uid(), 'professor_mentor'::app_role)
    OR public.has_role(auth.uid(), 'gestor_escolar'::app_role)
    OR public.is_admin(auth.uid())
  );

-- 9) weekly_xp
DROP POLICY IF EXISTS "Users can view all weekly XP for leaderboard" ON public.weekly_xp;
CREATE POLICY "Authenticated can view weekly XP leaderboard"
  ON public.weekly_xp FOR SELECT TO authenticated
  USING (true);

DROP POLICY IF EXISTS "System can insert weekly XP" ON public.weekly_xp;
CREATE POLICY "System can insert weekly XP"
  ON public.weekly_xp FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "System can update weekly XP" ON public.weekly_xp;
CREATE POLICY "System can update weekly XP"
  ON public.weekly_xp FOR UPDATE TO authenticated
  USING (auth.uid() = user_id);

-- 10) guardian_consents: drop minor's direct SELECT (exposed token). Provide safe view.
DROP POLICY IF EXISTS "Users view own guardian consent" ON public.guardian_consents;

CREATE OR REPLACE VIEW public.guardian_consents_safe
WITH (security_invoker = on) AS
  SELECT
    id,
    minor_user_id,
    guardian_name,
    guardian_email,
    guardian_cpf_hash,
    relationship,
    consented_at,
    token_expires_at,
    created_at
  FROM public.guardian_consents
  WHERE minor_user_id = auth.uid() OR public.is_admin(auth.uid());

GRANT SELECT ON public.guardian_consents_safe TO authenticated;

-- 11) purchase_intents
DROP POLICY IF EXISTS "Qualquer um cria intent" ON public.purchase_intents;
CREATE POLICY "Public can create validated intent"
  ON public.purchase_intents FOR INSERT TO anon, authenticated
  WITH CHECK (
    admin_email IS NOT NULL
    AND length(admin_email) BETWEEN 5 AND 254
    AND admin_email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'
    AND admin_name IS NOT NULL
    AND length(btrim(admin_name)) BETWEEN 2 AND 200
    AND school_name IS NOT NULL
    AND length(btrim(school_name)) BETWEEN 2 AND 200
    AND (status IS NULL OR status IN ('pending','created','paid','cancelled','failed'))
  );

-- 12) storage evidence-files DELETE/UPDATE
DROP POLICY IF EXISTS "Users can delete own evidence" ON storage.objects;
CREATE POLICY "Users can delete own evidence"
  ON storage.objects FOR DELETE TO authenticated
  USING (
    bucket_id = 'evidence-files'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

DROP POLICY IF EXISTS "Users can update own evidence" ON storage.objects;
CREATE POLICY "Users can update own evidence"
  ON storage.objects FOR UPDATE TO authenticated
  USING (
    bucket_id = 'evidence-files'
    AND (storage.foldername(name))[1] = auth.uid()::text
  )
  WITH CHECK (
    bucket_id = 'evidence-files'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );
