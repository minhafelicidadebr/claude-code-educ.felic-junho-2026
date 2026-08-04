// Mercado Pago — Webhook (IPN/Webhooks v2)
// Público; valida assinatura x-signature + x-request-id quando MERCADO_PAGO_WEBHOOK_SECRET presente.
import { createClient } from "npm:@supabase/supabase-js@2.45.0";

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

  try {
    const url = new URL(req.url);
    const topic = url.searchParams.get("type") || url.searchParams.get("topic");
    const dataId = url.searchParams.get("data.id") || url.searchParams.get("id");
    const body = await req.json().catch(() => ({}));
    const paymentId = dataId || body?.data?.id;

    console.log("MP webhook", { topic, paymentId });

    if (!paymentId || (topic && !["payment", "payments"].includes(topic))) {
      return new Response(JSON.stringify({ ok: true, ignored: true }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200,
      });
    }

    const sigOk = await verifyMpSignature(req, String(paymentId));
    if (!sigOk) {
      console.warn("MP signature invalid");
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
      console.error("MP fetch payment failed", pmt);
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
      console.log("webhook event already processed, skipping", { paymentId, status });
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

      console.log("activation result", data);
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
    console.error("webhook error", e);
    return new Response(JSON.stringify({ error: (e as Error).message }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
