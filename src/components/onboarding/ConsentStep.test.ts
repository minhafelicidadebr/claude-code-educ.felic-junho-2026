import { describe, it, expect } from "vitest";
import { isMinorAgeBand, AGE_BAND_LABELS, type AgeBand } from "./ConsentStep";

describe("isMinorAgeBand", () => {
  it("sinaliza revisão para as duas faixas de menor de idade", () => {
    expect(isMinorAgeBand('under_13')).toBe(true);
    expect(isMinorAgeBand('13_17')).toBe(true);
  });

  it("não sinaliza revisão para maior de idade", () => {
    expect(isMinorAgeBand('18_plus')).toBe(false);
  });

  it("não assume nada quando a faixa não foi informada — nunca marca revisão por omissão", () => {
    expect(isMinorAgeBand(undefined)).toBe(false);
  });

  it("toda faixa tem um rótulo em pt-BR sem expor data de nascimento", () => {
    const bands = Object.keys(AGE_BAND_LABELS) as AgeBand[];
    expect(bands).toEqual(['under_13', '13_17', '18_plus']);
    bands.forEach((b) => expect(AGE_BAND_LABELS[b].length).toBeGreaterThan(0));
  });
});
