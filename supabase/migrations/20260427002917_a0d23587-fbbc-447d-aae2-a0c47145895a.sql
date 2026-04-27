
-- ============================================
-- SPRINT 3: Realtime Presence em Missões Coletivas
-- ============================================
CREATE TABLE IF NOT EXISTS public.mission_presence (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  mission_id uuid NOT NULL REFERENCES public.collective_missions(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  team_id uuid NOT NULL REFERENCES public.class_teams(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'viewing' CHECK (status IN ('viewing','contributing','idle')),
  last_seen timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(mission_id, user_id)
);
CREATE INDEX IF NOT EXISTS idx_mission_presence_mission ON public.mission_presence(mission_id, last_seen DESC);
CREATE INDEX IF NOT EXISTS idx_mission_presence_team ON public.mission_presence(team_id);
ALTER TABLE public.mission_presence ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Team members view presence" ON public.mission_presence FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.class_team_members ctm WHERE ctm.team_id = mission_presence.team_id AND ctm.user_id = auth.uid()));
CREATE POLICY "Users insert own presence" ON public.mission_presence FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users update own presence" ON public.mission_presence FOR UPDATE TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users delete own presence" ON public.mission_presence FOR DELETE TO authenticated USING (auth.uid() = user_id);

ALTER PUBLICATION supabase_realtime ADD TABLE public.mission_presence;
ALTER TABLE public.mission_presence REPLICA IDENTITY FULL;

CREATE OR REPLACE FUNCTION public.heartbeat_mission_presence(p_mission_id uuid, p_status text DEFAULT 'viewing')
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_team_id uuid;
BEGIN
  SELECT team_id INTO v_team_id FROM public.collective_missions WHERE id = p_mission_id;
  IF v_team_id IS NULL THEN RAISE EXCEPTION 'Mission not found'; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.class_team_members WHERE team_id = v_team_id AND user_id = auth.uid()) THEN
    RAISE EXCEPTION 'Not a member of this team';
  END IF;
  INSERT INTO public.mission_presence (mission_id, user_id, team_id, status, last_seen)
  VALUES (p_mission_id, auth.uid(), v_team_id, p_status, now())
  ON CONFLICT (mission_id, user_id) DO UPDATE SET status = EXCLUDED.status, last_seen = now();
END;
$$;

-- ============================================
-- SPRINT 4: RAG sobre Evidências (pgvector)
-- ============================================
CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE IF NOT EXISTS public.evidence_embeddings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  evidence_id uuid NOT NULL REFERENCES public.evidence_items(id) ON DELETE CASCADE,
  content_excerpt text NOT NULL,
  embedding vector(768),
  model_version text NOT NULL DEFAULT 'gemini-embedding-001',
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(evidence_id, model_version)
);
CREATE INDEX IF NOT EXISTS idx_evidence_embeddings_vector ON public.evidence_embeddings 
  USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);
ALTER TABLE public.evidence_embeddings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated read embeddings" ON public.evidence_embeddings FOR SELECT TO authenticated USING (true);

CREATE OR REPLACE FUNCTION public.search_evidence_semantic(
  query_embedding vector(768), match_threshold float DEFAULT 0.75, match_count int DEFAULT 5
) RETURNS TABLE (evidence_id uuid, excerpt text, similarity float)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT ee.evidence_id, ee.content_excerpt, 1 - (ee.embedding <=> query_embedding) AS similarity
  FROM public.evidence_embeddings ee
  JOIN public.evidence_items ei ON ei.id = ee.evidence_id
  WHERE ei.status = 'approved' AND 1 - (ee.embedding <=> query_embedding) > match_threshold
  ORDER BY ee.embedding <=> query_embedding LIMIT match_count;
$$;

-- ============================================
-- SPRINT 5: Public REST API + API Keys
-- ============================================
CREATE TABLE IF NOT EXISTS public.api_keys (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id uuid NOT NULL,
  created_by uuid NOT NULL,
  name text NOT NULL,
  key_hash text NOT NULL UNIQUE,
  key_prefix text NOT NULL,
  scopes jsonb NOT NULL DEFAULT '["read:metrics"]'::jsonb,
  rate_limit_per_minute int NOT NULL DEFAULT 60,
  last_used_at timestamptz, expires_at timestamptz, revoked_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_api_keys_school ON public.api_keys(school_id) WHERE revoked_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_api_keys_hash ON public.api_keys(key_hash) WHERE revoked_at IS NULL;

CREATE TABLE IF NOT EXISTS public.api_usage_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  api_key_id uuid NOT NULL REFERENCES public.api_keys(id) ON DELETE CASCADE,
  endpoint text NOT NULL, method text NOT NULL, status_code int NOT NULL,
  response_time_ms int, ip_hash text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_api_usage_key_time ON public.api_usage_log(api_key_id, created_at DESC);

ALTER TABLE public.api_keys ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.api_usage_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Network admins manage api keys" ON public.api_keys FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin_rede'::app_role) OR auth.uid() = created_by);
CREATE POLICY "Owners view api usage" ON public.api_usage_log FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.api_keys WHERE api_keys.id = api_usage_log.api_key_id AND api_keys.created_by = auth.uid()));

CREATE OR REPLACE FUNCTION public.validate_api_key(p_key_hash text, p_endpoint text)
RETURNS TABLE(api_key_id uuid, school_id uuid, scopes jsonb, rate_limit_ok boolean)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_key_id uuid; v_school_id uuid; v_scopes jsonb; v_limit int; v_recent int;
BEGIN
  SELECT k.id, k.school_id, k.scopes, k.rate_limit_per_minute INTO v_key_id, v_school_id, v_scopes, v_limit
  FROM public.api_keys k
  WHERE k.key_hash = p_key_hash AND k.revoked_at IS NULL AND (k.expires_at IS NULL OR k.expires_at > now());
  IF v_key_id IS NULL THEN RETURN; END IF;
  SELECT count(*) INTO v_recent FROM public.api_usage_log
  WHERE api_usage_log.api_key_id = v_key_id AND created_at > now() - interval '1 minute';
  UPDATE public.api_keys SET last_used_at = now() WHERE id = v_key_id;
  RETURN QUERY SELECT v_key_id, v_school_id, v_scopes, (v_recent < v_limit);
END;
$$;

-- ============================================
-- SPRINT 6: Inter-School Tournaments
-- ============================================
CREATE TABLE IF NOT EXISTS public.tournaments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL, description text,
  format text NOT NULL DEFAULT 'single_elimination' CHECK (format IN ('single_elimination','round_robin','swiss')),
  starts_at timestamptz NOT NULL, ends_at timestamptz NOT NULL,
  registration_closes_at timestamptz NOT NULL, max_participants int NOT NULL DEFAULT 32,
  status text NOT NULL DEFAULT 'upcoming' CHECK (status IN ('upcoming','registration','active','completed','cancelled')),
  prize_pool jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_by uuid NOT NULL, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.tournament_participants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tournament_id uuid NOT NULL REFERENCES public.tournaments(id) ON DELETE CASCADE,
  school_id uuid NOT NULL,
  team_id uuid REFERENCES public.class_teams(id) ON DELETE CASCADE,
  registered_at timestamptz NOT NULL DEFAULT now(), seed int,
  UNIQUE(tournament_id, school_id)
);
CREATE TABLE IF NOT EXISTS public.tournament_brackets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tournament_id uuid NOT NULL REFERENCES public.tournaments(id) ON DELETE CASCADE,
  round int NOT NULL, match_number int NOT NULL,
  participant_a uuid REFERENCES public.tournament_participants(id),
  participant_b uuid REFERENCES public.tournament_participants(id),
  winner_id uuid REFERENCES public.tournament_participants(id),
  score_a int DEFAULT 0, score_b int DEFAULT 0,
  scheduled_at timestamptz, completed_at timestamptz,
  UNIQUE(tournament_id, round, match_number)
);
CREATE TABLE IF NOT EXISTS public.tournament_results (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tournament_id uuid NOT NULL REFERENCES public.tournaments(id) ON DELETE CASCADE,
  participant_id uuid NOT NULL REFERENCES public.tournament_participants(id) ON DELETE CASCADE,
  final_rank int NOT NULL, total_xp_earned int NOT NULL DEFAULT 0,
  badges_earned text[] DEFAULT ARRAY[]::text[],
  awarded_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_tournaments_status ON public.tournaments(status, starts_at);
CREATE INDEX IF NOT EXISTS idx_tournament_brackets_round ON public.tournament_brackets(tournament_id, round);

ALTER TABLE public.tournaments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tournament_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tournament_brackets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tournament_results ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Read tournaments" ON public.tournaments FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins manage tournaments" ON public.tournaments FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin_rede'::app_role));
CREATE POLICY "Read participants" ON public.tournament_participants FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins manage participants" ON public.tournament_participants FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin_rede'::app_role));
CREATE POLICY "Read brackets" ON public.tournament_brackets FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins manage brackets" ON public.tournament_brackets FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin_rede'::app_role));
CREATE POLICY "Read results" ON public.tournament_results FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins write results" ON public.tournament_results FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin_rede'::app_role));

ALTER PUBLICATION supabase_realtime ADD TABLE public.tournament_brackets;

-- ============================================
-- SPRINT 7: Sentiment Analysis em Check-ins
-- ============================================
ALTER TABLE public.check_ins
  ADD COLUMN IF NOT EXISTS sentiment_score numeric(4,3) CHECK (sentiment_score BETWEEN -1 AND 1),
  ADD COLUMN IF NOT EXISTS emotion_primary text,
  ADD COLUMN IF NOT EXISTS sentiment_analyzed_at timestamptz;

CREATE TABLE IF NOT EXISTS public.sentiment_analysis_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  check_in_id uuid NOT NULL REFERENCES public.check_ins(id) ON DELETE CASCADE,
  user_id uuid NOT NULL, raw_text text,
  sentiment_score numeric(4,3), emotion_primary text,
  emotion_distribution jsonb,
  model_used text NOT NULL DEFAULT 'gemini-2.5-flash',
  processed_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_sentiment_user ON public.sentiment_analysis_log(user_id, processed_at DESC);
ALTER TABLE public.sentiment_analysis_log ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users view own sentiment" ON public.sentiment_analysis_log FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin_rede'::app_role));

-- ============================================
-- SPRINT 8: SAML SSO + Auto-provisioning
-- ============================================
CREATE TABLE IF NOT EXISTS public.saml_configurations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id uuid NOT NULL UNIQUE,
  provider text NOT NULL CHECK (provider IN ('okta','entra_id','google_workspace','custom')),
  entity_id text NOT NULL, sso_url text NOT NULL, certificate text NOT NULL,
  attribute_mapping jsonb NOT NULL DEFAULT '{}'::jsonb,
  enabled boolean NOT NULL DEFAULT false,
  created_by uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.domain_provisioning (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email_domain text NOT NULL UNIQUE,
  school_id uuid NOT NULL,
  default_role text NOT NULL DEFAULT 'student',
  auto_create_user boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_domain_provisioning_domain ON public.domain_provisioning(email_domain);

ALTER TABLE public.saml_configurations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.domain_provisioning ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage SAML" ON public.saml_configurations FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin_rede'::app_role));
CREATE POLICY "Admins manage domain provisioning" ON public.domain_provisioning FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin_rede'::app_role));

-- ============================================
-- SPRINT 9: UGC — Práticas Remixadas
-- ============================================
CREATE TABLE IF NOT EXISTS public.practice_remixes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  original_practice_id text NOT NULL,
  parent_remix_id uuid REFERENCES public.practice_remixes(id) ON DELETE SET NULL,
  author_id uuid NOT NULL, school_id uuid,
  title text NOT NULL, description text NOT NULL,
  steps jsonb NOT NULL DEFAULT '[]'::jsonb,
  duration_minutes int, tags text[] DEFAULT ARRAY[]::text[],
  moderation_status text NOT NULL DEFAULT 'pending' CHECK (moderation_status IN ('pending','approved','rejected','flagged')),
  moderation_notes text, moderated_by uuid, moderated_at timestamptz,
  ai_safety_score numeric(3,2),
  likes_count int NOT NULL DEFAULT 0, forks_count int NOT NULL DEFAULT 0,
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.practice_likes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  remix_id uuid NOT NULL REFERENCES public.practice_remixes(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(remix_id, user_id)
);
CREATE INDEX IF NOT EXISTS idx_remixes_status ON public.practice_remixes(moderation_status, published_at DESC);
CREATE INDEX IF NOT EXISTS idx_remixes_author ON public.practice_remixes(author_id);

ALTER TABLE public.practice_remixes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.practice_likes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Read approved remixes" ON public.practice_remixes FOR SELECT TO authenticated
  USING (moderation_status = 'approved' OR auth.uid() = author_id OR public.has_role(auth.uid(), 'admin_rede'::app_role));
CREATE POLICY "Authors create remixes" ON public.practice_remixes FOR INSERT TO authenticated WITH CHECK (auth.uid() = author_id);
CREATE POLICY "Authors update own remixes" ON public.practice_remixes FOR UPDATE TO authenticated
  USING (auth.uid() = author_id OR public.has_role(auth.uid(), 'admin_rede'::app_role));
CREATE POLICY "Authors delete own remixes" ON public.practice_remixes FOR DELETE TO authenticated
  USING (auth.uid() = author_id OR public.has_role(auth.uid(), 'admin_rede'::app_role));

CREATE POLICY "Read likes" ON public.practice_likes FOR SELECT TO authenticated USING (true);
CREATE POLICY "Users like" ON public.practice_likes FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users unlike" ON public.practice_likes FOR DELETE TO authenticated USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.update_remix_likes_count()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE public.practice_remixes SET likes_count = likes_count + 1 WHERE id = NEW.remix_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE public.practice_remixes SET likes_count = GREATEST(0, likes_count - 1) WHERE id = OLD.remix_id;
  END IF;
  RETURN COALESCE(NEW, OLD);
END;
$$;

DROP TRIGGER IF EXISTS trg_practice_likes_count ON public.practice_likes;
CREATE TRIGGER trg_practice_likes_count
AFTER INSERT OR DELETE ON public.practice_likes
FOR EACH ROW EXECUTE FUNCTION public.update_remix_likes_count();
