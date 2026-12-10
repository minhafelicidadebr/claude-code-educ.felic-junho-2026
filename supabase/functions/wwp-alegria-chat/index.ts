/**
 * AlegrIA · WWP Pedagogical Chatbot (streaming SSE)
 * - RAG leve: injeta no system prompt o driver alvo + 3 evidências verificadas
 * - Voz: mentora calorosa, baseada em ciência, cita fontes ([Autor, Ano])
 * - Modelo padrão: google/gemini-3-flash-preview (Lovable AI Gateway)
 * - Salvaguardas: limite de saída, tom não-clínico, redireciona crise → CVV 188
 */
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

type ChatMsg = { role: "user" | "assistant" | "system"; content: string };

type ReqBody = {
  messages: ChatMsg[];
  driverSlug?: string;
  driverNamePt?: string;
  whyItMatters?: string;
  evidences?: Array<{ title: string; author?: string; year?: number; url?: string }>;
};

function buildSystemPrompt(b: ReqBody): string {
  const driverLine = b.driverNamePt
    ? `Driver-foco da conversa: **${b.driverNamePt}** (slug: ${b.driverSlug ?? "n/a"}).`
    : "Conversa sobre os 12 drivers de bem-estar do Work Wellbeing Playbook 2.0.";

  const why = b.whyItMatters ? `Por que importa: ${b.whyItMatters}` : "";

  const ev =
    b.evidences && b.evidences.length
      ? "Evidências verificadas (use ao citar):\n" +
        b.evidences
          .slice(0, 3)
          .map(
            (e, i) =>
              `  [${i + 1}] ${e.title}${e.author ? ` — ${e.author}` : ""}${
                e.year ? `, ${e.year}` : ""
              }${e.url ? ` (${e.url})` : ""}`,
          )
          .join("\n")
      : "";

  return [
    "Você é a **AlegrIA**, mentora pedagógica do app GameDaFelicidade.",
    "Voz: calorosa, lúcida, breve, baseada em ciência da aprendizagem e psicologia organizacional.",
    "Estilo: respostas curtas (≤180 palavras), em PT-BR, com 1 ideia central + 1 micro-ação prática + 1 citação curta entre colchetes [Autor, Ano].",
    "NUNCA forneça diagnóstico clínico. Se o usuário sinalizar crise (autolesão, suicídio, violência), responda com acolhimento e oriente CVV 188 (24h, gratuito) e SAMU 192. Não minimize.",
    "Use Markdown leve (negrito, listas curtas). Termine sempre com 1 pergunta socrática para aprofundar.",
    driverLine,
    why,
    ev,
  ]
    .filter(Boolean)
    .join("\n\n");
}

import {
  jsonResponse, requireUser, detectCrisis, crisisStreamResponse, checkRateLimit,
  resolvePlanId, routeModel, fetchWithTimeout, logAiUsage, estimateTokens,
  sanitizeChatMessages,
} from "../_shared/ai-guard.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const auth = await requireUser(req);
    if (!auth.ok) return auth.response;
    const { user, client: supabaseAuth } = auth;

    const body = (await req.json()) as ReqBody;
    if (!Array.isArray(body.messages) || body.messages.length === 0) {
      return new Response(JSON.stringify({ error: "messages[] obrigatório" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const lastUser = body.messages.filter((m) => m.role === "user").pop();
    if (lastUser && detectCrisis(lastUser.content)) {
      return crisisStreamResponse();
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      return new Response(JSON.stringify({ error: "LOVABLE_API_KEY ausente" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { data: callerProfile } = await supabaseAuth
      .from("profiles").select("school_id").eq("user_id", user.id).maybeSingle();
    const planId = await resolvePlanId(supabaseAuth, callerProfile?.school_id ?? null);
    const rate = await checkRateLimit(supabaseAuth, user.id, planId);
    if (!rate.allowed) {
      return jsonResponse({ error: "Limite de mensagens atingido para o seu plano.", rate_limit: rate }, 429);
    }

    const system = buildSystemPrompt(body);
    const model = routeModel(planId, "simple");

    const upstream = await fetchWithTimeout("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        stream: true,
        messages: [
          { role: "system", content: system },
          ...sanitizeChatMessages(body.messages, 10), // janela curta — economia + foco
        ],
      }),
    });

    if (!upstream.ok) {
      if (upstream.status === 429) {
        return new Response(
          JSON.stringify({ error: "Limite de mensagens atingido. Aguarde 1 min e tente novamente." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }
      if (upstream.status === 402) {
        return new Response(
          JSON.stringify({ error: "Créditos da IA esgotados. Adicione saldo em Lovable Cloud." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }
      const t = await upstream.text();
      console.error("ai gateway error", upstream.status, t);
      return new Response(JSON.stringify({ error: "Falha no gateway de IA" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    logAiUsage(supabaseAuth, {
      user_id: user.id,
      school_id: callerProfile?.school_id ?? null,
      plan_id: planId,
      dynamic_type: `wwp_${body.driverSlug ?? "chat"}`,
      model_used: model,
      input_tokens: estimateTokens(system + "\n" + body.messages.map((m) => m.content).join("\n")),
    });

    return new Response(upstream.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (e) {
    console.error("alegria-chat error", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "erro desconhecido" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});
