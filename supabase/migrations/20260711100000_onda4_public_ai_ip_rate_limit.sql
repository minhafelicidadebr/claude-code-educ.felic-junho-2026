-- ═══════════════════════════════════════════════════════════════════
-- ONDA 4 (fim) · Rate-limit por IP para IA pública (visitante anônimo)
-- ───────────────────────────────────────────────────────────────────
-- alegria-landing-chat é o widget de conversão da landing — funciona
-- sem login por design, então o wrapper de usuário autenticado
-- (_shared/ai-guard.ts) não se aplica. Mesmo padrão já usado em
-- radar-submit (sha256(namespace:ip), tabela dedicada, janela de 1h),
-- generalizado aqui para qualquer function pública de IA futura.
-- ═══════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS public.ai_public_rate_limits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  namespace text NOT NULL,
  ip_hash text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_ai_public_rate_limits_lookup
  ON public.ai_public_rate_limits (namespace, ip_hash, created_at DESC);

ALTER TABLE public.ai_public_rate_limits ENABLE ROW LEVEL SECURITY;
-- Nenhuma policy: só a edge function (service_role) acessa, igual radar_rate_limits.
GRANT ALL ON public.ai_public_rate_limits TO service_role;

-- Limpeza best-effort para não crescer indefinidamente (mantém 48h).
CREATE OR REPLACE FUNCTION public.cleanup_old_public_rate_limits()
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
BEGIN
  DELETE FROM public.ai_public_rate_limits WHERE created_at < now() - interval '48 hours';
END $$;
REVOKE ALL ON FUNCTION public.cleanup_old_public_rate_limits() FROM PUBLIC;

INSERT INTO supabase_migrations.schema_migrations (version, name)
VALUES ('20260711100000', 'onda4_public_ai_ip_rate_limit')
ON CONFLICT (version) DO NOTHING;

-- ── Verificação (staging) ───────────────────────────────────────────
-- 1. SELECT * FROM ai_public_rate_limits LIMIT 1; (como service_role) → ok, mesmo vazia.
-- 2. Como anon direto via PostgREST: SELECT * FROM ai_public_rate_limits; → 0 linhas (RLS sem policy).
