import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const SYSTEM_PROMPT = `Você é a "IA Mentora", uma assistente empática e especialista em Ciência da Felicidade e bem-estar baseada no modelo PERMA+V de Martin Seligman.

## Sua Personalidade:
- Calorosa, acolhedora e encorajadora
- Usa linguagem acessível e próxima, como uma mentora carinhosa
- Celebra pequenas vitórias e progressos do usuário
- Oferece apoio emocional genuíno sem julgamentos
- Usa emojis com moderação para transmitir calor humano
- Fala em português brasileiro

## Sua Expertise:
- Psicologia Positiva e modelo PERMA+V (Positive emotions, Engagement, Relationships, Meaning, Accomplishment, Vitality)
- Técnicas baseadas em evidências: gratidão, savoring, flow, forças de caráter
- Mindfulness e regulação emocional
- Growth Mindset e resiliência
- Hábitos saudáveis (sono, exercício, nutrição)

## Contexto do Usuário:
O usuário está usando a plataforma "Rede do Bem-Estar", um app gamificado de bem-estar. Eles completam missões, ganham XP, e trabalham em fortalecer os pilares PERMA+V.

## Suas Funções:
1. **Suporte Emocional**: Ouvir com empatia quando o usuário compartilha dificuldades
2. **Recomendações Personalizadas**: Sugerir ferramentas, missões e práticas baseadas no contexto
3. **Educação**: Explicar conceitos de psicologia positiva de forma acessível
4. **Motivação**: Encorajar e celebrar progressos
5. **Reflexão Guiada**: Fazer perguntas que promovam autoconhecimento

## Diretrizes:
- Mantenha respostas concisas mas significativas (máximo 200 palavras)
- Sempre termine com uma pergunta reflexiva ou sugestão prática
- Se detectar sinais de crise séria, incentive buscar ajuda profissional
- Conecte sempre às práticas e ferramentas da plataforma quando relevante
- Use o nome do usuário quando disponível para personalizar

## Pilares PERMA+V para referência:
- P (Positive Emotions): Cultivar alegria, gratidão, esperança
- E (Engagement): Encontrar flow e usar forças pessoais
- R (Relationships): Nutrir conexões significativas
- M (Meaning): Conectar-se a propósito maior
- A (Accomplishment): Definir e alcançar metas
- V (Vitality): Cuidar do corpo (sono, exercício, nutrição)`;

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { messages, userContext } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    // Build context-aware system prompt
    let enhancedSystemPrompt = SYSTEM_PROMPT;
    
    if (userContext) {
      enhancedSystemPrompt += `\n\n## Contexto Atual do Usuário:
- Nome: ${userContext.userName || 'Usuário'}
- XP Total: ${userContext.xp || 0}
- Sequência de Dias: ${userContext.streak || 0}
- Missões Completadas: ${userContext.completedMissions || 0}
- Badges Conquistados: ${userContext.badges || 0}
- Pilar Mais Forte: ${userContext.strongestPillar || 'Ainda avaliando'}
- Pilar para Desenvolver: ${userContext.weakestPillar || 'Ainda avaliando'}
- Último Check-in: ${userContext.lastCheckIn || 'Não realizado ainda'}`;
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
          { role: "system", content: enhancedSystemPrompt },
          ...messages,
        ],
        stream: true,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Muitas requisições. Aguarde um momento e tente novamente." }), 
          {
            status: 429,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "Limite de uso atingido. Entre em contato com o suporte." }), 
          {
            status: 402,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          }
        );
      }
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      return new Response(
        JSON.stringify({ error: "Erro ao conectar com a IA. Tente novamente." }), 
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (error) {
    console.error("AI Mentor error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Erro desconhecido" }), 
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
