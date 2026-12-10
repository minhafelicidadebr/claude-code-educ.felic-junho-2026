// ============================================
// EDGE FUNCTION: sentiment-analyze (Sprint 7)
// Analisa sentimento e emoção primária de notas de check-in
// usando Lovable AI Gateway (gemini-2.5-flash, sem API key do usuário).
// ============================================

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';
import {
  requireUser, checkRateLimit, resolvePlanId, fetchWithTimeout, logAiUsage, estimateTokens,
} from '../_shared/ai-guard.ts';

interface AnalysisRequest {
  check_in_id: string;
  text: string;
}

interface AIResponse {
  sentiment_score: number; // -1 .. 1
  emotion_primary: string;
  emotion_distribution: Record<string, number>;
}

const SYSTEM_PROMPT = `You are a clinical psychology research assistant analyzing student wellbeing check-in notes (in Portuguese-BR).

Return a JSON object with EXACTLY this shape (no prose, no markdown):
{
  "sentiment_score": <number between -1.0 (very negative) and 1.0 (very positive)>,
  "emotion_primary": <one of: alegria, gratidao, calma, esperanca, tristeza, ansiedade, raiva, medo, exaustao, confusao, neutro>,
  "emotion_distribution": <object mapping each of the 11 emotions above to a probability 0..1, summing to ~1.0>
}

Be calibrated: short or neutral text should get scores near 0. Strong emotional content should approach +/- 1.
NEVER invent emotions outside the listed set. NEVER add explanations.`;

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    // requireUser valida o JWT e dá o client-com-auth para o rate-limit;
    // o service client (escrita em check_ins/log) é mantido em separado.
    const auth = await requireUser(req);
    if (!auth.ok) return auth.response;
    const { user, client: userClient } = auth;
    const userId = user.id;

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
      { auth: { persistSession: false } }
    );

    const body = (await req.json()) as AnalysisRequest;
    if (!body.check_in_id || typeof body.text !== 'string') {
      return new Response(JSON.stringify({ error: 'check_in_id and text required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const trimmed = body.text.trim().slice(0, 2000);
    if (trimmed.length < 3) {
      return new Response(
        JSON.stringify({ sentiment_score: 0, emotion_primary: 'neutro', skipped: true }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Rate limit no servidor (Onda 4). Análise de sentimento roda em background
    // a cada check-in — se o teto for atingido, NÃO chamamos o modelo (contém
    // custo) e devolvemos resultado neutro sem quebrar o fluxo de check-in.
    const { data: callerProfile } = await userClient
      .from('profiles').select('school_id').eq('user_id', userId).maybeSingle();
    const planId = await resolvePlanId(userClient, callerProfile?.school_id ?? null);
    const rate = await checkRateLimit(userClient, userId, planId);
    if (!rate.allowed) {
      return new Response(
        JSON.stringify({ sentiment_score: 0, emotion_primary: 'neutro', skipped: true, rate_limited: true }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Call Lovable AI Gateway
    const model = planId === 'free' ? 'google/gemini-2.5-flash-lite' : 'google/gemini-2.5-flash';
    const aiResp = await fetchWithTimeout('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${Deno.env.get('LOVABLE_API_KEY')}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: trimmed },
        ],
      }),
    });

    if (aiResp.status === 429) {
      return new Response(JSON.stringify({ error: 'rate_limited' }), {
        status: 429,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    if (!aiResp.ok) {
      const errText = await aiResp.text();
      console.error('AI gateway error', aiResp.status, errText);
      return new Response(JSON.stringify({ error: 'ai_failed' }), {
        status: 502,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const aiJson = await aiResp.json();
    const content = aiJson?.choices?.[0]?.message?.content;
    let parsed: AIResponse;
    try {
      parsed = typeof content === 'string' ? JSON.parse(content) : content;
    } catch {
      return new Response(JSON.stringify({ error: 'invalid_ai_output' }), {
        status: 502,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const score = Math.max(-1, Math.min(1, Number(parsed.sentiment_score) || 0));
    const emotion = String(parsed.emotion_primary || 'neutro').toLowerCase();

    // Persist to check_ins + log
    const { data: ownedCheckIn } = await supabase
      .from('check_ins')
      .select('id')
      .eq('id', body.check_in_id)
      .eq('user_id', userId)
      .maybeSingle();
    if (!ownedCheckIn) {
      return new Response(JSON.stringify({ error: 'check_in not found' }), {
        status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    await supabase
      .from('check_ins')
      .update({
        sentiment_score: score,
        emotion_primary: emotion,
        sentiment_analyzed_at: new Date().toISOString(),
      })
      .eq('id', body.check_in_id)
      .eq('user_id', userId);

    await supabase.from('sentiment_analysis_log').insert({
      check_in_id: body.check_in_id,
      user_id: userId,
      raw_text: trimmed,
      sentiment_score: score,
      emotion_primary: emotion,
      emotion_distribution: parsed.emotion_distribution || {},
      model_used: model,
    });

    // ai_usage_log é o que alimenta o contador de check_ai_rate_limit —
    // sem este insert o rate-limit acima nunca incrementaria (Onda 4).
    logAiUsage(supabase, {
      user_id: userId,
      school_id: callerProfile?.school_id ?? null,
      plan_id: planId,
      dynamic_type: 'sentiment_analyze',
      model_used: model,
      input_tokens: estimateTokens(SYSTEM_PROMPT + '\n' + trimmed),
    });

    return new Response(
      JSON.stringify({
        sentiment_score: score,
        emotion_primary: emotion,
        emotion_distribution: parsed.emotion_distribution || {},
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    console.error('sentiment-analyze fatal', err);
    return new Response(JSON.stringify({ error: 'internal_error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
