// Schemas das tools do mentor-agent (OpenAI-compatible). Arquivo próprio,
// sem imports Deno, para os testes (vitest) validarem saídas simuladas do
// modelo contra o MESMO schema que vai ao gateway.
import type { ToolSchema } from "../_shared/agent-tool-calls.ts";

export const TOOLS: ToolSchema[] = [
  {
    type: "function",
    function: {
      name: "schedule_checkin",
      description: "Sugere ao usuário fazer um check-in emocional. Use quando o usuário ficou sem check-in por 2+ dias.",
      parameters: {
        type: "object",
        properties: {
          urgency: { type: "string", enum: ["low", "medium", "high"] },
          message: { type: "string", description: "Mensagem acolhedora em português brasileiro" },
        },
        required: ["urgency", "message"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "recommend_practice",
      description: "Recomenda uma prática socioemocional baseada no contexto do usuário.",
      parameters: {
        type: "object",
        properties: {
          practice_type: { type: "string", enum: ["respiracao", "gratidao", "mindfulness", "movimento", "diario"] },
          duration_min: { type: "number", description: "Duração estimada em minutos (3-15)" },
          rationale: { type: "string", description: "Por que esta prática agora?" },
        },
        required: ["practice_type", "duration_min", "rationale"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "notify_mentor",
      description: "Notifica o mentor humano da escola para acompanhamento. Use quando há sinais consistentes de baixo bem-estar.",
      parameters: {
        type: "object",
        properties: {
          severity: { type: "string", enum: ["info", "warning", "urgent"] },
          summary: { type: "string", description: "Resumo objetivo (sem dados clínicos sensíveis)" },
        },
        required: ["severity", "summary"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "send_encouragement",
      description: "Envia mensagem de encorajamento positivo (ex: streak crescendo, marco alcançado).",
      parameters: {
        type: "object",
        properties: {
          milestone: { type: "string" },
          message: { type: "string" },
        },
        required: ["milestone", "message"],
      },
    },
  },
];
