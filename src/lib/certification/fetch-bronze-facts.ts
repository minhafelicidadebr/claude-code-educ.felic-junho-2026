/**
 * Bloco G — coleta dos fatos reais que alimentam o bronze-engine.
 *
 * Este arquivo é a ÚNICA ponte entre o schema real do Supabase e o
 * motor puro (bronze-engine.ts). Toda aproximação entre "o que o
 * critério do Bloco G pede" e "o que o schema de hoje consegue provar"
 * está documentada inline — nunca escondida. Quando o schema evoluir
 * (ex.: canal de escuta ganhar tabela própria), só este arquivo muda;
 * o motor e seus 46 testes ficam intactos.
 *
 * Aproximações honestas desta versão (revisar quando o schema evoluir):
 *
 * - C2 (Diagnóstico): diagnostic_results não registra "onda" formal.
 *   Tratamos cada semestre-calendário com respostas COPSOQ de staff
 *   como uma onda. staffTotal = professores_mentores + funcionários +
 *   gestores da escola.
 * - C3 (NR-1): nr1_action_plans não tem completed_at dedicado; usamos
 *   updated_at da ação com status 'concluida' como proxy da data de
 *   conclusão. Ação não-concluída com due_at vencido conta como fora
 *   do prazo; não-concluída dentro do prazo ainda é "não decidida"
 *   (completedOnTime=null, fora do denominador).
 * - C4 (Evidência): não existe medição pré/pós estruturada; usamos
 *   evidence_url OU evidence_notes preenchidos em practice_progress
 *   concluída como proxy de "prática com evidência de medição".
 * - C5 (Formação): academy_progress.time_spent está em segundos;
 *   convertem-se para horas. Só conclusões (completed=true) contam.
 * - C6 (Escuta): NENHUMA tabela de canal de escuta existe no schema
 *   hoje — retorna null e o motor marca notEvaluable (nunca inventa).
 * - C7 (Tendência): índice de bem-estar semestral = média dos pulses
 *   PERMA (p/e/r/v, escala 0-10) dos check-ins da escola no semestre.
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import type {
  BronzeFacts,
  C1Facts,
  C2Facts,
  C3Facts,
  C4Facts,
  C5Facts,
  C7Facts,
} from "./bronze-engine";
import { dedupeBurstCheckins } from "./bronze-engine";

type Client = SupabaseClient<Database>;

const STAFF_ROLES = ["professor_mentor", "funcionario", "gestor_escolar"] as const;
const TEACHER_ROLES = ["professor_mentor"] as const;

/** ISO da segunda-feira da semana de uma data (chave de agrupamento de C1). */
export function mondayOf(dateISO: string): string {
  const d = new Date(`${dateISO}T00:00:00Z`);
  const dow = d.getUTCDay(); // 0=domingo
  const diff = dow === 0 ? -6 : 1 - dow;
  d.setUTCDate(d.getUTCDate() + diff);
  return d.toISOString().slice(0, 10);
}

/** Rótulo de semestre-calendário de uma data ("2026.1" / "2026.2"). */
export function semesterOf(dateISO: string): string {
  const [y, m] = dateISO.slice(0, 7).split("-").map(Number);
  return `${y}.${m <= 6 ? 1 : 2}`;
}

async function userIdsByRoles(
  client: Client,
  schoolId: string,
  roles: readonly Database["public"]["Enums"]["app_role"][],
): Promise<string[]> {
  const { data: profiles, error } = await client
    .from("profiles")
    .select("user_id")
    .eq("school_id", schoolId);
  if (error) throw new Error(`profiles: ${error.message}`);
  const ids = (profiles ?? []).map((p) => p.user_id);
  if (ids.length === 0) return [];

  const { data: withRole, error: roleErr } = await client
    .from("user_roles")
    .select("user_id, role")
    .in("user_id", ids)
    .in("role", [...roles]);
  if (roleErr) throw new Error(`user_roles: ${roleErr.message}`);
  return [...new Set((withRole ?? []).map((r) => r.user_id))];
}

export async function fetchC1(client: Client, schoolId: string): Promise<C1Facts> {
  const studentIds = await userIdsByRoles(client, schoolId, ["estudante"]);
  if (studentIds.length === 0) return { weeks: [] };

  const { data: checkins, error } = await client
    .from("check_ins")
    .select("user_id, check_in_date")
    .in("user_id", studentIds);
  if (error) throw new Error(`check_ins: ${error.message}`);
  if (!checkins || checkins.length === 0) return { weeks: [] };

  // Anti-gaming: múltiplos check-ins do mesmo aluno no mesmo dia
  // contam uma vez só antes de qualquer agregação semanal.
  const deduped = dedupeBurstCheckins(
    checkins.map((c) => ({ userId: c.user_id, date: c.check_in_date })),
  );

  const byWeek = new Map<string, Set<string>>();
  for (const c of deduped) {
    const week = mondayOf(c.date);
    if (!byWeek.has(week)) byWeek.set(week, new Set());
    byWeek.get(week)!.add(c.userId);
  }

  // totalActiveStudents: sem histórico de matrícula por semana no schema,
  // usamos o corpo discente atual como denominador de todas as semanas —
  // conservador para escolas em crescimento (denominador de hoje é o maior).
  const weeks = [...byWeek.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([weekStart, users]) => ({
      weekStart,
      activeStudentsWithCheckin: users.size,
      totalActiveStudents: studentIds.length,
    }));
  return { weeks };
}

export async function fetchC2(client: Client, schoolId: string): Promise<C2Facts> {
  const staffIds = await userIdsByRoles(client, schoolId, STAFF_ROLES);
  if (staffIds.length === 0) return { waves: [] };

  const { data: results, error } = await client
    .from("diagnostic_results")
    .select("user_id, survey_id, completed_at")
    .in("user_id", staffIds)
    .ilike("survey_id", "%copsoq%");
  if (error) throw new Error(`diagnostic_results: ${error.message}`);
  if (!results || results.length === 0) return { waves: [] };

  // Uma "onda" = um semestre-calendário com respostas. Respondente conta
  // uma vez por onda mesmo que tenha respondido duas vezes no semestre.
  const bySemester = new Map<string, { users: Set<string>; surveyId: string; lastAt: string }>();
  for (const r of results) {
    const sem = semesterOf(r.completed_at);
    if (!bySemester.has(sem)) {
      bySemester.set(sem, { users: new Set(), surveyId: r.survey_id, lastAt: r.completed_at });
    }
    const wave = bySemester.get(sem)!;
    wave.users.add(r.user_id);
    if (r.completed_at > wave.lastAt) wave.lastAt = r.completed_at;
  }

  return {
    waves: [...bySemester.values()].map((w) => ({
      completedAt: w.lastAt,
      respondents: w.users.size,
      staffTotal: staffIds.length,
      surveyId: w.surveyId,
    })),
  };
}

export async function fetchC3(client: Client, schoolId: string): Promise<C3Facts> {
  const { data: plans, error } = await client
    .from("nr1_action_plans")
    .select("id, status, due_at, updated_at")
    .eq("school_id", schoolId);
  if (error) throw new Error(`nr1_action_plans: ${error.message}`);

  const now = new Date().toISOString();
  return {
    inventoryPublished: (plans ?? []).length > 0,
    actionItems: (plans ?? []).map((p) => {
      let completedOnTime: boolean | null;
      if (p.status === "concluida") {
        // Proxy documentado: updated_at da ação concluída ≈ data de conclusão.
        completedOnTime = p.updated_at <= p.due_at;
      } else if (p.due_at < now) {
        completedOnTime = false; // vencida sem conclusão: decidida (fora do prazo)
      } else {
        completedOnTime = null; // dentro do prazo, ainda em curso: não decidida
      }
      return { id: p.id, status: p.status, dueAt: p.due_at, completedOnTime };
    }),
  };
}

export async function fetchC4(client: Client, schoolId: string): Promise<C4Facts> {
  const memberIds = await userIdsByRoles(client, schoolId, [
    "estudante",
    ...STAFF_ROLES,
    "lider_estudantil",
  ]);
  if (memberIds.length === 0) return { practices: [] };

  const { data: progress, error } = await client
    .from("practice_progress")
    .select("id, status, evidence_url, evidence_notes")
    .in("user_id", memberIds)
    .not("completed_at", "is", null);
  if (error) throw new Error(`practice_progress: ${error.message}`);

  return {
    practices: (progress ?? []).map((p) => ({
      id: p.id,
      // Proxy documentado: evidência anexada ≈ prática com medição.
      hasPrePostMeasurement: Boolean(p.evidence_url) || Boolean(p.evidence_notes),
    })),
  };
}

export async function fetchC5(client: Client, schoolId: string): Promise<C5Facts> {
  const teacherIds = await userIdsByRoles(client, schoolId, TEACHER_ROLES);
  if (teacherIds.length === 0) return { completions: [], teacherTotal: 0 };

  const { data: progress, error } = await client
    .from("academy_progress")
    .select("user_id, time_spent, quiz_score, completed")
    .in("user_id", teacherIds)
    .eq("completed", true);
  if (error) throw new Error(`academy_progress: ${error.message}`);

  return {
    completions: (progress ?? []).map((p) => ({
      userId: p.user_id,
      hours: (p.time_spent ?? 0) / 3600, // time_spent em segundos
      quizScore: p.quiz_score,
    })),
    teacherTotal: teacherIds.length,
  };
}

export async function fetchC7(client: Client, schoolId: string): Promise<C7Facts> {
  const memberIds = await userIdsByRoles(client, schoolId, ["estudante", ...STAFF_ROLES]);
  if (memberIds.length === 0) return { semesters: [] };

  const { data: checkins, error } = await client
    .from("check_ins")
    .select("check_in_date, pulse_p, pulse_e, pulse_r, pulse_v")
    .in("user_id", memberIds);
  if (error) throw new Error(`check_ins: ${error.message}`);

  const bySemester = new Map<string, { sum: number; n: number }>();
  for (const c of checkins ?? []) {
    const pulses = [c.pulse_p, c.pulse_e, c.pulse_r, c.pulse_v].filter(
      (v): v is number => v !== null,
    );
    if (pulses.length === 0) continue;
    const sem = semesterOf(c.check_in_date);
    const agg = bySemester.get(sem) ?? { sum: 0, n: 0 };
    agg.sum += pulses.reduce((a, b) => a + b, 0) / pulses.length;
    agg.n += 1;
    bySemester.set(sem, agg);
  }

  return {
    semesters: [...bySemester.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([label, { sum, n }]) => ({
        label,
        wellbeingIndex: Math.round((sum / n) * 100) / 100,
      })),
  };
}

/**
 * Monta o BronzeFacts completo de uma escola. C6 é sempre null nesta
 * versão do schema (sem canal de escuta estruturado) — o motor marca
 * o critério como notEvaluable, e a escola não atinge 7/7 até o canal
 * existir. Isso é intencional: melhor um selo inatingível-por-enquanto
 * do que um critério "cumprido" sem dado que o prove.
 */
export async function fetchBronzeFacts(client: Client, schoolId: string): Promise<BronzeFacts> {
  const [c1, c2, c3, c4, c5, c7] = await Promise.all([
    fetchC1(client, schoolId),
    fetchC2(client, schoolId),
    fetchC3(client, schoolId),
    fetchC4(client, schoolId),
    fetchC5(client, schoolId),
    fetchC7(client, schoolId),
  ]);
  return { c1, c2, c3, c4, c5, c6: null, c7 };
}
