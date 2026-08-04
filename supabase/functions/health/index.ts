// Health endpoint — Plano Master Plus, Onda 6C.
//
// Responde "o serviço está apto a receber tráfego AGORA?". Complementa
// (não substitui) `sre-health-check`, que é um monitor AGENDADO de
// histórico/SLA.
//
// Modos:
//   GET /health            → liveness + readiness + dependências (público, pobre de propósito)
//   GET /health?probe=live → só liveness, sem tocar em dependência nenhuma
//
// A resposta pública NUNCA carrega versão, nome de tabela, host, SQL,
// latência ou mensagem de erro — só nome da dependência e status. O
// detalhe técnico vai para o log estruturado (interno).
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.4";
import {
  DEPENDENCY, CRITICAL_DB_FUNCTIONS, buildHealthReport, healthHttpStatus, toPublicHealthBody,
  type DependencyResult,
} from "../_shared/health.ts";
import { CORRELATION_HEADER, logEvent, resolveCorrelationId } from "../_shared/observability.ts";

const SERVICE = "health";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": `authorization, x-client-info, apikey, content-type, ${CORRELATION_HEADER}`,
};

const DEP_TIMEOUT_MS = 4000;

async function timed<T>(fn: () => Promise<T>): Promise<{ value: T | null; ms: number; error: string | null }> {
  const start = Date.now();
  try {
    const value = await Promise.race([
      fn(),
      new Promise<never>((_, rej) => setTimeout(() => rej(new Error("timeout")), DEP_TIMEOUT_MS)),
    ]);
    return { value, ms: Date.now() - start, error: null };
  } catch (e) {
    return { value: null, ms: Date.now() - start, error: e instanceof Error ? e.message : String(e) };
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const startedAt = Date.now();
  const correlationId = resolveCorrelationId(req.headers.get(CORRELATION_HEADER));
  const probe = new URL(req.url).searchParams.get("probe");

  // Liveness puro: nunca toca em dependência. Um orquestrador que usa
  // isto para decidir restart não pode ser derrubado por banco lento.
  if (probe === "live") {
    return new Response(JSON.stringify({ status: "healthy", liveness: "alive", checks: [] }), {
      status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const deps: DependencyResult[] = [];

  // ── env obrigatório ────────────────────────────────────────────────
  const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
  const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const envOk = Boolean(SUPABASE_URL && SERVICE_ROLE_KEY);
  deps.push({
    name: DEPENDENCY.ENV_CONFIG, criticality: "required",
    status: envOk ? "ok" : "down",
    detail: envOk ? undefined : "SUPABASE_URL ou SUPABASE_SERVICE_ROLE_KEY ausente",
  });

  if (envOk) {
    const admin = createClient(SUPABASE_URL!, SERVICE_ROLE_KEY!);

    // ── banco responde? ──────────────────────────────────────────────
    const db = await timed(async () => {
      const { error } = await admin.from("school_nodes").select("school_id", { count: "exact", head: true }).limit(1);
      if (error) throw new Error(error.message);
      return true;
    });
    deps.push({
      name: DEPENDENCY.DATABASE, criticality: "required",
      status: db.error ? "down" : db.ms > 2000 ? "degraded" : "ok",
      latencyMs: db.ms, detail: db.error ?? undefined,
    });

    // ── catálogo de planos disponível? ───────────────────────────────
    // Sem catálogo, compute_purchase_quote não cota e o onboarding
    // comercial trava — é readiness, não um detalhe.
    const catalog = await timed(async () => {
      const { data, error } = await admin
        .from("plan_catalog_versions").select("plan").eq("status", "active").limit(1);
      if (error) throw new Error(error.message);
      return (data ?? []).length;
    });
    deps.push({
      name: DEPENDENCY.PLAN_CATALOG, criticality: "required",
      status: catalog.error ? "down" : (catalog.value ?? 0) > 0 ? "ok" : "down",
      latencyMs: catalog.ms,
      detail: catalog.error ?? ((catalog.value ?? 0) > 0 ? undefined : "nenhuma versão de plano ativa"),
    });

    // ── funções críticas instaladas? ─────────────────────────────────
    const fns = await timed(async () => {
      const { data, error } = await admin.rpc("pg_get_installed_functions" as never, {} as never)
        .then((r) => r, () => ({ data: null, error: null }));
      // Sem uma RPC dedicada de introspecção, a prova indireta é chamar
      // a função mais barata da lista e ver se ela existe.
      if (error) throw new Error(String(error));
      if (data) return data;
      const { error: probeErr } = await admin.rpc("is_admin", { _user_id: "00000000-0000-0000-0000-000000000000" });
      if (probeErr) throw new Error(probeErr.message);
      return true;
    });
    deps.push({
      name: DEPENDENCY.CRITICAL_FUNCTIONS, criticality: "required",
      status: fns.error ? "down" : "ok",
      latencyMs: fns.ms,
      detail: fns.error ? `checagem indireta falhou (${CRITICAL_DB_FUNCTIONS.length} funções esperadas)` : undefined,
    });

    // ── migrations esperadas aplicadas? ──────────────────────────────
    const migrations = await timed(async () => {
      const { data, error } = await admin.from("plan_catalog_versions").select("plan").limit(1);
      if (error) throw new Error(error.message);
      return Array.isArray(data);
    });
    deps.push({
      name: DEPENDENCY.MIGRATIONS, criticality: "required",
      status: migrations.error ? "down" : "ok",
      latencyMs: migrations.ms,
      detail: migrations.error ? "tabela da última migration de billing ausente" : undefined,
    });
  }

  // ── provedores externos: presença de credencial, SEM chamar ────────
  // Nunca criar cobrança nem enviar dado pessoal só para medir saúde.
  const mpToken = Deno.env.get("MERCADO_PAGO_ACCESS_TOKEN");
  deps.push({
    name: DEPENDENCY.PAYMENT_PROVIDER, criticality: "optional",
    status: mpToken ? "ok" : "skipped",
    detail: mpToken ? undefined : "credencial não configurada neste ambiente",
  });

  const aiKey = Deno.env.get("LOVABLE_API_KEY") ?? Deno.env.get("OPENAI_API_KEY");
  deps.push({
    name: DEPENDENCY.AI_PROVIDER, criticality: "optional",
    status: aiKey ? "ok" : "skipped",
    detail: aiKey ? undefined : "credencial não configurada neste ambiente",
  });

  const report = buildHealthReport(deps);
  const status = healthHttpStatus(report.readiness);

  // Detalhe técnico vai SÓ pro log — a resposta pública é pobre.
  logEvent(report.readiness === "unhealthy" ? "error" : report.readiness === "degraded" ? "warn" : "info", {
    service: SERVICE, operation: "readiness", correlationId,
    result: report.readiness === "unhealthy" ? "failure" : "success",
    durationMs: Date.now() - startedAt,
    extra: {
      readiness: report.readiness,
      failing: deps.filter((d) => d.status === "down" || d.status === "degraded")
        .map((d) => ({ name: d.name, status: d.status, detail: d.detail })),
    },
  });

  return new Response(JSON.stringify(toPublicHealthBody(report)), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json", [CORRELATION_HEADER]: correlationId },
  });
});
