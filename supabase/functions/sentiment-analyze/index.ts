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
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Missing authorization' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
      { auth: { persistSession: false } }
    );

    // Validate user
    const userClient = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_ANON_KEY')!,
      { global: { headers: { Authorization: authHeader } } }
    );
    const { data: userData, error: userErr } = await userClient.auth.getUser();
    if (userErr || !userData.user) {
      return new Response(JSON.stringify({ error: 'Invalid token' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    const userId = userData.user.id;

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

    // Call Lovable AI Gateway
    const aiResp = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${Deno.env.get('LOVABLE_API_KEY')}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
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
      model_used: 'gemini-2.5-flash',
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
