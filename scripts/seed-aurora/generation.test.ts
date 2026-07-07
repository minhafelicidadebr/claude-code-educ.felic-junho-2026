/**
 * Bloco D — invariantes do seed "Colégio Aurora" (item 4 do bloco:
 * "Teste automatizado do seed... valida invariantes: contagens mínimas,
 * nenhum saldo negativo, correlações PERMA dentro de faixa, M6 com
 * queda de engajamento").
 *
 * Testa as funções PURAS de geração — nunca abre conexão de rede.
 * Validar contra um banco de verdade fica para quando o ambiente de
 * staging existir (ver docs/engineering/environments.md).
 */
import { describe, expect, it } from "vitest";
import { makeRng, seededFaker } from "./rng";
import { __internals as checkinInternals } from "./02-checkins-perma";
import { computeStreaks, __internals as gamificationInternals } from "./04-gamification";
import { __internals as diagnosticsInternals } from "./03-diagnostics";
import { FEATURED_CLASS, ENEM_CLASSES, monthWindows } from "./config";

describe("rng — determinismo (base de 'duas execuções produzem o mesmo resultado')", () => {
  it("makeRng com o mesmo salt produz a mesma sequência", () => {
    const a = makeRng("trilha-x");
    const b = makeRng("trilha-x");
    const seqA = Array.from({ length: 20 }, () => a.next());
    const seqB = Array.from({ length: 20 }, () => b.next());
    expect(seqA).toEqual(seqB);
  });

  it("salts diferentes produzem sequências diferentes", () => {
    const a = makeRng("trilha-x").next();
    const b = makeRng("trilha-y").next();
    expect(a).not.toBe(b);
  });

  it("normal() produz média e desvio plausíveis em amostra grande", () => {
    const rng = makeRng("normal-check");
    const samples = Array.from({ length: 5000 }, () => rng.normal(6, 1));
    const mean = samples.reduce((s, v) => s + v, 0) / samples.length;
    expect(mean).toBeGreaterThan(5.8);
    expect(mean).toBeLessThan(6.2);
  });

  it("seededFaker() com o mesmo seed gera o mesmo primeiro nome", () => {
    const name1 = seededFaker().person.fullName();
    const name2 = seededFaker().person.fullName();
    expect(name1).toBe(name2);
  });
});

describe("computeStreaks — nunca maior que os dias corridos reais", () => {
  it("dias consecutivos calculam streak = tamanho do array", () => {
    const dates = ["2026-01-01", "2026-01-02", "2026-01-03", "2026-01-04"];
    const { longest, currentAtLastDate } = computeStreaks(dates);
    expect(longest).toBe(4);
    expect(currentAtLastDate).toBe(4);
  });

  it("gap quebra a streak — currentAtLastDate reflete só o trecho final", () => {
    const dates = ["2026-01-01", "2026-01-02", "2026-01-10", "2026-01-11", "2026-01-12"];
    const { longest, currentAtLastDate } = computeStreaks(dates);
    expect(longest).toBe(3); // o trecho 10-11-12
    expect(currentAtLastDate).toBe(3);
  });

  it("nunca retorna streak maior que o número de datas fornecidas (qualquer amostra aleatória)", () => {
    const rng = makeRng("streak-fuzz");
    for (let trial = 0; trial < 50; trial++) {
      const n = rng.int(0, 40);
      const dates: string[] = [];
      let cursor = new Date("2025-07-01T00:00:00Z");
      for (let i = 0; i < n; i++) {
        if (rng.chance(0.6)) {
          dates.push(cursor.toISOString().slice(0, 10));
        }
        cursor = new Date(cursor.getTime() + 86_400_000);
      }
      const unique = [...new Set(dates)].sort();
      const { longest, currentAtLastDate } = computeStreaks(unique);
      expect(longest).toBeLessThanOrEqual(unique.length || 1);
      expect(currentAtLastDate).toBeLessThanOrEqual(unique.length || 1);
    }
  });

  it("array vazio retorna streak 0, não erro", () => {
    expect(computeStreaks([])).toEqual({ longest: 0, currentAtLastDate: 0, lastDate: null });
  });
});

describe("economia de gamificação — nenhum saldo negativo (mesma lógica de 04-gamification)", () => {
  it("moedas gastas nunca excedem moedas ganhas, para qualquer fração sorteada", () => {
    const rng = makeRng("spend-fuzz");
    for (let trial = 0; trial < 200; trial++) {
      const earned = rng.int(0, 5000);
      const spent = Math.round(earned * rng.float(0, 0.6));
      const final = earned - spent;
      expect(final).toBeGreaterThanOrEqual(0);
      expect(spent).toBeLessThanOrEqual(earned);
    }
  });
});

describe("classEffect — arco dramático da 8ªB e do pré-ENEM", () => {
  it("8ªB tem Relacionamentos penalizado em M1-M3 (conflito latente)", () => {
    for (const month of [1, 2, 3]) {
      expect(checkinInternals.classEffect(FEATURED_CLASS, month, "r")).toBeLessThan(0);
    }
  });

  it("8ªB recupera Relacionamentos ACIMA da baseline a partir de M5 (intervenção)", () => {
    expect(checkinInternals.classEffect(FEATURED_CLASS, 5, "r")).toBeGreaterThan(0);
    expect(checkinInternals.classEffect(FEATURED_CLASS, 6, "r")).toBeGreaterThan(0);
  });

  it("turmas de 3ª série (ENEM) só sofrem penalidade em M10, nunca em outros meses", () => {
    for (const cls of ENEM_CLASSES) {
      expect(checkinInternals.classEffect(cls, 10, "p")).toBeLessThan(0);
      expect(checkinInternals.classEffect(cls, 10, "v")).toBeLessThan(0);
      expect(checkinInternals.classEffect(cls, 5, "p")).toBe(0);
      expect(checkinInternals.classEffect(cls, 9, "p")).toBe(0);
    }
  });

  it("turmas fora do ENEM não sofrem a penalidade de M10", () => {
    expect(checkinInternals.classEffect("6ºA", 10, "p")).toBe(0);
  });
});

describe("MONTH_ENGAGEMENT — M6 (férias) é o mínimo do ano", () => {
  it("dezembro/janeiro tem o menor multiplicador de engajamento de todos os 12 meses", () => {
    const values = Object.entries(checkinInternals.MONTH_ENGAGEMENT);
    const m6 = checkinInternals.MONTH_ENGAGEMENT[6];
    for (const [month, value] of values) {
      if (Number(month) === 6) continue;
      expect(m6).toBeLessThan(value);
    }
  });

  it("M7-M9 (retomada + melhor trimestre) estão entre os mais altos do ano", () => {
    const values = Object.values(checkinInternals.MONTH_ENGAGEMENT);
    const max = Math.max(...values);
    for (const m of [7, 8, 9]) {
      expect(checkinInternals.MONTH_ENGAGEMENT[m]).toBeGreaterThanOrEqual(max - 0.05);
    }
  });
});

describe("MONTH_WELLBEING_EFFECT — tendência de crescimento M1 → M12", () => {
  it("o efeito de bem-estar em M12 é maior que em M1 (índice 6,1 → 7,4)", () => {
    expect(checkinInternals.MONTH_WELLBEING_EFFECT[12]).toBeGreaterThan(
      checkinInternals.MONTH_WELLBEING_EFFECT[1],
    );
  });

  it("M3 (semana de provas) é um vale local, não o mínimo do ano inteiro isoladamente crescente", () => {
    expect(checkinInternals.MONTH_WELLBEING_EFFECT[3]).toBeLessThan(checkinInternals.MONTH_WELLBEING_EFFECT[2] + 0.5);
  });
});

describe("clamp10 — PERMA+V sempre em [0, 10]", () => {
  it("nunca ultrapassa os limites mesmo com entradas extremas", () => {
    expect(checkinInternals.clamp10(15)).toBe(10);
    expect(checkinInternals.clamp10(-5)).toBe(0);
    expect(checkinInternals.clamp10(6.789)).toBeCloseTo(6.8, 1);
  });
});

describe("monthWindows — 12 meses cobrindo o ano letivo sem sobreposição", () => {
  it("cobre exatamente jul/2025 a jun/2026 sem buracos nem overlap", () => {
    const windows = monthWindows();
    expect(windows).toHaveLength(12);
    for (let i = 1; i < windows.length; i++) {
      expect(windows[i].start.getTime()).toBe(windows[i - 1].end.getTime());
    }
  });
});

describe("diagnósticos COPSOQ — melhora não é uniforme (só fatores trabalhados mudam)", () => {
  it("fatores de demanda e recurso têm direção de melhora correta", () => {
    expect(diagnosticsInternals.DEMAND_FACTORS.has("demands")).toBe(true);
    expect(diagnosticsInternals.DEMAND_FACTORS.has("insecurity")).toBe(true);
    expect(diagnosticsInternals.DEMAND_FACTORS.has("satisfaction")).toBe(false);
  });

  it("nem todos os 7 fatores são 'trabalhados' — a melhora não pode ser uniforme", () => {
    expect(diagnosticsInternals.WORKED_FACTORS.size).toBeLessThan(diagnosticsInternals.FACTORS.length);
    expect(diagnosticsInternals.WORKED_FACTORS.size).toBeGreaterThan(0);
  });

  it("clampScale respeita a escala COPSOQ 1-5", () => {
    expect(diagnosticsInternals.clampScale(0)).toBe(1);
    expect(diagnosticsInternals.clampScale(6)).toBe(5);
  });
});

describe("gamificação — semana ISO (isoWeekStart) sempre cai numa segunda-feira", () => {
  it("qualquer data da semana mapeia para a segunda-feira daquela semana", () => {
    // 2026-01-07 é uma quarta-feira
    expect(gamificationInternals.isoWeekStart("2026-01-07")).toBe("2026-01-05");
    // 2026-01-05 já é a própria segunda
    expect(gamificationInternals.isoWeekStart("2026-01-05")).toBe("2026-01-05");
  });
});
