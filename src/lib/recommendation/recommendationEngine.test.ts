/**
 * generateRecommendations — motor de personalização (data moat).
 * Puro e determinístico dado o contexto; sem chamada de rede.
 * Meta do bloco: 90% em utilitários puros de src/lib.
 */
import { describe, expect, it } from "vitest";
import {
  generateRecommendations,
  type RecommendationContext,
} from "./recommendationEngine";

const baseCtx: RecommendationContext = {
  streak: 3,
  totalXp: 100,
  completedMissions: 5,
  hasCompletedOnboarding: true,
  role: "ESTUDANTE",
  timeOfDay: "morning",
};

describe("generateRecommendations — priorização e corte", () => {
  it("nunca retorna mais de 5 recomendações, ordenadas por prioridade desc", () => {
    const recs = generateRecommendations({
      ...baseCtx,
      streak: 0, // priority 10
      lastCheckInMood: 1, // dispara 2 recs de humor baixo (9, 8)
      diagnosticScores: {}, // dispara first_diagnostic (8)
      completedMissions: 0, // dispara explore_missions (6)
    });

    expect(recs.length).toBeLessThanOrEqual(5);
    for (let i = 1; i < recs.length; i++) {
      expect(recs[i - 1].priority).toBeGreaterThanOrEqual(recs[i].priority);
    }
  });
});

describe("generateRecommendations — streak", () => {
  it("streak zero sugere iniciar sequência com prioridade máxima (10)", () => {
    const recs = generateRecommendations({ ...baseCtx, streak: 0 });
    const rec = recs.find((r) => r.id === "start_streak");
    expect(rec).toBeDefined();
    expect(rec!.priority).toBe(10);
  });

  it("streak >= 7 sugere celebração social, streak 1-6 não sugere nada de streak", () => {
    const celebrating = generateRecommendations({ ...baseCtx, streak: 7 });
    expect(celebrating.find((r) => r.id === "streak_celebration")).toBeDefined();

    const middling = generateRecommendations({ ...baseCtx, streak: 3 });
    expect(middling.find((r) => r.id === "streak_celebration")).toBeUndefined();
    expect(middling.find((r) => r.id === "start_streak")).toBeUndefined();
  });
});

describe("generateRecommendations — humor baixo (segurança emocional)", () => {
  it("humor <= 2 sugere prática de acolhimento E a IA mentora", () => {
    const recs = generateRecommendations({ ...baseCtx, lastCheckInMood: 2 });
    expect(recs.find((r) => r.id === "low_mood_support")).toBeDefined();
    expect(recs.find((r) => r.id === "ai_emotion_coach")).toBeDefined();
  });

  it("humor > 2 não dispara as recomendações de acolhimento", () => {
    const recs = generateRecommendations({ ...baseCtx, lastCheckInMood: 3 });
    expect(recs.find((r) => r.id === "low_mood_support")).toBeUndefined();
  });
});

describe("generateRecommendations — diagnóstico", () => {
  it("sem diagnosticScores sugere o primeiro diagnóstico", () => {
    const recs = generateRecommendations({ ...baseCtx, diagnosticScores: undefined });
    expect(recs.find((r) => r.id === "first_diagnostic")).toBeDefined();
  });

  it("diagnóstico com mais de 30 dias sugere reavaliação, não o primeiro diagnóstico", () => {
    const recs = generateRecommendations({
      ...baseCtx,
      diagnosticScores: { P: 70 },
      daysSinceLastDiagnostic: 45,
    });
    expect(recs.find((r) => r.id === "rediagnostic")).toBeDefined();
    expect(recs.find((r) => r.id === "first_diagnostic")).toBeUndefined();
  });

  it("dimensão PERMA mais fraca (<60) vira recomendação de fortalecimento", () => {
    const recs = generateRecommendations({
      ...baseCtx,
      diagnosticScores: { P: 80, E: 45, R: 70, M: 90, A: 60, V: 75 },
      daysSinceLastDiagnostic: 5,
    });
    const rec = recs.find((r) => r.id === "strengthen_E");
    expect(rec).toBeDefined();
    expect(rec!.permaFactor).toBe("E");
    // Não sugere fortalecer uma dimensão que não é a mais fraca
    expect(recs.find((r) => r.id === "strengthen_P")).toBeUndefined();
  });

  it("todas as dimensões >= 60 não sugere fortalecimento de nenhuma", () => {
    const recs = generateRecommendations({
      ...baseCtx,
      diagnosticScores: { P: 80, E: 65, R: 70 },
      daysSinceLastDiagnostic: 5,
    });
    expect(recs.some((r) => r.id.startsWith("strengthen_"))).toBe(false);
  });
});

describe("generateRecommendations — missões", () => {
  it("menos de 3 missões concluídas sugere explorar missões", () => {
    const recs = generateRecommendations({ ...baseCtx, completedMissions: 2 });
    expect(recs.find((r) => r.id === "explore_missions")).toBeDefined();
  });

  it("3+ missões concluídas não sugere mais explorar missões", () => {
    const recs = generateRecommendations({ ...baseCtx, completedMissions: 3 });
    expect(recs.find((r) => r.id === "explore_missions")).toBeUndefined();
  });
});
