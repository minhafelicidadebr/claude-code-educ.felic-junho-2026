-- ═══════════════════════════════════════════════════════════════════
-- Plano Master Plus, Onda 5 · 5C — Ledger de webhooks de pagamento
--
-- mp-webhook (Onda anterior ao Plano Master Plus) já faz a parte mais
-- difícil corretamente: valida assinatura HMAC (fail-closed sem
-- secret), NUNCA confia no status do payload — sempre busca o pagamento
-- de verdade na API do Mercado Pago antes de decidir. O que falta é
-- rastro persistente: hoje, se o mesmo evento chegar 2x, ou a função
-- falhar no meio, não há registro nenhum pra investigar depois.
--
-- Chave de deduplicação: (provider, event_ref, event_status) — não só
-- (provider, event_ref), porque o MESMO pagamento pode legitimamente
-- passar por vários status (pending → approved) e cada um é um evento
-- de negócio distinto que merece linha própria; repetir o MESMO status
-- pro MESMO pagamento é que é replay/duplicata.
-- ═══════════════════════════════════════════════════════════════════

CREATE TABLE public.payment_webhook_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  provider text NOT NULL,
  event_ref text NOT NULL,
  event_status text NOT NULL,
  external_reference text,
  payload_hash text,
  received_at timestamptz NOT NULL DEFAULT now(),
  processed_at timestamptz,
  result text NOT NULL DEFAULT 'processing' CHECK (result IN ('processing', 'processed', 'error', 'ignored', 'rejected')),
  error text,
  attempt_count integer NOT NULL DEFAULT 1,
  UNIQUE (provider, event_ref, event_status)
);
ALTER TABLE public.payment_webhook_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins leem webhook ledger" ON public.payment_webhook_events
  FOR SELECT TO authenticated USING (public.is_admin(auth.uid()));
-- Sem policy de escrita: só a edge function (service_role, contorna
-- RLS por definição) grava. GRANT explícito mantido por clareza, mesma
-- convenção de radar_rate_limits/ai_public_rate_limits no repo.
GRANT ALL ON public.payment_webhook_events TO service_role;

CREATE INDEX IF NOT EXISTS idx_payment_webhook_events_ref ON public.payment_webhook_events(event_ref, received_at DESC);
