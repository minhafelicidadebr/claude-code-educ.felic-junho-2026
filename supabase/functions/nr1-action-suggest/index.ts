// ============================================
// EDGE FUNCTION: nr1-action-suggest (Fase G)
// Sugere próximas ações do Plano NR-1 com base em
// scores agregados COPSOQ + matriz playbook canônica,
// via Lovable AI Gateway (Gemini 2.5 Pro).
//
// O cliente envia rows já filtradas pela RPC server-side
// `get_copsoq_aggregated_scores` (N≥5 garantido) — assim
// não duplicamos lógica de autorização/anonimização aqui.
// ============================================

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface CopsoqRow {
  factor: string;
  avg_score: number | null;
  risk_level: 'low' | 'medium' | 'high' | 'insufficient_n';
  respondents: number;
  meets_min_n: boolean;
}

interface RequestBody {
  schoolId: string;
  rows: CopsoqRow[];
  context?: {
    school_name?: string;
    cycle_label?: string;
    existing_actions?: number;
  };
}

interface SuggestedAction {
  title: string;
  factor: string;
  rationale: string;
  driver: string;
  priority: 'critica' | 'alta' | 'media' | 'baixa';
  owner_role: 'gestor_escolar' | 'professor_mentor' | 'rh' | 'sesmt' | 'direcao';
  horizon_days: number;
  expected_evidence: string;
  human_validation_required: boolean;
}

const SYSTEM_PROMPT = `Você é um conselho técnico interdisciplinar (PhD em psicologia organizacional, ergonomia, NR-1/MTE, COPSOQ III).
Sua tarefa: sugerir entre 3 e 5 PRÓXIMAS AÇÕES auditáveis para o Plano NR-1 de uma escola, com base nos scores COPSOQ agregados (N≥5, sem PII).

Regras inegociáveis:
- Priorize subescalas com risco alto/médio. Ignore "insufficient_n".
- Ações devem ser de PREVENÇÃO PRIMÁRIA (estrutura/processo), nunca clínicas individuais.
- Para subescalas burnout, depressive, stress, emotional_demands → marque human_validation_required=true.
- Cite a subescala COPSOQ no campo "factor" exatamente como recebida.
- "owner_role" deve ser o papel funcional MAIS adequado para liderar a ação.
- "horizon_days" ∈ {15, 30, 60, 90}.
- "expected_evidence" deve ser concreta e verificável (ex.: "ata da roda de escuta com lista de presença anonimizada").
- Português-BR claro, técnico, sem jargão vazio.

Retorne EXATAMENTE este JSON (sem markdown, sem prosa):
{
  "actions": [
    {
      "title": "string",
      "factor": "string",
      "rationale": "string (1-2 frases citando o score)",
      "driver": "string (driver Playbook 2.0)",
      "priority": "critica|alta|media|baixa",
      "owner_role": "gestor_escolar|professor_mentor|rh|sesmt|direcao",
      "horizon_days": 15|30|60|90,
      "expected_evidence": "string",
      "human_validation_required": true|false
    }
  ],
  "summary": "string (resumo executivo em 2 frases)"
}`;

import {
  jsonResponse, requireUser, checkRateLimit, resolvePlanId, routeModel,
  fetchWithTimeout, logAiUsage, estimateTokens,
} from "../_shared/ai-guard.ts";

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  try {
    const authResult = await requireUser(req);
    if (!authResult.ok) return authResult.response;
    const { user, client: supabaseAuth } = authResult;

    const body = (await req.json()) as RequestBody;
    if (!body?.schoolId || !Array.isArray(body.rows)) {
      return new Response(JSON.stringify({ error: 'invalid_body' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const usable = body.rows.filter(
      (r) => r.meets_min_n && r.risk_level !== 'insufficient_n' && r.risk_level !== 'low',
    );
    if (usable.length === 0) {
      return new Response(
        JSON.stringify({
          actions: [],
          summary: 'Nenhuma subescala em risco médio/alto detectada — mantenha cadência de monitoramento.',
          skipped: true,
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    // Rate limit no servidor (Onda 4). O escopo por escola do agregado já
    // é garantido pela RPC get_copsoq_aggregated_scores que gerou body.rows;
    // aqui só resolvemos o plano do próprio perfil para o teto de custo.
    const { data: callerProfile } = await supabaseAuth
      .from("profiles").select("school_id").eq("user_id", user.id).maybeSingle();
    const planId = await resolvePlanId(supabaseAuth, callerProfile?.school_id ?? null);
    const rate = await checkRateLimit(supabaseAuth, user.id, planId);
    if (!rate.allowed) {
      return jsonResponse({ error: 'rate_limited', rate_limit: rate }, 429);
    }
    const model = routeModel(planId, "complex");

    const userPayload = JSON.stringify({
      school_id: body.schoolId,
      context: body.context ?? {},
      copsoq_aggregated: usable.map((r) => ({
        factor: r.factor,
        avg_score: r.avg_score,
        risk_level: r.risk_level,
        respondents: r.respondents,
      })),
    });

    const aiResp = await fetchWithTimeout('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${Deno.env.get('LOVABLE_API_KEY')}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: userPayload },
        ],
      }),
    });

    if (aiResp.status === 429) {
      return new Response(JSON.stringify({ error: 'rate_limited' }), {
        status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    if (aiResp.status === 402) {
      return new Response(JSON.stringify({ error: 'credits_exhausted' }), {
        status: 402, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    if (!aiResp.ok) {
      console.error('ai gateway error', aiResp.status, await aiResp.text());
      return new Response(JSON.stringify({ error: 'ai_failed' }), {
        status: 502, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const aiJson = await aiResp.json();
    const content = aiJson?.choices?.[0]?.message?.content;
    let parsed: { actions: SuggestedAction[]; summary: string };
    try {
      parsed = typeof content === 'string' ? JSON.parse(content) : content;
    } catch {
      return new Response(JSON.stringify({ error: 'invalid_ai_output' }), {
        status: 502, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const HUMAN_VAL = new Set(['burnout', 'depressive', 'stress', 'emotional_demands']);
    const actions = (parsed.actions ?? []).slice(0, 5).map((a) => ({
      ...a,
      human_validation_required: a.human_validation_required || HUMAN_VAL.has(a.factor),
    }));

    logAiUsage(supabaseAuth, {
      user_id: user.id,
      school_id: callerProfile?.school_id ?? null,
      plan_id: planId,
      dynamic_type: 'nr1_action_suggest',
      model_used: model,
      input_tokens: estimateTokens(SYSTEM_PROMPT + '\n' + userPayload),
    });

    return new Response(
      JSON.stringify({ actions, summary: parsed.summary ?? '', generated_at: new Date().toISOString() }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    );
  } catch (err) {
    console.error('nr1-action-suggest fatal', err);
    return new Response(JSON.stringify({ error: 'internal_error' }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
