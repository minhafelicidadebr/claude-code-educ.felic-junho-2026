import { describe, it, expect } from "vitest";
import { KNOWN_NEXT_ACTIONS, NEXT_ACTION_COPY, resolveNextActionCopy } from "./next-action-copy";

describe("NEXT_ACTION_COPY", () => {
  it("tem uma entrada para cada next_action que get_onboarding_progress pode retornar", () => {
    for (const action of KNOWN_NEXT_ACTIONS) {
      expect(NEXT_ACTION_COPY[action]).toBeDefined();
      expect(NEXT_ACTION_COPY[action].title.length).toBeGreaterThan(0);
      expect(NEXT_ACTION_COPY[action].to.startsWith('/')).toBe(true);
    }
  });

  it("não declara nenhuma entrada fora do vocabulário conhecido do RPC", () => {
    const declared = Object.keys(NEXT_ACTION_COPY);
    expect(declared.sort()).toEqual([...KNOWN_NEXT_ACTIONS].sort());
  });
});

describe("resolveNextActionCopy", () => {
  it("resolve cada next_action conhecido para sua própria copy", () => {
    for (const action of KNOWN_NEXT_ACTIONS) {
      expect(resolveNextActionCopy(action)).toBe(NEXT_ACTION_COPY[action]);
    }
  });

  it("cai no fallback de identidade para um next_action desconhecido — nunca quebra a tela", () => {
    expect(resolveNextActionCopy('algo_que_o_rpc_ainda_nao_tinha')).toBe(NEXT_ACTION_COPY.configurar_identidade);
  });
});
