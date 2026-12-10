/**
 * Validação da saída do modelo em agentes com tool calling (contrato de
 * governança de IA: "output validation"). Puro, sem imports Deno, testável
 * com respostas simuladas do modelo.
 *
 * O modelo é tratado como entrada não confiável: só vira efeito colateral
 * (notificação, alerta ao mentor) a chamada que
 * - nomeia uma tool declarada,
 * - traz argumentos em JSON objeto válido,
 * - tem todos os campos obrigatórios, com tipo e enum corretos,
 * - respeita os limites de texto e de número,
 * - não repete uma tool já aceita nesta resposta,
 * - cabe no teto de chamadas por resposta (o prompt pede no máximo 2;
 *   antes o handler executava quantas viessem).
 */

export interface ToolParamSchema {
  type: "string" | "number" | "integer" | "boolean";
  enum?: readonly string[];
  description?: string;
}

export interface ToolSchema {
  type: "function";
  function: {
    name: string;
    description?: string;
    parameters: {
      type: "object";
      properties: Record<string, ToolParamSchema>;
      required?: readonly string[];
    };
  };
}

export interface RawToolCall {
  function?: { name?: unknown; arguments?: unknown };
}

export type RejectReason =
  | "tool_desconhecida"
  | "json_invalido"
  | "campo_obrigatorio_ausente"
  | "tipo_invalido"
  | "fora_do_enum"
  | "texto_longo_demais"
  | "numero_fora_da_faixa"
  | "tool_repetida"
  | "acima_do_teto";

export interface AcceptedToolCall {
  name: string;
  args: Record<string, unknown>;
}

export interface ToolCallValidation {
  accepted: AcceptedToolCall[];
  rejected: Array<{ name: string; reason: RejectReason; field?: string }>;
}

export interface ToolCallLimits {
  maxCalls: number;
  maxStringLength: number;
  /** Faixas numéricas por "tool.campo" (inclusive). */
  numberRanges?: Record<string, readonly [number, number]>;
}

export const DEFAULT_TOOL_CALL_LIMITS: ToolCallLimits = { maxCalls: 2, maxStringLength: 500 };

function checkArgs(
  schema: ToolSchema,
  args: Record<string, unknown>,
  limits: ToolCallLimits,
): { reason: RejectReason; field?: string } | null {
  const { properties, required = [] } = schema.function.parameters;
  for (const field of required) {
    const v = args[field];
    if (v === undefined || v === null || (typeof v === "string" && v.trim() === "")) {
      return { reason: "campo_obrigatorio_ausente", field };
    }
  }
  for (const [field, value] of Object.entries(args)) {
    const p = properties[field];
    if (!p) continue; // campo extra é ignorado (não chega ao efeito colateral por nome)
    if (p.type === "string") {
      if (typeof value !== "string") return { reason: "tipo_invalido", field };
      if (p.enum && !p.enum.includes(value)) return { reason: "fora_do_enum", field };
      if (value.length > limits.maxStringLength) return { reason: "texto_longo_demais", field };
    } else if (p.type === "number" || p.type === "integer") {
      if (typeof value !== "number" || !Number.isFinite(value)) return { reason: "tipo_invalido", field };
      if (p.type === "integer" && !Number.isInteger(value)) return { reason: "tipo_invalido", field };
      const range = limits.numberRanges?.[`${schema.function.name}.${field}`];
      if (range && (value < range[0] || value > range[1])) return { reason: "numero_fora_da_faixa", field };
    } else if (p.type === "boolean" && typeof value !== "boolean") {
      return { reason: "tipo_invalido", field };
    }
  }
  return null;
}

export function validateToolCalls(
  raw: unknown,
  tools: readonly ToolSchema[],
  limits: ToolCallLimits = DEFAULT_TOOL_CALL_LIMITS,
): ToolCallValidation {
  const out: ToolCallValidation = { accepted: [], rejected: [] };
  if (!Array.isArray(raw)) return out;
  const byName = new Map(tools.map((t) => [t.function.name, t]));

  for (const call of raw as RawToolCall[]) {
    const name = typeof call?.function?.name === "string" ? call.function.name : "";
    const schema = byName.get(name);
    if (!schema) { out.rejected.push({ name, reason: "tool_desconhecida" }); continue; }

    let args: unknown;
    try {
      const a = call.function?.arguments;
      args = typeof a === "string" ? JSON.parse(a) : a;
    } catch {
      out.rejected.push({ name, reason: "json_invalido" });
      continue;
    }
    if (!args || typeof args !== "object" || Array.isArray(args)) {
      out.rejected.push({ name, reason: "json_invalido" });
      continue;
    }

    const problem = checkArgs(schema, args as Record<string, unknown>, limits);
    if (problem) { out.rejected.push({ name, ...problem }); continue; }
    if (out.accepted.some((a) => a.name === name)) { out.rejected.push({ name, reason: "tool_repetida" }); continue; }
    if (out.accepted.length >= limits.maxCalls) { out.rejected.push({ name, reason: "acima_do_teto" }); continue; }

    out.accepted.push({ name, args: args as Record<string, unknown> });
  }
  return out;
}
