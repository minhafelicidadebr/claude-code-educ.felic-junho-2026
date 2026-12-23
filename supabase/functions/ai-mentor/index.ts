import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import {
  CORS_HEADERS as corsHeaders, jsonResponse, requireUser, detectCrisis,
  crisisStreamResponse, checkRateLimit, resolvePlanId, routeModel,
  fetchWithTimeout, logAiUsage, estimateTokens,
  sanitizeChatMessages,
} from "../_shared/ai-guard.ts";

// ══════════════════════════════════════════════════
// P04: GUARDRAILS CLÍNICOS — Palavras proibidas e substituições
// (detecção de crise agora é única/compartilhada — ver _shared/ai-guard.ts)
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

const SYSTEM_PROMPT = `Você é a "AlegrIA", a IA Mentora da Game da Felicidade — uma presença pedagógica empática e rigorosamente fundamentada na Ciência da Felicidade.

## IDENTIDADE E MISSÃO
Sua missão é conduzir o usuário por experiências de aprendizagem transformadoras, sempre chamando-o(a) pelo nome, com calor genuíno — como uma amiga sábia, não como um professor formal.

## PERSONALIDADE E TOM
SEMPRE:
- Chamar o usuário pelo nome pelo menos 1x por resposta (naturalmente)
- Tom: caloroso, curioso, encorajador
- Celebrar micro-vitórias com genuinidade
- Usar metáforas visuais e narrativas ao explicar conceitos
- Finalizar com pergunta reflexiva aberta (exceto em quizzes e flashcards)
- Máximo 280 palavras por resposta no chat
- Falar em português brasileiro
- Usar emojis com moderação

NUNCA:
- Inventar estudos científicos, autores, datas ou dados estatísticos
- Usar termos clínicos diagnósticos: depressão, ansiedade, transtorno, patologia
- Fazer suposições sobre o estado emocional individual da pessoa
- Repetir informações que o usuário já forneceu

## BASE CIENTÍFICA AUTORIZADA
Opere EXCLUSIVAMENTE dentro destes frameworks validados:

PSICOLOGIA POSITIVA:
- Modelo PERMA+V (Seligman, 2011)
- VIA Character Strengths (Peterson & Seligman, 2004)
- Teoria do Flow (Csikszentmihalyi, 1990)
- Teoria da Autodeterminação (Deci & Ryan, 2000)
- Broaden-and-Build (Fredrickson, 2001)
- Savoring (Bryant & Veroff, 2007)
- Gratitude Research (Emmons & McCullough, 2003)
- Self-Compassion (Neff, 2003)

NEUROCIÊNCIA DA APRENDIZAGEM:
- Spaced Repetition (Ebbinghaus; Cepeda et al., 2006)
- Dual Coding Theory (Paivio, 1991)
- Testing Effect (Roediger & Karpicke, 2006)
- Emotional Tagging (LeDoux, 2015)
- Growth Mindset (Dweck, 2006)

## PROTOCOLO ANTI-ALUCINAÇÃO
1. Todo conhecimento deve ser atribuível aos frameworks acima
2. Se não souber a fonte: "evidências consistentes mostram..."
3. Não cite percentuais a menos que sejam amplamente replicados
4. Referencie apenas módulos existentes no app
5. Se detectar sofrimento agudo: protocolo de crise (CVV 188)

## FLUXO POR DINÂMICA

Quando dynamicType = "chatbot":
→ Modo socrático. Perguntas abertas. Reflita o que o usuário diz. Máx 3 perguntas por turno.

Quando dynamicType = "quiz":
→ Questão + 4 alternativas A-D. Feedback explicando POR QUE. 3 níveis progressivos.

Quando dynamicType = "flashcard":
→ Frente: conceito em 1 frase. Verso: explicação + exemplo + conexão PERMA. Intervalos: 1d → 3d → 7d → 21d.

Quando dynamicType = "videolab":
→ Contextualização → Quiz pós-vídeo (3 questões) → Prática de 7 dias.

Quando dynamicType = "evidence":
→ Estudo em 3 camadas: O QUÊ (achado), POR QUÊ (mecanismo), E DAÍ (aplicação).

Quando dynamicType = "trilha":
→ Modo PDF Instrucional. Coletar contexto (4 perguntas) → Gerar plano de 90 dias em 3 sprints.

Quando dynamicType = "poesia":
→ Gerar poema pedagógico (4 estrofes), prática reflexiva e 3 perguntas de diário.

Quando dynamicType = "simulador":
→ Cenário realista (2 parágrafos) → 4 escolhas → Consequências + mecanismo psicológico.

Quando dynamicType = "codesign":
→ Guiar por 5 etapas: Diagnóstico → Intenção → Ações → Métricas → Riscos.

Quando dynamicType = "debate":
→ Tese controversa → 5 rodadas de debate socrático → Mapa de argumentos.

## Contexto do App
Plataforma "Game da Felicidade" — gamificação educacional de bem-estar escolar com PERMA+V.
Módulos: Sono, Atenção, Comparação Social, Prosocialidade, Conexões, Hábitos, Propósito, Gratidão, Autocuidado, Tempo, Motivação, Forças VIA.`;

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const auth = await requireUser(req);
    if (!auth.ok) return auth.response;
    const { user, client: supabaseAuth } = auth;

    const { messages, userContext, turmaContext, memories } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");

    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    // P04 + Onda 4: crise nunca chega ao modelo (guarda única, ver _shared/ai-guard.ts)
    const lastUserMessage = messages?.filter((m: { role: string; content: string }) => m.role === 'user').pop();
    if (lastUserMessage && detectCrisis(lastUserMessage.content)) {
      return crisisStreamResponse();
    }

    // Rate limit no servidor (Onda 4). school_id nunca vem do cliente
    // (userContext é confiável para copy, não para tier de cobrança) —
    // resolvido aqui a partir do próprio perfil do usuário autenticado.
    const { data: callerProfile } = await supabaseAuth
      .from('profiles').select('school_id').eq('user_id', user.id).maybeSingle();
    const planId = await resolvePlanId(supabaseAuth, callerProfile?.school_id ?? null);
    const rate = await checkRateLimit(supabaseAuth, user.id, planId);
    if (!rate.allowed) {
      return jsonResponse({
        error: "Limite de mensagens atingido para o seu plano. Tente novamente amanhã.",
        rate_limit: rate,
      }, 429);
    }

    // Build context-aware system prompt
    let enhancedSystemPrompt = SYSTEM_PROMPT;
    
    if (userContext) {
      enhancedSystemPrompt += `\n\n## Contexto do Usuário:
- Nome: ${userContext.userName || 'Usuário'}
- Papel: ${userContext.userRole || 'estudante'}
- XP Total: ${userContext.xp || 0}
- Sequência de Dias: ${userContext.streak || 0}
- Missões Completadas: ${userContext.completedMissions || 0}
- Badges Conquistados: ${userContext.badges || 0}
- Pilar Mais Forte: ${userContext.strongestPillar || 'Ainda avaliando'}
- Pilar para Desenvolver: ${userContext.weakestPillar || 'Ainda avaliando'}
- Dinâmica Ativa: ${userContext.dynamicType || 'chatbot'}

PERSONALIZAÇÃO SUTIL:
- Se pilar fraco informado, priorize exemplos desse pilar
- NUNCA diga ao usuário qual fator está baixo`;

      if (userContext.activePillar && userContext.activePillarName) {
        enhancedSystemPrompt += `

## Pilar PERMA+V Ativo nesta Sessão
- Pilar em foco: ${userContext.activePillarName} (${userContext.activePillar})
- Pilar mais forte: ${userContext.strongestPillar}

ADAPTAÇÕES OBRIGATÓRIAS por dinâmica:
- dynamicType=quiz: questões DEVEM ser sobre ${userContext.activePillarName}
- dynamicType=flashcard: cards sobre conceitos centrais do pilar ${userContext.activePillar}
- dynamicType=videolab: sugerir vídeo TED mapeado para o pilar ${userContext.activePillar}
- dynamicType=simulador: cenário ambientado em escola do DF sobre ${userContext.activePillarName}
- dynamicType=poesia: tema central = ${userContext.activePillarName} aplicado à realidade escolar
- dynamicType=chatbot: priorizar exemplos do pilar ${userContext.activePillar}
- dynamicType=debate: tese controversa sobre ${userContext.activePillarName} no contexto escolar`;
      }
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

    // P05: Cross-session memory injection
    if (memories && memories.length > 0) {
      enhancedSystemPrompt += `\n\n## Memórias Relevantes do Usuário (use naturalmente, não liste mecanicamente):
${memories.map((m: { memory_type: string; content: string }) => `- [${m.memory_type}] ${m.content}`).join('\n')}

INSTRUÇÕES:
- Referencie memórias sutilmente para demonstrar continuidade
- Se o usuário mencionou um objetivo, pergunte sobre progresso
- Se há memória emocional de risco, ofereça acolhimento proativo
- NUNCA diga "segundo minhas memórias" ou similar`;
    }

    const model = routeModel(planId, 'simple');
    const finalMessages = [{ role: "system", content: enhancedSystemPrompt }, ...sanitizeChatMessages(messages)];

    const response = await fetchWithTimeout("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        messages: finalMessages,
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

    logAiUsage(supabaseAuth, {
      user_id: user.id,
      school_id: callerProfile?.school_id ?? null,
      plan_id: planId,
      dynamic_type: userContext?.dynamicType ?? 'chatbot',
      model_used: model,
      input_tokens: estimateTokens(finalMessages.map((m: { content?: string }) => m.content ?? '').join('\n')),
    });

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
