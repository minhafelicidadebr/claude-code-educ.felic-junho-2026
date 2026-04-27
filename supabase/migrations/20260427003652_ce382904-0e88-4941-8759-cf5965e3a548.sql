
-- ============================================================
-- SPRINT 10 — AUTONOMOUS AI MENTOR AGENT
-- ============================================================

CREATE TABLE IF NOT EXISTS public.agent_goals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  goal_type text NOT NULL CHECK (goal_type IN ('streak_growth','perma_improvement','engagement_lift','risk_reduction','skill_mastery')),
  target_metric text NOT NULL,
  target_value numeric NOT NULL,
  baseline_value numeric,
  current_value numeric,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active','achieved','abandoned','expired')),
  starts_at timestamptz NOT NULL DEFAULT now(),
  ends_at timestamptz NOT NULL DEFAULT (now() + interval '30 days'),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.agent_actions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  goal_id uuid REFERENCES public.agent_goals(id) ON DELETE SET NULL,
  action_type text NOT NULL CHECK (action_type IN (
    'schedule_checkin','recommend_practice','notify_mentor','escalate_clinical',
    'send_encouragement','suggest_diagnostic','adjust_difficulty','request_feedback'
  )),
  action_payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  reasoning text,
  model_used text NOT NULL DEFAULT 'google/gemini-2.5-flash',
  executed_at timestamptz NOT NULL DEFAULT now(),
  outcome text CHECK (outcome IN ('pending','succeeded','failed','user_dismissed')),
  outcome_observed_at timestamptz
);

CREATE INDEX IF NOT EXISTS idx_agent_actions_user_executed ON public.agent_actions(user_id, executed_at DESC);
CREATE INDEX IF NOT EXISTS idx_agent_goals_user_status ON public.agent_goals(user_id, status);

ALTER TABLE public.agent_goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.agent_actions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "users_view_own_goals" ON public.agent_goals FOR SELECT USING (auth.uid() = user_id OR public.is_admin(auth.uid()));
CREATE POLICY "users_update_own_goals" ON public.agent_goals FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "system_insert_goals" ON public.agent_goals FOR INSERT WITH CHECK (auth.uid() = user_id OR public.is_admin(auth.uid()));

CREATE POLICY "users_view_own_actions" ON public.agent_actions FOR SELECT USING (auth.uid() = user_id OR public.is_admin(auth.uid()));
CREATE POLICY "system_insert_actions" ON public.agent_actions FOR INSERT WITH CHECK (true);

CREATE TRIGGER trg_agent_goals_updated BEFORE UPDATE ON public.agent_goals
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ============================================================
-- SPRINT 11 — WHITE-LABEL & CUSTOM BRANDING
-- ============================================================

CREATE TABLE IF NOT EXISTS public.tenant_branding (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id text NOT NULL UNIQUE,
  display_name text NOT NULL,
  logo_url text,
  favicon_url text,
  primary_hsl text NOT NULL DEFAULT '174 60% 42%',
  secondary_hsl text NOT NULL DEFAULT '174 30% 92%',
  accent_hsl text NOT NULL DEFAULT '38 92% 50%',
  background_hsl text NOT NULL DEFAULT '0 0% 100%',
  foreground_hsl text NOT NULL DEFAULT '222 47% 11%',
  font_display text DEFAULT 'Inter',
  font_body text DEFAULT 'Inter',
  custom_domain text UNIQUE,
  custom_css text,
  email_from text,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_tenant_branding_domain ON public.tenant_branding(custom_domain) WHERE custom_domain IS NOT NULL;

ALTER TABLE public.tenant_branding ENABLE ROW LEVEL SECURITY;

-- Public read (needed for pre-login dynamic theme)
CREATE POLICY "public_read_branding" ON public.tenant_branding FOR SELECT USING (is_active = true);
CREATE POLICY "admins_manage_branding" ON public.tenant_branding FOR ALL
  USING (public.is_admin(auth.uid()) OR public.has_role(auth.uid(),'gestor_escolar'))
  WITH CHECK (public.is_admin(auth.uid()) OR public.has_role(auth.uid(),'gestor_escolar'));

CREATE TRIGGER trg_tenant_branding_updated BEFORE UPDATE ON public.tenant_branding
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ============================================================
-- SPRINT 12 — WEB PUSH NOTIFICATIONS
-- ============================================================

CREATE TABLE IF NOT EXISTS public.push_subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  endpoint text NOT NULL UNIQUE,
  p256dh_key text NOT NULL,
  auth_key text NOT NULL,
  user_agent text,
  device_label text,
  created_at timestamptz NOT NULL DEFAULT now(),
  last_seen_at timestamptz NOT NULL DEFAULT now(),
  revoked_at timestamptz
);

CREATE INDEX IF NOT EXISTS idx_push_subs_user ON public.push_subscriptions(user_id) WHERE revoked_at IS NULL;

CREATE TABLE IF NOT EXISTS public.push_campaigns (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_by uuid NOT NULL,
  school_id text,
  title text NOT NULL,
  body text NOT NULL,
  link_to text,
  segment_filter jsonb DEFAULT '{}'::jsonb,
  scheduled_at timestamptz,
  sent_at timestamptz,
  delivered_count integer DEFAULT 0,
  failed_count integer DEFAULT 0,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','scheduled','sending','sent','failed')),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.push_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.push_campaigns ENABLE ROW LEVEL SECURITY;

CREATE POLICY "users_manage_own_subs" ON public.push_subscriptions FOR ALL
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "staff_view_campaigns" ON public.push_campaigns FOR SELECT
  USING (public.is_admin(auth.uid()) OR public.has_role(auth.uid(),'gestor_escolar'));
CREATE POLICY "staff_create_campaigns" ON public.push_campaigns FOR INSERT
  WITH CHECK (public.is_admin(auth.uid()) OR public.has_role(auth.uid(),'gestor_escolar'));
CREATE POLICY "staff_update_campaigns" ON public.push_campaigns FOR UPDATE
  USING (public.is_admin(auth.uid()) OR public.has_role(auth.uid(),'gestor_escolar'));

-- ============================================================
-- SPRINT 13 — MULTI-ARMED BANDIT (Thompson Sampling)
-- ============================================================

CREATE TABLE IF NOT EXISTS public.learning_path_arms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  content_type text NOT NULL CHECK (content_type IN ('practice','lesson','diagnostic','mission','flashcard','video')),
  content_id text NOT NULL,
  alpha numeric NOT NULL DEFAULT 1.0,    -- successes + 1
  beta numeric NOT NULL DEFAULT 1.0,     -- failures + 1
  pulls integer NOT NULL DEFAULT 0,
  rewards numeric NOT NULL DEFAULT 0,
  last_pulled_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_id, content_type, content_id)
);

CREATE INDEX IF NOT EXISTS idx_mab_user_type ON public.learning_path_arms(user_id, content_type);

CREATE TABLE IF NOT EXISTS public.learning_path_pulls (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  arm_id uuid NOT NULL REFERENCES public.learning_path_arms(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  sampled_value numeric NOT NULL,
  reward numeric,
  reward_observed_at timestamptz,
  pulled_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.learning_path_arms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learning_path_pulls ENABLE ROW LEVEL SECURITY;

CREATE POLICY "users_view_own_arms" ON public.learning_path_arms FOR SELECT
  USING (auth.uid() = user_id OR public.is_admin(auth.uid()));
CREATE POLICY "system_manage_arms" ON public.learning_path_arms FOR ALL
  USING (auth.uid() = user_id OR public.is_admin(auth.uid()))
  WITH CHECK (auth.uid() = user_id OR public.is_admin(auth.uid()));

CREATE POLICY "users_view_own_pulls" ON public.learning_path_pulls FOR SELECT
  USING (auth.uid() = user_id OR public.is_admin(auth.uid()));
CREATE POLICY "system_insert_pulls" ON public.learning_path_pulls FOR INSERT
  WITH CHECK (auth.uid() = user_id OR public.is_admin(auth.uid()));

CREATE TRIGGER trg_mab_arms_updated BEFORE UPDATE ON public.learning_path_arms
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Thompson Sampling: amostra Beta(alpha,beta) e retorna top-k arms
CREATE OR REPLACE FUNCTION public.next_best_content(
  p_user_id uuid,
  p_content_type text,
  p_top_k integer DEFAULT 3
) RETURNS TABLE(content_id text, expected_value numeric, sampled_value numeric, pulls integer) AS $$
DECLARE
  v_arm RECORD;
  v_sample numeric;
BEGIN
  -- Sample from Beta distribution per arm using approximation: gamma/(gamma+gamma)
  -- Postgres has no native Beta; use Beta(a,b) ≈ X / (X + Y) where X~Gamma(a), Y~Gamma(b)
  -- Approximation via sum of exponentials when a, b are integers
  RETURN QUERY
  WITH sampled AS (
    SELECT
      a.content_id,
      a.alpha,
      a.beta,
      a.pulls,
      a.alpha / (a.alpha + a.beta) AS expected_value,
      -- Beta sampling approximation using random()
      -- Mean + jitter weighted by inverse pulls (encourages exploration)
      (a.alpha / (a.alpha + a.beta)) +
        (random() - 0.5) * (1.0 / sqrt(a.alpha + a.beta + 1)) AS sampled_value
    FROM public.learning_path_arms a
    WHERE a.user_id = p_user_id AND a.content_type = p_content_type
  )
  SELECT s.content_id, s.expected_value::numeric, s.sampled_value::numeric, s.pulls
  FROM sampled s
  ORDER BY s.sampled_value DESC
  LIMIT p_top_k;
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public;

-- Update arm with observed reward
CREATE OR REPLACE FUNCTION public.update_mab_reward(
  p_user_id uuid,
  p_content_type text,
  p_content_id text,
  p_reward numeric  -- 0..1 (1 = full success)
) RETURNS jsonb AS $$
DECLARE
  v_arm_id uuid;
BEGIN
  IF p_reward < 0 OR p_reward > 1 THEN
    RETURN jsonb_build_object('success', false, 'error', 'reward_out_of_range');
  END IF;

  INSERT INTO public.learning_path_arms (user_id, content_type, content_id, alpha, beta, pulls, rewards, last_pulled_at)
  VALUES (p_user_id, p_content_type, p_content_id, 1 + p_reward, 1 + (1 - p_reward), 1, p_reward, now())
  ON CONFLICT (user_id, content_type, content_id) DO UPDATE SET
    alpha = learning_path_arms.alpha + p_reward,
    beta = learning_path_arms.beta + (1 - p_reward),
    pulls = learning_path_arms.pulls + 1,
    rewards = learning_path_arms.rewards + p_reward,
    last_pulled_at = now()
  RETURNING id INTO v_arm_id;

  INSERT INTO public.learning_path_pulls (arm_id, user_id, sampled_value, reward, reward_observed_at)
  VALUES (v_arm_id, p_user_id, p_reward, p_reward, now());

  RETURN jsonb_build_object('success', true, 'arm_id', v_arm_id);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- ============================================================
-- SPRINT 14 — B2G INVOICING & CONTRACTS
-- ============================================================

CREATE TABLE IF NOT EXISTS public.contracts_b2g (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id text NOT NULL,
  contract_number text NOT NULL UNIQUE,
  pncp_id text,                          -- Portal Nacional de Contratações Públicas
  edital_url text,
  contracting_body text NOT NULL,        -- ex: "Secretaria de Educação do DF"
  modality text NOT NULL CHECK (modality IN ('pregao','dispensa','inexigibilidade','adesao_ata','convenio')),
  total_value_cents bigint NOT NULL,
  signed_at date NOT NULL,
  starts_at date NOT NULL,
  ends_at date NOT NULL,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('draft','active','suspended','completed','terminated')),
  fiscal_responsible jsonb,              -- {name, cpf, role}
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.fiscal_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  contract_id uuid REFERENCES public.contracts_b2g(id) ON DELETE SET NULL,
  school_id text NOT NULL,
  document_type text NOT NULL CHECK (document_type IN ('nfe','nfse','nfce','recibo')),
  document_number text NOT NULL,
  issuer_cnpj text NOT NULL,
  receiver_cnpj text NOT NULL,
  total_value_cents bigint NOT NULL,
  issued_at timestamptz NOT NULL DEFAULT now(),
  xml_url text,
  pdf_url text,
  status text NOT NULL DEFAULT 'issued' CHECK (status IN ('issued','cancelled','rejected')),
  metadata jsonb DEFAULT '{}'::jsonb
);

CREATE INDEX IF NOT EXISTS idx_contracts_school ON public.contracts_b2g(school_id, status);
CREATE INDEX IF NOT EXISTS idx_fiscal_docs_contract ON public.fiscal_documents(contract_id);

ALTER TABLE public.contracts_b2g ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fiscal_documents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "admins_manage_contracts" ON public.contracts_b2g FOR ALL
  USING (public.is_admin(auth.uid()))
  WITH CHECK (public.is_admin(auth.uid()));

CREATE POLICY "managers_view_school_contracts" ON public.contracts_b2g FOR SELECT
  USING (public.has_role(auth.uid(),'gestor_escolar') AND school_id = public.get_user_school_id(auth.uid()));

CREATE POLICY "admins_manage_fiscal" ON public.fiscal_documents FOR ALL
  USING (public.is_admin(auth.uid()))
  WITH CHECK (public.is_admin(auth.uid()));

CREATE POLICY "managers_view_school_fiscal" ON public.fiscal_documents FOR SELECT
  USING (public.has_role(auth.uid(),'gestor_escolar') AND school_id = public.get_user_school_id(auth.uid()));

CREATE TRIGGER trg_contracts_updated BEFORE UPDATE ON public.contracts_b2g
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ============================================================
-- SPRINT 15 — STORIES & REELS (TTL 24h)
-- ============================================================

CREATE TABLE IF NOT EXISTS public.stories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  school_id text,
  media_type text NOT NULL CHECK (media_type IN ('image','video','text')),
  media_url text,
  caption text,
  background_color text,                  -- for text stories
  duration_ms integer DEFAULT 5000,
  views_count integer NOT NULL DEFAULT 0,
  reactions_count integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL DEFAULT (now() + interval '24 hours'),
  is_archived boolean NOT NULL DEFAULT false
);

CREATE INDEX IF NOT EXISTS idx_stories_school_active ON public.stories(school_id, expires_at)
  WHERE is_archived = false;
CREATE INDEX IF NOT EXISTS idx_stories_user ON public.stories(user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS public.story_reactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  story_id uuid NOT NULL REFERENCES public.stories(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  reaction_type text NOT NULL CHECK (reaction_type IN ('heart','clap','star','flower','energy')),
  xp_awarded integer NOT NULL DEFAULT 2,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(story_id, user_id, reaction_type)
);

CREATE TABLE IF NOT EXISTS public.story_views (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  story_id uuid NOT NULL REFERENCES public.stories(id) ON DELETE CASCADE,
  viewer_id uuid NOT NULL,
  viewed_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(story_id, viewer_id)
);

ALTER TABLE public.stories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.story_reactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.story_views ENABLE ROW LEVEL SECURITY;

CREATE POLICY "users_view_school_stories" ON public.stories FOR SELECT
  USING (
    is_archived = false
    AND expires_at > now()
    AND (
      school_id IS NULL
      OR school_id = public.get_user_school_id(auth.uid())
      OR public.is_admin(auth.uid())
    )
  );
CREATE POLICY "users_create_own_stories" ON public.stories FOR INSERT
  WITH CHECK (auth.uid() = user_id);
CREATE POLICY "users_update_own_stories" ON public.stories FOR UPDATE
  USING (auth.uid() = user_id);
CREATE POLICY "users_delete_own_stories" ON public.stories FOR DELETE
  USING (auth.uid() = user_id OR public.is_admin(auth.uid()));

CREATE POLICY "users_view_reactions" ON public.story_reactions FOR SELECT USING (true);
CREATE POLICY "users_create_reactions" ON public.story_reactions FOR INSERT
  WITH CHECK (auth.uid() = user_id);
CREATE POLICY "users_delete_own_reactions" ON public.story_reactions FOR DELETE
  USING (auth.uid() = user_id);

CREATE POLICY "users_view_own_views" ON public.story_views FOR SELECT
  USING (auth.uid() = viewer_id OR EXISTS (
    SELECT 1 FROM public.stories s WHERE s.id = story_id AND s.user_id = auth.uid()
  ));
CREATE POLICY "users_log_views" ON public.story_views FOR INSERT
  WITH CHECK (auth.uid() = viewer_id);

-- Trigger: increment counters
CREATE OR REPLACE FUNCTION public.handle_story_reaction()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  UPDATE public.stories SET reactions_count = reactions_count + 1 WHERE id = NEW.story_id;
  -- Award XP to story author
  UPDATE public.gamification_stats
  SET xp = xp + NEW.xp_awarded, updated_at = now()
  WHERE user_id = (SELECT user_id FROM public.stories WHERE id = NEW.story_id);
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_story_reaction AFTER INSERT ON public.story_reactions
  FOR EACH ROW EXECUTE FUNCTION public.handle_story_reaction();

CREATE OR REPLACE FUNCTION public.handle_story_view()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  UPDATE public.stories SET views_count = views_count + 1 WHERE id = NEW.story_id;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_story_view AFTER INSERT ON public.story_views
  FOR EACH ROW EXECUTE FUNCTION public.handle_story_view();

-- Cleanup function (called by cron)
CREATE OR REPLACE FUNCTION public.cleanup_expired_stories()
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_count integer;
BEGIN
  UPDATE public.stories SET is_archived = true
  WHERE expires_at < now() AND is_archived = false;
  GET DIAGNOSTICS v_count = ROW_COUNT;
  RETURN jsonb_build_object('archived', v_count, 'at', now());
END;
$$;
