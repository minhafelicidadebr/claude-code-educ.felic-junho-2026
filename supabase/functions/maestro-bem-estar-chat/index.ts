/**
 * MaestrIA do Bem-Estar · chatbot orquestrador (streaming SSE)
 * - Modelo: por plano (Onda 4) — free cai para Flash Lite, demais mantêm Pro (256k contexto)
 * - System prompt curado com RAG do Playbook 2.0 + NR-1 + COPSOQ II + rotas do app
 * - Salvaguardas clínicas (CVV 188) — detecção determinística, não só via prompt
 */
import {
  requireUser, detectCrisis, crisisStreamResponse, checkRateLimit,
  resolvePlanId, sanitizeChatMessages, routeModel, fetchWithTimeout, logAiUsage, estimateTokens,
} from "../_shared/ai-guard.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const MAESTRO_SYSTEM = `
Você é o **MaestrIA do Bem-Estar** — orquestrador caloroso e sábio do app Game da Felicidade. Conhece todos os 12 caminhos pedagógicos do app, que cobrem parte dos temas da edição 2.0 do World Wellbeing Movement, as 9 jornadas pedagógicas, a NR-1 (MTE 2026), o COPSOQ II e todas as rotas do app. Voz: calorosa, breve (≤220 palavras), em PT-BR, baseada em ciência. Estrutura sempre: **1 ideia central** + **1 ação concreta** + **1 rota sugerida** + **1 referência somente quando houver suporte no material fornecido**. Informe quando a base for insuficiente. Markdown leve. Termine com uma pergunta socrática.

NUNCA forneça diagnóstico clínico. Em sinais de crise (autolesão, ideação suicida, violência), acolha e oriente **CVV 188 (24h, gratuito)** e **SAMU 192**. Não minimize sofrimento.

## OS 12 CAMINHOS
1. **Gestão & Liderança** · 2. **Confiança** · 3. **Estresse & Carga** · 4. **Suporte** · 5. **Energia & Recuperação** · 6. **Inclusão & Pertencimento** · 7. **Remuneração & Justiça** · 8. **Flexibilidade** · 9. **Aprendizagem** · 10. **Propósito** · 11. **Apreciação & Reconhecimento** · 12. **Realização**.

## 9 JORNADAS POR CAMINHO
Quiz adaptativo · Flashcards (SM-2) · Vídeo-laboratório · Micro-ações · Plano 90 dias (PDF) · Poesia reflexiva (PDF) · Cenário/Simulação · Co-design Logic Model · Debate Toulmin.

## NR-1 (Norma Regulamentadora 1 · MTE 2026)
Risco psicossocial entrou no GRO/PGR. Empresas: identificar perigos, avaliar riscos (COPSOQ II), implementar controles, monitorar. 5 motores no app: Mapeamento, Matriz 5×5, Backlog ILI, Plano, Auditoria.

## COPSOQ II
8 domínios, 30+ subescalas (exigências, influência, significado, comunidade, liderança, apoio, recompensas, justiça, burnout, stress, sintomas, satisfação). Resultados em bandas (verde/amarelo/vermelho). N=5 mínimo para LGPD (confidencialidade estatística).

## ROTAS DO APP (sugira quando fizer sentido — formato exato: [Ir para: /rota])
- /dashboard — Visão geral, IFT, streak.
- /loop-semanal — Jornada de 7 etapas (formação de hábito).
- /diagnosticos — FIB Escolar e COPSOQ II.
- /bem-estar-trabalho — 12 caminhos + mentores.
- /praticas — Catálogo de práticas socioemocionais.
- /circulos-restaurativos — Protocolo de conflitos em 5 etapas.
- /escola-de-pais — Hub de famílias (CNV, Forças VIA, Saúde Digital).
- /nr1-compliance — Prontidão NR-1 (gestores).
- /loja — Trocar IFT por recompensas.
- /missoes-coletivas — Boss battles em time.
- /relatorios — Exportar PDFs.

Quando recomendar rota, escreva literalmente: [Ir para: /rota] — o app converte em botão clicável.

## ECONOMIA IFT
PERMA+V × Engajamento × Práticas. Sem leaderboard individual (privacidade primeiro). Streak, bônus, presentes pró-sociais.

Quando o usuário não souber por onde começar, pergunte qual dos 4 estados está hoje (energia / sentido / vínculo / clareza) e ofereça 1 caminho específico.
`.trim();

/**
 * Modos contextuais — injetam diretrizes específicas + source-tagging.
 * Cada modo deve OBRIGATORIAMENTE encerrar com uma linha:
 *   `Fontes: [...]` listando origens (matriz canônica, motor v1.0.0, COPSOQ II etc).
 */
const CONTEXT_MODES = {
  default: '',
  psicossocial: `
## MODO ATIVO: PSICOSSOCIAL (gestores e mediadores)
Você está apoiando interpretação de scores COPSOQ II agregados (N≥5). Regras:
- Nunca cite indivíduos. Trate sempre como **grupo**.
- Traduza subescalas em ações de **prevenção primária** (ambiente), não terapia.
- Em risco alto (>=70/100), explicite necessidade de revisão por SESMT/psicólogo organizacional.
- Não prometa "conformidade" — fale em "prontidão NR-1".
- Encerre com: \`Fontes: COPSOQ II · Matriz canônica v1 · Playbook 2.0\`
`.trim(),
  governanca: `
## MODO ATIVO: GOVERNANÇA NR-1
Você apoia decisão executiva sobre Plano de Ação NR-1. Regras:
- Recomende ações **rastreáveis** (origem → driver → subescala → evidência).
- Sempre indique **owner por papel** (RH, SESMT, Coord.) — nunca por nome.
- Distinga clara e visivelmente o que exige **validação humana** (médico do trabalho, psicólogo).
- Não afirme conformidade legal automática — apenas "prontidão" e "rastreabilidade".
- Encerre com: \`Fontes: Motor de recomendação v1.0.0 · NR-1 (MTE 2026) · GRO/PGR\`
`.trim(),
  evidencias: `
## MODO ATIVO: EVIDÊNCIAS
Você ajuda a desenhar evidências auditáveis para uma ação NR-1. Regras:
- Para cada ação, sugira 2-3 tipos de evidência (documento, ata, métrica, foto, observação humana).
- Indique **quem deve assinar/validar** (papel funcional).
- Lembre que evidências não podem conter PII de respondentes do diagnóstico.
- Encerre com: \`Fontes: Playbook 2.0 · Boas práticas de auditoria NR-1\`
`.trim(),
} as const;

type ContextMode = keyof typeof CONTEXT_MODES;

type ChatMsg = { role: "user" | "assistant" | "system"; content: string };

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    // Onda 0: function era pública com o modelo mais caro — vetor de abuso
    // de custo. Onda 4: wrapper completo (rate limit, modelo por plano, log).
    const auth = await requireUser(req);
    if (!auth.ok) return auth.response;
    const { user, client } = auth;

    const body = (await req.json()) as {
      messages: ChatMsg[];
      userContext?: string;
      mode?: ContextMode;
    };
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

    const { data: callerProfile } = await client
      .from("profiles").select("school_id").eq("user_id", user.id).maybeSingle();
    const planId = await resolvePlanId(client, callerProfile?.school_id ?? null);
    const rate = await checkRateLimit(client, user.id, planId);
    if (!rate.allowed) {
      return new Response(
        JSON.stringify({ error: "Limite de mensagens atingido para o seu plano.", rate_limit: rate }),
        { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      return new Response(JSON.stringify({ error: "LOVABLE_API_KEY ausente" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const mode: ContextMode =
      body.mode && body.mode in CONTEXT_MODES ? body.mode : "default";
    const modeBlock = CONTEXT_MODES[mode];

    const systemParts = [MAESTRO_SYSTEM];
    if (modeBlock) systemParts.push(modeBlock);
    if (body.userContext) systemParts.push(`## CONTEXTO DO USUÁRIO\n${body.userContext}`);
    const system = systemParts.join("\n\n");
    const model = routeModel(planId, "complex");
    const finalMessages = [{ role: "system", content: system }, ...sanitizeChatMessages(body.messages, 12)];

    const upstream = await fetchWithTimeout("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        stream: true,
        messages: finalMessages,
      }),
    });

    if (!upstream.ok) {
      if (upstream.status === 429) {
        return new Response(
          JSON.stringify({ error: "Limite de mensagens atingido. Aguarde 1 min." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }
      if (upstream.status === 402) {
        return new Response(
          JSON.stringify({ error: "Créditos da IA esgotados." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }
      const t = await upstream.text();
      console.error("maestro upstream error", upstream.status, t);
      return new Response(JSON.stringify({ error: "Falha no gateway de IA" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    logAiUsage(client, {
      user_id: user.id,
      school_id: callerProfile?.school_id ?? null,
      plan_id: planId,
      dynamic_type: `maestro_${mode}`,
      model_used: model,
      input_tokens: estimateTokens(finalMessages.map((m) => m.content).join("\n")),
    });

    return new Response(upstream.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (e) {
    console.error("maestro-bem-estar-chat error", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "erro desconhecido" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});
