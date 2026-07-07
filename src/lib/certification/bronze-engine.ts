/**
 * Bloco G — motor de critérios da certificação "Escola que Floresce™"
 * nível Bronze. Função pura: mesma entrada (BronzeFacts) → mesmo
 * veredito, sempre. Nunca consulta o banco diretamente — quem chama
 * monta os `facts` a partir de queries reais (ver fetch-bronze-facts.ts).
 *
 * Regra de ouro (Bloco G): "escola nova, dados insuficientes → critério
 * 'não avaliável', nunca 'cumprido'". Todo critério que não tem dado
 * suficiente para julgar retorna notEvaluable=true e met=false — nunca
 * met=true por ausência de contraprova.
 */

export type CriterionId = "C1" | "C2" | "C3" | "C4" | "C5" | "C6" | "C7";

export interface CriterionResult {
  id: CriterionId;
  title: string;
  met: boolean;
  /** true quando não há dado suficiente para julgar — met é sempre
   * false neste caso, mas o motivo de exibição na UI é diferente de
   * "não cumpriu" (é "ainda não dá pra saber"). */
  notEvaluable: boolean;
  value: number | null;
  target: number;
  /** Referências às linhas/registros que sustentam o cálculo — trilha
   * de auditoria nativa (Bloco G item 1). */
  evidenceRefs: string[];
  notes?: string;
}

export interface BronzeResult {
  level: "bronze";
  metCount: number;
  totalCriteria: number;
  isBronze: boolean;
  criteria: CriterionResult[];
}

// ─────────────────────────────────────────────────────────────
// Facts — o que o motor precisa para julgar cada critério. Tudo já
// pré-agregado por quem chama; o motor nunca vê linha crua de aluno.
// ─────────────────────────────────────────────────────────────

export interface C1Facts {
  /** Uma entrada por semana letiva das últimas 36: quantos alunos
   * ativos tiveram ≥1 check-in naquela semana (já deduplicado —
   * ver dedupeburstCheckins), e o total de alunos ativos na escola
   * naquela semana. */
  weeks: { weekStart: string; activeStudentsWithCheckin: number; totalActiveStudents: number }[];
}

export interface C2Facts {
  /** Ondas COPSOQ do staff nos últimos 12 meses. */
  waves: { completedAt: string; respondents: number; staffTotal: number; surveyId: string }[];
}

export interface C3Facts {
  inventoryPublished: boolean;
  actionItems: { id: string; status: string; dueAt: string; completedOnTime: boolean | null }[];
}

export interface C4Facts {
  practices: { id: string; hasPrePostMeasurement: boolean }[];
}

export interface C5Facts {
  /** Uma entrada por (professor, curso) com horas e se passou no quiz. */
  completions: { userId: string; hours: number; quizScore: number | null }[];
  teacherTotal: number;
}

/** C6 não tem fonte de dados no schema atual (nenhuma tabela de canal
 * de escuta existe) — o motor aceita o formato que a Bloco G pede, mas
 * até essa tabela existir, todo chamador real passa `null` aqui, e o
 * critério retorna not-evaluable honestamente, nunca "cumprido". */
export interface C6Facts {
  cases: { openedAt: string; firstResponseAt: string | null }[];
}

export interface C7Facts {
  /** Índice de florescimento por semestre — precisa de pelo menos 2
   * pontos (semestre atual + anterior) para julgar tendência. */
  semesters: { label: string; wellbeingIndex: number }[];
}

export interface BronzeFacts {
  c1: C1Facts;
  c2: C2Facts;
  c3: C3Facts;
  c4: C4Facts;
  c5: C5Facts;
  c6: C6Facts | null;
  c7: C7Facts;
}

const QUIZ_PASS_THRESHOLD = 70;
const TARGET_WEEKS = 24;
const TARGET_WEEK_WINDOW = 36;
const TARGET_ADESAO_PCT = 0.6;
const TARGET_COPSOQ_RESPONSE_PCT = 0.7;
const TARGET_NR1_ON_TIME_PCT = 0.8;
const TARGET_EVIDENCE_MIN = 5;
const TARGET_EVIDENCE_MEASURED_MIN = 2;
const TARGET_FORMACAO_PCT = 0.5;
const TARGET_FORMACAO_HOURS = 8;
const TARGET_ESCUTA_SLA_DAYS = 7;
const TARGET_ESCUTA_PCT = 0.9;
const TARGET_TREND_TOLERANCE = -0.2;

/**
 * Anti-gaming (Bloco G item 4): mais de 3 check-ins do mesmo aluno no
 * mesmo dia conta como 1. Aplica-se ANTES de qualquer contagem de
 * presença semanal alimentar o critério C1 — assim um burst de
 * check-ins falsos num único dia nunca infla o dado de adesão.
 */
export function dedupeBurstCheckins(
  checkins: { userId: string; date: string }[],
): { userId: string; date: string }[] {
  const perDay = new Map<string, number>();
  const result: { userId: string; date: string }[] = [];
  for (const c of checkins) {
    const key = `${c.userId}:${c.date}`;
    const count = perDay.get(key) ?? 0;
    if (count === 0) result.push(c);
    perDay.set(key, count + 1);
  }
  return result;
}

export function evaluateC1(facts: C1Facts): CriterionResult {
  const base = { id: "C1" as const, title: "Adesão", target: TARGET_ADESAO_PCT };
  const window = facts.weeks.slice(-TARGET_WEEK_WINDOW);
  if (window.length === 0) {
    return { ...base, met: false, notEvaluable: true, value: null, evidenceRefs: [] };
  }

  const qualifyingWeeks = window.filter((w) => {
    if (w.totalActiveStudents === 0) return false;
    return w.activeStudentsWithCheckin / w.totalActiveStudents >= TARGET_ADESAO_PCT;
  });

  const met = qualifyingWeeks.length >= TARGET_WEEKS;
  return {
    ...base,
    met,
    notEvaluable: false,
    value: qualifyingWeeks.length,
    target: TARGET_WEEKS,
    evidenceRefs: qualifyingWeeks.map((w) => `week:${w.weekStart}`),
    notes: `${qualifyingWeeks.length}/${TARGET_WEEKS} semanas com ≥${TARGET_ADESAO_PCT * 100}% de adesão, na janela das últimas ${window.length} semanas.`,
  };
}

export function evaluateC2(facts: C2Facts): CriterionResult {
  const base = { id: "C2" as const, title: "Diagnóstico", target: TARGET_COPSOQ_RESPONSE_PCT };
  if (facts.waves.length === 0) {
    return { ...base, met: false, notEvaluable: true, value: null, evidenceRefs: [] };
  }

  const qualifying = facts.waves.filter((w) => w.staffTotal > 0 && w.respondents / w.staffTotal >= TARGET_COPSOQ_RESPONSE_PCT);
  const met = qualifying.length >= 1;
  const bestRate = Math.max(...facts.waves.map((w) => (w.staffTotal > 0 ? w.respondents / w.staffTotal : 0)));
  return {
    ...base,
    met,
    notEvaluable: false,
    value: Math.round(bestRate * 1000) / 1000,
    evidenceRefs: qualifying.map((w) => `copsoq_wave:${w.surveyId}:${w.completedAt}`),
  };
}

export function evaluateC3(facts: C3Facts): CriterionResult {
  const base = { id: "C3" as const, title: "Gestão NR-1", target: TARGET_NR1_ON_TIME_PCT };
  if (!facts.inventoryPublished || facts.actionItems.length === 0) {
    return { ...base, met: false, notEvaluable: true, value: null, evidenceRefs: [] };
  }

  const decided = facts.actionItems.filter((i) => i.completedOnTime !== null);
  if (decided.length === 0) {
    return { ...base, met: false, notEvaluable: true, value: null, evidenceRefs: [] };
  }
  const onTime = decided.filter((i) => i.completedOnTime === true);
  const rate = onTime.length / decided.length;
  return {
    ...base,
    met: rate >= TARGET_NR1_ON_TIME_PCT,
    notEvaluable: false,
    value: Math.round(rate * 1000) / 1000,
    evidenceRefs: onTime.map((i) => `nr1_action:${i.id}`),
  };
}

export function evaluateC4(facts: C4Facts): CriterionResult {
  const base = { id: "C4" as const, title: "Prática baseada em evidência", target: TARGET_EVIDENCE_MIN };
  const total = facts.practices.length;
  const measured = facts.practices.filter((p) => p.hasPrePostMeasurement).length;
  const met = total >= TARGET_EVIDENCE_MIN && measured >= TARGET_EVIDENCE_MEASURED_MIN;
  return {
    ...base,
    met,
    notEvaluable: false,
    value: total,
    evidenceRefs: facts.practices.map((p) => `practice:${p.id}`),
    notes: `${total} práticas registradas (alvo ${TARGET_EVIDENCE_MIN}), ${measured} com medição pré/pós (alvo ${TARGET_EVIDENCE_MEASURED_MIN}).`,
  };
}

export function evaluateC5(facts: C5Facts): CriterionResult {
  const base = { id: "C5" as const, title: "Formação", target: TARGET_FORMACAO_PCT };
  if (facts.teacherTotal === 0) {
    return { ...base, met: false, notEvaluable: true, value: null, evidenceRefs: [] };
  }

  // Só conta hora de conclusão com quiz aprovado — "não só play"
  // (Bloco G item 4, anti-gaming de C5).
  const hoursByTeacher = new Map<string, number>();
  const evidenceRefs: string[] = [];
  for (const c of facts.completions) {
    if (c.quizScore === null || c.quizScore < QUIZ_PASS_THRESHOLD) continue;
    hoursByTeacher.set(c.userId, (hoursByTeacher.get(c.userId) ?? 0) + c.hours);
  }
  const qualifyingTeachers = [...hoursByTeacher.entries()].filter(([, hours]) => hours >= TARGET_FORMACAO_HOURS);
  for (const [userId] of qualifyingTeachers) evidenceRefs.push(`teacher_formacao:${userId}`);

  const rate = qualifyingTeachers.length / facts.teacherTotal;
  return {
    ...base,
    met: rate >= TARGET_FORMACAO_PCT,
    notEvaluable: false,
    value: Math.round(rate * 1000) / 1000,
    evidenceRefs,
    notes: `${qualifyingTeachers.length}/${facts.teacherTotal} docentes com ≥${TARGET_FORMACAO_HOURS}h concluídas com quiz aprovado (≥${QUIZ_PASS_THRESHOLD}).`,
  };
}

export function evaluateC6(facts: C6Facts | null): CriterionResult {
  const base = { id: "C6" as const, title: "Escuta", target: TARGET_ESCUTA_PCT };
  // Sem tabela de canal de escuta no schema atual — todo chamador real
  // passa null. Não-avaliável é o veredito honesto, não "cumprido".
  if (facts === null || facts.cases.length === 0) {
    return {
      ...base,
      met: false,
      notEvaluable: true,
      value: null,
      evidenceRefs: [],
      notes: "Sem canal de escuta com dados estruturados neste ambiente ainda.",
    };
  }

  const withinSla = facts.cases.filter((c) => {
    if (!c.firstResponseAt) return false;
    const days = (new Date(c.firstResponseAt).getTime() - new Date(c.openedAt).getTime()) / 86_400_000;
    return days <= TARGET_ESCUTA_SLA_DAYS;
  });
  const rate = withinSla.length / facts.cases.length;
  return {
    ...base,
    met: rate >= TARGET_ESCUTA_PCT,
    notEvaluable: false,
    value: Math.round(rate * 1000) / 1000,
    evidenceRefs: withinSla.map((_, i) => `escuta_case:${i}`),
  };
}

export function evaluateC7(facts: C7Facts): CriterionResult {
  const base = { id: "C7" as const, title: "Tendência", target: TARGET_TREND_TOLERANCE };
  if (facts.semesters.length < 2) {
    return { ...base, met: false, notEvaluable: true, value: null, evidenceRefs: [] };
  }
  const sorted = [...facts.semesters];
  const current = sorted[sorted.length - 1];
  const previous = sorted[sorted.length - 2];
  // Arredonda ANTES de comparar com a tolerância — comparar o delta bruto
  // falha em casos como 6.8 - 7.0 = -0.20000000000000018 (erro de ponto
  // flutuante), que fica abaixo de -0.2 mesmo quando o valor "de verdade"
  // é exatamente -0.2 e deveria passar (tolerância é >=).
  const delta = Math.round((current.wellbeingIndex - previous.wellbeingIndex) * 1000) / 1000;
  return {
    ...base,
    met: delta >= TARGET_TREND_TOLERANCE,
    notEvaluable: false,
    value: delta,
    evidenceRefs: [`semester:${previous.label}`, `semester:${current.label}`],
    notes: `${previous.label} (${previous.wellbeingIndex}) → ${current.label} (${current.wellbeingIndex}), delta ${delta.toFixed(2)} (tolerância ${TARGET_TREND_TOLERANCE}).`,
  };
}

export function evaluateBronzeCertification(facts: BronzeFacts): BronzeResult {
  const criteria = [
    evaluateC1(facts.c1),
    evaluateC2(facts.c2),
    evaluateC3(facts.c3),
    evaluateC4(facts.c4),
    evaluateC5(facts.c5),
    evaluateC6(facts.c6),
    evaluateC7(facts.c7),
  ];
  const metCount = criteria.filter((c) => c.met).length;
  return {
    level: "bronze",
    metCount,
    totalCriteria: criteria.length,
    isBronze: metCount === criteria.length,
    criteria,
  };
}

/** Ordena as chaves de um objeto recursivamente — é isso que torna
 * JSON.stringify determinístico independente da ordem de inserção,
 * em qualquer nível de aninhamento (arrays preservam ordem própria,
 * só objetos têm as chaves reordenadas). */
function sortKeysDeep(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortKeysDeep);
  if (value !== null && typeof value === "object") {
    const sorted: Record<string, unknown> = {};
    for (const key of Object.keys(value as Record<string, unknown>).sort()) {
      sorted[key] = sortKeysDeep((value as Record<string, unknown>)[key]);
    }
    return sorted;
  }
  return value;
}

/**
 * Hash determinístico do snapshot — usado para confirmar que uma
 * candidatura (Bloco G item 3) não foi alterada após congelada.
 * Não criptográfico forte (não precisa ser); só precisa ser estável
 * para a mesma entrada e mudar para qualquer alteração de conteúdo.
 *
 * NOTA: a primeira versão deste arquivo usava
 * `JSON.stringify(result, Object.keys(result).sort())` — um bug real,
 * não só estilo: o replacer-array do JSON.stringify filtra chaves
 * RECURSIVAMENTE em todo nível aninhado, não só no topo. Como as
 * chaves de `result` (level, metCount...) não existem dentro de cada
 * criterion, todo objeto de `criteria` serializava como `{}` vazio —
 * o hash nunca mudava quando um critério mudava de valor. Corrigido
 * com um sort de chaves recursivo de verdade (sortKeysDeep).
 */
export async function snapshotHash(result: BronzeResult): Promise<string> {
  const canonical = JSON.stringify(sortKeysDeep(result));
  const buf = new TextEncoder().encode(canonical);
  const digest = await crypto.subtle.digest("SHA-256", buf);
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, "0")).join("");
}
