/**
 * Bloco G — helpers puros de fetch-bronze-facts. As funções que tocam
 * o Supabase de verdade não são testadas aqui (exigiriam staging);
 * o que dá para provar sem banco é o agrupamento temporal.
 */
import { describe, expect, it } from "vitest";
import { mondayOf, semesterOf } from "./fetch-bronze-facts";

describe("mondayOf — chave semanal de C1", () => {
  it("segunda-feira mapeia para ela mesma", () => {
    expect(mondayOf("2026-07-06")).toBe("2026-07-06"); // segunda
  });

  it("qualquer dia da semana mapeia para a segunda anterior", () => {
    expect(mondayOf("2026-07-08")).toBe("2026-07-06"); // quarta
    expect(mondayOf("2026-07-11")).toBe("2026-07-06"); // sábado
  });

  it("domingo pertence à semana que COMEÇOU na segunda anterior, não à seguinte", () => {
    expect(mondayOf("2026-07-12")).toBe("2026-07-06");
  });

  it("atravessa fronteira de mês/ano corretamente", () => {
    expect(mondayOf("2026-01-01")).toBe("2025-12-29"); // quinta → segunda de dezembro
  });
});

describe("semesterOf — rótulo de semestre-calendário", () => {
  it("junho fecha o primeiro semestre, julho abre o segundo", () => {
    expect(semesterOf("2026-06-30")).toBe("2026.1");
    expect(semesterOf("2026-07-01")).toBe("2026.2");
  });

  it("janeiro e dezembro nos extremos", () => {
    expect(semesterOf("2026-01-01")).toBe("2026.1");
    expect(semesterOf("2026-12-31")).toBe("2026.2");
  });

  it("aceita timestamp completo, não só data", () => {
    expect(semesterOf("2026-03-15T14:30:00Z")).toBe("2026.1");
  });
});
