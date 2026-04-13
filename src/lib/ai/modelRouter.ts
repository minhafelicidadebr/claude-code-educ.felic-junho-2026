// AI Model Router — Cost optimization via intelligent routing
export type AIModelDynamicType = 'chatbot' | 'quiz' | 'flashcards' | 'simulador' | 'poesia' | 'debate' | 'codesign' | 'trilha' | 'emotion_coach' | 'diagnostic_chat' | 'professor_insight' | 'videolab' | 'evidence';

const HAIKU_TASKS: AIModelDynamicType[] = ['quiz', 'flashcards', 'poesia', 'emotion_coach'];
const SONNET_TASKS: AIModelDynamicType[] = ['chatbot', 'debate', 'codesign', 'trilha', 'professor_insight', 'diagnostic_chat'];

export function selectModel(
  dynamicType: AIModelDynamicType,
  planId: 'free' | 'starter' | 'pro' | 'rede' = 'free',
  monthlyUsagePct: number = 0,
  messageCount: number = 0
): { model: string; maxTokens: number } {
  // Free plan: always use efficient model
  if (planId === 'free') return { model: 'google/gemini-2.5-flash-lite', maxTokens: 512 };

  // Soft throttle at 95%: downgrade
  if (monthlyUsagePct >= 0.95) return { model: 'google/gemini-2.5-flash-lite', maxTokens: 512 };

  // Haiku-equivalent tasks
  if (HAIKU_TASKS.includes(dynamicType)) return { model: 'google/gemini-2.5-flash', maxTokens: 512 };

  // Chatbot: efficient for first 2 messages, premium after
  if (dynamicType === 'chatbot' && messageCount <= 2) return { model: 'google/gemini-2.5-flash', maxTokens: 768 };

  // Sonnet-equivalent complex tasks
  if (SONNET_TASKS.includes(dynamicType)) return { model: 'google/gemini-2.5-pro', maxTokens: 1024 };

  return { model: 'google/gemini-2.5-flash', maxTokens: 512 };
}

export function estimateCostUSD(inputTokens: number, outputTokens: number, model: string): number {
  const rates: Record<string, { input: number; output: number }> = {
    'google/gemini-2.5-flash-lite': { input: 0.075, output: 0.3 },
    'google/gemini-2.5-flash': { input: 0.15, output: 0.6 },
    'google/gemini-2.5-pro': { input: 1.25, output: 10.0 },
  };
  const rate = rates[model] || rates['google/gemini-2.5-flash'];
  return (inputTokens * rate.input + outputTokens * rate.output) / 1_000_000;
}
