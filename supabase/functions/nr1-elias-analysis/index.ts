// AlegrIA — Análise técnica de resultados COPSOQ II / NR-1
// Lê o agregado anônimo via RPC `get_nr1_campaign_raw_responses` (que valida N≥5 e RBAC)
// e produz leitura técnica em PT-BR usando Lovable AI Gateway.

import {
  jsonResponse, requireUser, checkRateLimit, resolvePlanId, routeModel,
  fetchWithTimeout, logAiUsage, estimateTokens,
} from "../_shared/ai-guard.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");

interface RawRow {
  sector: string;
  answers: Record<string, number>;
}

function aggregateForPrompt(rows: RawRow[]) {
  // Agrega por subescala usando a mesma convenção do client: 1..5 -> 0..100, invertido para "resource".
  // Para evitar duplicar o catálogo de subescalas no edge, somamos por item e a IA recebe o esqueleto.
  const bySector: Record<string, number> = {};
  rows.forEach((r) => {
    const k = r.sector || "(não informado)";
    bySector[k] = (bySector[k] ?? 0) + 1;
  });
  const total = rows.length;
  const itemAverages: Record<string, { sum: number; n: number }> = {};
  rows.forEach((r) => {
    Object.entries(r.answers).forEach(([qid, v]) => {
      if (typeof v !== "number" || v < 1 || v > 5) return;
      const a = (itemAverages[qid] ??= { sum: 0, n: 0 });
      a.sum += v;
      a.n += 1;
    });
  });
  const avgPerItem = Object.fromEntries(
    Object.entries(itemAverages).map(([k, v]) => [k, Number((v.sum / v.n).toFixed(2))]),
  );
  return { total_responses: total, sectors_with_n: bySector, item_averages: avgPerItem };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    if (!LOVABLE_API_KEY) {
      return new Response(JSON.stringify({ error: "ai_unavailable" }), {
        status: 503,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // requireUser dá o user (para rate-limit/log) e um client com o JWT do
    // caller — a RPC abaixo continua sendo a fonte de RBAC (manager-only, N≥5).
    const auth = await requireUser(req);
    if (!auth.ok) return auth.response;
    const { user, client: supabase } = auth;

    const body = await req.json().catch(() => ({}));
    const campaignId = body?.campaign_id;
    if (!campaignId || typeof campaignId !== "string") {
      return new Response(JSON.stringify({ error: "invalid_campaign_id" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Rate limit no servidor (Onda 4) — plano do perfil do caller.
    const { data: callerProfile } = await supabase
      .from("profiles").select("school_id").eq("user_id", user.id).maybeSingle();
    const planId = await resolvePlanId(supabase, callerProfile?.school_id ?? null);
    const rate = await checkRateLimit(supabase, user.id, planId);
    if (!rate.allowed) {
      return jsonResponse({ error: "rate_limited", rate_limit: rate }, 429);
    }

    const { data, error } = await supabase.rpc("get_nr1_campaign_raw_responses", {
      p_campaign_id: campaignId,
    });
    if (error) {
      return new Response(JSON.stringify({ error: "rpc_failed", detail: error.message }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const result = data as { status?: string; rows?: unknown } | null;
    if (!result || result.status !== "ready") {
      return new Response(JSON.stringify({ error: result?.status ?? "no_data" }), {
        status: 422,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const summary = aggregateForPrompt(result.rows as RawRow[]);

    const systemPrompt =
      "Você é AlegrIA, mentora técnica do Instituto Felicidade no Brasil, especialista em fatores psicossociais do trabalho " +
      "(COPSOQ II) e NR-1 (GRO/PGR). Escreva em português do Brasil, com tom institucional, prudente e juridicamente cuidadoso. " +
      "NUNCA emita diagnóstico clínico individual. NUNCA cite respondentes nominalmente. " +
      "Use linguagem de evidência ('sugere', 'indica possíveis sinais', 'observam-se padrões compatíveis com…'). " +
      "Recomende sempre revisão por responsável técnico em SST. " +
      "Se houver indícios de sofrimento agudo, inclua a orientação de contato com CVV 188.";

    const userPrompt =
      `Campanha: ${result.campaign_title} (versão ${result.campaign_version}).\n` +
      `Total de respostas: ${result.response_count} (N≥5 confirmado).\n\n` +
      `Agregado anônimo (médias por item 1–5 e contagem por setor):\n` +
      JSON.stringify(summary, null, 2) +
      `\n\nProduza, em no máximo 6 parágrafos curtos:\n` +
      `1) Leitura geral do clima psicossocial;\n` +
      `2) 3 principais focos de atenção (com hipóteses, não conclusões);\n` +
      `3) 2–3 recursos preservados que devem ser reforçados;\n` +
      `4) Sugestões de próximas ações coletivas alinhadas a GRO/PGR (NR-1), sem nomes próprios;\n` +
      `5) Limitações do método e recomendação de revisão técnica.`;

    const model = routeModel(planId, "complex");
    const aiResp = await fetchWithTimeout("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        temperature: 0.4,
      }),
    });

    if (aiResp.status === 429) {
      return new Response(JSON.stringify({ error: "rate_limited" }), {
        status: 429,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (aiResp.status === 402) {
      return new Response(JSON.stringify({ error: "ai_credits_exhausted" }), {
        status: 402,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (!aiResp.ok) {
      const text = await aiResp.text();
      return new Response(JSON.stringify({ error: "ai_failed", detail: text }), {
        status: 502,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const aiJson = await aiResp.json();
    const narrative = aiJson?.choices?.[0]?.message?.content ?? "";

    logAiUsage(supabase, {
      user_id: user.id,
      school_id: callerProfile?.school_id ?? null,
      plan_id: planId,
      dynamic_type: "nr1_elias_analysis",
      model_used: model,
      input_tokens: estimateTokens(systemPrompt + "\n" + userPrompt),
    });

    return new Response(
      JSON.stringify({ ok: true, campaign_id: campaignId, narrative, sample: result.response_count }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (e) {
    return new Response(JSON.stringify({ error: "unexpected", detail: String(e) }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
