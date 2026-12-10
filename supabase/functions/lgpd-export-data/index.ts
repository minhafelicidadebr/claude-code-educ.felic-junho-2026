// ============================================================
// SPRINT 17: LGPD DATA EXPORT PORTAL (Art. 18 LGPD / GDPR Art. 20)
// Generates portable JSON archive of all user data + SHA-256 hash
// ============================================================
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const USER_TABLES = [
  "profiles", "check_ins", "gamification_stats", "missions_completed",
  "diagnostic_results", "ai_chat_sessions", "alegria_memory",
  "academy_progress", "badges_earned", "xp_history", "weekly_xp",
  "notifications", "evidence_items", "lgpd_consent_events",
  "store_purchases", "concept_mastery", "agent_goals",
];

async function sha256(text: string): Promise<string> {
  const buf = new TextEncoder().encode(text);
  const hash = await crypto.subtle.digest("SHA-256", buf);
  return Array.from(new Uint8Array(hash)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const admin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) return new Response(JSON.stringify({ error: "unauthorized" }), { status: 401, headers: corsHeaders });

    const { data: { user } } = await admin.auth.getUser(authHeader.replace("Bearer ", ""));
    if (!user) return new Response(JSON.stringify({ error: "unauthorized" }), { status: 401, headers: corsHeaders });

    const { request_id } = await req.json().catch(() => ({}));
    if (!request_id) return new Response(JSON.stringify({ error: "missing_request_id" }), { status: 400, headers: corsHeaders });

    // Validate ownership
    const { data: reqRow } = await admin
      .from("lgpd_data_requests")
      .select("*")
      .eq("id", request_id)
      .eq("user_id", user.id)
      .single();
    if (!reqRow) return new Response(JSON.stringify({ error: "request_not_found" }), { status: 404, headers: corsHeaders });
    if (reqRow.request_type !== "export" && reqRow.request_type !== "portability") {
      return new Response(JSON.stringify({ error: "invalid_request_type" }), { status: 400, headers: corsHeaders });
    }

    // Mark as processing
    await admin.from("lgpd_data_requests").update({
      status: "processing",
      processing_started_at: new Date().toISOString(),
    }).eq("id", request_id);

    // Aggregate user data across all tables
    const archive: Record<string, unknown> = {
      _metadata: {
        user_id: user.id,
        email: user.email,
        exported_at: new Date().toISOString(),
        format: "JSON",
        spec: "LGPD Art. 18 / GDPR Art. 20 — Data Portability",
        version: "1.0.0",
      },
    };

    for (const table of USER_TABLES) {
      try {
        const { data, error } = await admin.from(table).select("*").eq("user_id", user.id);
        if (!error) archive[table] = data || [];
      } catch (_) {
        archive[table] = { _error: "table_unavailable" };
      }
    }

    const payload = JSON.stringify(archive, null, 2);
    const hash = await sha256(payload);
    const fileName = `lgpd-export-${user.id}-${Date.now()}.json`;
    const path = `${user.id}/${fileName}`;

    // Upload to storage
    const { error: uploadErr } = await admin.storage
      .from("lgpd-exports")
      .upload(path, new Blob([payload], { type: "application/json" }), {
        contentType: "application/json",
        upsert: true,
      });

    if (uploadErr) {
      // Try to create bucket if missing
      await admin.storage.createBucket("lgpd-exports", { public: false });
      await admin.storage.from("lgpd-exports").upload(path, new Blob([payload], { type: "application/json" }), {
        contentType: "application/json", upsert: true,
      });
    }

    await admin.from("lgpd_export_artifacts").insert({
      request_id,
      artifact_type: "json",
      storage_path: path,
      file_size_bytes: payload.length,
      sha256_hash: hash,
    });

    await admin.from("lgpd_data_requests").update({
      status: "ready",
      completed_at: new Date().toISOString(),
    }).eq("id", request_id);

    return new Response(
      JSON.stringify({
        success: true,
        request_id,
        file_size_bytes: payload.length,
        sha256: hash,
        tables_exported: USER_TABLES.length,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (e) {
    console.error("lgpd-export-data error", e);
    return new Response(JSON.stringify({ error: String(e) }), { status: 500, headers: corsHeaders });
  }
});
