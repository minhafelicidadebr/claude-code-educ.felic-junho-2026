// Plano Master Plus, Onda 4 — pipeline real de importação de membros.
// Substitui a prévia decorativa de SetupEscola.tsx (FileReader só pra
// mostrar, "Concluir Setup" sem persistir nada).
//
// Contrato de segurança:
//   - school_id NUNCA vem do payload — resolvido do profile do caller
//     autenticado (mesmo padrão de lgpd-export-data: JWT → auth.getUser
//     → lookup server-side).
//   - role é SEMPRE 'estudante', hardcoded — o CSV nunca define papel
//     administrativo (Plano Master Plus, restrição explícita).
//   - dry_run nunca escreve; commit é idempotente via UNIQUE
//     (school_id, correlation_id, mode) em csv_import_batches — repetir
//     o mesmo commit retorna o resultado já existente, nunca duplica.
//   - audit_log recebe só contagens/correlation_id, nunca o CSV inteiro
//     nem e-mails individuais.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.4";
import { validateImportFile, validateImportRow, type ImportRow, type RowResult } from "../_shared/csv-import-validation.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

type Mode = "dry_run" | "commit";

function jsonResponse(payload: unknown, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const admin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) return jsonResponse({ error: "unauthorized" }, 401);
    const { data: { user } } = await admin.auth.getUser(authHeader.replace("Bearer ", ""));
    if (!user) return jsonResponse({ error: "unauthorized" }, 401);

    // school_id resolvido do PRÓPRIO caller — nunca do body.
    const { data: profile } = await admin.from("profiles").select("school_id").eq("user_id", user.id).maybeSingle();
    const schoolId = profile?.school_id;
    if (!schoolId) return jsonResponse({ error: "no_school" }, 403);

    const { data: roleRows } = await admin.from("user_roles").select("role").eq("user_id", user.id);
    const roles = (roleRows ?? []).map((r) => r.role);
    const isAuthorized = roles.includes("gestor_escolar") || roles.includes("admin_rede");
    if (!isAuthorized) return jsonResponse({ error: "not_allowed" }, 403);

    const body = await req.json().catch(() => ({}));
    const correlationId: string = body?.correlation_id;
    const mode: Mode = body?.mode === "commit" ? "commit" : "dry_run";
    const rows: ImportRow[] = Array.isArray(body?.rows) ? body.rows : [];

    const fileCheck = validateImportFile(rows, correlationId);
    if (!fileCheck.ok) {
      return jsonResponse({ error: fileCheck.error, limit: fileCheck.limit, received: fileCheck.received }, 400);
    }

    // Idempotência: um commit repetido com o mesmo correlation_id
    // retorna o batch já existente em vez de reprocessar.
    if (mode === "commit") {
      const { data: existing } = await admin
        .from("csv_import_batches")
        .select("*")
        .eq("school_id", schoolId)
        .eq("correlation_id", correlationId)
        .eq("mode", "commit")
        .maybeSingle();
      if (existing) {
        return jsonResponse({ success: true, idempotent: true, batch: existing });
      }
    }

    // Turmas válidas desta escola — resolvidas server-side, nunca criadas
    // implicitamente a partir de texto arbitrário do CSV.
    const { data: classTeams } = await admin.from("class_teams").select("id, class_id, name").eq("school_id", schoolId);
    const classByName = new Map((classTeams ?? []).map((c) => [c.class_id.toLowerCase(), c.id]));

    const { data: existingProfiles } = await admin.from("profiles").select("email, school_id").not("email", "is", null);
    const emailToSchool = new Map((existingProfiles ?? []).map((p) => [String(p.email).toLowerCase(), p.school_id]));

    const seenInFile = new Set<string>();
    const results: RowResult[] = [];
    let created = 0, skipped = 0, failed = 0;

    for (let i = 0; i < rows.length; i++) {
      const rowNum = i + 1;
      const decision = validateImportRow(rows[i], rowNum, { schoolId, emailToSchool, classByName, seenInFile, mode });

      if (decision.outcome === "would_create") {
        results.push(decision);
        created++;
        continue;
      }
      if (decision.outcome !== "created") {
        results.push(decision);
        if (decision.outcome === "duplicate_in_file" || decision.outcome === "exists_same_school" || decision.outcome === "exists_other_school") skipped++;
        else failed++;
        continue;
      }

      // commit: cria de verdade — auth user + profile + role fixo
      // 'estudante' (nunca vindo do CSV) + gamification_stats, mesmo
      // padrão de consume_invite_token (Onda 0 do histórico do repo).
      const name = (rows[i].name ?? "").trim();
      const className = (rows[i].class_name ?? "").trim();
      const classId = className ? (classByName.get(className.toLowerCase()) ?? null) : null;
      const { data: newAuthUser, error: authErr } = await admin.auth.admin.createUser({
        email: decision.email, email_confirm: true, password: crypto.randomUUID(),
      });
      if (authErr || !newAuthUser.user) {
        results.push({ row: rowNum, email: decision.email, outcome: "error", detail: authErr?.message ?? "auth_create_failed" });
        failed++;
        continue;
      }
      await admin.from("profiles").insert({
        user_id: newAuthUser.user.id, name, email: decision.email, school_id: schoolId, class_id: classId,
      });
      await admin.from("user_roles").insert({ user_id: newAuthUser.user.id, role: "estudante" });
      await admin.from("gamification_stats").insert({ user_id: newAuthUser.user.id }).select().maybeSingle();
      results.push({ row: rowNum, email: decision.email, outcome: "created" });
      created++;
    }

    const { data: batch, error: batchErr } = await admin
      .from("csv_import_batches")
      .insert({
        correlation_id: correlationId, school_id: schoolId, created_by: user.id, mode,
        status: "completed", total_rows: rows.length,
        created_count: created, skipped_count: skipped, failed_count: failed,
        row_results: results, completed_at: new Date().toISOString(),
      })
      .select()
      .single();
    if (batchErr) throw batchErr;

    // Audit: só contagens/correlation_id — nunca CSV/e-mails completos.
    await admin.from("audit_log").insert({
      user_id: user.id, action: "csv_import", resource: mode,
      metadata: { correlation_id: correlationId, school_id: schoolId, total: rows.length, created, skipped, failed },
    });

    return jsonResponse({ success: true, idempotent: false, batch });
  } catch (e) {
    console.error("import-members-csv error", e instanceof Error ? e.message : String(e));
    return jsonResponse({ error: "internal_error" }, 500);
  }
});
