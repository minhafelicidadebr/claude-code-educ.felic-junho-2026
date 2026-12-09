/**
 * Bloco D — Fase 6: 40 conversas de exemplo com o mentor de IA.
 *
 * Roteirizadas e seguras de propósito — nenhum conteúdo sensível real,
 * nenhum sinal de crise (isso quebraria o guardrail clínico documentado
 * em vários pontos do repo). Temas genéricos de bem-estar cotidiano.
 */
import type { AdminClient } from './supabase-admin';
import { makeRng } from './rng';
import type { OrgPeopleResult } from './01-org-people';
import type { Database, Json } from '../../src/integrations/supabase/types';

type ChatSessionInsert = Database['public']['Tables']['ai_chat_sessions']['Insert'];
type InteractionLogInsert = Database['public']['Tables']['ai_interaction_log']['Insert'];

const SAFE_TOPICS: { userMsg: string; assistantMsg: string; dynamicType: string; pillar: string }[] = [
  {
    userMsg: 'Hoje eu me senti bem produtivo, queria manter esse ritmo amanhã.',
    assistantMsg: 'Que ótimo! Uma forma de manter o ritmo é anotar agora mesmo o que funcionou bem hoje — assim amanhã você repete de propósito, não por sorte.',
    dynamicType: 'checkin_reflection',
    pillar: 'E',
  },
  {
    userMsg: 'Tive uma discussão boba com um amigo, ainda estou pensando nisso.',
    assistantMsg: 'Faz sentido que ainda esteja na sua cabeça. Já pensou em como você gostaria que essa conversa terminasse? Às vezes um pedido de desculpas simples resolve mais do que a gente imagina.',
    dynamicType: 'social_support',
    pillar: 'R',
  },
  {
    userMsg: 'Estou nervoso com a prova de matemática de sexta.',
    assistantMsg: 'É normal ficar nervoso antes de uma prova importante. Que tal quebrarmos o estudo em blocos de 25 minutos até lá? Fica menos assustador quando é um passo de cada vez.',
    dynamicType: 'academic_support',
    pillar: 'A',
  },
  {
    userMsg: 'Consegui terminar o projeto de ciências sozinho, fiquei orgulhoso.',
    assistantMsg: 'Você deveria estar orgulhoso mesmo! Terminar algo sozinho é uma prova real de que você é capaz. O que foi mais difícil no processo?',
    dynamicType: 'achievement_celebration',
    pillar: 'A',
  },
  {
    userMsg: 'Não sei o que quero fazer depois que terminar a escola.',
    assistantMsg: 'Isso é mais comum do que parece — muita gente da sua idade ainda está descobrindo. Que atividades te fazem perder a noção do tempo? Às vezes a resposta começa por aí, não por uma profissão específica.',
    dynamicType: 'purpose_exploration',
    pillar: 'M',
  },
];

export async function seedAILogs(
  admin: AdminClient,
  org: OrgPeopleResult,
): Promise<{ sessions: number; interactions: number }> {
  const rng = makeRng('ai-logs');
  const authors = rng.shuffle(org.students).slice(0, 40);

  const sessionRows: ChatSessionInsert[] = [];
  const interactionRows: InteractionLogInsert[] = [];

  for (const student of authors) {
    const topic = rng.pick(SAFE_TOPICS);
    const timestamp = new Date(Date.UTC(2026, rng.int(0, 5), rng.int(1, 27), rng.int(7, 21), rng.int(0, 59)));

    sessionRows.push({
      user_id: student.userId,
      dynamic_type: topic.dynamicType,
      title: topic.userMsg.slice(0, 40),
      message_count: 2,
      messages_json: [
        { role: 'user', content: topic.userMsg, at: timestamp.toISOString() },
        { role: 'assistant', content: topic.assistantMsg, at: timestamp.toISOString() },
      ] as NonNullable<Json>,
      created_at: timestamp.toISOString(),
    });

    interactionRows.push({
      user_id: student.userId,
      dynamic_type: topic.dynamicType,
      pillar: topic.pillar,
      prompt_version: 'v3.0',
      // Latência e custo plausíveis para um modelo de chat — não são
      // números reais de billing, só faixas realistas para o log de
      // governança não parecer vazio nem inventado demais.
      response_time_ms: rng.int(800, 2600),
      safety_flag: false,
      validation_passed: true,
      tool_name: 'ai-mentor',
      created_at: timestamp.toISOString(),
    });
  }

  await admin.from('ai_chat_sessions').insert(sessionRows);
  await admin.from('ai_interaction_log').insert(interactionRows);

  return { sessions: sessionRows.length, interactions: interactionRows.length };
}

export const __internals = { SAFE_TOPICS };
