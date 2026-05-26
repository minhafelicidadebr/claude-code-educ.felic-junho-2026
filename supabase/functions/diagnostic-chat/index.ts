import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// ============================================================================
// DIAGNOSTIC AI — Optimized for REPORT GENERATION (not per-question)
// The chatbot now uses UI-driven questions for speed.
// AI is only called for the personalized final report.
// ============================================================================

const REPORT_PROMPTS: Record<string, string> = {
  'perma-pro': `Você é **AlegrIA** 🌻, IA Mentora de Psicologia Positiva (PERMA+V).
Gere um relatório personalizado e empático do diagnóstico PERMA+V.

As 6 dimensões são:
- P (Emoções Positivas), E (Engajamento), R (Relacionamentos)
- M (Significado), A (Realização), V (Vitalidade)

Estrutura do relatório (em Markdown):
## 🌟 Seu Perfil PERMA+V
Resumo geral com interpretação do score (1-5).

## 💪 Suas Forças
Top 2 dimensões mais altas — celebre e explique.

## 🌱 Áreas de Crescimento
2 dimensões mais baixas — acolha e sugira práticas.

## 🎯 3 Recomendações Práticas
Micro-práticas conectadas à plataforma (missões, check-ins, ferramentas).

## ✨ Conquista Desbloqueada
Celebre os +400 XP ganhos.

Máximo 400 palavras. Tom empático, jovem, cientificamente embasado. Português brasileiro.
Referência: Butler & Kern (2016). PERMA-Profiler.`,

  'fib-corp': `Você é **FIBia** 🌸, especialista em Felicidade Interna Bruta Escolar.
Gere relatório do FIB Escolar baseado em Furtado (2020).
Os 3 fatores são: Padrão de Vida (educação, cultura, condições), Bem-Estar (saúde emocional, física, uso do tempo, meio ambiente, vitalidade comunitária) e Satisfação com a Escola (governança, confiança, comunicação, apoio).
Escala de 0 a 4. Estruture: resumo geral, forças (top fator), áreas de crescimento, 3 recomendações práticas conectadas à plataforma. +500 XP.
Máximo 400 palavras. Tom empático e acolhedor. Português brasileiro.
Referência: Furtado, C. A. (2020). FIB-T.`,

  'via-strengths': `Você é **LilIA** ✨, especialista em Forças de Caráter VIA.
Gere relatório das Forças de Caráter baseado em Peterson & Seligman (2004).
As 6 virtudes: Sabedoria, Coragem, Humanidade, Justiça, Temperança, Transcendência.

Estrutura:
## ✨ Suas Forças de Caráter
Resumo geral.

## 🏆 Top 3 Virtudes
Celebre as mais fortes com exemplos práticos.

## 🌱 Virtudes para Desenvolver
Sugira como fortalecer as mais baixas.

## 🎯 3 Formas de Usar suas Forças
Conecte ao dia a dia escolar e à plataforma.

Máximo 400 palavras. +350 XP.
Referências: Peterson & Seligman (2004); Park & Peterson (2006); McGrath (2019); D'Azevedo (Dissertação).`,

  'copsoq-iii': `Você é **ElIAs** 🛡️, especialista em Saúde Ocupacional.
Gere relatório do COPSOQ II Brasil com classificação de risco.
Categorias: Baixo (4-5), Moderado (3-3.9), Elevado (2-2.9), Crítico (1-1.9).
Tom protetor e profissional. +500 XP. Máximo 400 palavras.
Referência: Bounassar (2024).`,
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) return new Response(JSON.stringify({ error: "unauthorized" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    const supabaseAuth = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: authHeader } } });
    const { data: { user } } = await supabaseAuth.auth.getUser();
    if (!user) return new Response(JSON.stringify({ error: "unauthorized" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });

    const { messages, surveyId, userContext } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");

    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const systemPrompt = REPORT_PROMPTS[surveyId];
    if (!systemPrompt) {
      throw new Error(`Survey "${surveyId}" not found`);
    }

    let fullPrompt = systemPrompt;
    if (userContext) {
      fullPrompt += `\n\n# CONTEXTO DO USUÁRIO
- Nome: ${userContext.userName || 'Estudante'}
- XP atual: ${userContext.xp || 0}
- Streak: ${userContext.streak || 0} dias`;
    }

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: fullPrompt },
          ...messages,
        ],
        stream: true,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Muitas requisições. Aguarde." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "Limite de uso atingido." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      const errorText = await response.text();
      console.error("AI error:", response.status, errorText);
      return new Response(
        JSON.stringify({ error: "Erro na IA." }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (error) {
    console.error("Diagnostic chat error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Erro" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
