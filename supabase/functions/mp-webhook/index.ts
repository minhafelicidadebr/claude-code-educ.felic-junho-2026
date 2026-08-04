// Mercado Pago — Webhook (IPN/Webhooks v2)
// Público; valida assinatura x-signature + x-request-id quando MERCADO_PAGO_WEBHOOK_SECRET presente.
import { createClient } from "npm:@supabase/supabase-js@2.45.0";
import { logEvent, resolveCorrelationId } from "../_shared/observability.ts";

const SERVICE = "mp-webhook";
const PROVIDER = "mercadopago";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

async function sha256Hex(data: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(data));
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function verifyMpSignature(req: Request, dataId: string): Promise<boolean> {
  const secret = Deno.env.get("MERCADO_PAGO_WEBHOOK_SECRET");
  if (!secret) {
    console.error("MERCADO_PAGO_WEBHOOK_SECRET not configured — rejecting webhook");
    return false;
  }
  const sigHeader = req.headers.get("x-signature");
  const reqId = req.headers.get("x-request-id");
  if (!sigHeader || !reqId) return false;

  const parts = Object.fromEntries(sigHeader.split(",").map(p => {
    const [k, v] = p.trim().split("=");
    return [k, v];
  }));
  const ts = parts.ts; const v1 = parts.v1;
  if (!ts || !v1) return false;

  const manifest = `id:${dataId};request-id:${reqId};ts:${ts};`;
  const key = await crypto.subtle.importKey(
    "raw", new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(manifest));
  const hex = Array.from(new Uint8Array(sig))
    .map(b => b.toString(16).padStart(2, "0")).join("");
  return hex === v1;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const startedAt = Date.now();
  // O provedor não propaga nosso header; x-request-id do próprio Mercado
  // Pago é o que liga esta execução ao evento deles, então ele vira a
  // semente da correlação quando presente.
  const correlationId = resolveCorrelationId(req.headers.get("x-request-id"));

  try {
    const url = new URL(req.url);
    const topic = url.searchParams.get("type") || url.searchParams.get("topic");
    const dataId = url.searchParams.get("data.id") || url.searchParams.get("id");
    const body = await req.json().catch(() => ({}));
    const paymentId = dataId || body?.data?.id;

    if (!paymentId || (topic && !["payment", "payments"].includes(topic))) {
      logEvent("info", {
        service: SERVICE, operation: "receive", correlationId, provider: PROVIDER,
        result: "ignored", durationMs: Date.now() - startedAt, extra: { topic },
      });
      return new Response(JSON.stringify({ ok: true, ignored: true }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200,
      });
    }

    const sigOk = await verifyMpSignature(req, String(paymentId));
    if (!sigOk) {
      // Assinatura inválida é sinal de segurança (métrica 6D) — não um
      // 401 comum. Nunca ecoar o payload nem a assinatura recebida.
      logEvent("critical", {
        service: SERVICE, operation: "verify_signature", correlationId, provider: PROVIDER,
        eventRef: String(paymentId), result: "failure", errorCode: "AUTHENTICATION_ERROR",
        durationMs: Date.now() - startedAt,
      });
      return new Response(JSON.stringify({ error: "invalid_signature" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const MP_TOKEN = Deno.env.get("MERCADO_PAGO_ACCESS_TOKEN")!;
    const pmtRes = await fetch(`https://api.mercadopago.com/v1/payments/${paymentId}`, {
      headers: { Authorization: `Bearer ${MP_TOKEN}` },
    });
    const pmt = await pmtRes.json();
    if (!pmtRes.ok) {
      // PROVIDER_ERROR é retentável — o Mercado Pago reenvia a
      // notificação, e o ledger garante que isso não duplica nada.
      logEvent("error", {
        service: SERVICE, operation: "fetch_payment", correlationId, provider: PROVIDER,
        eventRef: String(paymentId), result: "failure", errorCode: "PROVIDER_ERROR",
        durationMs: Date.now() - startedAt, extra: { upstream_status: pmtRes.status },
      });
      return new Response(JSON.stringify({ error: "mp_fetch_failed" }), {
        status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const reference = pmt.external_reference;
    const status = pmt.status; // approved | rejected | pending | in_process | authorized

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    // Ledger: dedup por (provider, event_ref, event_status) — o mesmo
    // pagamento pode legitimamente passar por vários status (evento novo
    // de negócio), mas repetir o MESMO status é replay/duplicata.
    const payloadHash = await sha256Hex(JSON.stringify(pmt));
    const { data: existingEvent } = await supabase
      .from("payment_webhook_events")
      .select("id, result, attempt_count")
      .eq("provider", "mercadopago").eq("event_ref", String(paymentId)).eq("event_status", status)
      .maybeSingle();

    if (existingEvent?.result === "processed") {
      // Replay bloqueado — métrica de segurança (6D).
      logEvent("info", {
        service: SERVICE, operation: "dedupe", correlationId, provider: PROVIDER,
        eventRef: String(paymentId), result: "ignored", durationMs: Date.now() - startedAt,
        extra: { replay_blocked: true, event_status: status },
      });
      return new Response(JSON.stringify({ ok: true, idempotent: true }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    let ledgerId = existingEvent?.id;
    if (ledgerId) {
      await supabase.from("payment_webhook_events")
        .update({
          attempt_count: (existingEvent!.attempt_count ?? 1) + 1,
          received_at: new Date().toISOString(),
          payload_hash: payloadHash, result: "processing",
        })
        .eq("id", ledgerId);
    } else {
      const { data: inserted } = await supabase.from("payment_webhook_events")
        .insert({
          provider: "mercadopago", event_ref: String(paymentId), event_status: status,
          external_reference: reference, payload_hash: payloadHash, result: "processing",
        })
        .select("id").single();
      ledgerId = inserted?.id;
    }

    try {
      const { data, error } = await supabase.rpc("activate_subscription_from_mp", {
        p_external_reference: reference,
        p_mp_payment_id: String(paymentId),
        p_mp_status: status,
      });
      if (error) throw error;

      if (ledgerId) {
        await supabase.from("payment_webhook_events")
          .update({ result: "processed", processed_at: new Date().toISOString(), error: null })
          .eq("id", ledgerId);
      }

      // NUNCA logar `data` inteiro: activate_subscription_from_mp
      // devolve `invite_token`, que é uma credencial portadora (concede
      // gestor_escolar na escola criada). Só o resultado e o tenant.
      const activation = data as { ok?: boolean; school_id?: string; idempotent?: boolean } | null;
      logEvent("info", {
        service: SERVICE, operation: "activate_subscription", correlationId, provider: PROVIDER,
        eventRef: String(paymentId), tenantId: activation?.school_id ?? null,
        result: activation?.ok ? "success" : "failure", durationMs: Date.now() - startedAt,
        extra: { idempotent: activation?.idempotent === true, event_status: status },
      });
      return new Response(JSON.stringify({ ok: true, result: data }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    } catch (processErr) {
      if (ledgerId) {
        await supabase.from("payment_webhook_events")
          .update({ result: "error", error: (processErr as Error).message })
          .eq("id", ledgerId);
      }
      throw processErr;
    }
  } catch (e) {
    logEvent("error", {
      service: SERVICE, operation: "unhandled", correlationId, provider: PROVIDER,
      result: "failure", errorCode: "INTERNAL_ERROR", durationMs: Date.now() - startedAt,
      extra: { message: e instanceof Error ? e.message : String(e) },
    });
    // O corpo do erro NÃO ecoa a mensagem interna — o Mercado Pago só
    // precisa do status pra decidir reenviar; detalhe fica no log.
    return new Response(JSON.stringify({ error: "internal_error", correlation_id: correlationId }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
