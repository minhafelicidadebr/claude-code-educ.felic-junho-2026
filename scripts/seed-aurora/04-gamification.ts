/**
 * Bloco D — Fase 4: economia de gamificação.
 *
 * Invariantes do bloco: nenhum saldo negativo, nenhuma streak maior que
 * os dias corridos de check-in realmente inseridos (Fase 2), XP
 * monotônico, leaderboard semanal coerente com o engajamento individual.
 * Por isso este arquivo deriva tudo de `datesByUser` (saída real da Fase
 * 2) em vez de inventar números soltos.
 */
import type { AdminClient } from './supabase-admin';
import { makeRng } from './rng';
import type { OrgPeopleResult } from './01-org-people';
import type { CheckInSummary } from './02-checkins-perma';
import type { Database } from '../../src/integrations/supabase/types';

type StatsInsert = Database['public']['Tables']['gamification_stats']['Insert'];
type MissionInsert = Database['public']['Tables']['missions_completed']['Insert'];
type BadgeInsert = Database['public']['Tables']['badges_earned']['Insert'];
type WeeklyXpInsert = Database['public']['Tables']['weekly_xp']['Insert'];
type BossDamageInsert = Database['public']['Tables']['boss_damage_log']['Insert'];

const XP_PER_CHECKIN = 25;
const COINS_PER_CHECKIN = 5;

/** Datas YYYY-MM-DD ordenadas → { longest, current (na última data),
 * totalDays }. Nunca retorna uma streak maior que o próprio array. */
export function computeStreaks(sortedUniqueDates: string[]): {
  longest: number;
  currentAtLastDate: number;
  lastDate: string | null;
} {
  if (sortedUniqueDates.length === 0) return { longest: 0, currentAtLastDate: 0, lastDate: null };

  let longest = 1;
  let current = 1;
  for (let i = 1; i < sortedUniqueDates.length; i++) {
    const prev = new Date(sortedUniqueDates[i - 1] + 'T00:00:00Z');
    const curr = new Date(sortedUniqueDates[i] + 'T00:00:00Z');
    const diffDays = Math.round((curr.getTime() - prev.getTime()) / 86_400_000);
    if (diffDays === 1) {
      current++;
      longest = Math.max(longest, current);
    } else {
      current = 1;
    }
  }
  return {
    longest,
    currentAtLastDate: current,
    lastDate: sortedUniqueDates[sortedUniqueDates.length - 1],
  };
}

function isoWeekStart(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00Z');
  const day = d.getUTCDay() || 7; // segunda=1..domingo=7
  d.setUTCDate(d.getUTCDate() - day + 1);
  return d.toISOString().slice(0, 10);
}

export async function seedGamification(
  admin: AdminClient,
  org: OrgPeopleResult,
  checkIns: CheckInSummary,
): Promise<{ statsRows: number; missionRows: number; badgeRows: number; weeklyXpRows: number }> {
  const rng = makeRng('gamification');

  const statsRows: StatsInsert[] = [];
  const missionRows: MissionInsert[] = [];
  const badgeRows: BadgeInsert[] = [];
  const weeklyXpByUserWeek = new Map<string, number>(); // `${userId}:${weekStart}` -> xp

  for (const student of org.students) {
    const dates = [...new Set(checkIns.datesByUser.get(student.userId) ?? [])].sort();
    const { longest, currentAtLastDate, lastDate } = computeStreaks(dates);

    // XP e moedas: 100% derivados de eventos reais (check-ins + missões),
    // nunca um número solto — é isso que garante "XP monotônico" e
    // "nenhum saldo negativo" por construção.
    const checkinXp = dates.length * XP_PER_CHECKIN;
    const checkinCoins = dates.length * COINS_PER_CHECKIN;

    // Missões: proporcional ao número de check-ins do aluno (quem
    // engaja mais no diário também completa mais missões) — sem isso,
    // um aluno "sporadic" apareceria com o mesmo volume de missão que
    // um "highly_engaged", quebrando a coerência do leaderboard.
    const missionCount = Math.round(dates.length * rng.float(0.12, 0.22));
    let missionXp = 0;
    for (let i = 0; i < missionCount; i++) {
      const xp = rng.pick([50, 75, 100, 150]); // fácil/médio/difícil/coletiva
      missionXp += xp;
      const completedAt = dates.length > 0 ? rng.pick(dates) : '2025-08-01';
      missionRows.push({
        user_id: student.userId,
        mission_id: `mission-${rng.int(1, 40)}`,
        xp_earned: xp,
        completed_at: `${completedAt}T${String(rng.int(15, 20)).padStart(2, '0')}:00:00.000Z`,
      });

      const week = isoWeekStart(completedAt);
      const key = `${student.userId}:${week}`;
      weeklyXpByUserWeek.set(key, (weeklyXpByUserWeek.get(key) ?? 0) + xp);
    }
    for (const date of dates) {
      const week = isoWeekStart(date);
      const key = `${student.userId}:${week}`;
      weeklyXpByUserWeek.set(key, (weeklyXpByUserWeek.get(key) ?? 0) + XP_PER_CHECKIN);
    }

    const totalXp = checkinXp + missionXp;

    // Loja: gasta uma fração do saldo de moedas, nunca mais do que tem.
    const spendableCoins = checkinCoins;
    const spent = Math.round(spendableCoins * rng.float(0, 0.6));
    const finalCoins = spendableCoins - spent; // sempre >= 0 por construção

    statsRows.push({
      user_id: student.userId,
      xp: totalXp,
      coins: finalCoins,
      streak: dates.length > 0 ? currentAtLastDate : 0,
      longest_streak: longest,
      total_check_ins: dates.length,
      last_check_in_date: lastDate,
    });

    if (longest >= 7) badgeRows.push({ user_id: student.userId, badge_id: 'streak_7' });
    if (longest >= 30) badgeRows.push({ user_id: student.userId, badge_id: 'streak_30' });
    if (dates.length >= 100) badgeRows.push({ user_id: student.userId, badge_id: 'cem_checkins' });
    if (student.isLeader) badgeRows.push({ user_id: student.userId, badge_id: 'lider_de_turma' });
  }

  // ── Persistência em lotes de 1.000 ──
  for (let i = 0; i < statsRows.length; i += 1000) {
    // upsert: o trigger handle_new_user já criou a linha zerada de cada pessoa.
    const { error } = await admin.from('gamification_stats').upsert(statsRows.slice(i, i + 1000), { onConflict: 'user_id' });
    if (error) throw new Error(`[04-gamification] Falha gravando gamification_stats: ${error.message}`);
  }
  for (let i = 0; i < missionRows.length; i += 1000) {
    await admin.from('missions_completed').insert(missionRows.slice(i, i + 1000));
  }
  if (badgeRows.length > 0) await admin.from('badges_earned').insert(badgeRows);

  const weeklyXpRows = Array.from(weeklyXpByUserWeek.entries()).map(([key, xp]) => {
    const [userId, week] = key.split(':');
    return { user_id: userId, week_start: week, xp_earned: xp };
  });
  for (let i = 0; i < weeklyXpRows.length; i += 1000) {
    await admin.from('weekly_xp').insert(weeklyXpRows.slice(i, i + 1000));
  }

  // ── collective_xp por turma (soma do XP dos membros) ──
  const xpByClass = new Map<string, number>();
  for (let i = 0; i < org.students.length; i++) {
    const student = org.students[i];
    if (!student.classId) continue;
    xpByClass.set(student.classId, (xpByClass.get(student.classId) ?? 0) + (statsRows[i].xp as number));
  }
  for (const cls of org.classes) {
    const collectiveXp = xpByClass.get(cls.id) ?? 0;
    await admin.from('class_teams').update({ collective_xp: collectiveXp }).eq('id', cls.teamId);
  }

  // ── 2 temporadas completas cobrindo o ano letivo ──
  await admin.from('seasons').insert([
    {
      name: 'Jornada Ubuntu',
      chapter_number: 1,
      chapter_title: 'A escola se encontra',
      description: 'Primeira temporada: implantação, o pico de provas de setembro e a virada restaurativa da 8ªB.',
      phase: 'transformar',
      is_active: false,
      start_date: '2025-07-01',
      end_date: '2026-01-31',
      antagonist: 'Apatia',
    },
    {
      name: 'Expedição Ikigai',
      chapter_number: 2,
      chapter_title: 'Em busca do propósito',
      description: 'Segunda temporada: retomada, o melhor trimestre do ano e o suporte concentrado ao pré-ENEM.',
      phase: 'evoluir',
      is_active: true,
      start_date: '2026-02-01',
      end_date: '2026-06-30',
      antagonist: 'Ansiedade do Recreio',
    },
  ]);

  // ── Boss battle da Expedição Ikigai (M7-M9), concluída por 11/16 turmas ──
  const { data: battle } = await admin
    .from('boss_battles')
    .insert({
      school_id: org.schoolId,
      antagonist_id: 'ansiedade-recreio',
      antagonist_name: 'Ansiedade do Recreio',
      antagonist_emoji: '🌫️',
      max_hp: 16_000,
      current_hp: 1_200,
      starts_at: '2026-02-01T00:00:00.000Z',
      ends_at: '2026-04-30T23:59:59.000Z',
      status: 'completed',
    })
    .select('id')
    .single();

  if (battle) {
    const completingClasses = rng.shuffle(org.classes).slice(0, 11);
    const completingClassIds = new Set(completingClasses.map((c) => c.id));
    const damageRows: BossDamageInsert[] = [];
    const actionTypes = ['checkin', 'mission_easy', 'mission_medium', 'mission_hard', 'collective_mission'] as const;
    for (const student of org.students) {
      if (!student.classId || !completingClassIds.has(student.classId)) continue;
      const dates = checkIns.datesByUser.get(student.userId) ?? [];
      if (dates.length === 0) continue;
      const hits = rng.int(1, 5);
      for (let i = 0; i < hits; i++) {
        damageRows.push({
          battle_id: battle.id,
          user_id: student.userId,
          damage_dealt: rng.int(10, 60),
          action_type: rng.pick(actionTypes),
        });
      }
    }
    for (let i = 0; i < damageRows.length; i += 1000) {
      await admin.from('boss_damage_log').insert(damageRows.slice(i, i + 1000));
    }
  }

  return {
    statsRows: statsRows.length,
    missionRows: missionRows.length,
    badgeRows: badgeRows.length,
    weeklyXpRows: weeklyXpRows.length,
  };
}

export const __internals = { isoWeekStart };
