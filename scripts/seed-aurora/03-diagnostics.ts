/**
 * Bloco D — Fase 3: diagnósticos COPSOQ do staff, 2 ondas (M1 e M11).
 *
 * "melhora uniforme em tudo parece fraude" — só os 3 fatores realmente
 * trabalhados pelo plano de ação NR-1 (community, leadership, demands)
 * melhoram ~0,4 desvio; os demais (satisfaction, health, influence,
 * insecurity) ficam estáveis, com ruído normal. Fatores de demanda
 * (demands, insecurity) "melhoram" descendo; fatores de recurso melhoram
 * subindo — mesma convenção de src/lib/copsoq-constants.ts.
 */
import type { AdminClient } from './supabase-admin';
import { makeRng } from './rng';
import type { OrgPeopleResult, SeededPerson } from './01-org-people';
import { COPSOQ_SURVEY_IDS } from '../../src/lib/copsoq-constants';

const FACTORS = ['satisfaction', 'health', 'demands', 'influence', 'community', 'leadership', 'insecurity'] as const;
const DEMAND_FACTORS = new Set(['demands', 'insecurity']);
const WORKED_FACTORS = new Set(['community', 'leadership', 'demands']);

const WAVE_1_DATE = '2025-07-20T10:00:00.000Z'; // dentro de M1
const WAVE_2_DATE = '2026-05-25T10:00:00.000Z'; // dentro de M11

function clampScale(v: number): number {
  return Math.max(1, Math.min(5, Math.round(v * 100) / 100));
}

export async function seedDiagnostics(
  admin: AdminClient,
  org: OrgPeopleResult,
): Promise<{ wave1Respondents: number; wave2Respondents: number }> {
  const rng = makeRng('diagnostics');

  const baselineByStaff = new Map<string, Record<string, number>>();
  for (const person of org.staff) {
    const baseline: Record<string, number> = {};
    for (const factor of FACTORS) {
      baseline[factor] = clampScale(rng.normal(3.1, 0.5));
    }
    baselineByStaff.set(person.userId, baseline);
  }

  async function insertWave(respondents: SeededPerson[], wave: 1 | 2, completedAt: string) {
    const rows = respondents.map((person) => {
      const baseline = baselineByStaff.get(person.userId)!;
      const scores: Record<string, number> = {};
      for (const factor of FACTORS) {
        let value = baseline[factor];
        if (wave === 2 && WORKED_FACTORS.has(factor)) {
          const improvementDirection = DEMAND_FACTORS.has(factor) ? -1 : 1;
          value += improvementDirection * 0.4;
        }
        scores[factor] = clampScale(value + rng.normal(0, 0.15));
      }
      const overall = Object.values(scores).reduce((s, v) => s + v, 0) / FACTORS.length;
      return {
        user_id: person.userId,
        survey_id: COPSOQ_SURVEY_IDS.MEDIA,
        answers: {},
        scores,
        overall_score: Math.round(overall * 100) / 100,
        time_spent: rng.int(420, 900),
        completed_at: completedAt,
      };
    });
    await admin.from('diagnostic_results').insert(rows);
  }

  // Taxa de resposta ≥70% (critério C2 do Bloco G) — amostras
  // independentes por onda, mas com sobreposição alta esperada dado o
  // tamanho da amostra.
  const wave1 = rng.shuffle(org.staff).slice(0, Math.ceil(org.staff.length * 0.75));
  const wave2 = rng.shuffle(org.staff).slice(0, Math.ceil(org.staff.length * 0.78));

  await insertWave(wave1, 1, WAVE_1_DATE);
  await insertWave(wave2, 2, WAVE_2_DATE);

  return { wave1Respondents: wave1.length, wave2Respondents: wave2.length };
}

export const __internals = { FACTORS, DEMAND_FACTORS, WORKED_FACTORS, clampScale };
