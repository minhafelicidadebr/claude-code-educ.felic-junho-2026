// Mercado Pago — Create Preference (Checkout Pro)
// Público (sem JWT) para permitir compra antes do cadastro.
import { createClient } from "npm:@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

// Catálogo per-seat (preços em centavos, mesmo de src/lib/pricing-data.ts)
const PLAN_CATALOG: Record<string, {
  name: string; price_per_student: number; price_per_staff: number; min_seats: number;
}> = {
  starter: { name: "Broto",    price_per_student:  900, price_per_staff: 1900, min_seats:   50 },
  pro:     { name: "Floresta", price_per_student: 1400, price_per_staff: 2400, min_seats:  150 },
  rede:    { name: "Bosque",   price_per_student: 1100, price_per_staff: 2100, min_seats: 1000 },
};

function volumeDiscount(seats: number): number {
  if (seats <= 50) return 0;
  return Math.min(0.4, 0.1 * Math.log10(seats / 50));
}

function computeMonthlyBRL(plan: string, students: number, staff: number) {
  const p = PLAN_CATALOG[plan];
  if (!p) return null;
  const totalSeats = students + staff;
  if (totalSeats < p.min_seats) return null;
  const rawCents = students * p.price_per_student + staff * p.price_per_staff;
  const discountedCents = Math.round(rawCents * (1 - volumeDiscount(totalSeats)));
  return {
    price: Math.round(discountedCents) / 100,
    title: `Game da Felicidade — Plano ${p.name} (${totalSeats} usuários)`,
    totalSeats,
  };
}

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
    } = body ?? {};

    const studentsN = Math.max(0, Math.min(50000, Number(students) || 0));
    const staffN = Math.max(0, Math.min(5000, Number(staff) || 0));

    if (!school_name || !admin_email || !admin_name || !PLAN_CATALOG[plan]) {
      return jsonResponse({ error: "invalid_payload" }, 400);
    }
    const pricing = computeMonthlyBRL(plan, studentsN, staffN);
    if (!pricing) {
      return jsonResponse({
        error: "invalid_seats",
        message: `Plano ${plan} requer mínimo de ${PLAN_CATALOG[plan].min_seats} usuários.`,
      }, 400);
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

    // 1) cria intent
    const { data: intent, error: ierr } = await supabase
      .from("purchase_intents")
      .insert({
        school_name, admin_email, admin_name, plan,
        amount_brl: pricing.price,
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
          title: pricing.title,
          description: `Escola: ${school_name} · ${pricing.totalSeats} usuários`,
          quantity: 1,
          unit_price: pricing.price,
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
    console.error(e);
    return jsonResponse({ error: (e as Error).message }, 500);
  }
});
