// Mercado Pago — Create Preference (Checkout Pro)
// Público (sem JWT) para permitir compra antes do cadastro.
import { createClient } from "npm:@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const PLANS: Record<string, { price: number; title: string }> = {
  starter: { price: 199.0, title: "Rede do Bem-Estar — Plano Starter" },
  pro: { price: 599.0, title: "Rede do Bem-Estar — Plano Pro" },
  rede: { price: 1499.0, title: "Rede do Bem-Estar — Plano Rede" },
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const body = await req.json();
    const { school_name, admin_email, admin_name, plan, city, state, inep_code } = body ?? {};

    if (!school_name || !admin_email || !admin_name || !PLANS[plan]) {
      return new Response(JSON.stringify({ error: "invalid_payload" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const MP_TOKEN = Deno.env.get("MERCADO_PAGO_ACCESS_TOKEN");
    if (!MP_TOKEN) throw new Error("MERCADO_PAGO_ACCESS_TOKEN not set");

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    // 1) cria intent
    const { data: intent, error: ierr } = await supabase
      .from("purchase_intents")
      .insert({
        school_name, admin_email, admin_name, plan,
        amount_brl: PLANS[plan].price,
        city: city ?? "Brasília", state: state ?? "DF", inep_code: inep_code ?? null,
      })
      .select("id, external_reference")
      .single();
    if (ierr) throw ierr;

    const origin = req.headers.get("origin") || "https://app-educ-felicidade-nr1.lovable.app";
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
          title: PLANS[plan].title,
          description: `Escola: ${school_name}`,
          quantity: 1,
          unit_price: PLANS[plan].price,
          currency_id: "BRL",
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
      console.error("MP preference error", pref);
      return new Response(JSON.stringify({ error: "mp_error", details: pref }), {
        status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    await supabase.from("purchase_intents")
      .update({ mp_preference_id: pref.id }).eq("id", intent.id);

    return new Response(JSON.stringify({
      ok: true,
      external_reference: intent.external_reference,
      init_point: pref.init_point,
      sandbox_init_point: pref.sandbox_init_point,
    }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (e) {
    console.error(e);
    return new Response(JSON.stringify({ error: (e as Error).message }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
