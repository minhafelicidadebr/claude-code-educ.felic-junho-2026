// AI Governance — Prompt Registry & Output Schemas
import type { EntityType } from '@/types/offline';

export type DynamicType = 'chatbot' | 'quiz' | 'flashcards' | 'videolab' | 'simulador' | 'poesia' | 'debate' | 'codesign' | 'trilha' | 'evidence' | 'emotion_coach' | 'diagnostic_chat' | 'professor_insight';

interface PromptRegistryEntry {
  dynamicType: DynamicType;
  version: string;
  status: 'active' | 'deprecated' | 'testing';
  purpose: string;
  safetyLevel: 'standard' | 'elevated' | 'clinical_guard';
  outputSchemaName: string;
  fallbackMessage: string;
  maxTokens: number;
}

export const PROMPT_REGISTRY: PromptRegistryEntry[] = [
  { dynamicType: 'chatbot', version: '1.0', status: 'active', purpose: 'Conversa pedagógica livre sobre PERMA+V', safetyLevel: 'clinical_guard', outputSchemaName: 'chat_response', fallbackMessage: 'Não consegui gerar uma resposta segura. Tente reformular sua pergunta.', maxTokens: 1024 },
  { dynamicType: 'quiz', version: '1.0', status: 'active', purpose: 'Quiz adaptativo com 4 alternativas por pergunta', safetyLevel: 'standard', outputSchemaName: 'quiz_question', fallbackMessage: 'Não foi possível gerar a pergunta. Tente novamente.', maxTokens: 512 },
  { dynamicType: 'flashcards', version: '1.0', status: 'active', purpose: 'Flashcards com repetição espaçada SM-2', safetyLevel: 'standard', outputSchemaName: 'flashcard_set', fallbackMessage: 'Erro ao gerar flashcards. Tente outro tema.', maxTokens: 768 },
  { dynamicType: 'simulador', version: '1.0', status: 'active', purpose: 'Cenários de decisão com consequências reveladas', safetyLevel: 'elevated', outputSchemaName: 'simulation_scenario', fallbackMessage: 'Cenário indisponível no momento.', maxTokens: 768 },
  { dynamicType: 'poesia', version: '1.0', status: 'active', purpose: 'Poesia pedagógica verso a verso', safetyLevel: 'standard', outputSchemaName: 'poem_response', fallbackMessage: 'A musa pedagógica está indisponível.', maxTokens: 512 },
  { dynamicType: 'debate', version: '1.0', status: 'active', purpose: 'Debate socrático com posições contrapostas', safetyLevel: 'elevated', outputSchemaName: 'debate_response', fallbackMessage: 'Não foi possível estruturar o debate.', maxTokens: 768 },
  { dynamicType: 'codesign', version: '1.0', status: 'active', purpose: 'Co-design de práticas com scaffold', safetyLevel: 'standard', outputSchemaName: 'codesign_response', fallbackMessage: 'Estúdio indisponível.', maxTokens: 1024 },
  { dynamicType: 'trilha', version: '1.0', status: 'active', purpose: 'Trilha de implementação de 90 dias', safetyLevel: 'standard', outputSchemaName: 'implementation_plan', fallbackMessage: 'Não foi possível gerar o plano.', maxTokens: 1024 },
  { dynamicType: 'videolab', version: '1.0', status: 'active', purpose: 'Laboratório de análise de vídeos TED/educacionais', safetyLevel: 'standard', outputSchemaName: 'video_analysis', fallbackMessage: 'Análise indisponível.', maxTokens: 768 },
  { dynamicType: 'evidence', version: '1.0', status: 'active', purpose: 'Explorador de evidências científicas', safetyLevel: 'standard', outputSchemaName: 'evidence_analysis', fallbackMessage: 'Busca de evidências indisponível.', maxTokens: 768 },
  // Dynamics vendidos em PLAN_QUOTAS que estavam ausentes do registry — o preflight
  // bloqueava features pagas com "Tipo de dinâmica não reconhecido".
  // emotion_coach e diagnostic_chat conversam sobre estado emocional → clinical_guard
  // obrigatório (redirect CVV 188 em sinal de risco).
  { dynamicType: 'emotion_coach', version: '1.0', status: 'active', purpose: 'Coach emocional para check-ins de humor baixo', safetyLevel: 'clinical_guard', outputSchemaName: 'emotion_coach_response', fallbackMessage: 'Não consegui responder agora. Se precisar de apoio imediato, ligue para o CVV: 188 (24h).', maxTokens: 512 },
  { dynamicType: 'diagnostic_chat', version: '1.0', status: 'active', purpose: 'Conversa guiada sobre resultados de diagnóstico PERMA+V', safetyLevel: 'clinical_guard', outputSchemaName: 'diagnostic_chat_response', fallbackMessage: 'Não consegui gerar uma resposta segura sobre seu diagnóstico. Tente novamente.', maxTokens: 768 },
  { dynamicType: 'professor_insight', version: '1.0', status: 'active', purpose: 'Insights agregados de bem-estar para professores (dados N≥5)', safetyLevel: 'elevated', outputSchemaName: 'professor_insight_response', fallbackMessage: 'Insights indisponíveis no momento.', maxTokens: 1024 },
];

export function getRegistryEntry(dynamicType: DynamicType): PromptRegistryEntry | undefined {
  return PROMPT_REGISTRY.find(e => e.dynamicType === dynamicType && e.status === 'active');
}

export function getFallbackMessage(dynamicType: DynamicType): string {
  return getRegistryEntry(dynamicType)?.fallbackMessage || 'Serviço temporariamente indisponível.';
}

// Simple output validation
export function validateOutput(dynamicType: DynamicType, output: any): boolean {
  if (!output) return false;
  if (typeof output === 'string' && output.trim().length > 0) return true;
  if (dynamicType === 'quiz' && output.question && Array.isArray(output.options)) return true;
  if (dynamicType === 'flashcards' && Array.isArray(output.cards)) return true;
  if (dynamicType === 'simulador' && output.scenario) return true;
  return typeof output === 'object';
}
