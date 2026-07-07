/**
 * Bloco G — motor de critérios da certificação Bronze.
 * Foco dos testes: a regra de ouro ("dados insuficientes → notEvaluable,
 * nunca met=true por ausência de contraprova"), os limites exatos de
 * cada critério, o anti-gaming de C1 (dedupeBurstCheckins) e a
 * determinismo/sensibilidade real do snapshotHash.
 */
import { describe, expect, it } from "vitest";
import {
  dedupeBurstCheckins,
  evaluateBronzeCertification,
  evaluateC1,
  evaluateC2,
  evaluateC3,
  evaluateC4,
  evaluateC5,
  evaluateC6,
  evaluateC7,
  snapshotHash,
  type BronzeFacts,
} from "./bronze-engine";

describe("evaluateC1 — Adesão", () => {
  it("sem semanas registradas é notEvaluable, nunca met", () => {
    const r = evaluateC1({ weeks: [] });
    expect(r.notEvaluable).toBe(true);
    expect(r.met).toBe(false);
    expect(r.value).toBeNull();
  });

  it("24 semanas qualificando dentro da janela de 36 atinge o critério", () => {
    const weeks = Array.from({ length: 24 }, (_, i) => ({
      weekStart: `2026-W${i}`,
      activeStudentsWithCheckin: 60,
      totalActiveStudents: 100,
    }));
    const r = evaluateC1({ weeks });
    expect(r.met).toBe(true);
    expect(r.notEvaluable).toBe(false);
    expect(r.value).toBe(24);
  });

  it("23 semanas qualificando não atinge (limite exato é 24)", () => {
    const weeks = Array.from({ length: 23 }, (_, i) => ({
      weekStart: `2026-W${i}`,
      activeStudentsWithCheckin: 60,
      totalActiveStudents: 100,
    }));
    const r = evaluateC1({ weeks });
    expect(r.met).toBe(false);
  });

  it("60% exato de adesão qualifica a semana (>=, não >)", () => {
    const weeks = Array.from({ length: 24 }, () => ({
      weekStart: "w",
      activeStudentsWithCheckin: 60,
      totalActiveStudents: 100,
    }));
    const r = evaluateC1({ weeks });
    expect(r.value).toBe(24);
  });

  it("turma com totalActiveStudents=0 nunca qualifica (evita divisão por zero)", () => {
    const weeks = [{ weekStart: "w", activeStudentsWithCheckin: 0, totalActiveStudents: 0 }];
    const r = evaluateC1({ weeks });
    expect(r.value).toBe(0);
    expect(r.notEvaluable).toBe(false);
  });

  it("só considera a janela das últimas 36 semanas", () => {
    const oldQualifying = Array.from({ length: 40 }, (_, i) => ({
      weekStart: `old-${i}`,
      activeStudentsWithCheckin: 60,
      totalActiveStudents: 100,
    }));
    const r = evaluateC1({ weeks: oldQualifying });
    // janela = últimas 36; todas qualificam, então 36 >= 24 → met
    expect(r.value).toBe(36);
    expect(r.met).toBe(true);
  });
});

describe("dedupeBurstCheckins — anti-gaming (múltiplos check-ins no mesmo dia não inflam adesão)", () => {
  it("mantém só o primeiro check-in por usuário/dia", () => {
    const checkins = [
      { userId: "u1", date: "2026-07-01" },
      { userId: "u1", date: "2026-07-01" },
      { userId: "u1", date: "2026-07-01" },
      { userId: "u2", date: "2026-07-01" },
    ];
    const deduped = dedupeBurstCheckins(checkins);
    expect(deduped).toHaveLength(2);
  });

  it("preserva check-ins de dias diferentes do mesmo usuário", () => {
    const checkins = [
      { userId: "u1", date: "2026-07-01" },
      { userId: "u1", date: "2026-07-02" },
    ];
    expect(dedupeBurstCheckins(checkins)).toHaveLength(2);
  });

  it("lista vazia retorna lista vazia", () => {
    expect(dedupeBurstCheckins([])).toEqual([]);
  });
});

describe("evaluateC2 — Diagnóstico (COPSOQ)", () => {
  it("sem ondas é notEvaluable", () => {
    const r = evaluateC2({ waves: [] });
    expect(r.notEvaluable).toBe(true);
    expect(r.met).toBe(false);
  });

  it("70% exato de resposta qualifica (>=)", () => {
    const r = evaluateC2({
      waves: [{ completedAt: "2026-01-01", respondents: 70, staffTotal: 100, surveyId: "s1" }],
    });
    expect(r.met).toBe(true);
  });

  it("69% não qualifica", () => {
    const r = evaluateC2({
      waves: [{ completedAt: "2026-01-01", respondents: 69, staffTotal: 100, surveyId: "s1" }],
    });
    expect(r.met).toBe(false);
    expect(r.notEvaluable).toBe(false);
  });

  it("staffTotal=0 nunca qualifica essa onda, mas não quebra o cálculo", () => {
    const r = evaluateC2({
      waves: [{ completedAt: "2026-01-01", respondents: 0, staffTotal: 0, surveyId: "s1" }],
    });
    expect(r.met).toBe(false);
    expect(r.notEvaluable).toBe(false);
    expect(r.value).toBe(0);
  });
});

describe("evaluateC3 — Gestão NR-1", () => {
  it("inventário não publicado é notEvaluable mesmo com actionItems", () => {
    const r = evaluateC3({
      inventoryPublished: false,
      actionItems: [{ id: "a1", status: "concluida", dueAt: "2026-01-01", completedOnTime: true }],
    });
    expect(r.notEvaluable).toBe(true);
  });

  it("inventário publicado sem actionItems é notEvaluable", () => {
    const r = evaluateC3({ inventoryPublished: true, actionItems: [] });
    expect(r.notEvaluable).toBe(true);
  });

  it("todos os itens ainda com completedOnTime=null (não decididos) é notEvaluable", () => {
    const r = evaluateC3({
      inventoryPublished: true,
      actionItems: [{ id: "a1", status: "em_andamento", dueAt: "2026-01-01", completedOnTime: null }],
    });
    expect(r.notEvaluable).toBe(true);
  });

  it("80% exato no prazo entre os decididos qualifica", () => {
    const actionItems = [
      ...Array.from({ length: 8 }, (_, i) => ({ id: `on-${i}`, status: "concluida", dueAt: "d", completedOnTime: true })),
      ...Array.from({ length: 2 }, (_, i) => ({ id: `late-${i}`, status: "concluida", dueAt: "d", completedOnTime: false })),
    ];
    const r = evaluateC3({ inventoryPublished: true, actionItems });
    expect(r.value).toBe(0.8);
    expect(r.met).toBe(true);
  });

  it("itens não decididos são ignorados no denominador (só os decididos contam)", () => {
    const actionItems = [
      { id: "on-1", status: "concluida", dueAt: "d", completedOnTime: true },
      { id: "pending-1", status: "planejada", dueAt: "d", completedOnTime: null },
    ];
    const r = evaluateC3({ inventoryPublished: true, actionItems });
    expect(r.value).toBe(1);
    expect(r.met).toBe(true);
  });
});

describe("evaluateC4 — Prática baseada em evidência", () => {
  it("nunca é notEvaluable (ausência de prática é um fato avaliável: 0 < alvo)", () => {
    const r = evaluateC4({ practices: [] });
    expect(r.notEvaluable).toBe(false);
    expect(r.met).toBe(false);
    expect(r.value).toBe(0);
  });

  it("5 práticas com só 1 medida não atinge (precisa de 2 medidas)", () => {
    const practices = [
      { id: "p1", hasPrePostMeasurement: true },
      { id: "p2", hasPrePostMeasurement: false },
      { id: "p3", hasPrePostMeasurement: false },
      { id: "p4", hasPrePostMeasurement: false },
      { id: "p5", hasPrePostMeasurement: false },
    ];
    const r = evaluateC4({ practices });
    expect(r.met).toBe(false);
  });

  it("5 práticas com 2 medidas atinge exatamente o limite", () => {
    const practices = [
      { id: "p1", hasPrePostMeasurement: true },
      { id: "p2", hasPrePostMeasurement: true },
      { id: "p3", hasPrePostMeasurement: false },
      { id: "p4", hasPrePostMeasurement: false },
      { id: "p5", hasPrePostMeasurement: false },
    ];
    const r = evaluateC4({ practices });
    expect(r.met).toBe(true);
    expect(r.value).toBe(5);
  });

  it("4 práticas mesmo com todas medidas não atinge (precisa de 5 no total)", () => {
    const practices = Array.from({ length: 4 }, (_, i) => ({ id: `p${i}`, hasPrePostMeasurement: true }));
    const r = evaluateC4({ practices });
    expect(r.met).toBe(false);
  });
});

describe("evaluateC5 — Formação docente", () => {
  it("escola sem docentes é notEvaluable", () => {
    const r = evaluateC5({ completions: [], teacherTotal: 0 });
    expect(r.notEvaluable).toBe(true);
  });

  it("quiz reprovado (< 70) não conta horas, mesmo com horas suficientes", () => {
    const r = evaluateC5({
      completions: [{ userId: "t1", hours: 10, quizScore: 69 }],
      teacherTotal: 2,
    });
    expect(r.value).toBe(0);
  });

  it("quiz nulo (não feito) não conta horas", () => {
    const r = evaluateC5({
      completions: [{ userId: "t1", hours: 10, quizScore: null }],
      teacherTotal: 2,
    });
    expect(r.value).toBe(0);
  });

  it("70 exato no quiz conta (>=)", () => {
    const r = evaluateC5({
      completions: [{ userId: "t1", hours: 8, quizScore: 70 }],
      teacherTotal: 2,
    });
    expect(r.value).toBe(0.5);
    expect(r.met).toBe(true);
  });

  it("soma horas de múltiplos cursos do mesmo docente até bater 8h", () => {
    const r = evaluateC5({
      completions: [
        { userId: "t1", hours: 4, quizScore: 80 },
        { userId: "t1", hours: 4, quizScore: 90 },
      ],
      teacherTotal: 1,
    });
    expect(r.value).toBe(1);
    expect(r.met).toBe(true);
  });

  it("7,9h não atinge o piso de 8h", () => {
    const r = evaluateC5({
      completions: [{ userId: "t1", hours: 7.9, quizScore: 80 }],
      teacherTotal: 1,
    });
    expect(r.met).toBe(false);
  });

  it("50% exato de docentes qualificados atinge o critério", () => {
    const r = evaluateC5({
      completions: [
        { userId: "t1", hours: 8, quizScore: 80 },
        { userId: "t2", hours: 8, quizScore: 80 },
      ],
      teacherTotal: 4,
    });
    expect(r.value).toBe(0.5);
    expect(r.met).toBe(true);
  });
});

describe("evaluateC6 — Escuta (sem canal de escuta estruturado neste ambiente ainda)", () => {
  it("facts null (nenhuma fonte de dado disponível) é notEvaluable, nunca met", () => {
    const r = evaluateC6(null);
    expect(r.notEvaluable).toBe(true);
    expect(r.met).toBe(false);
    expect(r.value).toBeNull();
  });

  it("facts com cases vazio também é notEvaluable", () => {
    const r = evaluateC6({ cases: [] });
    expect(r.notEvaluable).toBe(true);
  });

  it("90% exato dentro do SLA de 7 dias qualifica", () => {
    const cases = [
      ...Array.from({ length: 9 }, (_, i) => ({
        openedAt: "2026-01-01T00:00:00Z",
        firstResponseAt: "2026-01-05T00:00:00Z",
      })),
      { openedAt: "2026-01-01T00:00:00Z", firstResponseAt: "2026-01-20T00:00:00Z" },
    ];
    const r = evaluateC6({ cases });
    expect(r.value).toBe(0.9);
    expect(r.met).toBe(true);
  });

  it("caso sem firstResponseAt (ainda aberto) nunca conta como dentro do SLA", () => {
    const r = evaluateC6({ cases: [{ openedAt: "2026-01-01T00:00:00Z", firstResponseAt: null }] });
    expect(r.value).toBe(0);
    expect(r.met).toBe(false);
  });

  it("resposta exatamente no dia 7 conta dentro do SLA (<=)", () => {
    const r = evaluateC6({
      cases: [{ openedAt: "2026-01-01T00:00:00Z", firstResponseAt: "2026-01-08T00:00:00Z" }],
    });
    expect(r.value).toBe(1);
  });

  it("resposta no dia 8 fica fora do SLA", () => {
    const r = evaluateC6({
      cases: [{ openedAt: "2026-01-01T00:00:00Z", firstResponseAt: "2026-01-09T00:00:00Z" }],
    });
    expect(r.value).toBe(0);
  });
});

describe("evaluateC7 — Tendência (sem retrocesso)", () => {
  it("menos de 2 semestres é notEvaluable", () => {
    expect(evaluateC7({ semesters: [] }).notEvaluable).toBe(true);
    expect(evaluateC7({ semesters: [{ label: "2026.1", wellbeingIndex: 7 }] }).notEvaluable).toBe(true);
  });

  it("queda dentro da tolerância (-0.2) ainda é considerada 'sem retrocesso'", () => {
    const r = evaluateC7({
      semesters: [
        { label: "2025.2", wellbeingIndex: 7.0 },
        { label: "2026.1", wellbeingIndex: 6.8 },
      ],
    });
    expect(r.value).toBeCloseTo(-0.2);
    expect(r.met).toBe(true);
  });

  it("queda além da tolerância não atinge o critério", () => {
    const r = evaluateC7({
      semesters: [
        { label: "2025.2", wellbeingIndex: 7.0 },
        { label: "2026.1", wellbeingIndex: 6.7 },
      ],
    });
    expect(r.met).toBe(false);
  });

  it("compara só os dois últimos semestres, mesmo com histórico mais longo", () => {
    const r = evaluateC7({
      semesters: [
        { label: "2024.1", wellbeingIndex: 3.0 }, // ruído antigo, deve ser ignorado
        { label: "2025.2", wellbeingIndex: 7.0 },
        { label: "2026.1", wellbeingIndex: 7.5 },
      ],
    });
    expect(r.value).toBeCloseTo(0.5);
    expect(r.met).toBe(true);
  });

  it("melhora sempre atinge o critério", () => {
    const r = evaluateC7({
      semesters: [
        { label: "2025.2", wellbeingIndex: 6.0 },
        { label: "2026.1", wellbeingIndex: 6.1 },
      ],
    });
    expect(r.met).toBe(true);
  });
});

function baseFacts(overrides: Partial<BronzeFacts> = {}): BronzeFacts {
  const fullWeeks = Array.from({ length: 24 }, (_, i) => ({
    weekStart: `w${i}`,
    activeStudentsWithCheckin: 60,
    totalActiveStudents: 100,
  }));
  return {
    c1: { weeks: fullWeeks },
    c2: { waves: [{ completedAt: "2026-01-01", respondents: 70, staffTotal: 100, surveyId: "s1" }] },
    c3: {
      inventoryPublished: true,
      actionItems: [{ id: "a1", status: "concluida", dueAt: "d", completedOnTime: true }],
    },
    c4: {
      practices: Array.from({ length: 5 }, (_, i) => ({ id: `p${i}`, hasPrePostMeasurement: i < 2 })),
    },
    c5: { completions: [{ userId: "t1", hours: 8, quizScore: 80 }], teacherTotal: 2 },
    c6: null,
    c7: {
      semesters: [
        { label: "2025.2", wellbeingIndex: 6.0 },
        { label: "2026.1", wellbeingIndex: 6.5 },
      ],
    },
    ...overrides,
  };
}

describe("evaluateBronzeCertification — orquestração", () => {
  it("isBronze só é true quando os 7 critérios são met (C6 notEvaluable já impede)", () => {
    const result = evaluateBronzeCertification(baseFacts());
    expect(result.totalCriteria).toBe(7);
    // c6 é null neste ambiente (sem canal de escuta estruturado) → notEvaluable → met=false
    const c6 = result.criteria.find((c) => c.id === "C6")!;
    expect(c6.notEvaluable).toBe(true);
    expect(c6.met).toBe(false);
    expect(result.isBronze).toBe(false);
    expect(result.metCount).toBe(6);
  });

  it("com C6 avaliável e dentro do SLA, atinge 7/7 e isBronze=true", () => {
    const facts = baseFacts({
      c6: { cases: Array.from({ length: 10 }, () => ({ openedAt: "2026-01-01T00:00:00Z", firstResponseAt: "2026-01-03T00:00:00Z" })) },
    });
    const result = evaluateBronzeCertification(facts);
    expect(result.metCount).toBe(7);
    expect(result.isBronze).toBe(true);
  });

  it("nenhum critério retorna met=true quando notEvaluable=true (regra de ouro, para todos os 7)", () => {
    const emptyFacts: BronzeFacts = {
      c1: { weeks: [] },
      c2: { waves: [] },
      c3: { inventoryPublished: false, actionItems: [] },
      c4: { practices: [] }, // C4 é avaliável mesmo vazio, mas não deve dar met=true
      c5: { completions: [], teacherTotal: 0 },
      c6: null,
      c7: { semesters: [] },
    };
    const result = evaluateBronzeCertification(emptyFacts);
    for (const c of result.criteria) {
      if (c.notEvaluable) expect(c.met).toBe(false);
    }
    expect(result.isBronze).toBe(false);
  });
});

describe("snapshotHash — determinístico e sensível a mudanças reais nos critérios", () => {
  it("a mesma entrada produz sempre o mesmo hash", async () => {
    const result = evaluateBronzeCertification(baseFacts());
    const h1 = await snapshotHash(result);
    const h2 = await snapshotHash(JSON.parse(JSON.stringify(result)));
    expect(h1).toBe(h2);
    expect(h1).toMatch(/^[0-9a-f]{64}$/);
  });

  it("mudar o valor de UM critério aninhado muda o hash (regressão do bug do replacer raso)", async () => {
    const a = evaluateBronzeCertification(baseFacts());
    const b = evaluateBronzeCertification(
      baseFacts({ c7: { semesters: [{ label: "2025.2", wellbeingIndex: 6.0 }, { label: "2026.1", wellbeingIndex: 9.9 }] } }),
    );
    const hashA = await snapshotHash(a);
    const hashB = await snapshotHash(b);
    expect(hashA).not.toBe(hashB);
  });

  it("mudar a ordem de inserção das chaves não muda o hash (canonicalização real)", async () => {
    const result = evaluateBronzeCertification(baseFacts());
    const reordered = {
      criteria: result.criteria.map((c) => ({ ...c })),
      isBronze: result.isBronze,
      level: result.level,
      metCount: result.metCount,
      totalCriteria: result.totalCriteria,
    };
    const h1 = await snapshotHash(result);
    const h2 = await snapshotHash(reordered as typeof result);
    expect(h1).toBe(h2);
  });
});
