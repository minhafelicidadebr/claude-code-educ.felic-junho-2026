/**
 * radar-submit — Endpoint público para submissão do Radar NR-1 Educacional.
 *
 * - Sem auth (verify_jwt=false, padrão Lovable; espelha `alegria-landing-chat`)
 * - Honeypot anti-bot: campo `website` deve vir vazio
 * - Rate limit: 5 submissões / IP / hora via tabela `radar_rate_limits`
 * - Enfileira 4 e-mails em `radar_email_queue` (D0 diagnóstico + D2/D5 nutrição)
 */
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

async function sha256(input: string): Promise<string> {
  const buf = new TextEncoder().encode(input);
  const hash = await crypto.subtle.digest("SHA-256", buf);
  return Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

interface Payload {
  school_name: string;
  contact_name: string;
  email: string;
  staff_count: number;
  answers: Record<string, number>;
  maturity_level: number;
  score_breakdown: Record<string, unknown>;
  utm?: Record<string, string>;
  website?: string; // honeypot
}

function validate(input: unknown): { ok: true; data: Payload } | { ok: false; error: string } {
  if (!input || typeof input !== "object") return { ok: false, error: "payload_invalido" };
  const p = input as {
    school_name?: unknown; contact_name?: unknown; email?: unknown; staff_count?: unknown;
    answers?: Record<string, unknown>; maturity_level?: unknown; score_breakdown?: unknown; website?: unknown;
  };
  const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (typeof p.school_name !== "string" || p.school_name.trim().length < 2 || p.school_name.length > 200)
    return { ok: false, error: "school_name_invalido" };
  if (typeof p.contact_name !== "string" || p.contact_name.trim().length < 2 || p.contact_name.length > 120)
    return { ok: false, error: "contact_name_invalido" };
  if (typeof p.email !== "string" || !emailRe.test(p.email) || p.email.length > 200)
    return { ok: false, error: "email_invalido" };
  if (typeof p.staff_count !== "number" || p.staff_count < 1 || p.staff_count > 10000)
    return { ok: false, error: "staff_count_invalido" };
  if (!p.answers || typeof p.answers !== "object")
    return { ok: false, error: "answers_invalido" };
  const keys = Object.keys(p.answers);
  if (keys.length !== 12) return { ok: false, error: "answers_qtd_invalida" };
  for (const k of keys) {
    const v = p.answers[k];
    if (typeof v !== "number" || v < 0 || v > 3) return { ok: false, error: "answer_valor_invalido" };
  }
  if (typeof p.maturity_level !== "number" || p.maturity_level < 1 || p.maturity_level > 5)
    return { ok: false, error: "maturity_invalido" };
  if (!p.score_breakdown || typeof p.score_breakdown !== "object")
    return { ok: false, error: "score_breakdown_invalido" };
  if (p.website && String(p.website).trim() !== "") return { ok: false, error: "bot_detected" };
  return { ok: true, data: p as unknown as Payload };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405);

  try {
    const raw = await req.json().catch(() => null);
    const parsed = validate(raw);
    if (!parsed.ok) return json({ error: parsed.error }, 400);
    const p = parsed.data;

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
      req.headers.get("cf-connecting-ip") ||
      "unknown";
    const ipHash = await sha256(`radar:${ip}`);

    // Rate limit: 5 / hora
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    const { count } = await supabase
      .from("radar_rate_limits")
      .select("id", { count: "exact", head: true })
      .eq("ip_hash", ipHash)
      .gte("created_at", oneHourAgo);
    if ((count ?? 0) >= 5) return json({ error: "rate_limited" }, 429);

    await supabase.from("radar_rate_limits").insert({ ip_hash: ipHash, action: "submit" });

    const { data: lead, error: leadErr } = await supabase
      .from("radar_leads")
      .insert({
        school_name: p.school_name.trim(),
        contact_name: p.contact_name.trim(),
        email: p.email.trim().toLowerCase(),
        staff_count: p.staff_count,
        answers: p.answers,
        maturity_level: p.maturity_level,
        score_breakdown: p.score_breakdown,
        utm: p.utm ?? {},
        ip_hash: ipHash,
        user_agent: req.headers.get("user-agent")?.slice(0, 500) ?? null,
      })
      .select("id")
      .single();

    if (leadErr || !lead) {
      console.error("radar-submit lead insert error", leadErr);
      return json({ error: "insert_failed" }, 500);
    }

    // Enfileira e-mails: D0 diagnóstico + D2 + D5 nutrição
    const now = Date.now();
    const queue = [
      { send_at: new Date(now).toISOString(), template: "radar-d0-diagnostic" },
      { send_at: new Date(now + 2 * 24 * 3600 * 1000).toISOString(), template: "radar-d2-nurture" },
      { send_at: new Date(now + 5 * 24 * 3600 * 1000).toISOString(), template: "radar-d5-nurture" },
    ];
    // TODO: quando provedor de e-mail transacional estiver configurado
    // (email_domain--setup_email_infra), migrar essa fila para pgmq via `enqueue_email`.
    await supabase.from("radar_email_queue").insert(
      queue.map((q) => ({
        lead_id: lead.id,
        send_at: q.send_at,
        template: q.template,
        payload: { email: p.email, contact_name: p.contact_name, school_name: p.school_name },
      })),
    );

    return json({ ok: true, id: lead.id });
  } catch (e) {
    console.error("radar-submit error", e);
    return json({ error: e instanceof Error ? e.message : "unknown" }, 500);
  }
});
