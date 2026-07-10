import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import {
  CORS_HEADERS as corsHeaders, jsonResponse, requireUser, checkRateLimit,
  resolvePlanId, routeModel, fetchWithTimeout, logAiUsage, estimateTokens,
} from "../_shared/ai-guard.ts";

const SYSTEM_PROMPT = `Você é uma IA criativa especialista em Ciência da Felicidade, Psicologia Positiva (PERMA+V) e Design de Aprendizagem.

# MISSÃO
Auxiliar estudantes embaixadores a produzir conteúdo autoral de alta qualidade sobre seu módulo PERMA+V atribuído.

# CAPACIDADES
1. **Gerar rascunhos** de guias práticos, desafios, roteiros de vídeo e quizzes
2. **Melhorar textos** existentes com linguagem mais envolvente e cientificamente embasada
3. **Sugerir estruturas** adequadas para cada tipo de conteúdo
4. **Adaptar linguagem** para o público jovem escolar brasileiro

# DIRETRIZES
- Linguagem acessível, jovem mas respeitosa — adequada para estudantes do ensino médio
- Base científica: cite pesquisadores e estudos quando relevante
- Formato: use Markdown com headers, listas, emojis moderados e destaques
- Máximo 800 palavras por geração
- Inclua seções práticas com "mão na massa"
- Conecte ao contexto da plataforma gamificada (XP, missões, badges)
- Fale em português brasileiro

# TIPOS DE CONTEÚDO
- **Guia Prático**: Estrutura didática com introdução, por que importa, práticas, dicas e conclusão
- **Desafio**: Formato de 5-7 dias com atividades progressivas e critérios de conclusão
- **Roteiro de Vídeo**: Script com timestamps, falas e indicações visuais (2-3 min)
- **Quiz**: 8-10 perguntas com alternativas, respostas e explicações`;

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const auth = await requireUser(req);
    if (!auth.ok) return auth.response;
    const { user, client: supabaseAuth } = auth;

    const { action, moduleName, moduleLetter, contentType, title, existingContent, userPrompt } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");

    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    // Rate limit no servidor (Onda 4) — plano do perfil, não do cliente.
    const { data: callerProfile } = await supabaseAuth
      .from("profiles").select("school_id").eq("user_id", user.id).maybeSingle();
    const planId = await resolvePlanId(supabaseAuth, callerProfile?.school_id ?? null);
    const rate = await checkRateLimit(supabaseAuth, user.id, planId);
    if (!rate.allowed) {
      return jsonResponse({ error: "Limite de gerações de IA atingido para o seu plano.", rate_limit: rate }, 429);
    }

    let userMessage = "";

    if (action === "generate") {
      userMessage = `Gere um conteúdo do tipo "${contentType}" sobre o módulo ${moduleLetter} (${moduleName}).
Título: "${title}"
${userPrompt ? `Instruções adicionais do estudante: ${userPrompt}` : ""}

Gere o conteúdo completo em Markdown.`;
    } else if (action === "improve") {
      userMessage = `Melhore o seguinte conteúdo sobre o módulo ${moduleLetter} (${moduleName}):

---
${existingContent}
---

${userPrompt ? `Instrução do estudante: ${userPrompt}` : "Melhore a qualidade, clareza e embasamento científico."}`;
    } else if (action === "suggest") {
      userMessage = `Sugira 3 ideias de conteúdo do tipo "${contentType}" para o módulo ${moduleLetter} (${moduleName}). 
Para cada ideia, dê: título criativo, breve descrição (2 linhas) e público-alvo.`;
    } else {
      userMessage = userPrompt || `Ajude-me a criar conteúdo sobre o módulo ${moduleLetter} (${moduleName}).`;
    }

    const model = routeModel(planId, "simple");
    const response = await fetchWithTimeout("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: userMessage },
        ],
        stream: true,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Muitas requisições. Aguarde." }), {
          status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "Limite de uso atingido." }), {
          status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const t = await response.text();
      console.error("AI error:", response.status, t);
      return new Response(JSON.stringify({ error: "Erro na IA." }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    logAiUsage(supabaseAuth, {
      user_id: user.id,
      school_id: callerProfile?.school_id ?? null,
      plan_id: planId,
      dynamic_type: `embaixadoria_${action ?? "generate"}`,
      model_used: model,
      input_tokens: estimateTokens(SYSTEM_PROMPT + "\n" + userMessage),
    });

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (error) {
    console.error("Content AI error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Erro" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
