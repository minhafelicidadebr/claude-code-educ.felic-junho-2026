-- ============= Bloco E: credencial pública verificável =============
-- public_consent: o titular (ou responsável, se menor) optou por tornar
-- esta credencial específica visível em /c/{id}. Default false — nunca
-- pública sem escolha explícita.
ALTER TABLE public.verifiable_credentials
  ADD COLUMN IF NOT EXISTS public_consent boolean NOT NULL DEFAULT false;

-- ACHADO DE SEGURANÇA (corrigido aqui, não só documentado): a policy
-- "public_read_active_credentials_by_share_id" (migration
-- 20260427004404) libera SELECT para QUALQUER credencial ativa com
-- public_share_id preenchido — e issue-credential preenche
-- public_share_id em TODA emissão, sem nenhum passo de consentimento.
-- Ou seja: toda credencial já emitida (inclusive de estudantes menores)
-- está publicamente legível por qualquer um que tenha/adivinhe o UUID,
-- sem opt-in algum. Fecha isso exigindo public_consent = true também
-- nesta policy antiga, não só na RPC nova — a RPC sozinha não protegeria
-- contra alguém consultando a tabela diretamente via PostgREST.
DROP POLICY IF EXISTS "public_read_active_credentials_by_share_id" ON public.verifiable_credentials;
CREATE POLICY "public_read_active_credentials_by_share_id" ON public.verifiable_credentials
  FOR SELECT USING (status = 'active' AND public_share_id IS NOT NULL AND public_consent = true);

-- Titular consente/revoga a exposição pública da PRÓPRIA credencial.
-- Não há como restringir a coluna via RLS puro (exigiria trigger); a
-- mutação do app (useVerifiableCredentials) só envia { public_consent }
-- neste update, nunca outros campos.
DROP POLICY IF EXISTS "subjects_update_own_public_consent" ON public.verifiable_credentials;
CREATE POLICY "subjects_update_own_public_consent" ON public.verifiable_credentials
  FOR UPDATE USING (auth.uid() = subject_user_id) WITH CHECK (auth.uid() = subject_user_id);

-- ============= get_public_credential =============
-- RPC pública (SECURITY DEFINER) para a página /c/{id} e o verificador
-- /verificar. Retorna EXCLUSIVAMENTE a whitelist abaixo — nunca e-mail,
-- org_id interno, proof_jwt completo ou qualquer outro campo.
--
-- Regra de menor de idade (Bloco E §4.2): o nome só sai completo se
-- existir um evento de consentimento explícito
-- (lgpd_consent_events.consent_type = 'credential_public_share',
-- granted = true) registrado para o titular E ele não for menor. Menor
-- SEMPRE recebe nome abreviado, mesmo com consentimento do responsável
-- — a credencial pública nunca expõe o nome completo de uma criança.
-- Sem qualquer registro de consentimento, o padrão seguro é o nome
-- abreviado (nunca assumir "pode expor" por ausência de dado).
CREATE OR REPLACE FUNCTION public.get_public_credential(p_credential_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_cred RECORD;
  v_consent RECORD;
  v_subject_name text;
  v_display_name text;
  v_school_name text;
BEGIN
  SELECT
    id, achievement_id, achievement_name, achievement_description,
    achievement_criteria, credential_type, issuer_name, issued_at,
    expires_at, status, public_consent, subject_user_id, school_id
  INTO v_cred
  FROM public.verifiable_credentials
  WHERE id = p_credential_id;

  IF NOT FOUND OR NOT v_cred.public_consent THEN
    RETURN jsonb_build_object('found', false);
  END IF;

  SELECT is_minor, granted INTO v_consent
  FROM public.lgpd_consent_events
  WHERE user_id = v_cred.subject_user_id
    AND consent_type = 'credential_public_share'
  ORDER BY created_at DESC
  LIMIT 1;

  SELECT name INTO v_subject_name FROM public.profiles WHERE user_id = v_cred.subject_user_id;

  -- Nome completo só com consentimento explícito registrado E não-menor.
  -- Qualquer outra combinação (sem registro, menor, ou consentimento
  -- negado) usa o nome abreviado.
  IF v_consent.granted IS TRUE AND v_consent.is_minor IS FALSE THEN
    v_display_name := v_subject_name;
  ELSIF v_subject_name IS NOT NULL THEN
    v_display_name := split_part(v_subject_name, ' ', 1) || ' ' || left(NULLIF(split_part(v_subject_name, ' ', 2), ''), 1) || '.';
  ELSE
    v_display_name := 'Titular da credencial';
  END IF;

  SELECT node_name INTO v_school_name FROM public.school_nodes WHERE school_id = v_cred.school_id;

  RETURN jsonb_build_object(
    'found', true,
    'id', v_cred.id,
    'subject_display_name', v_display_name,
    'achievement_id', v_cred.achievement_id,
    'achievement_name', v_cred.achievement_name,
    'achievement_description', v_cred.achievement_description,
    'achievement_criteria', v_cred.achievement_criteria,
    'credential_type', v_cred.credential_type,
    'issuer_name', v_cred.issuer_name,
    'issued_at', v_cred.issued_at,
    'expires_at', v_cred.expires_at,
    'status', v_cred.status,
    'school_name', v_school_name
  );
END;
$$;

-- Qualquer visitante (anon ou authenticated) pode chamar — a função em
-- si já filtra por public_consent e nunca vaza campo fora da whitelist.
GRANT EXECUTE ON FUNCTION public.get_public_credential(uuid) TO anon, authenticated;

-- ============= credential_public_views (instrumentação do loop viral) =============
CREATE TABLE public.credential_public_views (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  credential_id UUID NOT NULL REFERENCES public.verifiable_credentials(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL CHECK (event_type IN ('view', 'share_linkedin', 'pdf_download', 'verify')),
  utm JSONB NOT NULL DEFAULT '{}'::jsonb
);
GRANT INSERT ON public.credential_public_views TO anon;
GRANT SELECT, INSERT ON public.credential_public_views TO authenticated;
GRANT ALL ON public.credential_public_views TO service_role;
ALTER TABLE public.credential_public_views ENABLE ROW LEVEL SECURITY;

CREATE POLICY "credential_public_views_anon_insert" ON public.credential_public_views
  FOR INSERT TO anon WITH CHECK (true);
CREATE POLICY "credential_public_views_auth_insert" ON public.credential_public_views
  FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "credential_public_views_admin_select" ON public.credential_public_views
  FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin_rede'::app_role));

CREATE INDEX idx_credential_public_views_cred ON public.credential_public_views (credential_id, created_at DESC);
