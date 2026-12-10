/**
 * Avaliação offline do mentor-agent com RESPOSTAS SIMULADAS do modelo.
 * Nenhuma chamada real ao gateway: cada caso é uma saída plausível (boa ou
 * defeituosa) e o teste fixa o que vira efeito colateral. Usa o mesmo
 * schema de tools que vai ao gateway (./tools.ts).
 */
import { describe, expect, it } from "vitest";
import { DEFAULT_TOOL_CALL_LIMITS, validateToolCalls } from "../_shared/agent-tool-calls.ts";
import { TOOLS } from "./tools.ts";

const LIMITS = { ...DEFAULT_TOOL_CALL_LIMITS, numberRanges: { "recommend_practice.duration_min": [3, 15] as const } };
const call = (name: string, args: unknown) => ({
  function: { name, arguments: typeof args === "string" ? args : JSON.stringify(args) },
});
const run = (calls: unknown) => validateToolCalls(calls, TOOLS, LIMITS);

describe("mentor-agent — saídas bem formadas", () => {
  it("risco crítico: alerta urgente ao mentor + check-in é aceito por inteiro", () => {
    const r = run([
      call("notify_mentor", { severity: "urgent", summary: "Humor baixo há 5 dias e risco crítico." }),
      call("schedule_checkin", { urgency: "high", message: "Que tal registrar como você está hoje? 💚" }),
    ]);
    expect(r.rejected).toEqual([]);
    expect(r.accepted.map((a) => a.name)).toEqual(["notify_mentor", "schedule_checkin"]);
  });

  it("nada se aplica (noop): sem tool calls, nada é executado", () => {
    expect(run(undefined)).toEqual({ accepted: [], rejected: [] });
    expect(run([])).toEqual({ accepted: [], rejected: [] });
  });

  it("argumentos já como objeto (alguns gateways não serializam) também passam", () => {
    const r = run([{ function: { name: "send_encouragement", arguments: { milestone: "7 dias", message: "Uma semana!" } } }]);
    expect(r.accepted).toHaveLength(1);
  });
});

describe("mentor-agent — saídas defeituosas nunca viram efeito colateral", () => {
  it("modelo ignora o teto de 2 tools: a terceira em diante é descartada", () => {
    const r = run([
      call("schedule_checkin", { urgency: "low", message: "Oi!" }),
      call("send_encouragement", { milestone: "streak", message: "Boa!" }),
      call("recommend_practice", { practice_type: "gratidao", duration_min: 5, rationale: "fechar o dia" }),
    ]);
    expect(r.accepted).toHaveLength(2);
    expect(r.rejected).toEqual([{ name: "recommend_practice", reason: "acima_do_teto" }]);
  });

  it("tool inventada pelo modelo é rejeitada", () => {
    expect(run([call("send_sms_to_parents", { text: "x" })]).rejected).toEqual([
      { name: "send_sms_to_parents", reason: "tool_desconhecida" },
    ]);
  });

  it("JSON truncado ou não-objeto é rejeitado", () => {
    const r = run([call("notify_mentor", '{"severity":"urgent","summ'), call("schedule_checkin", "[1,2]")]);
    expect(r.rejected.map((x) => x.reason)).toEqual(["json_invalido", "json_invalido"]);
  });

  it("severidade fora do enum (ex.: 'critical') é rejeitada, não rebaixada em silêncio", () => {
    expect(run([call("notify_mentor", { severity: "critical", summary: "x" })]).rejected).toEqual([
      { name: "notify_mentor", reason: "fora_do_enum", field: "severity" },
    ]);
  });

  it("campo obrigatório ausente ou vazio é rejeitado", () => {
    expect(run([call("send_encouragement", { milestone: "7 dias", message: "   " })]).rejected[0]).toEqual({
      name: "send_encouragement", reason: "campo_obrigatorio_ausente", field: "message",
    });
  });

  it("duração fora de 3–15 min ou como texto é rejeitada", () => {
    const r = run([
      call("recommend_practice", { practice_type: "respiracao", duration_min: 60, rationale: "x" }),
      call("recommend_practice", { practice_type: "respiracao", duration_min: "5", rationale: "x" }),
    ]);
    expect(r.rejected.map((x) => x.reason)).toEqual(["numero_fora_da_faixa", "tipo_invalido"]);
  });

  it("mensagem longa demais para uma notificação é rejeitada", () => {
    const r = run([call("schedule_checkin", { urgency: "low", message: "a".repeat(501) })]);
    expect(r.rejected[0]).toMatchObject({ reason: "texto_longo_demais", field: "message" });
  });

  it("a mesma tool duas vezes (notificação duplicada) só executa uma", () => {
    const r = run([
      call("schedule_checkin", { urgency: "low", message: "a" }),
      call("schedule_checkin", { urgency: "low", message: "b" }),
    ]);
    expect(r.accepted).toHaveLength(1);
    expect(r.rejected).toEqual([{ name: "schedule_checkin", reason: "tool_repetida" }]);
  });

  it("chamada inválida não consome vaga do teto", () => {
    const r = run([
      call("inventada", {}),
      call("schedule_checkin", { urgency: "low", message: "a" }),
      call("send_encouragement", { milestone: "m", message: "b" }),
    ]);
    expect(r.accepted).toHaveLength(2);
  });
});

describe("schema das tools", () => {
  it("todo campo obrigatório existe nas propriedades (schema coerente)", () => {
    for (const t of TOOLS) {
      for (const f of t.function.parameters.required ?? []) {
        expect(t.function.parameters.properties[f], `${t.function.name}.${f}`).toBeDefined();
      }
    }
  });
});
