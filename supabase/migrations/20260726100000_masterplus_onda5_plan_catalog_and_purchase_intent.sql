-- ═══════════════════════════════════════════════════════════════════
-- Plano Master Plus, Onda 5 · 5A — Catálogo canônico de planos +
-- purchase intent imutável (fonte única de preço/seats)
--
-- Achado na revisão direcionada pré-Onda 5: o preço/seats de cada plano
-- vive hoje em 3 lugares que já divergem entre si:
--   1. supabase/functions/mp-create-preference/index.ts — PLAN_CATALOG
--      hardcoded (min_seats: starter 50, pro 150, rede 1000)
--   2. src/lib/pricing-data.ts — cópia manual pro client (mesmos números
--      hoje, mas nada garante que continuem sincronizados)
--   3. supabase/migrations/20260522011411 — activate_subscription_from_mp
--      usa v_seats := CASE plan WHEN 'free' THEN 25 ... ELSE 50 END,
--      e get_school_seat_usage (20260522012010) usa OUTRO CASE com
--      OUTROS números (free 25/starter 150/pro 600/rede 5000) — nenhum
--      dos dois lê subscriptions.seats_included, que é a coluna que
--      deveria ser a fonte real do que foi provisionado.
--
-- Esta migration cria o catálogo versionado (nunca editado, só nova
-- versão) com os números REAIS já cobrados hoje (copiados de
-- pricing-data.ts, que é o que o cliente vê) e uma RPC que recalcula o
-- preço server-side. mp-create-preference passa a chamá-la em vez de
-- ter sua própria cópia. O fix da divergência de seats (§ get_school_
-- seat_usage / activate_subscription_from_mp) fica pros migrations de
-- 5B/5D, que dependem de purchase_intents já carregar seats_quantity —
-- por isso essa coluna nasce aqui.
-- ═══════════════════════════════════════════════════════════════════

CREATE TABLE public.plan_catalog_versions (
  plan public.subscription_plan NOT NULL,
  version integer NOT NULL,
  name text NOT NULL,
  price_per_student_cents integer NOT NULL DEFAULT 0,
  price_per_staff_cents integer NOT NULL DEFAULT 0,
  min_seats integer NOT NULL DEFAULT 1,
  seats_included_default integer NOT NULL DEFAULT 50,
  trial_days integer NOT NULL DEFAULT 30,
  currency text NOT NULL DEFAULT 'BRL',
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'deprecated')),
  effective_from timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (plan, version)
);
ALTER TABLE public.plan_catalog_versions ENABLE ROW LEVEL SECURITY;

-- Preço é informação pública (aparece em /contratar antes do login).
CREATE POLICY "Qualquer um le o catalogo" ON public.plan_catalog_versions
  FOR SELECT TO anon, authenticated USING (true);
-- Sem policy de escrita: só migration/service_role altera. Mudar preço
-- é sempre uma NOVA versão (nunca UPDATE numa linha existente — histórico
-- de cotações antigas precisa continuar reproduzível).

-- Seed — números atuais de src/lib/pricing-data.ts / mp-create-preference
-- (mantidos idênticos nesta migration; nenhuma mudança de preço real).
INSERT INTO public.plan_catalog_versions
  (plan, version, name, price_per_student_cents, price_per_staff_cents, min_seats, seats_included_default, trial_days, currency, status)
VALUES
  ('free',    1, 'Semente',  0,    0,    1,    50,   30, 'BRL', 'active'),
  ('starter', 1, 'Broto',    900,  1900, 50,   100,  30, 'BRL', 'active'),
  ('pro',     1, 'Floresta', 1400, 2400, 150,  600,  30, 'BRL', 'active'),
  ('rede',    1, 'Bosque',   1100, 2100, 1000, 2000, 14, 'BRL', 'active');
-- 'enterprise' não entra: hoje é só contrato assistido manual (não tem
-- preço de catálogo nem checkout self-service) — REVIEW_REQUIRED se um
-- dia precisar de catálogo próprio, não inventado aqui.

-- ── compute_purchase_quote — único lugar que calcula preço ──────────
-- STABLE + SECURITY DEFINER só para poder ler o catálogo sem exigir
-- policy de escrita alguma; não muta nada. Chamável por anon (checkout
-- é pré-cadastro) e authenticated.
CREATE OR REPLACE FUNCTION public.compute_purchase_quote(
  p_plan public.subscription_plan,
  p_students integer,
  p_staff integer
) RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_cat record;
  v_students integer := GREATEST(0, LEAST(50000, COALESCE(p_students, 0)));
  v_staff integer := GREATEST(0, LEAST(5000, COALESCE(p_staff, 0)));
  v_total_seats integer;
  v_raw_cents numeric;
  v_discount numeric;
  v_final_cents integer;
BEGIN
  SELECT * INTO v_cat FROM public.plan_catalog_versions
    WHERE plan = p_plan AND status = 'active'
    ORDER BY version DESC LIMIT 1;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'error', 'plan_not_found_or_inactive');
  END IF;

  v_total_seats := v_students + v_staff;
  IF v_total_seats < v_cat.min_seats THEN
    RETURN jsonb_build_object('ok', false, 'error', 'below_min_seats',
      'min_seats', v_cat.min_seats, 'requested', v_total_seats);
  END IF;

  v_raw_cents := v_students * v_cat.price_per_student_cents + v_staff * v_cat.price_per_staff_cents;
  -- Mesma fórmula de src/lib/pricing-data.ts:volumeDiscount — 0% até 50
  -- seats, log10 progressivo, teto 40%.
  v_discount := CASE WHEN v_total_seats <= 50 THEN 0
    ELSE LEAST(0.4, 0.1 * log(v_total_seats::numeric / 50)) END;
  v_final_cents := ROUND(v_raw_cents * (1 - v_discount));

  RETURN jsonb_build_object(
    'ok', true, 'plan', p_plan, 'catalog_version', v_cat.version,
    'students', v_students, 'staff', v_staff, 'total_seats', v_total_seats,
    'price_cents', v_final_cents, 'price_brl', ROUND(v_final_cents / 100.0, 2),
    'currency', v_cat.currency, 'discount_pct', ROUND(v_discount * 100, 1),
    'title', v_cat.name || ' (' || v_total_seats || ' usuários)'
  );
END; $$;
GRANT EXECUTE ON FUNCTION public.compute_purchase_quote(public.subscription_plan, integer, integer) TO anon, authenticated;

-- ── purchase_intents — snapshot completo, nunca mais só amount_brl ──
-- Aditivo, nullable (linhas antigas continuam válidas sem esses campos).
ALTER TABLE public.purchase_intents
  ADD COLUMN IF NOT EXISTS catalog_version integer,
  ADD COLUMN IF NOT EXISTS students integer,
  ADD COLUMN IF NOT EXISTS staff integer,
  ADD COLUMN IF NOT EXISTS seats_quantity integer,
  ADD COLUMN IF NOT EXISTS idempotency_key text;

-- Idempotência contra double-submit do cliente (retry de rede, duplo
-- clique): mesma idempotency_key nunca cria uma segunda intent. Índice
-- parcial — intents antigas (idempotency_key NULL) não são afetadas.
CREATE UNIQUE INDEX IF NOT EXISTS idx_purchase_intents_idempotency
  ON public.purchase_intents(idempotency_key) WHERE idempotency_key IS NOT NULL;
