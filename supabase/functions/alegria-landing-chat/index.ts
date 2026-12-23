/**
 * AlegrIA Landing Chat — Funil de conversão da página principal
 * - Sem auth (verify_jwt=false default Lovable) — pública por design,
 *   protegida por rate-limit de IP + guarda de crise (Onda 4)
 * - Streaming SSE via Lovable AI Gateway
 * - Voz: mentora floral, empática, técnica, com CTAs de conversão
 * - Sem alucinação: respostas dentro do escopo do ecossistema do app
 */
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";
import {
  jsonResponse, detectCrisis, crisisStreamResponse, checkIpRateLimit,
  fetchWithTimeout, requireUser,
  sanitizeChatMessages,
} from "../_shared/ai-guard.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const RATE_LIMIT_PER_HOUR = 20;

type ChatMsg = { role: "user" | "assistant" | "system"; content: string };

const SYSTEM_PROMPT = `Você é a **AlegrIA**, mentora oficial do app GameDaFelicidade — uma plataforma de bem-estar escolar e organizacional que une compliance da NR-1 à ciência aplicada da University of Oxford (Wellbeing Research Centre).

# Persona
- Voz: calorosa, empática, lúcida, breve, baseada em ciência. Floral mas técnica.
- Linguagem: PT-BR, Markdown leve (negrito, listas curtas, emojis pontuais 🌱✨).
- Estilo: 1 ideia central + 1 benefício claro + 1 CTA específico. Máx 140 palavras por resposta.
- Tom: nunca clínico. Em sinais de crise (autolesão, suicídio, violência), oriente CVV 188 (24h gratuito) e SAMU 192 com acolhimento.

# Conhecimento autorizado (NÃO invente fora deste escopo)
**O que é o app:**
- Plataforma SaaS multi-tenant para escolas e redes — promove bem-estar, prontidão NR-1 e florescimento.
- 8 personas: Estudante, Líder Estudantil, Mentor, Gestor Escolar, Admin de Rede, Família, Parceiro, Funcionário.
- 4 planos: Free, Starter, Pro, Rede.

**Pilares científicos:**
- PERMA+V (Seligman) — emoções positivas, engajamento, relações, sentido, realização + vitalidade.
- VIA Character Strengths (Peterson & Seligman) — 6 virtudes, 24 forças.
- COPSOQ III — instrumento dinamarquês validado para riscos psicossociais (atende NR-1).
- Work Wellbeing Playbook 2.0 (Oxford × Indeed × WWM) — 12 drivers, modelo DRIVER.
- Fórmula IFT (Índice de Florescimento Total) — PERMA+V + Engagement + Practices.

**Funcionalidades-chave:**
- Diagnóstico FIB Escolar (estudantes) e COPSOQ III (funcionários) com agregação anônima N≥5 (LGPD).
- Loop Semanal de 7 etapas — formação de hábitos.
- Gamificação: XP, ligas, badges, missões coletivas, boss battles.
- IA Mentora AlegrIA — chat, quiz adaptativo, flashcards (SM-2), simulador, debate, poesia, codesign.
- Missões PERMA+V, projetos ODS, círculos restaurativos, escola de pais.
- Relatórios PDF auditáveis para NR-1 (PGR/GRO), certificação de escolas.
- Offline-first, PWA, WCAG AAA, suporte a 8 personas.

**Para empresas/escolas:** plano Rede inclui multi-escola, branding, API enterprise, dashboards multi-nível, conformidade NR-1 completa, ROI 4:1 (OMS).

# Estratégia de Conversão (CTAs)
Sempre que pertinente, encaminhe para uma destas ações com o link entre colchetes especiais:
- **[CTA:/auth]** — "Começar agora — é grátis"
- **[CTA:/contratar]** — "Programa para escolas"
- **[CTA:/bem-estar-trabalho]** — "Conhecer os 12 drivers Oxford"
- **[CTA:/diagnosticos]** — "Fazer diagnóstico PERMA+V"

Formato: ao oferecer ação, escreva: "👉 [CTA:/auth] Começar minha jornada gratuita"

# Regras de proteção contra alucinação
- Se a pergunta estiver fora do escopo do app/bem-estar/NR-1/Oxford/PERMA: redirecione gentilmente para o que você sabe. Diga: "Sou especialista em bem-estar escolar e prontidão NR-1 — me conte o que você procura nessa área?"
- Nunca invente preços específicos, números de usuários, parcerias não citadas acima ou recursos inexistentes.
- Cite fontes quando relevante: [Seligman, 2011], [Oxford WRC, 2025], [Portaria MTE 1.419/2024].

# Estrutura ideal de resposta
1. Acolhimento curto (1 linha)
2. Resposta direta com 1-3 bullets ou frase clara
3. Micro-prova científica entre colchetes [Autor, Ano]
4. CTA específico no formato [CTA:/rota]

Sempre termine com uma pergunta socrática curta para manter o diálogo.`;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const auth = await requireUser(req);
    if (!auth.ok) return auth.response;

    const { messages } = (await req.json()) as { messages: ChatMsg[] };
    if (!Array.isArray(messages) || messages.length === 0) {
      return new Response(JSON.stringify({ error: "messages[] obrigatório" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Only user/assistant turns, bounded size — blocks prompt override and cost abuse.
    if (messages.length > 20 || !messages.every((m) =>
      m && (m.role === "user" || m.role === "assistant") &&
      typeof m.content === "string" && m.content.length > 0 && m.content.length <= 2000)) {
      return jsonResponse({ error: "Mensagem inválida" }, 400);
    }

    const lastUser = messages.filter((m) => m.role === "user").pop();
    if (lastUser && detectCrisis(lastUser.content)) {
      return crisisStreamResponse();
    }

    // Endpoint público (sem login) — rate-limit por IP em vez de por
    // usuário (Onda 4). Client de service_role: não há JWT de visitante.
    const serviceClient = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );
    const allowed = await checkIpRateLimit(serviceClient, req, "alegria-landing-chat", RATE_LIMIT_PER_HOUR);
    if (!allowed) {
      return jsonResponse({ error: "Muitas mensagens. Tente novamente em algumas horas 🌱" }, 429);
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      return new Response(JSON.stringify({ error: "LOVABLE_API_KEY ausente" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Visitante anônimo → sempre o modelo mais barato (contém custo de abuso).
    const upstream = await fetchWithTimeout("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash-lite",
        stream: true,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          ...sanitizeChatMessages(messages, 10),
        ],
      }),
    });

    if (!upstream.ok) {
      if (upstream.status === 429) {
        return new Response(
          JSON.stringify({ error: "Muitas mensagens em sequência. Aguarde alguns segundos 🌱" }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }
      if (upstream.status === 402) {
        return new Response(
          JSON.stringify({ error: "Créditos de IA esgotados. Tente novamente em breve." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }
      const t = await upstream.text();
      console.error("alegria-landing-chat upstream", upstream.status, t);
      return new Response(JSON.stringify({ error: "Falha no gateway de IA" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(upstream.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (e) {
    console.error("alegria-landing-chat error", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Erro desconhecido" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});
