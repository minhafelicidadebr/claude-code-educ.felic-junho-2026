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
import { validateImportFile, processImportRows, type ImportRow } from "../_shared/csv-import-validation.ts";
import {
  CORRELATION_HEADER, logEvent, resolveCorrelationId, toSafeErrorBody, errorStatus,
  type ErrorCode,
} from "../_shared/observability.ts";

const SERVICE = "import-members-csv";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": `authorization, x-client-info, apikey, content-type, ${CORRELATION_HEADER}`,
};

type Mode = "dry_run" | "commit";

function jsonResponse(payload: unknown, status = 200, correlationId?: string) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json",
      ...(correlationId ? { [CORRELATION_HEADER]: correlationId } : {}),
    },
  });
}

/** Erro categorizado: log estruturado + resposta segura, sempre juntos. */
function fail(code: ErrorCode, correlationId: string, operation: string, extra?: Record<string, unknown>) {
  logEvent(code === "TENANT_SCOPE_ERROR" ? "critical" : "warn", {
    service: SERVICE, operation, correlationId, result: "failure", errorCode: code, extra,
  });
  return jsonResponse(toSafeErrorBody(code, correlationId), errorStatus(code), correlationId);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const startedAt = Date.now();
  // O correlation_id do corpo continua sendo a chave de idempotência
  // (contrato da Onda 4, não muda). O header é a correlação de
  // observabilidade — resolvido antes de tudo pra que QUALQUER falha,
  // inclusive de auth, saia com correlação.
  let correlationId = resolveCorrelationId(req.headers.get(CORRELATION_HEADER));

  try {
    const admin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) return fail("AUTHENTICATION_ERROR", correlationId, "auth");
    const { data: { user } } = await admin.auth.getUser(authHeader.replace("Bearer ", ""));
    if (!user) return fail("AUTHENTICATION_ERROR", correlationId, "auth");

    // school_id resolvido do PRÓPRIO caller — nunca do body.
    const { data: profile } = await admin.from("profiles").select("school_id").eq("user_id", user.id).maybeSingle();
    const schoolId = profile?.school_id;
    if (!schoolId) return fail("TENANT_SCOPE_ERROR", correlationId, "resolve_tenant");

    const { data: roleRows } = await admin.from("user_roles").select("role").eq("user_id", user.id);
    const roles = (roleRows ?? []).map((r) => r.role);
    const isAuthorized = roles.includes("gestor_escolar") || roles.includes("admin_rede");
    if (!isAuthorized) return fail("AUTHORIZATION_ERROR", correlationId, "authorize");

    const body = await req.json().catch(() => ({}));
    const batchCorrelationId: string = body?.correlation_id;
    const mode: Mode = body?.mode === "commit" ? "commit" : "dry_run";
    const rows: ImportRow[] = Array.isArray(body?.rows) ? body.rows : [];
    // Sem header explícito, adota o id do lote — mantém a jornada
    // (dry-run → commit → retry) correlacionada numa única trilha.
    if (!req.headers.get(CORRELATION_HEADER) && typeof batchCorrelationId === "string" && batchCorrelationId) {
      correlationId = resolveCorrelationId(batchCorrelationId);
    }

    const fileCheck = validateImportFile(rows, batchCorrelationId);
    if (!fileCheck.ok) {
      return fail("VALIDATION_ERROR", correlationId, mode, { reason: fileCheck.error, limit: fileCheck.limit, received: fileCheck.received });
    }

    // Idempotência: um commit repetido com o mesmo correlation_id DO
    // LOTE retorna o batch já existente em vez de reprocessar. Usa
    // batchCorrelationId de propósito — a chave de idempotência é o id
    // do lote (contrato da Onda 4), NUNCA o id de observabilidade, que
    // muda a cada requisição e reprocessaria tudo.
    if (mode === "commit") {
      const { data: existing } = await admin
        .from("csv_import_batches")
        .select("*")
        .eq("school_id", schoolId)
        .eq("correlation_id", batchCorrelationId)
        .eq("mode", "commit")
        .maybeSingle();
      if (existing) {
        logEvent("info", {
          service: SERVICE, operation: "commit", correlationId, tenantId: schoolId, userId: user.id,
          result: "ignored", durationMs: Date.now() - startedAt, extra: { idempotent: true },
        });
        return jsonResponse({ success: true, idempotent: true, batch: existing }, 200, correlationId);
      }
    }

    // Turmas válidas desta escola — resolvidas server-side, nunca criadas
    // implicitamente a partir de texto arbitrário do CSV.
    const { data: classTeams } = await admin.from("class_teams").select("id, class_id, name").eq("school_id", schoolId);
    const classByName = new Map((classTeams ?? []).map((c) => [c.class_id.toLowerCase(), c.id]));

    // Só consulta os e-mails presentes neste arquivo (nunca a base inteira).
    const fileEmails = [...new Set(rows.map((r) => String(r.email ?? "").trim().toLowerCase()).filter(Boolean))].slice(0, 5000);
    const { data: existingProfiles } = fileEmails.length
      ? await admin.from("profiles").select("email, school_id").in("email", fileEmails)
      : { data: [] as { email: string; school_id: string }[] };
    const emailToSchool = new Map((existingProfiles ?? []).map((p) => [String(p.email).toLowerCase(), p.school_id]));

    // Plano Master Plus, Onda 5 — assento é limite real do plano, não
    // ilimitado. Mesma fonte que bulk_create_invites usa, nunca um
    // número recalculado aqui.
    const { data: seatUsage } = await admin.rpc("get_school_seat_usage", { p_school_id: schoolId });
    const remainingSeats: number = typeof seatUsage?.available === "number" ? seatUsage.available : 0;

    // Contexto construído UMA vez, passado pro orquestrador puro — nunca
    // reconstruído por linha (isso já quebrou o limite de assentos numa
    // versão anterior: uma cópia nova por iteração nunca decrementa de
    // verdade). validateImportRow/processImportRows são testados em
    // csv-import-validation.test.ts.
    const seenInFile = new Set<string>();
    const validationCtx = { schoolId, emailToSchool, classByName, seenInFile, mode, remainingSeats };
    const { results, created: createdCount, skipped, failed: preFailed } = processImportRows(rows, validationCtx);
    let created = createdCount, failed = preFailed;
    // Não revela se um e-mail pertence a outra escola: resposta genérica.
    for (let i = 0; i < results.length; i++) {
      if (results[i].outcome === "exists_other_school") {
        results[i] = { row: results[i].row, email: results[i].email, outcome: "error", detail: "email_unavailable" };
      }
    }

    if (mode === "commit") {
      for (let i = 0; i < results.length; i++) {
        if (results[i].outcome !== "created") continue;
        const rowNum = results[i].row;
        const email = results[i].email;
        // commit: cria de verdade — auth user + profile + role fixo
        // 'estudante' (nunca vindo do CSV) + gamification_stats, mesmo
        // padrão de consume_invite_token (Onda 0 do histórico do repo).
        const name = (rows[rowNum - 1].name ?? "").trim();
        const className = (rows[rowNum - 1].class_name ?? "").trim();
        const classId = className ? (classByName.get(className.toLowerCase()) ?? null) : null;
        const { data: newAuthUser, error: authErr } = await admin.auth.admin.createUser({
          email, email_confirm: true, password: crypto.randomUUID(),
        });
        if (authErr || !newAuthUser.user) {
          results[i] = { row: rowNum, email, outcome: "error", detail: "email_unavailable" };
          created--; failed++;
          continue;
        }
        await admin.from("profiles").insert({
          user_id: newAuthUser.user.id, name, email, school_id: schoolId, class_id: classId,
        });
        await admin.from("user_roles").insert({ user_id: newAuthUser.user.id, role: "estudante" });
        await admin.from("gamification_stats").insert({ user_id: newAuthUser.user.id }).select().maybeSingle();
        // outcome já é "created" (processImportRows) — nada a mudar aqui.
      }
    }

    const { data: batch, error: batchErr } = await admin
      .from("csv_import_batches")
      .insert({
        correlation_id: batchCorrelationId, school_id: schoolId, created_by: user.id, mode,
        status: "completed", total_rows: rows.length,
        created_count: created, skipped_count: skipped, failed_count: failed,
        row_results: results, completed_at: new Date().toISOString(),
      })
      .select()
      .single();
    if (batchErr) throw batchErr;

    // Audit: só contagens + AMBOS os ids de correlação (o do lote, que é
    // a chave de idempotência, e o da requisição, que liga esta linha às
    // linhas de log) — nunca CSV/e-mails completos.
    await admin.from("audit_log").insert({
      user_id: user.id, action: "csv_import", resource: mode,
      metadata: {
        correlation_id: batchCorrelationId, request_correlation_id: correlationId,
        school_id: schoolId, total: rows.length, created, skipped, failed,
      },
    });

    logEvent("info", {
      service: SERVICE, operation: mode, correlationId, tenantId: schoolId, userId: user.id,
      result: "success", durationMs: Date.now() - startedAt,
      extra: { total: rows.length, created, skipped, failed },
    });

    return jsonResponse({ success: true, idempotent: false, batch }, 200, correlationId);
  } catch (e) {
    // A mensagem do erro fica só no log (pode conter detalhe interno);
    // o cliente recebe apenas o corpo seguro + correlation ID pra citar
    // no suporte.
    logEvent("error", {
      service: SERVICE, operation: "unhandled", correlationId, result: "failure",
      errorCode: "INTERNAL_ERROR", durationMs: Date.now() - startedAt,
      extra: { message: e instanceof Error ? e.message : String(e) },
    });
    return jsonResponse(toSafeErrorBody("INTERNAL_ERROR", correlationId), errorStatus("INTERNAL_ERROR"), correlationId);
  }
});
