/**
 * Guardas do banco COPSOQ II (Onda 14).
 *
 * O instrumento é psicométrico e regulatório (NR-1/PGR): qualquer deriva
 * silenciosa — item a menos, subescala trocada, cotação invertida errada —
 * corrompe diagnóstico organizacional sem quebrar nada visível. Estes
 * testes fixam o banco ao anexo "Versão Média com designação das
 * subescalas" do Manual COPSOQ Portugal 2013 (Silva et al., 2011).
 */
import { describe, it, expect } from "vitest";
import {
  COPSOQ_II_SHORT,
  COPSOQ_II_MEDIUM,
  COPSOQ_II_SUBSCALES,
  COPSOQ_QUESTION_BY_ID,
  getCopsoqQuestions,
  computeAllSubscales,
  computeSubscaleMean,
  scoreCopsoqAnswer,
} from "./copsoq2-data";

describe("COPSOQ II — integridade dos bancos", () => {
  it("Curta tem exatamente 41 itens; Média exatamente 76", () => {
    expect(COPSOQ_II_SHORT).toHaveLength(41);
    expect(COPSOQ_II_MEDIUM).toHaveLength(76);
  });

  it("ids são únicos e disjuntos entre versões (q* vs m*)", () => {
    const all = [...COPSOQ_II_SHORT, ...COPSOQ_II_MEDIUM].map((q) => q.id);
    expect(new Set(all).size).toBe(all.length);
    expect(COPSOQ_II_SHORT.every((q) => q.id.startsWith("q"))).toBe(true);
    expect(COPSOQ_II_MEDIUM.every((q) => q.id.startsWith("m"))).toBe(true);
  });

  it("numeração da Média segue a ordem do manual (1..76, sem furos)", () => {
    COPSOQ_II_MEDIUM.forEach((q, i) => expect(q.number).toBe(i + 1));
  });

  it("toda questão aponta para uma subescala registrada", () => {
    for (const q of [...COPSOQ_II_SHORT, ...COPSOQ_II_MEDIUM]) {
      expect(COPSOQ_II_SUBSCALES[q.subscale], `subescala de ${q.id}`).toBeDefined();
    }
  });

  it("contagem de itens por subescala bate com o declarado (Curta e Média)", () => {
    for (const sub of Object.values(COPSOQ_II_SUBSCALES)) {
      const nShort = COPSOQ_II_SHORT.filter((q) => q.subscale === sub.id).length;
      const nMedium = COPSOQ_II_MEDIUM.filter((q) => q.subscale === sub.id).length;
      expect(nShort, `Curta · ${sub.id}`).toBe(sub.shortVersionItems);
      expect(nMedium, `Média · ${sub.id}`).toBe(sub.mediumVersionItems);
    }
  });

  it("Média cobre as 29 subescalas do manual (Curta cobre 26)", () => {
    const covered = (bank: typeof COPSOQ_II_MEDIUM) =>
      new Set(bank.map((q) => q.subscale)).size;
    expect(covered(COPSOQ_II_MEDIUM)).toBe(29);
    expect(covered(COPSOQ_II_SHORT)).toBe(26);
  });
});

describe("COPSOQ II — cotação (reverse) fiel ao manual", () => {
  it("itens de exigência nunca invertem; recursos invertem — exceto formulações negativas", () => {
    // Exceção validada no anexo: "ocultam informação" dentro das subescalas
    // de confiança já aponta na direção do risco (alto = ruim).
    const negativelyWorded = new Set(["m40", "m41", "m45"]);
    for (const q of COPSOQ_II_MEDIUM) {
      const direction = COPSOQ_II_SUBSCALES[q.subscale].direction;
      if (negativelyWorded.has(q.id)) {
        expect(q.reverse, `${q.id} é formulação negativa`).toBe(false);
      } else {
        expect(q.reverse, `${q.id} (${direction})`).toBe(direction === "resource");
      }
    }
  });

  it("m40 'ocultam informações' = 5 (sempre) produz risco alto em confiança horizontal", () => {
    // Sem inversão: 5 bruto = 5 cotado = tercil vermelho.
    expect(scoreCopsoqAnswer(5, false)).toBe(5);
    const r = computeSubscaleMean({ m40: 5, m41: 5, m42: 1 }, "horizontal_trust", COPSOQ_II_MEDIUM);
    // m42 é recurso positivo: 1 bruto (nunca confiam) → 6-1=5. Média = 5 → vermelho.
    expect(r?.mean).toBe(5);
    expect(r?.tercil).toBe("red");
  });

  it("q14 (tratado de forma justa) pertence a Recompensas — designação do manual", () => {
    expect(COPSOQ_QUESTION_BY_ID["q14"].subscale).toBe("rewards");
    expect(COPSOQ_QUESTION_BY_ID["m23"].subscale).toBe("rewards");
  });
});

describe("COPSOQ II — scoring por versão", () => {
  it("getCopsoqQuestions serve o banco correto por versão", () => {
    expect(getCopsoqQuestions("short")).toBe(COPSOQ_II_SHORT);
    expect(getCopsoqQuestions("medium")).toBe(COPSOQ_II_MEDIUM);
    // Longa sem banco validado → cai para a Curta (nunca inventar itens).
    expect(getCopsoqQuestions("long")).toBe(COPSOQ_II_SHORT);
  });

  it("computeAllSubscales('medium') usa respostas m* e cobre as 29 subescalas", () => {
    const answers: Record<string, number> = {};
    for (const q of COPSOQ_II_MEDIUM) answers[q.id] = 3;
    const result = computeAllSubscales(answers, "medium");
    expect(Object.keys(result)).toHaveLength(29);
    // Resposta neutra (3) cota 3 em ambas direções (6-3=3) → tudo amarelo.
    for (const sub of Object.values(result)) {
      expect(sub.mean).toBe(3);
      expect(sub.tercil).toBe("yellow");
    }
  });

  it("computeAllSubscales('short') ignora ids m* (bancos não se contaminam)", () => {
    const result = computeAllSubscales({ m1: 5, m2: 5 }, "short");
    expect(Object.keys(result)).toHaveLength(0);
  });
});
