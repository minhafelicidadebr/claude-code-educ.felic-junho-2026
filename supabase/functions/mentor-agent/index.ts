// ============================================================
// MENTOR AGENT — Goal-driven autonomous AI mentor (Sprint 10)
// Tool calling with Lovable AI Gateway (Gemini 2.5 Flash)
// ============================================================

import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import {
  jsonResponse, requireUser, checkRateLimit, resolvePlanId, routeModel,
  fetchWithTimeout, logAiUsage, estimateTokens,
} from "../_shared/ai-guard.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const LOVABLE_AI_KEY = Deno.env.get("LOVABLE_API_KEY");
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

// ── Tool schemas (OpenAI-compatible) ────────────────────────
const TOOLS = [
  {
    type: "function",
    function: {
      name: "schedule_checkin",
      description: "Sugere ao usuário fazer um check-in emocional. Use quando o usuário ficou sem check-in por 2+ dias.",
      parameters: {
        type: "object",
        properties: {
          urgency: { type: "string", enum: ["low", "medium", "high"] },
          message: { type: "string", description: "Mensagem acolhedora em português brasileiro" },
        },
        required: ["urgency", "message"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "recommend_practice",
      description: "Recomenda uma prática socioemocional baseada no contexto do usuário.",
      parameters: {
        type: "object",
        properties: {
          practice_type: { type: "string", enum: ["respiracao", "gratidao", "mindfulness", "movimento", "diario"] },
          duration_min: { type: "number", description: "Duração estimada em minutos (3-15)" },
          rationale: { type: "string", description: "Por que esta prática agora?" },
        },
        required: ["practice_type", "duration_min", "rationale"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "notify_mentor",
      description: "Notifica o mentor humano da escola para acompanhamento. Use quando há sinais consistentes de baixo bem-estar.",
      parameters: {
        type: "object",
        properties: {
          severity: { type: "string", enum: ["info", "warning", "urgent"] },
          summary: { type: "string", description: "Resumo objetivo (sem dados clínicos sensíveis)" },
        },
        required: ["severity", "summary"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "send_encouragement",
      description: "Envia mensagem de encorajamento positivo (ex: streak crescendo, marco alcançado).",
      parameters: {
        type: "object",
        properties: {
          milestone: { type: "string" },
          message: { type: "string" },
        },
        required: ["milestone", "message"],
      },
    },
  },
];

interface UserContext {
  userId: string;
  daysNoCheckin: number;
  streak: number;
  riskTier: string;
  recentMood: number | null;
  activeGoals: Array<{ goal_type: string; current_value: number; target_value: number }>;
}

// deno-lint-ignore no-explicit-any
async function gatherContext(supabase: any, userId: string): Promise<UserContext> {
  const { data: lastCheckin } = await supabase
    .from("check_ins")
    .select("created_at, mood")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  const { data: stats } = await supabase
    .from("gamification_stats")
    .select("streak")
    .eq("user_id", userId)
    .maybeSingle();

  const { data: risk } = await supabase
    .from("risk_predictions")
    .select("risk_tier")
    .eq("user_id", userId)
    .order("predicted_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  const { data: goals } = await supabase
    .from("agent_goals")
    .select("goal_type, current_value, target_value")
    .eq("user_id", userId)
    .eq("status", "active");

  const daysNoCheckin = lastCheckin
    ? Math.floor((Date.now() - new Date(lastCheckin.created_at as string).getTime()) / 86400000)
    : 14;

  return {
    userId,
    daysNoCheckin,
    streak: (stats?.streak as number) ?? 0,
    riskTier: (risk?.risk_tier as string) ?? "low",
    recentMood: (lastCheckin?.mood as number | undefined) ?? null,
    activeGoals: (goals ?? []) as UserContext["activeGoals"],
  };
}

async function executeAction(
  // deno-lint-ignore no-explicit-any
  supabase: any,
  userId: string,
  toolName: string,
  args: Record<string, unknown>,
  reasoning: string,
): Promise<string | undefined> {
  // 1) Persist agent_actions log
  const { data: action } = await supabase
    .from("agent_actions")
    .insert({
      user_id: userId,
      action_type: toolName,
      action_payload: args,
      reasoning,
      outcome: "pending",
    })
    .select("id")
    .single();

  // 2) Side effects
  switch (toolName) {
    case "schedule_checkin":
    case "recommend_practice":
    case "send_encouragement": {
      const message = (args.message as string) ?? (args.rationale as string) ?? "Sua jornada importa 💚";
      await supabase.from("notifications").insert({
        user_id: userId,
        type: "INFO",
        title: toolName === "send_encouragement" ? "Você está indo bem! 🌱" : "Mensagem da AlegrIA 💚",
        message,
        link_to: toolName === "schedule_checkin" ? "/check-in" : "/praticas",
      });
      break;
    }
    case "notify_mentor": {
      const { data: profile } = await supabase
        .from("profiles")
        .select("school_id")
        .eq("user_id", userId)
        .maybeSingle();
      if (profile?.school_id) {
        const { data: mentors } = await supabase
          .from("user_roles")
          .select("user_id, profiles!inner(school_id)")
          .in("role", ["professor_mentor", "gestor_escolar"])
          .eq("profiles.school_id", profile.school_id)
          .limit(5);
        if (mentors) {
          await supabase.from("notifications").insert(
            mentors.map((m: { user_id: string }) => ({
              user_id: m.user_id,
              type: "WARNING",
              title: "Acompanhamento sugerido",
              message: args.summary as string,
              link_to: "/admin/saude",
            })),
          );
        }
      }
      break;
    }
  }

  return action?.id as string | undefined;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const auth = await requireUser(req);
    if (!auth.ok) return auth.response;
    const { user, client: userClient } = auth;

    // Ações do agente (notificações, log) precisam de service role — mantido.
    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

    // Rate limit no servidor (Onda 4) — plano do perfil do usuário.
    const { data: callerProfile } = await userClient
      .from("profiles").select("school_id").eq("user_id", user.id).maybeSingle();
    const planId = await resolvePlanId(userClient, callerProfile?.school_id ?? null);
    const rate = await checkRateLimit(userClient, user.id, planId);
    if (!rate.allowed) {
      return jsonResponse({ error: "rate_limited", rate_limit: rate }, 429);
    }

    const ctx = await gatherContext(supabase, user.id);

    const systemPrompt = `Você é AlegrIA, mentora autônoma de bem-estar escolar.
Sua missão: identificar momentos onde uma intervenção gentil pode ajudar o usuário a florescer.
Princípios:
- Sempre compassiva, nunca julgadora.
- Em risco crítico (tier=critical), priorize notify_mentor com severity=urgent.
- Em sinais médios (sem check-in 3+ dias OU mood<3), use schedule_checkin ou recommend_practice.
- Em vitórias (streak crescendo), use send_encouragement.
- Use no MÁXIMO 2 tools por chamada. Se nada se aplica, responda apenas "noop".

Contexto atual do usuário:
- Dias sem check-in: ${ctx.daysNoCheckin}
- Streak atual: ${ctx.streak}
- Tier de risco: ${ctx.riskTier}
- Humor recente (1-5): ${ctx.recentMood ?? "n/d"}
- Metas ativas: ${ctx.activeGoals.length}`;

    const model = routeModel(planId, "simple");
    const aiResponse = await fetchWithTimeout("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_AI_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: "Avalie o estado atual e execute as melhores ações." },
        ],
        tools: TOOLS,
        tool_choice: "auto",
        temperature: 0.4,
      }),
    });

    if (aiResponse.status === 429) {
      return new Response(JSON.stringify({ error: "rate_limited" }), {
        status: 429,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (aiResponse.status === 402) {
      return new Response(JSON.stringify({ error: "credits_exhausted" }), {
        status: 402,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const ai = await aiResponse.json();
    const choice = ai.choices?.[0];
    const toolCalls = choice?.message?.tool_calls ?? [];
    const reasoning = choice?.message?.content ?? "";

    const executed: Array<{ tool: string; action_id?: string }> = [];
    for (const tc of toolCalls) {
      try {
        const args = JSON.parse(tc.function.arguments);
        const actionId = await executeAction(supabase, user.id, tc.function.name, args, reasoning);
        executed.push({ tool: tc.function.name, action_id: actionId });
      } catch (e) {
        console.error("[mentor-agent] tool exec failed", tc.function.name, e);
      }
    }

    logAiUsage(supabase, {
      user_id: user.id,
      school_id: callerProfile?.school_id ?? null,
      plan_id: planId,
      dynamic_type: "mentor_agent",
      model_used: model,
      input_tokens: estimateTokens(systemPrompt),
    });

    return new Response(
      JSON.stringify({
        success: true,
        executed,
        reasoning,
        context: { riskTier: ctx.riskTier, daysNoCheckin: ctx.daysNoCheckin, streak: ctx.streak },
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (e) {
    console.error("[mentor-agent] fatal", e);
    return new Response(JSON.stringify({ error: "internal_error", details: String(e) }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
