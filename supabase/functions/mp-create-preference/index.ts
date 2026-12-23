// Mercado Pago — Create Preference (Checkout Pro)
// Público (sem JWT) para permitir compra antes do cadastro.
import { createClient } from "npm:@supabase/supabase-js@2.45.0";
import {
  CORRELATION_HEADER, logEvent, resolveCorrelationId, toSafeErrorBody, errorStatus,
} from "../_shared/observability.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

// Plano Master Plus, Onda 5 — preço não vive mais nesta função. A
// verdade é a RPC compute_purchase_quote, que lê plan_catalog_versions
// (única fonte, versionada). Isto fecha a divergência que existia entre
// esta função, src/lib/pricing-data.ts e os CASE hardcoded de seats em
// activate_subscription_from_mp/get_school_seat_usage.
const PAID_PLANS = new Set(["starter", "pro", "rede"]);

function jsonResponse(payload: unknown, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function getTokenKind(token: string) {
  if (token.startsWith("TEST-")) return "test";
  if (token.startsWith("APP_USR-")) return "production";
  return "unknown";
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const body = await req.json();
    const {
      school_name, admin_email, admin_name, plan,
      students, staff,
      city, state, inep_code, sandbox,
      idempotency_key,
    } = body ?? {};

    if (!school_name || !admin_email || !admin_name || !PAID_PLANS.has(plan)) {
      return jsonResponse({ error: "invalid_payload" }, 400);
    }

    const MP_TOKEN = Deno.env.get("MERCADO_PAGO_ACCESS_TOKEN")?.trim();
    if (!MP_TOKEN) throw new Error("MERCADO_PAGO_ACCESS_TOKEN not set");

    const tokenKind = getTokenKind(MP_TOKEN);
    if (tokenKind === "unknown") {
      return jsonResponse({
        error: "invalid_mp_token_format",
        message: "A credencial do Mercado Pago salva no backend não tem formato de Access Token.",
        hint: "Use o Access Token do backend em Testing > Test credentials ou Production > Production credentials. Não use a Public Key.",
      }, 500);
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    // Idempotência: mesma idempotency_key nunca cria uma segunda intent.
    const idempotencyKey = typeof idempotency_key === "string" && idempotency_key.trim() ? idempotency_key.trim() : null;
    if (idempotencyKey) {
      const { data: existing } = await supabase
        .from("purchase_intents")
        .select("external_reference, status, admin_email")
        .eq("idempotency_key", idempotencyKey)
        .maybeSingle();
      if (existing && String(existing.admin_email ?? "").toLowerCase() !== String(admin_email ?? "").trim().toLowerCase()) {
        return jsonResponse({ ok: false, error: "idempotency_key_conflict" }, 409);
      }
      if (existing && existing.status !== "pending") {
        return jsonResponse({ ok: false, error: "idempotency_key_already_settled" }, 409);
      }
      if (existing) {
        // Já existe uma intent pendente com esta chave — não duplica.
        // O cliente pode reabrir o checkout a partir do mesmo external_reference.
        return jsonResponse({ ok: true, idempotent: true, external_reference: existing.external_reference });
      }
    }

    // Preço/seats vêm SEMPRE do catálogo canônico — nunca calculado
    // aqui nem aceito do cliente.
    const { data: quote, error: qerr } = await supabase.rpc("compute_purchase_quote", {
      p_plan: plan, p_students: Number(students) || 0, p_staff: Number(staff) || 0,
    });
    if (qerr) throw qerr;
    if (!quote?.ok) {
      return jsonResponse({
        error: quote?.error === "below_min_seats" ? "invalid_seats" : "invalid_plan",
        message: quote?.error === "below_min_seats"
          ? `Plano ${plan} requer mínimo de ${quote.min_seats} usuários.`
          : "Plano indisponível no catálogo.",
      }, 400);
    }

    // 1) cria intent — snapshot completo e auditável, nunca só o preço.
    const { data: intent, error: ierr } = await supabase
      .from("purchase_intents")
      .insert({
        school_name, admin_email, admin_name, plan,
        amount_brl: quote.price_brl,
        catalog_version: quote.catalog_version,
        students: quote.students, staff: quote.staff, seats_quantity: quote.total_seats,
        idempotency_key: idempotencyKey,
        city: city ?? "Brasília", state: state ?? "DF", inep_code: inep_code ?? null,
      })
      .select("id, external_reference")
      .single();
    if (ierr) throw ierr;

    const ALLOWED_RETURN_ORIGINS = ["https://gamedafelicidade.com.br", "https://www.gamedafelicidade.com.br", "https://game-felicidade-fable5.lovable.app"];
    const reqOrigin = req.headers.get("origin") ?? "";
    const origin = ALLOWED_RETURN_ORIGINS.includes(reqOrigin) ? reqOrigin : ALLOWED_RETURN_ORIGINS[0];
    const projectId = Deno.env.get("SUPABASE_URL")!.split("//")[1].split(".")[0];
    const webhookUrl = `https://${projectId}.supabase.co/functions/v1/mp-webhook`;

    // 2) cria preferência MP
    const prefRes = await fetch("https://api.mercadopago.com/checkout/preferences", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${MP_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        items: [{
          id: `plan_${plan}`,
          title: quote.title,
          description: `Escola: ${school_name} · ${quote.total_seats} usuários`,
          quantity: 1,
          unit_price: quote.price_brl,
          currency_id: quote.currency,
        }],
        payer: { email: admin_email, name: admin_name },
        external_reference: intent.external_reference,
        notification_url: webhookUrl,
        back_urls: {
          success: `${origin}/contratar/sucesso?ref=${intent.external_reference}`,
          failure: `${origin}/contratar?status=failure`,
          pending: `${origin}/contratar/sucesso?ref=${intent.external_reference}`,
        },
        auto_return: "approved",
        statement_descriptor: "REDE BEM ESTAR",
      }),
    });

    const pref = await prefRes.json();
    if (!prefRes.ok) {
      console.error("MP preference error", {
        tokenKind,
        hasWhitespace: MP_TOKEN !== MP_TOKEN.trim(),
        ...pref,
      });

      const isPolicyError = pref?.code === "PA_UNAUTHORIZED_RESULT_FROM_POLICIES";
      return jsonResponse({
        error: "mp_error",
        details: pref,
        message: isPolicyError
          ? "O Mercado Pago recusou a credencial usada para criar a preferência. Normalmente isso acontece quando foi salva a chave errada (ex.: Public Key) ou um Access Token de outra seção/aplicação."
          : "Não foi possível criar o checkout no Mercado Pago.",
        hint: isPolicyError
          ? "Atualize MERCADO_PAGO_ACCESS_TOKEN com o Access Token do backend. Em teste, ele deve vir de Testing > Test credentials > Access Token."
          : undefined,
        token_kind: tokenKind,
      }, 502);
    }

    await supabase.from("purchase_intents")
      .update({ mp_preference_id: pref.id }).eq("id", intent.id);

    const useSandbox = tokenKind === "test" || sandbox === true;
    return jsonResponse({
      ok: true,
      external_reference: intent.external_reference,
      init_point: pref.init_point,
      sandbox_init_point: pref.sandbox_init_point,
      checkout_url: useSandbox ? (pref.sandbox_init_point ?? pref.init_point) : pref.init_point,
      token_kind: tokenKind,
      mode: useSandbox ? "sandbox" : "production",
    });
  } catch (e) {
    // Onda 6: nunca ecoar a mensagem interna (podia conter detalhe de
    // schema/credencial). Log estruturado guarda o detalhe; o cliente
    // recebe só um código e o correlation ID pra citar no suporte.
    const correlationId = resolveCorrelationId(req.headers.get(CORRELATION_HEADER));
    logEvent("error", {
      service: "mp-create-preference", operation: "unhandled", correlationId,
      provider: "mercadopago", result: "failure", errorCode: "INTERNAL_ERROR",
      extra: { message: e instanceof Error ? e.message : String(e) },
    });
    return jsonResponse(toSafeErrorBody("INTERNAL_ERROR", correlationId), errorStatus("INTERNAL_ERROR"));
  }
});
