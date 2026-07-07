/**
 * nr1-exposure é o nexo compartilhado entre o Radar NR-1 (Bloco B) e a
 * CalculadoraExposicao da landing (Bloco C): os dois exibem estes números
 * lado a lado — divergência entre eles destrói a credibilidade da página.
 */
import { describe, expect, it } from "vitest";
import {
  AVG_MONTHLY_SALARY_BRL,
  NR1_FINE_TIERS,
  TURNOVER_ANNUAL_RATE,
  TURNOVER_COST_MULTIPLIER,
  brl,
  estimateFine,
  estimateTurnoverCost,
} from "./nr1-exposure";

describe("estimateFine", () => {
  it("resolve cada faixa de porte, incluindo as fronteiras exatas", () => {
    expect(estimateFine(10)).toEqual({ min: 4_500, max: 45_000 });
    expect(estimateFine(25)).toEqual({ min: 4_500, max: 45_000 });
    expect(estimateFine(26)).toEqual({ min: 12_000, max: 120_000 });
    expect(estimateFine(100)).toEqual({ min: 12_000, max: 120_000 });
    expect(estimateFine(101)).toEqual({ min: 45_000, max: 350_000 });
    expect(estimateFine(500)).toEqual({ min: 45_000, max: 350_000 });
    expect(estimateFine(501)).toEqual({ min: 120_000, max: 900_000 });
    expect(estimateFine(50_000)).toEqual({ min: 120_000, max: 900_000 });
  });

  it("faixas são contíguas e crescentes (nenhum porte cai em buraco)", () => {
    for (let i = 1; i < NR1_FINE_TIERS.length; i++) {
      const prev = NR1_FINE_TIERS[i - 1];
      const curr = NR1_FINE_TIERS[i];
      expect(curr.maxEmployees).toBeGreaterThan(prev.maxEmployees);
      expect(curr.minFine).toBeGreaterThan(prev.minFine);
      expect(curr.maxFine).toBeGreaterThan(prev.maxFine);
    }
    expect(NR1_FINE_TIERS[NR1_FINE_TIERS.length - 1].maxEmployees).toBe(Infinity);
  });

  it("min < max em toda faixa", () => {
    for (const tier of NR1_FINE_TIERS) {
      expect(tier.minFine).toBeLessThan(tier.maxFine);
    }
  });
});

describe("estimateTurnoverCost", () => {
  it("calcula: cabeças em churn × salário anual × multiplicador", () => {
    // 100 funcionários × 18% = 18 substituições × (4800×12) × 0,4
    const expected = Math.round(
      Math.round(100 * TURNOVER_ANNUAL_RATE) *
        AVG_MONTHLY_SALARY_BRL *
        12 *
        TURNOVER_COST_MULTIPLIER,
    );
    expect(estimateTurnoverCost(100)).toBe(expected);
  });

  it("nunca retorna zero: piso de 1 substituição mesmo em escola mínima", () => {
    const floor = Math.round(
      AVG_MONTHLY_SALARY_BRL * 12 * TURNOVER_COST_MULTIPLIER,
    );
    expect(estimateTurnoverCost(1)).toBe(floor);
    expect(estimateTurnoverCost(0)).toBe(floor);
  });

  it("é monotônico no domínio do slider do Radar (10–2000)", () => {
    let prev = 0;
    for (const n of [10, 50, 100, 500, 1000, 2000]) {
      const cost = estimateTurnoverCost(n);
      expect(cost).toBeGreaterThanOrEqual(prev);
      prev = cost;
    }
  });
});

describe("brl", () => {
  it("formata em Real sem centavos", () => {
    // toLocaleString pt-BR pode usar espaco nao separavel (U+00A0) apos
    // "R$" -- normalizamos todo whitespace para espaco ASCII comum.
    const normalize = (s: string) => s.replace(/\s+/g, " ");
    expect(normalize(brl(45_000))).toBe("R$ 45.000");
    expect(normalize(brl(0))).toBe("R$ 0");
  });
});
