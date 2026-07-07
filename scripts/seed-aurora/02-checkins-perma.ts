/**
 * Bloco D — Fase 2: check-ins diários com arco narrativo de 12 meses.
 *
 * "isto é o que separa demo viva de banco aleatório" — o arco (Bloco D
 * §"narrativa"): M1-M2 implantação com conflito latente na 8ªB, M3 pico
 * de estresse (semana de provas), M4-M5 intervenção restaurativa (8ªB
 * recupera Relacionamentos +14%), M6 férias (engajamento cai a 20%),
 * M7-M9 retomada/melhor trimestre, M10 estresse pré-ENEM só em 3ªA/3ªB,
 * M11-M12 consolidação.
 *
 * NOTA DE SCHEMA: check_ins só tem pulse_p/e/r/v (Positivo, Engajamento,
 * Relacionamentos, Vitalidade) — não existem colunas pulse_m/pulse_a
 * (Significado, Realização). Essas duas dimensões do PERMA+V não têm
 * granularidade diária no schema atual; ficam de fora deste gerador por
 * construção, não por omissão.
 */
import type { AdminClient } from './supabase-admin';
import { makeRng } from './rng';
import { monthWindows, FEATURED_CLASS, ENEM_CLASSES } from './config';
import type { OrgPeopleResult, SeededPerson } from './01-org-people';
import type { Database } from '../../src/integrations/supabase/types';

type CheckInInsert = Database['public']['Tables']['check_ins']['Insert'];

type Archetype = 'highly_engaged' | 'medium' | 'sporadic' | 'never';

interface StudentProfile {
  person: SeededPerson;
  archetype: Archetype;
  baseline: { p: number; e: number; r: number; v: number };
  className: string;
}

const ARCHETYPE_DAILY_PROB: Record<Archetype, number> = {
  highly_engaged: 0.85,
  medium: 0.35,
  sporadic: 0.12,
  never: 0,
};

function pickArchetype(roll: number): Archetype {
  if (roll < 0.15) return 'highly_engaged';
  if (roll < 0.35) return 'sporadic'; // 0.15-0.35 = 20%
  if (roll < 0.4) return 'never'; // 0.35-0.40 = 5%
  return 'medium'; // restante = 60%
}

/** Multiplicador de engajamento por mês — a curva de adesão da narrativa. */
const MONTH_ENGAGEMENT: Record<number, number> = {
  1: 0.55, // M1: rampa 40%→65%, média ~0.55 do potencial do arquétipo
  2: 0.85,
  3: 0.9, // M3: engajamento não cai, só o bem-estar cai (provas)
  4: 0.9,
  5: 0.92,
  6: 0.28, // M6: férias — engajamento despenca para ~20-30%
  7: 0.95,
  8: 1.0,
  9: 1.0, // M7-M9: melhor trimestre
  10: 0.95,
  11: 0.9,
  12: 0.9,
};

/** Efeito geral de bem-estar por mês, somado ao baseline individual antes
 * do ruído. Reflete a tendência 6,1 → 7,4 do índice anual. */
const MONTH_WELLBEING_EFFECT: Record<number, number> = {
  1: -0.4,
  2: -0.2,
  3: -0.5, // pico de estresse
  4: -0.1,
  5: 0.1,
  6: -0.1, // quem faz check-in nas férias tende a estar mais tranquilo
  7: 0.3,
  8: 0.5,
  9: 0.6, // melhor trimestre
  10: 0.0, // efeito geral neutro — o golpe é localizado nas turmas de 3ª (abaixo)
  11: 0.6,
  12: 0.9,
};

const ENSINO_MEDIO_CLASSES = new Set(['1ªA', '1ªB', '1ªC', '2ªA', '2ªB', '2ªC', '3ªA', '3ªB']);

function clamp10(v: number): number {
  return Math.max(0, Math.min(10, Math.round(v * 10) / 10));
}

function classEffect(className: string, month: number, dim: 'p' | 'e' | 'r' | 'v'): number {
  let effect = 0;

  // Arco da 8ªB: conflito latente M1-M3, intervenção M4, recuperação M5+.
  if (className === FEATURED_CLASS && dim === 'r') {
    if (month <= 3) effect -= 1.5;
    else if (month === 4) effect -= 0.6; // intervenção em curso
    else effect += 0.9; // recuperada e acima da média — "+14%" da narrativa
  }

  // Semana de provas (M3): queda de Emoções Positivas e Vitalidade no EM.
  if (month === 3 && ENSINO_MEDIO_CLASSES.has(className) && (dim === 'p' || dim === 'v')) {
    effect -= 1.0;
  }

  // Pré-ENEM (M10): estresse SÓ nas turmas de 3ª série.
  if (month === 10 && (ENEM_CLASSES as readonly string[]).includes(className) && (dim === 'p' || dim === 'v')) {
    effect -= 1.3;
  }

  return effect;
}

export interface CheckInSummary {
  total: number;
  /** Datas (YYYY-MM-DD, ordenadas) de check-in por usuário — usado pelo
   * gerador de gamificação para calcular streaks REAIS, nunca uma
   * sequência maior que os dias corridos de check-in efetivamente
   * inseridos (critério de aceite do Bloco D). */
  datesByUser: Map<string, string[]>;
}

export async function seedCheckIns(admin: AdminClient, org: OrgPeopleResult): Promise<CheckInSummary> {
  const rng = makeRng('checkins');
  const datesByUser = new Map<string, string[]>();

  // ── Perfil persistente por aluno (arquétipo + baseline correlacionado) ──
  const profiles: StudentProfile[] = org.students.map((person) => {
    const archetype = pickArchetype(rng.next());
    const className = org.classes.find((c) => c.id === person.classId)?.name ?? '?';
    // Fator latente compartilhado induz a correlação P↔E (0.6) pedida
    // pelo Bloco D; R e V têm carga menor no mesmo fator (mais
    // independentes, dirigidos por dinâmica de turma).
    const latent = rng.normal(0, 1);
    const base = 6.3;
    return {
      person,
      archetype,
      className,
      baseline: {
        p: clamp10(base + latent * 0.6 + rng.normal(0, 0.7)),
        e: clamp10(base + latent * 0.6 + rng.normal(0, 0.7)),
        r: clamp10(base + latent * 0.3 + rng.normal(0, 0.9)),
        v: clamp10(base + latent * 0.5 + rng.normal(0, 0.8)),
      },
    };
  });

  const rows: CheckInInsert[] = [];
  const months = monthWindows();
  let total = 0;

  for (const month of months) {
    const engagementMult = MONTH_ENGAGEMENT[month.month];
    const wellbeingEffect = MONTH_WELLBEING_EFFECT[month.month];

    for (const profile of profiles) {
      if (profile.archetype === 'never') continue;
      const baseDailyProb = ARCHETYPE_DAILY_PROB[profile.archetype] * engagementMult;

      for (let d = new Date(month.start); d < month.end; d.setUTCDate(d.getUTCDate() + 1)) {
        const isWeekend = d.getUTCDay() === 0 || d.getUTCDay() === 6;
        // Fins de semana = 30% do volume de um dia de semana equivalente.
        const dayProb = isWeekend ? baseDailyProb * 0.3 : baseDailyProb;
        if (!rng.chance(dayProb)) continue;

        const latentDay = rng.normal(0, 1); // correlação do dia entre dimensões
        const p = clamp10(profile.baseline.p + wellbeingEffect + classEffect(profile.className, month.month, 'p') + latentDay * 0.6 + rng.normal(0, 0.5));
        const e = clamp10(profile.baseline.e + wellbeingEffect + classEffect(profile.className, month.month, 'e') + latentDay * 0.6 + rng.normal(0, 0.5));
        const r = clamp10(profile.baseline.r + wellbeingEffect + classEffect(profile.className, month.month, 'r') + latentDay * 0.3 + rng.normal(0, 0.7));
        const v = clamp10(profile.baseline.v + wellbeingEffect + classEffect(profile.className, month.month, 'v') + latentDay * 0.5 + rng.normal(0, 0.6));

        // Horários concentrados 7h-8h (antes da aula) e 18h-21h (fim do
        // dia) — 70% dos check-ins caem numa dessas duas janelas.
        const hour = rng.chance(0.7) ? rng.pick([7, 8, 18, 19, 20, 21]) : rng.int(9, 17);
        const minute = rng.int(0, 59);
        const createdAt = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), hour, minute));
        const checkInDate = d.toISOString().slice(0, 10);

        rows.push({
          user_id: profile.person.userId,
          check_in_date: checkInDate,
          mood: Math.round((p + e) / 2 / 10 * 4) + 1, // 1-5, derivado de P+E
          energy: Math.round(v / 10 * 4) + 1, // 1-5, derivado de V
          pulse_p: p,
          pulse_e: e,
          pulse_r: r,
          pulse_v: v,
          created_at: createdAt.toISOString(),
        });
        total++;

        if (!datesByUser.has(profile.person.userId)) datesByUser.set(profile.person.userId, []);
        datesByUser.get(profile.person.userId)!.push(checkInDate);

        if (rows.length >= 1000) {
          await admin.from('check_ins').insert(rows.splice(0, rows.length));
        }
      }
    }
  }

  if (rows.length > 0) {
    await admin.from('check_ins').insert(rows);
  }

  return { total, datesByUser };
}

/** Exportado só para teste de invariantes (src/test não importa scripts/
 * diretamente por convenção, então o teste de geração fica neste mesmo
 * diretório — ver 02-checkins-perma.test.ts). */
export const __internals = { pickArchetype, classEffect, clamp10, MONTH_ENGAGEMENT, MONTH_WELLBEING_EFFECT };
