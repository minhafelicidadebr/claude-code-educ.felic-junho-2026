// ============================================
// Resolução comum da etapa da temporada (Onda 1 — incremento 1)
//
// Função pura, sem rede nem banco. O relógio é sempre injetado (`now`).
// Mapeamento etapa ↔ capítulo segue a PROPOSTA DM01 de
// docs/game-felicidade/execucao-2026-09-18 (status: proposta_nao_implantada):
// P0 → cap. 0; S01–S09 → cap. 1–9; S10 → cap. 10–11; R0 → cap. 12.
// Consumido por src/lib/season-state.ts (useActiveSeason/useCurrentChapter)
// somente quando há calendário operacional injetado — hoje apenas sintético.
// ============================================

export const SEASON_STAGE_IDS = [
  'P0', 'S01', 'S02', 'S03', 'S04', 'S05', 'S06', 'S07', 'S08', 'S09', 'S10', 'R0',
] as const;

export type SeasonStageId = (typeof SEASON_STAGE_IDS)[number];

/** Capítulos narrativos por etapa — proposta DM01, sujeita a ratificação. */
export const STAGE_CHAPTERS: Record<SeasonStageId, readonly number[]> = {
  P0: [0], S01: [1], S02: [2], S03: [3], S04: [4], S05: [5], S06: [6],
  S07: [7], S08: [8], S09: [9], S10: [10, 11], R0: [12],
};

export const DEFAULT_SEASON_TIMEZONE = 'America/Sao_Paulo';

/** Janela de uma etapa no calendário de execução (datas locais AAAA-MM-DD, inclusivas). */
export interface StageWindow {
  stageId: SeasonStageId;
  startDate: string;
  endDate: string;
}

/** Calendário de execução de uma escola/turma. Separado do modelo metodológico. */
export interface SeasonCalendar {
  timezone?: string;
  windows: StageWindow[];
  /** Pausa explícita (ex.: greve, recesso não previsto). Não altera entregas já feitas. */
  paused?: boolean;
}

export type StageResolution =
  | { status: 'no_config' }
  | { status: 'invalid_config'; reasons: string[] }
  | { status: 'paused'; today: string; lastStage: SeasonStageId | null; nextStage: SeasonStageId | null }
  | { status: 'not_started'; today: string; nextStage: SeasonStageId; startsOn: string; daysUntil: number }
  | {
      status: 'active';
      today: string;
      stage: SeasonStageId;
      chapters: readonly number[];
      window: StageWindow;
      /** Dia corrente dentro da etapa (1-based) e total de dias da janela. */
      dayOfStage: number;
      stageDays: number;
      daysRemaining: number;
      nextStage: SeasonStageId | null;
    }
  | { status: 'between'; today: string; lastStage: SeasonStageId; nextStage: SeasonStageId; resumesOn: string }
  | { status: 'ended'; today: string; lastStage: SeasonStageId; endedOn: string };

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

function isValidIsoDate(value: string): boolean {
  if (!ISO_DATE.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
}

function dayNumber(iso: string): number {
  const [y, m, d] = iso.split('-').map(Number);
  return Math.round(Date.UTC(y, m - 1, d) / 86_400_000);
}

/** Data local (AAAA-MM-DD) do instante `now` no fuso informado. */
export function localDateIn(now: Date, timezone: string = DEFAULT_SEASON_TIMEZONE): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: timezone, year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(now);
  const get = (type: string) => parts.find(p => p.type === type)?.value ?? '';
  return `${get('year')}-${get('month')}-${get('day')}`;
}

export function validateCalendar(calendar: SeasonCalendar): string[] {
  const reasons: string[] = [];
  const tz = calendar.timezone ?? DEFAULT_SEASON_TIMEZONE;
  try {
    new Intl.DateTimeFormat('en-CA', { timeZone: tz });
  } catch {
    reasons.push(`fuso inválido: ${tz}`);
  }
  const seen = new Set<string>();
  calendar.windows.forEach((w, i) => {
    if (!SEASON_STAGE_IDS.includes(w.stageId)) reasons.push(`janela ${i}: etapa desconhecida`);
    if (seen.has(w.stageId)) reasons.push(`etapa repetida: ${w.stageId}`);
    seen.add(w.stageId);
    if (!isValidIsoDate(w.startDate) || !isValidIsoDate(w.endDate)) {
      reasons.push(`${w.stageId}: data inválida`);
    } else if (dayNumber(w.endDate) < dayNumber(w.startDate)) {
      reasons.push(`${w.stageId}: término antes do início`);
    }
  });
  if (reasons.length) return reasons;
  const ordered = sortWindows(calendar.windows);
  for (let i = 1; i < ordered.length; i += 1) {
    if (dayNumber(ordered[i].startDate) <= dayNumber(ordered[i - 1].endDate)) {
      reasons.push(`${ordered[i - 1].stageId} e ${ordered[i].stageId} se sobrepõem`);
    }
    const byOrder = SEASON_STAGE_IDS.indexOf(ordered[i].stageId) > SEASON_STAGE_IDS.indexOf(ordered[i - 1].stageId);
    if (!byOrder) reasons.push(`${ordered[i].stageId} fora da ordem metodológica`);
  }
  return reasons;
}

function sortWindows(windows: StageWindow[]): StageWindow[] {
  return [...windows].sort((a, b) => dayNumber(a.startDate) - dayNumber(b.startDate));
}

/**
 * Resolve a etapa vigente. Lacunas entre janelas (feriados, recesso) retornam
 * `between` — nunca uma etapa inventada. Sem calendário retorna `no_config`
 * (a UI deve mostrar estado próprio, não uma temporada padrão).
 */
export function resolveSeasonStage(calendar: SeasonCalendar | null | undefined, now: Date): StageResolution {
  if (!calendar || calendar.windows.length === 0) return { status: 'no_config' };
  const reasons = validateCalendar(calendar);
  if (reasons.length) return { status: 'invalid_config', reasons };

  const today = localDateIn(now, calendar.timezone ?? DEFAULT_SEASON_TIMEZONE);
  const t = dayNumber(today);
  const ordered = sortWindows(calendar.windows);
  const currentIdx = ordered.findIndex(w => t >= dayNumber(w.startDate) && t <= dayNumber(w.endDate));
  const nextIdx = ordered.findIndex(w => dayNumber(w.startDate) > t);
  const pastIdx = nextIdx === -1 ? ordered.length - 1 : nextIdx - 1;
  const last = pastIdx >= 0 && currentIdx === -1 ? ordered[pastIdx] : null;

  if (calendar.paused) {
    return {
      status: 'paused',
      today,
      lastStage: currentIdx >= 0 ? ordered[currentIdx].stageId : last?.stageId ?? null,
      nextStage: nextIdx >= 0 ? ordered[nextIdx].stageId : null,
    };
  }

  if (currentIdx >= 0) {
    const window = ordered[currentIdx];
    const start = dayNumber(window.startDate);
    const end = dayNumber(window.endDate);
    return {
      status: 'active',
      today,
      stage: window.stageId,
      chapters: STAGE_CHAPTERS[window.stageId],
      window,
      dayOfStage: t - start + 1,
      stageDays: end - start + 1,
      daysRemaining: end - t,
      nextStage: ordered[currentIdx + 1]?.stageId ?? null,
    };
  }

  if (nextIdx === 0) {
    const first = ordered[0];
    return { status: 'not_started', today, nextStage: first.stageId, startsOn: first.startDate, daysUntil: dayNumber(first.startDate) - t };
  }
  if (nextIdx === -1) {
    const final = ordered[ordered.length - 1];
    return { status: 'ended', today, lastStage: final.stageId, endedOn: final.endDate };
  }
  return { status: 'between', today, lastStage: last!.stageId, nextStage: ordered[nextIdx].stageId, resumesOn: ordered[nextIdx].startDate };
}

/**
 * Gera calendário sintético semanal (seg–sex) a partir da segunda-feira de P0.
 * Para testes e demonstração; o calendário real é definido pela escola.
 */
export function buildWeeklyCalendar(p0Monday: string, timezone = DEFAULT_SEASON_TIMEZONE): SeasonCalendar {
  if (!isValidIsoDate(p0Monday)) throw new Error('data inicial inválida');
  const base = dayNumber(p0Monday);
  const toIso = (n: number) => new Date(n * 86_400_000).toISOString().slice(0, 10);
  return {
    timezone,
    windows: SEASON_STAGE_IDS.map((stageId, i) => ({
      stageId,
      startDate: toIso(base + i * 7),
      endDate: toIso(base + i * 7 + 4),
    })),
  };
}
