/**
 * Testes do Recommendation Engine — o elo Diagnóstico → Ação → Florescimento.
 * Regras explicáveis (v5.0: regras ANTES de MAB). Cada regra congela um
 * comportamento de cuidado: humor baixo → acolhimento, dimensão PERMA fraca
 * → prática focada, streak zerada → reengajamento.
 */
import { describe, it, expect } from 'vitest';
import {
  generateRecommendations,
  getTimeOfDay,
  type RecommendationContext,
} from '@/lib/recommendation/recommendationEngine';

const baseCtx: RecommendationContext = {
  streak: 3,
  totalXp: 500,
  completedMissions: 10,
  diagnosticScores: { P: 80, E: 75, R: 90, M: 70, A: 85, V: 78 },
  daysSinceLastDiagnostic: 10,
  hasCompletedOnboarding: true,
  role: 'professor_mentor',
  timeOfDay: 'morning',
};

const ids = (ctx: RecommendationContext) => generateRecommendations(ctx).map((r) => r.id);

describe('regras de reengajamento (streak)', () => {
  it('streak zerada → reengajar é a prioridade máxima (10), em 1º lugar', () => {
    const recs = generateRecommendations({ ...baseCtx, streak: 0 });
    expect(recs[0].id).toBe('start_streak');
    expect(recs[0].priority).toBe(10);
    expect(recs[0].route).toBe('/checkin');
  });

  it('streak ≥7 → celebração social (reforço por reconhecimento, não pressão)', () => {
    expect(ids({ ...baseCtx, streak: 7 })).toContain('streak_celebration');
    expect(ids({ ...baseCtx, streak: 3 })).not.toContain('streak_celebration');
  });
});

describe('regras de cuidado (humor baixo)', () => {
  it('humor ≤2 → acolhimento (prioridade 9) + IA mentora (8), nessa ordem', () => {
    const recs = generateRecommendations({ ...baseCtx, lastCheckInMood: 2 });
    const recIds = recs.map((r) => r.id);
    expect(recIds).toContain('low_mood_support');
    expect(recIds).toContain('ai_emotion_coach');
    expect(recIds.indexOf('low_mood_support')).toBeLessThan(recIds.indexOf('ai_emotion_coach'));
  });

  it('humor 3+ não dispara acolhimento (sem falso alarme)', () => {
    expect(ids({ ...baseCtx, lastCheckInMood: 3 })).not.toContain('low_mood_support');
  });
});

describe('regras de diagnóstico', () => {
  it('sem diagnóstico → 1º diagnóstico é fundamental para personalização', () => {
    expect(ids({ ...baseCtx, diagnosticScores: undefined })).toContain('first_diagnostic');
    expect(ids({ ...baseCtx, diagnosticScores: {} })).toContain('first_diagnostic');
  });

  it('diagnóstico com >30 dias → reavaliação longitudinal', () => {
    expect(ids({ ...baseCtx, daysSinceLastDiagnostic: 31 })).toContain('rediagnostic');
    expect(ids({ ...baseCtx, daysSinceLastDiagnostic: 30 })).not.toContain('rediagnostic');
  });
});

describe('personalização PERMA+V (dimensão mais fraca)', () => {
  it('dimensão <60 → prática focada com permaFactor correto', () => {
    const recs = generateRecommendations({
      ...baseCtx,
      diagnosticScores: { P: 80, E: 75, R: 90, M: 45, A: 85, V: 78 },
    });
    const rec = recs.find((r) => r.id === 'strengthen_M');
    expect(rec).toBeDefined();
    expect(rec!.permaFactor).toBe('M');
    expect(rec!.title).toContain('Significado');
  });

  it('todas as dimensões ≥60 → não patologiza quem está bem', () => {
    const recIds = ids({ ...baseCtx, diagnosticScores: { P: 60, E: 75, R: 90, M: 60, A: 85, V: 78 } });
    expect(recIds.filter((id) => id.startsWith('strengthen_'))).toEqual([]);
  });
});

describe('contrato de saída', () => {
  it('máximo 5 recomendações, ordenadas por prioridade decrescente', () => {
    // Contexto de crise: dispara o máximo de regras simultâneas
    const recs = generateRecommendations({
      ...baseCtx,
      streak: 0,
      lastCheckInMood: 1,
      diagnosticScores: undefined,
      completedMissions: 0,
    });
    expect(recs.length).toBeLessThanOrEqual(5);
    for (let i = 1; i < recs.length; i++) {
      expect(recs[i - 1].priority).toBeGreaterThanOrEqual(recs[i].priority);
    }
    expect(recs[0].id).toBe('start_streak'); // prioridade 10 vence
  });

  it('toda recomendação explica seu porquê (reasoning não-vazio — regra C2)', () => {
    const recs = generateRecommendations({ ...baseCtx, streak: 0, lastCheckInMood: 1 });
    for (const r of recs) {
      expect(r.reasoning.length, `${r.id} sem reasoning`).toBeGreaterThan(10);
      expect(r.route.startsWith('/'), `${r.id} com rota inválida`).toBe(true);
    }
  });
});

describe('getTimeOfDay', () => {
  it('cobre os 3 períodos de forma determinística (sem flakiness por hora do CI)', () => {
    expect(getTimeOfDay(8)).toBe('morning');
    expect(getTimeOfDay(11)).toBe('morning');
    expect(getTimeOfDay(12)).toBe('afternoon');
    expect(getTimeOfDay(17)).toBe('afternoon');
    expect(getTimeOfDay(18)).toBe('evening');
    expect(getTimeOfDay(23)).toBe('evening');
    expect(getTimeOfDay(0)).toBe('morning');
  });

  it('sem argumento usa a hora atual e retorna período válido', () => {
    expect(['morning', 'afternoon', 'evening']).toContain(getTimeOfDay());
  });
});
