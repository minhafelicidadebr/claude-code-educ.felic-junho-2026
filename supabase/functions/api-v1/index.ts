/**
 * api-v1 — Bloco F, API Gateway pública. Roteador único servindo
 * /functions/v1/api-v1/v1/*.
 *
 * Reaproveita api_keys/api_usage_log (Sprint 7, já existiam antes deste
 * bloco — ver src/pages/AdminApiKeys.tsx) em vez de recriar gestão de
 * chaves. Formato de chave, hash e prefixo seguem EXATAMENTE o que
 * AdminApiKeys.tsx já gera (rdb_ + 24 bytes hex, SHA-256, prefixo de
 * 12 chars) — uma chave criada lá funciona aqui sem nenhuma migração.
 *
 * Escopo por school_id (não org_id): é assim que api_keys já está
 * modelada. Cada chave enxerga uma escola só.
 *
 * Regra de ouro de privacidade: /v1/school/wellbeing-index nunca
 * retorna dado individual — a agregação com k-anonimato (n<8 → null)
 * acontece dentro do Postgres (get_wellbeing_index_v1), não aqui.
 */
import { createClient } from "npm:@supabase/supabase-js@2";
import {
  currentMinuteWindow,
  errorBody,
  extractPath,
  isKeyValid,
  keyScopes,
  matchCredentialVerifyPath,
  rateLimitHeaders as computeRateLimitHeaders,
  type ErrorCode,
} from "./logic.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

const DOC_URL = "https://florescer-os.example/developers";

function errorResponse(code: ErrorCode, message: string, status: number, extra?: Record<string, unknown>) {
  return new Response(
    JSON.stringify(errorBody(code, message, DOC_URL, extra)),
    { status, headers: { ...corsHeaders, "Content-Type": "application/json" } },
  );
}

function ok(body: unknown, rateLimitHdrs: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: { ...corsHeaders, "Content-Type": "application/json", ...rateLimitHdrs },
  });
}

async function sha256Hex(input: string): Promise<string> {
  const buf = new TextEncoder().encode(input);
  const hash = await crypto.subtle.digest("SHA-256", buf);
  return Array.from(new Uint8Array(hash)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

interface ApiKeyRow {
  id: string;
  school_id: string;
  scopes: unknown;
  rate_limit_per_minute: number;
  revoked_at: string | null;
  expires_at: string | null;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  const startedAt = Date.now();
  const url = new URL(req.url);
  const path = extractPath(url.pathname);

  const admin = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );

  // ── Autenticação ──
  const authHeader = req.headers.get("authorization") ?? "";
  const rawKey = authHeader.replace(/^Bearer\s+/i, "").trim();
  if (!rawKey || !rawKey.startsWith("rdb_")) {
    return errorResponse("unauthorized", "Header Authorization: Bearer rdb_... ausente ou malformado.", 401);
  }

  const keyHash = await sha256Hex(rawKey);
  const { data: keyRow } = await admin
    .from("api_keys")
    .select("id, school_id, scopes, rate_limit_per_minute, revoked_at, expires_at")
    .eq("key_hash", keyHash)
    .maybeSingle();

  if (!keyRow || !isKeyValid(keyRow)) {
    return errorResponse("unauthorized", "Chave inválida, revogada ou expirada.", 401);
  }

  // ── Rate limit (token bucket fixo-por-minuto) ──
  const window = currentMinuteWindow();
  const { data: bucket } = await admin
    .from("api_rate_buckets")
    .select("request_count")
    .eq("api_key_id", keyRow.id)
    .eq("window_start", window)
    .maybeSingle();

  const currentCount = bucket?.request_count ?? 0;
  const limit = keyRow.rate_limit_per_minute;
  const rateHeaders = computeRateLimitHeaders(limit, currentCount, window);

  if (currentCount >= limit) {
    await logUsage(admin, keyRow.id, path, req.method, 429, Date.now() - startedAt);
    return new Response(
      JSON.stringify(errorBody("rate_limited", "Limite de requisições por minuto excedido.", DOC_URL)),
      { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json", ...rateHeaders } },
    );
  }

  await admin.from("api_rate_buckets").upsert(
    { api_key_id: keyRow.id, window_start: window, request_count: currentCount + 1 },
    { onConflict: "api_key_id,window_start" },
  );
  await admin.from("api_keys").update({ last_used_at: new Date().toISOString() }).eq("id", keyRow.id);

  // ── Roteamento ──
  const scopes = keyScopes(keyRow);
  const requireScope = (scope: string) => scopes.includes(scope);

  let response: Response;
  try {
    if (path === "/v1/school" && req.method === "GET") {
      response = await handleGetSchool(admin, keyRow.school_id, rateHeaders);
    } else if (path === "/v1/school/wellbeing-index" && req.method === "GET") {
      if (!requireScope("read:wellbeing")) {
        response = errorResponse("forbidden_scope", "Escopo read:wellbeing necessário.", 403, { required_scope: "read:wellbeing" });
      } else {
        response = await handleWellbeingIndex(admin, keyRow.school_id, url, rateHeaders);
      }
    } else if (path === "/v1/nr1/summary" && req.method === "GET") {
      if (!requireScope("read:nr1")) {
        response = errorResponse("forbidden_scope", "Escopo read:nr1 necessário.", 403, { required_scope: "read:nr1" });
      } else {
        response = await handleNr1Summary(admin, keyRow.school_id, rateHeaders);
      }
    } else if (path === "/v1/nr1/inventory" && req.method === "GET") {
      if (!requireScope("read:nr1")) {
        response = errorResponse("forbidden_scope", "Escopo read:nr1 necessário.", 403, { required_scope: "read:nr1" });
      } else {
        response = await handleNr1Inventory(admin, keyRow.school_id, rateHeaders);
      }
    } else if (matchCredentialVerifyPath(path) && req.method === "GET") {
      if (!requireScope("verify:credentials")) {
        response = errorResponse("forbidden_scope", "Escopo verify:credentials necessário.", 403, { required_scope: "verify:credentials" });
      } else {
        const credentialId = matchCredentialVerifyPath(path)!;
        response = await handleVerifyCredential(admin, credentialId, rateHeaders);
      }
    } else {
      response = errorResponse("not_found", `Rota ${req.method} ${path} não existe.`, 404);
    }
  } catch {
    response = errorResponse("internal", "Erro interno.", 500);
  }

  // Log best-effort — nunca bloqueia a resposta ao cliente.
  logUsage(admin, keyRow.id, path, req.method, response.status, Date.now() - startedAt).catch(() => {});

  return response;
});

async function logUsage(
  admin: ReturnType<typeof createClient>,
  apiKeyId: string,
  endpoint: string,
  method: string,
  statusCode: number,
  responseTimeMs: number,
) {
  await admin.from("api_usage_log").insert({
    api_key_id: apiKeyId,
    endpoint,
    method,
    status_code: statusCode,
    response_time_ms: responseTimeMs,
  });
}

async function handleGetSchool(admin: ReturnType<typeof createClient>, schoolId: string, rateHeaders: Record<string, string>) {
  const { data } = await admin
    .from("school_nodes")
    .select("school_id, node_name, city, state, certification_level")
    .eq("school_id", schoolId)
    .maybeSingle();
  if (!data) return errorResponse("not_found", "Escola não encontrada.", 404);
  return ok(data, rateHeaders);
}

async function handleWellbeingIndex(
  admin: ReturnType<typeof createClient>,
  schoolId: string,
  url: URL,
  rateHeaders: Record<string, string>,
) {
  const period = url.searchParams.get("period"); // YYYY-MM
  let periodStart: string | undefined;
  let periodEnd: string | undefined;
  if (period && /^\d{4}-\d{2}$/.test(period)) {
    periodStart = `${period}-01`;
    const [y, m] = period.split("-").map(Number);
    const nextMonth = new Date(Date.UTC(y, m, 1));
    periodEnd = nextMonth.toISOString().slice(0, 10);
  }

  const { data, error } = await admin.rpc("get_wellbeing_index_v1", {
    p_school_id: schoolId,
    ...(periodStart ? { p_period_start: periodStart } : {}),
    ...(periodEnd ? { p_period_end: periodEnd } : {}),
  });
  if (error) return errorResponse("internal", "Falha ao calcular índice.", 500);
  return ok(data, rateHeaders);
}

async function handleNr1Summary(admin: ReturnType<typeof createClient>, schoolId: string, rateHeaders: Record<string, string>) {
  const { data, error } = await admin.rpc("get_nr1_summary_v1", { p_school_id: schoolId });
  if (error) return errorResponse("internal", "Falha ao calcular resumo NR-1.", 500);
  return ok(data, rateHeaders);
}

async function handleNr1Inventory(admin: ReturnType<typeof createClient>, schoolId: string, rateHeaders: Record<string, string>) {
  const { data, error } = await admin
    .from("nr1_action_plans")
    .select("id, driver_name, copsoq_subscale, priority, status, due_at")
    .eq("school_id", schoolId)
    .order("priority", { ascending: true });
  if (error) return errorResponse("internal", "Falha ao buscar inventário.", 500);
  return ok({ items: data ?? [] }, rateHeaders);
}

async function handleVerifyCredential(admin: ReturnType<typeof createClient>, credentialId: string, rateHeaders: Record<string, string>) {
  // Reaproveita a RPC pública do Bloco E — mesma whitelist de campos,
  // mesma regra de anonimização de menor. A API v1 não duplica lógica.
  const { data, error } = await admin.rpc("get_public_credential", { p_credential_id: credentialId });
  if (error) return errorResponse("internal", "Falha ao verificar credencial.", 500);
  const result = data as { found: boolean };
  if (!result.found) return errorResponse("not_found", "Credencial não encontrada ou não pública.", 404);
  return ok(result, rateHeaders);
}
