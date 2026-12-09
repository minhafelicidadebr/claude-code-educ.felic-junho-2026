// ============================================================
// SPRINT 16: BIAS AUDIT & FAIRNESS DASHBOARD (Edge Function)
// Computes demographic parity, disparate impact, and statistical parity
// Reference: Barocas, Hardt, Narayanan - "Fairness and Machine Learning" (2023)
// ============================================================
import { createClient, type SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2.57.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface GroupStats {
  group: string;
  positive: number;
  total: number;
  rate: number;
}

/** Disparate Impact Ratio (4/5ths rule) — < 0.8 indicates bias */
function disparateImpact(refRate: number, cmpRate: number): number {
  if (refRate === 0) return 0;
  return cmpRate / refRate;
}

/** Statistical Parity Difference — |P(Y|A=ref) - P(Y|A=cmp)| */
function statisticalParityDiff(refRate: number, cmpRate: number): number {
  return Math.abs(refRate - cmpRate);
}

interface FairnessFinding {
  metric: string;
  ref: string;
  cmp: string;
  di: number;
  spd: number;
  alert: boolean;
}

async function auditMetric(
  supabase: SupabaseClient,
  metricName: string,
  protectedAttr: string,
  groups: GroupStats[],
  thresholdPct: number,
): Promise<FairnessFinding[]> {
  if (groups.length < 2) return [];
  // Reference group = largest sample
  groups.sort((a, b) => b.total - a.total);
  const ref = groups[0];
  const findings: FairnessFinding[] = [];

  for (let i = 1; i < groups.length; i++) {
    const cmp = groups[i];
    if (cmp.total < 10 || ref.total < 10) continue; // statistical floor

    const di = disparateImpact(ref.rate, cmp.rate);
    const spd = statisticalParityDiff(ref.rate, cmp.rate);
    const alert = di < 0.8 || di > 1.25 || spd * 100 > thresholdPct;

    const { data: audit } = await supabase
      .from("fairness_audits")
      .insert({
        audit_type: "demographic_parity",
        scope: "global",
        metric_name: metricName,
        protected_attribute: protectedAttr,
        reference_group: ref.group,
        comparison_group: cmp.group,
        reference_value: ref.rate,
        comparison_value: cmp.rate,
        disparate_impact_ratio: di,
        statistical_parity_diff: spd,
        sample_size_ref: ref.total,
        sample_size_cmp: cmp.total,
        alert_triggered: alert,
        threshold_pct: thresholdPct,
        metadata: { positive_ref: ref.positive, positive_cmp: cmp.positive },
      })
      .select()
      .single();

    if (alert && audit) {
      const severity = di < 0.6 || di > 1.5 ? "critical" : "warning";
      await supabase.from("fairness_findings").insert({
        audit_id: audit.id,
        severity,
        title: `Disparidade detectada: ${metricName} por ${protectedAttr}`,
        description: `Grupo "${cmp.group}" apresenta taxa ${(cmp.rate * 100).toFixed(1)}% vs referência "${ref.group}" ${(ref.rate * 100).toFixed(1)}% (DI=${di.toFixed(2)}, SPD=${(spd * 100).toFixed(1)}pp).`,
        recommended_action: di < 0.8
          ? "Investigar barreiras de acesso ou viés de coleta. Considerar intervenção direcionada."
          : "Investigar concentração de oportunidades. Verificar se o acesso está equilibrado.",
      });
    }
    findings.push({ metric: metricName, ref: ref.group, cmp: cmp.group, di, spd, alert });
  }
  return findings;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    // Auth: only admin_rede can trigger
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) return new Response(JSON.stringify({ error: "unauthorized" }), { status: 401, headers: corsHeaders });

    const token = authHeader.replace("Bearer ", "");
    const { data: { user } } = await supabaseAdmin.auth.getUser(token);
    if (!user) return new Response(JSON.stringify({ error: "unauthorized" }), { status: 401, headers: corsHeaders });

    const { data: roles } = await supabaseAdmin.from("user_roles").select("role").eq("user_id", user.id);
    const isAdmin = roles?.some((r: { role: string }) => r.role === "admin_rede");
    if (!isAdmin) return new Response(JSON.stringify({ error: "forbidden" }), { status: 403, headers: corsHeaders });

    const findings: FairnessFinding[] = [];

    // === Metric 1: AI access rate by gender ===
    const { data: aiByGender } = await supabaseAdmin.rpc("compute_ai_access_by_demographic", {
      p_attribute: "gender",
    }).select() as { data: unknown };

    // Fallback: compute inline via raw counts
    const { data: dems } = await supabaseAdmin
      .from("demographic_attributes")
      .select("user_id, gender, race_self_declared, region")
      .eq("consent_given", true);

    if (dems && dems.length >= 20) {
      // AI usage by gender
      const userIds = dems.map((d: { user_id: string }) => d.user_id);
      const { data: aiUsers } = await supabaseAdmin
        .from("ai_usage_log")
        .select("user_id")
        .in("user_id", userIds)
        .gte("created_at", new Date(Date.now() - 30 * 86400000).toISOString());
      const aiSet = new Set(aiUsers?.map((u: { user_id: string }) => u.user_id));

      for (const attr of ["gender", "race_self_declared", "region"] as const) {
        const groupMap = new Map<string, { positive: number; total: number }>();
        for (const d of dems) {
          const key = d[attr] || "não-declarado";
          if (key === "não-declarado") continue;
          const g = groupMap.get(key) || { positive: 0, total: 0 };
          g.total++;
          if (aiSet.has(d.user_id)) g.positive++;
          groupMap.set(key, g);
        }
        const groups: GroupStats[] = Array.from(groupMap.entries()).map(([group, v]) => ({
          group, positive: v.positive, total: v.total, rate: v.total > 0 ? v.positive / v.total : 0,
        }));
        const f = await auditMetric(supabaseAdmin, "ai_access_30d", attr, groups, 10);
        findings.push(...f);
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        audited_at: new Date().toISOString(),
        findings_count: findings.length,
        alerts: findings.filter((f) => f.alert).length,
        sample_size: dems?.length || 0,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (e) {
    console.error("audit-ai-fairness error", e);
    return new Response(JSON.stringify({ error: String(e) }), { status: 500, headers: corsHeaders });
  }
});
