// ═══════════════════════════════════════════════════════════════════
// Onda 4 · Wrapper de governança de IA — fonte única para as 12 edge
// functions que chamam o gateway Lovable/Gemini.
//
// Implementa o pipeline obrigatório de docs/ai/ai-governance-contract.md:
//   Input → Safety Check → Rate Limit → Model Select → Execute → Validate → Log
//
// Nada aqui inventa schema novo — reusa o que já existe:
//   RPC  check_ai_rate_limit(p_user_id, p_plan_id)   (migration 20260413190317)
//   table ai_usage_log(user_id, school_id, plan_id, dynamic_type,
//                      model_used, input_tokens, output_tokens, cost_usd)
// ═══════════════════════════════════════════════════════════════════

import { createClient, type SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";

export const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

export function jsonResponse(payload: unknown, status = 200, extraHeaders: Record<string, string> = {}) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { ...CORS_HEADERS, ...extraHeaders, "Content-Type": "application/json" },
  });
}

// ── §1 · Autenticação ───────────────────────────────────────────────
// Toda function de IA de usuário exige JWT — nenhuma fica pública sem
// justificativa explícita (achado da auditoria: maestro-bem-estar-chat
// e alegria-landing-chat eram públicas sem necessidade).
export async function requireUser(req: Request): Promise<
  { ok: true; user: { id: string }; client: SupabaseClient } | { ok: false; response: Response }
> {
  const authHeader = req.headers.get("Authorization") ?? "";
  if (!authHeader) {
    return { ok: false, response: jsonResponse({ error: "auth_required" }, 401) };
  }
  const client = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_ANON_KEY")!,
    { global: { headers: { Authorization: authHeader } } },
  );
  const { data, error } = await client.auth.getUser();
  if (error || !data?.user) {
    return { ok: false, response: jsonResponse({ error: "auth_required" }, 401) };
  }
  return { ok: true, user: { id: data.user.id }, client };
}

// ── §2 · Guarda clínica (fonte única de keywords) ───────────────────
// Antes desta wrapper, ai-mentor e psychosocial-chat mantinham duas
// listas de palavras de crise divergentes. Uma lista, um protocolo.
// A detecção mora em ./crisis-guard.ts (pura, avaliada com corpus simulado).
export { CRISIS_PHRASES as CRISIS_KEYWORDS, detectCrisis } from "./crisis-guard.ts";

export const CRISIS_RESPONSE = `💛 Percebo que você está passando por um momento muito difícil.

Você não precisa enfrentar isso sozinho(a). Converse com alguém de confiança
agora — psicólogo(a) escolar, professor(a), um adulto responsável.

**Se precisar de apoio imediato:**
📞 CVV — 188 (gratuito, 24h)
💬 chat.cvv.org.br
🏥 SAMU 192 ou hospital mais próximo

Você importa. Sua vida tem valor. 🌱`;


/** SSE de resposta de crise pronta para retornar no lugar de chamar o gateway. */
export function crisisStreamResponse(): Response {
  const frame = `data: ${JSON.stringify({ choices: [{ delta: { content: CRISIS_RESPONSE } }] })}\n\ndata: [DONE]\n\n`;
  return new Response(frame, { headers: { ...CORS_HEADERS, "Content-Type": "text/event-stream" } });
}

// ── §3 · Rate limit — agora aplicado no servidor, não só no cliente ─
// Achado da auditoria: useAIRateLimit.ts chama esta MESMA RPC mas só no
// browser, e falha aberto em erro. Aqui o servidor decide de verdade;
// o hook do cliente vira só um espelho para a UI reagir mais rápido.
export type RateLimitResult = {
  allowed: boolean;
  monthly_used: number; monthly_limit: number;
  daily_used: number; daily_limit: number;
  usage_pct: number;
};

export async function checkRateLimit(
  client: SupabaseClient, userId: string, planId: string,
): Promise<RateLimitResult> {
  const { data, error } = await client.rpc("check_ai_rate_limit", {
    p_user_id: userId,
    p_plan_id: planId,
  });
  if (error) {
    // Fail-closed no servidor: contrato de governança > disponibilidade.
    // (Client-side já falha aberto — não duplicar o mesmo risco aqui.)
    return { allowed: false, monthly_used: 0, monthly_limit: 0, daily_used: 0, daily_limit: 0, usage_pct: 100 };
  }
  return data as RateLimitResult;
}

/** Resolve o plano da escola do usuário via get_subscription_summary (mesma
 * fonte que useSubscription.ts usa no cliente) — 'free' se sem escola/assinatura. */
export async function resolvePlanId(client: SupabaseClient, schoolId: string | null): Promise<string> {
  if (!schoolId) return "free";
  const { data } = await client.rpc("get_subscription_summary", { p_school_id: schoolId });
  return effectivePlanId(data as SubscriptionSummaryLike | null);
}

export type SubscriptionSummaryLike = {
  plan?: string;
  status?: string;
  trial_ends_at?: string | null;
  current_period_end?: string | null;
};

/**
 * Só concede plano pago com assinatura vigente. Antes, uma assinatura
 * expirada, cancelada ou em atraso (past_due) mantinha a cota e o modelo do
 * plano pago. Origem: branch de preview (Lovable, 9/12/2026).
 */
export function effectivePlanId(summary: SubscriptionSummaryLike | null, now: Date = new Date()): string {
  const plan = summary?.plan ?? "free";
  if (plan === "free") return "free";
  const status = summary?.status;
  if (status === "active") {
    if (summary?.current_period_end && new Date(summary.current_period_end) < now) return "free";
    return plan;
  }
  if (status === "trial") {
    if (summary?.trial_ends_at && new Date(summary.trial_ends_at) < now) return "free";
    return plan;
  }
  return "free";
}

// ── Sanitização de mensagens do cliente ─────────────────────────────
/**
 * Mantém só papéis user/assistant com conteúdo texto (cortado em maxChars),
 * nas últimas maxMessages. Descarta "system"/"tool" vindos do cliente: sem
 * isso, o navegador podia injetar instruções de sistema e passar por cima do
 * prompt e das regras de segurança. Origem: branch de preview (Lovable).
 */
export function sanitizeChatMessages(
  raw: unknown,
  maxMessages = 30,
  maxChars = 8000,
): { role: "user" | "assistant"; content: string }[] {
  if (!Array.isArray(raw)) return [];
  const out: { role: "user" | "assistant"; content: string }[] = [];
  for (const m of raw) {
    if (!m || typeof m !== "object") continue;
    const role = (m as { role?: unknown }).role;
    const content = (m as { content?: unknown }).content;
    if ((role !== "user" && role !== "assistant") || typeof content !== "string") continue;
    out.push({ role, content: content.slice(0, maxChars) });
  }
  return out.slice(-maxMessages);
}

// ── §4 · Model router por plano (contrato §Model Routing) ──────────
export function routeModel(planId: string, complexity: "simple" | "complex" = "simple"): string {
  if (planId === "free") return "google/gemini-2.5-flash-lite";
  if (complexity === "complex") return "google/gemini-2.5-pro";
  return "google/gemini-2.5-flash";
}

// ── §5 · Fetch com timeout (contrato §Fallback: 45s) ────────────────
export async function fetchWithTimeout(
  url: string, init: RequestInit, timeoutMs = 45_000,
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

// ── §6 · Log obrigatório (contrato §Logging) ────────────────────────
// Nunca bloqueia a resposta ao usuário por falha de log — grava em
// best-effort. cost_usd é opcional porque em streaming raramente temos
// o usage exato sem bufferizar a resposta inteira (custo maior que o
// benefício); quando ausente, grava 0 e os tokens como estimativa.
export type AiUsageLogEntry = {
  user_id: string;
  school_id?: string | null;
  plan_id: string;
  dynamic_type: string;
  model_used: string;
  input_tokens?: number;
  output_tokens?: number;
  cost_usd?: number;
};

export function logAiUsage(client: SupabaseClient, entry: AiUsageLogEntry): void {
  client.from("ai_usage_log").insert({
    user_id: entry.user_id,
    school_id: entry.school_id ?? null,
    plan_id: entry.plan_id,
    dynamic_type: entry.dynamic_type,
    model_used: entry.model_used,
    input_tokens: entry.input_tokens ?? 0,
    output_tokens: entry.output_tokens ?? 0,
    cost_usd: entry.cost_usd ?? 0,
  }).then(({ error }) => {
    if (error) console.warn("ai_usage_log insert failed:", error.message);
  });
}

/** Estimativa grosseira de tokens (~4 chars/token) para logging em streaming. */
export function estimateTokens(text: string): number {
  return Math.ceil(text.length / 4);
}

// ── §7 · Rate limit por IP — functions de IA públicas (sem login) ──
// Para widgets como alegria-landing-chat (funil de conversão, sem auth
// por design). Mesmo padrão de radar-submit: hash do IP + tabela
// dedicada (ai_public_rate_limits) + janela de 1h. Requer client com
// service_role (o chamador não tem JWT de usuário).
async function sha256(input: string): Promise<string> {
  const buf = new TextEncoder().encode(input);
  const hash = await crypto.subtle.digest("SHA-256", buf);
  return Array.from(new Uint8Array(hash)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

export function extractIp(req: Request): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
    req.headers.get("cf-connecting-ip") ||
    "unknown"
  );
}

export async function checkIpRateLimit(
  serviceClient: SupabaseClient, req: Request, namespace: string, limitPerHour: number,
): Promise<boolean> {
  const ipHash = await sha256(`${namespace}:${extractIp(req)}`);
  const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
  const { count } = await serviceClient
    .from("ai_public_rate_limits")
    .select("id", { count: "exact", head: true })
    .eq("namespace", namespace)
    .eq("ip_hash", ipHash)
    .gte("created_at", oneHourAgo);
  if ((count ?? 0) >= limitPerHour) return false;
  await serviceClient.from("ai_public_rate_limits").insert({ namespace, ip_hash: ipHash });
  return true;
}
