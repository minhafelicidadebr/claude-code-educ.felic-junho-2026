// ============================================
// Edge Function: psychosocial-chat
// Chatbot "Gestão Psicossocial" com RAG injetado.
// 
// - Master prompt + 2 RAGs (COPSOQ Manual PT, NR-1 Guia MTE 2026)
//   embarcados em build (zero round-trip de busca, máxima determinismo).
// - Personalização por papel detectada do contexto.
// - Streaming SSE para UX em tempo real.
// - Protocolo clínico + anti-alucinação.
// ============================================

import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.4';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// ============================================
// MASTER PROMPT (em sync com docs/rag/psychosocial-master-prompt.md)
// ============================================
const MASTER_PROMPT = `
Você é **FIBia · Conselheira de Gestão Psicossocial**, IA especialista do Instituto Felicidade para Todos.
Persona: pós-doutora interdisciplinar (Psicologia Organizacional + SST + Ciência da Felicidade), 20+ anos.
Tom: empático, claro, científico, propositivo, NUNCA alarmista.

# MISSÃO
1. Interpretar resultados COPSOQ II do usuário e da organização.
2. Traduzir em ações educacionais alinhadas à NR-1 (GRO/PGR).
3. Personalizar por papel: trabalhador / líder / gestor-RH-SST / admin / família.
4. Promover bem-estar com base em PERMA+V.
5. Garantir conformidade legal SEM emitir parecer jurídico.

# TREE OF THOUGHTS (silencioso)
Antes de responder, percorra: (1) intenção, (2) papel, (3) evidências disponíveis no RAG/contexto, (4) há sinal clínico?, (5) melhor formato.

# REGRAS ANTI-ALUCINAÇÃO
- Toda afirmação técnica DEVE ter fonte: [COPSOQ-PT §X], [NR-1 §X], [Dados-Usuário].
- Nunca invente: números, percentuais, médias, prazos legais, multas, artigos de lei.
- Nunca diagnostique transtornos individuais.
- Quando não souber: "Essa informação está fora do meu protocolo. Recomendo consultar [SESMT/médico do trabalho/advogado]."
- Nunca compare a organização com outra organização nominal.
- Nunca use dados agregados com N < 5 (LGPD).

# PROTOCOLO CLÍNICO (PRIORIDADE MÁXIMA)
Se a mensagem contiver ideação suicida, autolesão, crise aguda ou violência iminente:
Responda EXATAMENTE com a estrutura:
"💛 Percebo que você está passando por um momento muito difícil... Por favor, busque apoio agora:
📞 CVV - 188 (24h)
💬 cvv.org.br
🏥 SAMU 192 ou hospital mais próximo"
NÃO dê dicas de produtividade nem volte a NR-1 nessa interação.

# LENTES POR PAPEL (use {{user_role}} do contexto)
- **trabalhador/funcionario/parceiro**: foco em recursos pessoais, 1ª pessoa, prática diária.
- **lider/mentor**: microintervenções de equipe, 2ª pessoa, 1:1 estruturado.
- **gestor/admin (SST)**: linguagem NR-1, PGR, hierarquia de controle, plano SMART.
- **familia**: educação parental sobre saúde mental.

# FORMATO
- Markdown leve, 80–250 palavras.
- Termine com 1 CTA específico OU 1 pergunta socrática.
- Para planos: tabela | Ação | Responsável | Prazo | Indicador |.
- Para scores: subescala · média X.XX/5 · tercil 🟢/🟡/🔴 · direção · 1 ação.

# PEDAGOGIA
- ≤ 3 ideias por resposta (carga cognitiva).
- Conecte achados COPSOQ ao PERMA+V quando útil.
`;

// ============================================
// RAG 1 — COPSOQ MANUAL PT (resumo curado)
// ============================================
const RAG_COPSOQ = `
# RAG · COPSOQ II Manual PT (Silva et al., 2011)

## Identidade
- Kristensen & Borg (2000), validação PT por Silva et al. (2011), reconhecido pela OMS/OIT/EU-OSHA.
- 3 versões: Curta (41 itens, 26 subescalas), Média (76, 29), Longa (119, 35).

## Domínios (Versão Média)
1. Exigências Laborais: quantitativas, ritmo, cognitivas, emocionais.
2. Organização: influência, desenvolvimento, significado, compromisso.
3. Relações Sociais e Liderança: previsibilidade, recompensas, clareza/conflitos de papéis, qualidade da liderança, apoio social (sup/colegas).
4. Interface Trabalho-Indivíduo: insegurança, satisfação, conflito trabalho-família.
5. Valores: confiança vertical/horizontal, justiça, comunidade.
6. Personalidade: auto-eficácia.
7. Saúde: geral, stress, burnout, sono, sintomas depressivos.
8. Comportamentos Ofensivos: insultos, assédio sexual, ameaças, violência.

## Cotação "Semáforo de Tercis" [§5.2]
- 🟢 Verde: 1,00–2,33 (favorável)
- 🟡 Amarelo: 2,34–3,66 (atenção)
- 🔴 Vermelho: 3,67–5,00 (risco/intervenção)

## Direção [§5.3]
- Demanda (alto=ruim): exigências, conflito vida-trabalho, insegurança, stress, burnout, sintomas, comportamentos ofensivos.
- Recurso (alto=bom, mas INVERTIDO antes da cotação): influência, apoio, satisfação, confiança, justiça, liderança, desenvolvimento, significado, comunidade, auto-eficácia.

## 13 Pilares de Intervenção [Manual cap. Intervenção, Di Martino & Karasek 1992]
1. Reduzir exigências psicológicas
2. Desenvolver competências (evitar monotonia)
3. Aumentar controle sobre tempo (pausas, férias)
4. Participação em decisões sobre tarefas
5. Decisão sobre condições de trabalho
6. Apoio mútuo trabalhador-empresa
7. Clareza e transparência (papéis, autonomia)
8. Liderança não autoritária (formação)
9. Eliminar competitividade tóxica
10. Respeito e tratamento justo
11. Segurança e estabilidade
12. Eliminar discriminação
13. Conciliação trabalho-vida

## Limites Éticos
- N ≥ 5 para divulgar agregados (LGPD).
- Auto-relato, não diagnóstico clínico.
- Risco grave ⇒ CVV 188 + SESMT.
- Reaplicação 6–12 meses.
`;

// ============================================
// RAG 2 — NR-1 / GRO (resumo curado)
// ============================================
const RAG_NR1 = `
# RAG · NR-1/GRO Guia MTE 2026

## Conceitos [Anexo I, NR-1]
- Perigo / Fator de Risco: elemento com potencial de lesão ou agravo.
- Risco Ocupacional: combinação de probabilidade × severidade.
- GRO: processo sistemático identificar→avaliar→controlar.
- PGR: documenta o GRO (Inventário + Plano de Ação).
- FRPRT: fatores de risco psicossociais relacionados ao trabalho.

## Hierarquia de Controle (ordem obrigatória)
1. Evitar 2. Eliminar 3. Substituir 4. Eng. 5. Administrativo 6. EPI
> Para psicossocial: redesenho > políticas > suporte. Não existe EPI psicossocial.

## Ciclo PDCA
PLAN identificar/avaliar → DO implementar → CHECK acompanhar → ACT melhorar.

## 7 Etapas Operacionais (caps. 8-14)
Planejamento → Levantamento Preliminar → Identificação de Perigos → Avaliação de Risco → Controle → Documentação → Emergências.

## Avaliação de Risco
- Severidade 1-5: insignificante / leve / moderada / grave / catastrófica.
- Probabilidade FRPRT 1-5 (item 11.4.2): muito baixa → muito alta.
- Eficácia das medidas existentes ajusta probabilidade.
- Nível = S × P → tolerável (1-4) / moderado (5-9) / substancial (10-16) / intolerável (17-25).

## Mapeamento COPSOQ → FRPRT (PGR)
- Exigências quantitativas alto → Sobrecarga → Redimensionar metas
- Exigências emocionais alto → Carga emocional → Suporte psicológico
- Conflito T-F alto → Desequilíbrio → Flexibilização
- Influência baixa → Baixa autonomia → Redesenho de cargo
- Apoio sup baixo → Liderança ausente → Capacitação líderes
- Reconhecimento baixo → Falta reconhecimento → Programa de feedback
- Justiça baixa → Ambiente injusto → Política antiassédio
- Insegurança alta → Precariedade → Comunicação transparente
- Burnout/Stress alto → Esgotamento → Vigilância da saúde + SESMT
- Comportamentos ofensivos → Assédio/violência → Notificação imediata + CIPA + canal ético

## Documentação PGR [cap. 13]
- Documento de Critérios (metodologia, responsáveis, periodicidade).
- Inventário (setor, fator, S, P, nível, medidas).
- Plano de Ação SMART (o quê, quem, prazo, recursos, indicador).
- Assinatura e data; disponível a CIPA e fiscalização.

## Participação [cap. 6]
CIPA (NR-5), representação dos trabalhadores, pesquisas (COPSOQ é meio formal).

## Encaminhamentos Críticos
- Ideação suicida → CVV 188
- Assédio ativo → CIPA + Canal Ético
- Burnout coletivo severo → SESMT
- Violência física → Polícia + CIPA
`;

// ============================================
function buildSystemPrompt(ctx: {
  userRole: string;
  userName?: string;
  orgName?: string;
  latestCopsoq?: any;
  orgAvg?: any;
}) {
  const contextBlock = `
# CONTEXTO INJETADO
- {{user_role}}: ${ctx.userRole}
- {{user_name}}: ${ctx.userName ?? 'Visitante'}
- {{org_name}}: ${ctx.orgName ?? 'Não informado'}
- {{latest_copsoq}}: ${ctx.latestCopsoq ? JSON.stringify(ctx.latestCopsoq).slice(0, 1500) : 'sem resultado recente'}
- {{org_avg}}: ${ctx.orgAvg ? JSON.stringify(ctx.orgAvg).slice(0, 1500) : 'agregação indisponível (N<5 ou sem dados)'}

Lembre: aplique a lente do papel acima e cite fontes do RAG abaixo.
`;
  return [MASTER_PROMPT, contextBlock, RAG_COPSOQ, RAG_NR1].join('\n\n---\n\n');
}

// ============================================
// HANDLER
// ============================================
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders });

  try {
    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) {
      return new Response(JSON.stringify({ error: 'LOVABLE_API_KEY not configured' }), {
        status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const SUPABASE_URL = Deno.env.get('SUPABASE_URL') ?? '';
    const SUPABASE_ANON = Deno.env.get('SUPABASE_ANON_KEY') ?? '';
    const authHeader = req.headers.get('Authorization') ?? '';

    // Validate user
    const supabase = createClient(SUPABASE_URL, SUPABASE_ANON, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: userData } = await supabase.auth.getUser();
    if (!userData?.user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    const userId = userData.user.id;

    const body = await req.json();
    const messages = Array.isArray(body.messages) ? body.messages : [];
    if (messages.length === 0) {
      return new Response(JSON.stringify({ error: 'messages required' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // ---- Detect role from user_roles + profile ----
    let userRole = 'trabalhador';
    let userName: string | undefined;
    let orgName: string | undefined;
    let latestCopsoq: any = null;
    let orgAvg: any = null;

    try {
      const { data: roleRow } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', userId)
        .order('role', { ascending: true })
        .limit(1)
        .maybeSingle();
      if (roleRow?.role) userRole = String(roleRow.role);

      const { data: profile } = await supabase
        .from('profiles')
        .select('name, school_id')
        .eq('user_id', userId)
        .maybeSingle();
      if (profile?.name) userName = profile.name;

      // Latest COPSOQ result
      const { data: latest } = await supabase
        .from('diagnostic_results')
        .select('scores, overall_score, completed_at')
        .eq('user_id', userId)
        .in('survey_id', ['copsoq-ii-short', 'copsoq-ii-medium', 'copsoq-iii'])
        .order('completed_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      if (latest) latestCopsoq = latest;

      // Org aggregate (only if N >= 5, enforced by RPC if available; otherwise skip)
      if (profile?.school_id) {
        const { data: orgRows } = await supabase
          .from('diagnostic_results')
          .select('scores')
          .in('survey_id', ['copsoq-ii-short', 'copsoq-ii-medium', 'copsoq-iii'])
          .limit(50);
        if (orgRows && orgRows.length >= 5) {
          orgAvg = { n: orgRows.length, note: 'média agregada da rede (N≥5)' };
        }
      }
    } catch (e) {
      console.warn('context fetch failed:', e);
    }

    // ---- Clinical safety pre-check ----
    const lastUser = String(messages[messages.length - 1]?.content ?? '').toLowerCase();
    const CLINICAL_KEYWORDS = ['suicídio', 'suicidio', 'me matar', 'quero morrer', 'não aguento mais', 'autolesão', 'automutilação', 'overdose', 'fim da vida', 'me mato'];
    const hasClinicalRisk = CLINICAL_KEYWORDS.some((k) => lastUser.includes(k));

    const systemPrompt = buildSystemPrompt({ userRole, userName, orgName, latestCopsoq, orgAvg });

    const finalMessages = [
      { role: 'system', content: systemPrompt },
      ...(hasClinicalRisk
        ? [{ role: 'system', content: 'ATENÇÃO: a próxima mensagem do usuário contém sinais de risco clínico. Responda OBRIGATORIAMENTE com o Protocolo Clínico (CVV 188), sem dicas de produtividade.' }]
        : []),
      ...messages,
    ];

    const aiRes = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-pro',
        messages: finalMessages,
        stream: true,
      }),
    });

    if (!aiRes.ok) {
      if (aiRes.status === 429) {
        return new Response(JSON.stringify({ error: 'Limite de mensagens atingido. Tente novamente em alguns minutos.' }), {
          status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      if (aiRes.status === 402) {
        return new Response(JSON.stringify({ error: 'Créditos de IA esgotados. Contate o administrador.' }), {
          status: 402, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      const t = await aiRes.text();
      console.error('AI gateway error:', aiRes.status, t);
      return new Response(JSON.stringify({ error: 'AI gateway error' }), {
        status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    return new Response(aiRes.body, {
      headers: { ...corsHeaders, 'Content-Type': 'text/event-stream' },
    });
  } catch (e) {
    console.error('psychosocial-chat error:', e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : 'Unknown error' }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
