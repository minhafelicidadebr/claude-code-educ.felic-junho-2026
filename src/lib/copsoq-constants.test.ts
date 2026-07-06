/**
 * classifyTercil é a função que decide se uma dimensão COPSOQ vira
 * verde/amarelo/vermelho no painel — a base de todo semáforo de risco
 * psicossocial exibido a diretores. Meta do bloco: 90% em utilitários
 * puros de src/lib.
 */
import { describe, expect, it } from "vitest";
import {
  ANONYMIZATION_MIN_N,
  ALL_COPSOQ_SURVEY_IDS,
  COPSOQ_SURVEY_IDS,
  COPSOQ_TERCIS,
  classifyTercil,
  isCopsoqSurvey,
} from "./copsoq-constants";

describe("classifyTercil — subescalas de DEMANDA (isResource=false)", () => {
  it("classifica nas fronteiras exatas dos tercis [COPSOQ-PT §5.2]", () => {
    expect(classifyTercil(1.0, false)).toBe("green");
    expect(classifyTercil(2.33, false)).toBe("green");
    expect(classifyTercil(2.34, false)).toBe("yellow");
    expect(classifyTercil(3.66, false)).toBe("yellow");
    expect(classifyTercil(3.67, false)).toBe("red");
    expect(classifyTercil(5.0, false)).toBe("red");
  });
});

describe("classifyTercil — subescalas de RECURSO (isResource=true)", () => {
  it("inverte a escala (6 - mean) antes de classificar", () => {
    // mean=5 (alto na escala bruta) → invertido=1 → favorável
    // Recurso alto (ex.: apoio social alto) é bom, não crítico
    expect(classifyTercil(5.0, true)).toBe("green");
    // mean=1 (baixo na escala bruta) → invertido=5 → crítico
    expect(classifyTercil(1.0, true)).toBe("red");
  });

  it("fronteiras espelhadas: mean que dá 2.33 invertido cai em green", () => {
    // 6 - 3.67 = 2.33 → green
    expect(classifyTercil(3.67, true)).toBe("green");
    // 6 - 2.33 = 3.67 → red
    expect(classifyTercil(2.33, true)).toBe("red");
  });
});

describe("isCopsoqSurvey — REGRA #3 anti-alucinação", () => {
  it("aceita apenas os 3 IDs canônicos", () => {
    expect(isCopsoqSurvey(COPSOQ_SURVEY_IDS.CURTA)).toBe(true);
    expect(isCopsoqSurvey(COPSOQ_SURVEY_IDS.MEDIA)).toBe(true);
    expect(isCopsoqSurvey(COPSOQ_SURVEY_IDS.LONGA)).toBe(true);
  });

  it("rejeita IDs inventados, null e undefined", () => {
    expect(isCopsoqSurvey("copsoq-ii-core")).toBe(false);
    expect(isCopsoqSurvey("via-forcas")).toBe(false);
    expect(isCopsoqSurvey(null)).toBe(false);
    expect(isCopsoqSurvey(undefined)).toBe(false);
    expect(isCopsoqSurvey("")).toBe(false);
  });

  it("ALL_COPSOQ_SURVEY_IDS contém exatamente os 3 IDs, sem duplicatas", () => {
    expect(new Set(ALL_COPSOQ_SURVEY_IDS).size).toBe(3);
  });
});

describe("COPSOQ_TERCIS — integridade da tabela de referência", () => {
  it("faixas são contíguas sem sobreposição nem buraco", () => {
    expect(COPSOQ_TERCIS.green.min).toBe(1.0);
    expect(COPSOQ_TERCIS.red.max).toBe(5.0);
    // yellow começa exatamente onde green termina + 0.01 (resolução COPSOQ)
    expect(COPSOQ_TERCIS.yellow.min).toBeCloseTo(COPSOQ_TERCIS.green.max + 0.01, 2);
    expect(COPSOQ_TERCIS.red.min).toBeCloseTo(COPSOQ_TERCIS.yellow.max + 0.01, 2);
  });
});

describe("ANONYMIZATION_MIN_N — piso de k-anonimato", () => {
  it("é 5, conforme exigência LGPD de agregação mínima", () => {
    expect(ANONYMIZATION_MIN_N).toBe(5);
  });
});
