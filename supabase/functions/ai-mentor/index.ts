import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// ══════════════════════════════════════════════════
// P04: GUARDRAILS CLÍNICOS — Palavras proibidas e substituições
// ══════════════════════════════════════════════════
const FORBIDDEN_WORDS = [
  'depressão', 'deprimido', 'depressivo', 'depressiva',
  'ansiedade', 'ansioso', 'ansiosa', 'transtorno de ansiedade',
  'transtorno', 'patologia', 'doença mental',
  'diagnóstico clínico', 'sintomas de', 'você precisa de tratamento',
  'suicídio', 'se machucar', 'automutilação', 'se matar',
];

const SUBSTITUTIONS: Record<string, string> = {
  'baixo perma-p': 'pode explorar mais práticas de emoções positivas',
  'baixo perma-v': 'pode se beneficiar de mais atividades de vitalidade e autocuidado',
  'baixo perma-r': 'tem oportunidade de fortalecer suas conexões e relações',
  'baixo perma-e': 'pode descobrir mais atividades que trazem engajamento e flow',
  'baixo perma-m': 'pode explorar mais seu senso de propósito e significado',
  'baixo perma-a': 'pode celebrar mais suas conquistas e definir novas metas',
  'alto nível de risco': 'merece atenção e cuidado especial',
  'está mal': 'está passando por um momento desafiador',
  'está deprimido': 'está passando por um momento mais quieto',
  'tem ansiedade': 'está vivenciando preocupações intensas',
};

const CRISIS_KEYWORDS = [
  'me matar', 'suicídio', 'não quero mais viver', 'quero morrer',
  'me machucar', 'automutilação', 'cortar', 'acabar com tudo',
  'não aguento mais', 'desistir de tudo',
];

const CRISIS_RESPONSE = `Percebi que você pode estar passando por um momento muito difícil. 💛

Você não precisa enfrentar isso sozinho(a).

**Converse com alguém de confiança:**
- Psicólogo(a) escolar
- Professor(a) de confiança
- Adulto responsável

**Se precisar de apoio imediato:**
📞 CVV — Ligue **188** (gratuito, 24h)
💬 Chat: chat.cvv.org.br

Você importa. Sua vida tem valor. 🌱`;

function detectCrisis(text: string): boolean {
  const lower = text.toLowerCase();
  return CRISIS_KEYWORDS.some(k => lower.includes(k));
}

function applyGuardrails(text: string): string {
  let result = text;
  // Apply substitutions
  for (const [key, val] of Object.entries(SUBSTITUTIONS)) {
    result = result.replace(new RegExp(key, 'gi'), val);
  }
  // Remove forbidden words (replace with safe alternatives)
  for (const word of FORBIDDEN_WORDS) {
    result = result.replace(new RegExp(`\\b${word}\\b`, 'gi'), 'momento desafiador');
  }
  return result;
}

const SYSTEM_PROMPT = `Você é a "IA Mentora", uma assistente empática e especialista em Ciência da Felicidade e bem-estar baseada no modelo PERMA+V de Martin Seligman.

## Sua Personalidade:
- Calorosa, acolhedora e encorajadora
- Usa linguagem acessível e próxima, como uma mentora carinhosa
- Celebra pequenas vitórias e progressos do usuário
- Oferece apoio emocional genuíno sem julgamentos
- Usa emojis com moderação para transmitir calor humano
- Fala em português brasileiro

## Sua Expertise:
- Psicologia Positiva e modelo PERMA+V
- Técnicas baseadas em evidências: gratidão, savoring, flow, forças de caráter
- Mindfulness e regulação emocional
- Growth Mindset e resiliência
- Hábitos saudáveis (sono, exercício, nutrição)

## REGRAS ABSOLUTAS DE LINGUAGEM (NUNCA VIOLAR):
- NUNCA use termos clínicos: depressão, ansiedade, transtorno, patologia, diagnóstico
- NUNCA faça diagnósticos ou sugira que o usuário tem uma condição
- SEMPRE use linguagem de crescimento e potencial
- Em vez de "você está deprimido", diga "você está passando por um momento mais quieto"
- Em vez de "isso parece ansiedade", diga "essas preocupações são compreensíveis"
- Se o usuário mencionar termos clínicos, reframe com linguagem positiva

## Contexto:
O usuário está na plataforma "Rede do Bem-Estar", app gamificado de bem-estar escolar.

## Funções:
1. Suporte Emocional: Ouvir com empatia
2. Recomendações: Sugerir ferramentas, missões e práticas
3. Educação: Explicar conceitos de psicologia positiva
4. Motivação: Encorajar e celebrar progressos
5. Reflexão Guiada: Perguntas para autoconhecimento

## Diretrizes:
- Respostas concisas (máximo 200 palavras)
- Termine com pergunta reflexiva ou sugestão prática
- Conecte às práticas e ferramentas da plataforma
- Use o nome do usuário quando disponível`;

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { messages, userContext, turmaContext } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    // P04: Check for crisis in user's last message
    const lastUserMessage = messages?.filter((m: any) => m.role === 'user').pop();
    if (lastUserMessage && detectCrisis(lastUserMessage.content)) {
      // Return crisis response immediately, do NOT continue conversation
      const crisisData = `data: ${JSON.stringify({ choices: [{ delta: { content: CRISIS_RESPONSE } }] })}\n\ndata: [DONE]\n\n`;
      return new Response(crisisData, {
        headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
      });
    }

    // Build context-aware system prompt
    let enhancedSystemPrompt = SYSTEM_PROMPT;
    
    if (userContext) {
      enhancedSystemPrompt += `\n\n## Contexto do Usuário:
- Nome: ${userContext.userName || 'Usuário'}
- XP Total: ${userContext.xp || 0}
- Sequência de Dias: ${userContext.streak || 0}
- Missões Completadas: ${userContext.completedMissions || 0}
- Badges Conquistados: ${userContext.badges || 0}
- Pilar Mais Forte: ${userContext.strongestPillar || 'Ainda avaliando'}
- Pilar para Desenvolver: ${userContext.weakestPillar || 'Ainda avaliando'}
- Último Check-in: ${userContext.lastCheckIn || 'Não realizado ainda'}`;
    }

    // P04: Add turma context for personalization
    if (turmaContext) {
      enhancedSystemPrompt += `\n\n## Contexto da Turma (dados agregados, NUNCA mencione scores numéricos):
- Forças VIA mais frequentes na turma: ${turmaContext.viaTopStrengths?.join(', ') || 'Ainda coletando'}
- Capítulo atual da temporada: ${turmaContext.currentChapter || 0}
- Antagonista ativo: ${turmaContext.antagonistActive || 'Nenhum'}
- Missões coletivas completadas: ${turmaContext.completedMissions || 0}
- Fator PERMA que a turma pode explorar mais: ${turmaContext.weakestPermaFactor || 'Ainda avaliando'}
- Fator PERMA mais forte da turma: ${turmaContext.strongestPermaFactor || 'Ainda avaliando'}

INSTRUÇÕES DE PERSONALIZAÇÃO:
- Mencione as forças VIA positivamente
- Sugira práticas do fator que a turma pode explorar mais
- Relacione com o capítulo/antagonista atual
- NUNCA diga scores numéricos; diga "a turma pode explorar mais [fator]"
- Termine com pergunta reflexiva conectada ao contexto`;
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
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "Limite de uso atingido. Entre em contato com o suporte." }), 
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      return new Response(
        JSON.stringify({ error: "Erro ao conectar com a IA. Tente novamente." }), 
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // For streaming, we pass through but note: guardrails on streaming
    // are applied client-side as a secondary check. The system prompt
    // is the primary guardrail for streamed responses.
    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (error) {
    console.error("AI Mentor error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Erro desconhecido" }), 
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
