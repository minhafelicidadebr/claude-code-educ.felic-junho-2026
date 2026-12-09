// ============================================
// Estado comum da temporada — fonte única para banner, capítulo e demais
// consumidores de useActiveSeason/useCurrentChapter.
//
// Duas origens, uma por vez:
// 1. `calendar` — calendário operacional (hoje só sintético ou configuração
//    explicitamente aprovada). Etapa → capítulo pela proposta DM01.
// 2. `legacy` — linha global de `public.seasons` (sem escopo de escola).
//    REGRA DE COMPATIBILIDADE ÚNICA: o capítulo é `chapter_number` gravado
//    pela administração; datas servem só para tempo decorrido. Não derivamos
//    capítulo de datas, porque DM01 não foi ratificada.
//
// Avanço exibido é sempre TEMPO DECORRIDO, nunca conclusão de atividade.
// ============================================

import {
  DEFAULT_SEASON_TIMEZONE,
  STAGE_CHAPTERS,
  localDateIn,
  resolveSeasonStage,
  type SeasonCalendar,
  type SeasonStageId,
} from './season-calendar';

export const SEASON_PHASES = ['mensurar', 'educar', 'transformar', 'evoluir'] as const;
export type SeasonPhase = (typeof SEASON_PHASES)[number];

/** Fases por etapa conforme 02_Caderno §1 (P0 prepara Mensurar; R0 fecha Evoluir). */
export const STAGE_PHASE: Record<SeasonStageId, SeasonPhase> = {
  P0: 'mensurar', S01: 'mensurar', S02: 'mensurar',
  S03: 'educar', S04: 'educar', S05: 'educar', S06: 'educar',
  S07: 'transformar', S08: 'transformar', S09: 'transformar',
  S10: 'evoluir', R0: 'evoluir',
};

const MAX_CHAPTER = 12;

/** Subconjunto da linha `public.seasons` usado aqui. */
export interface SeasonRow {
  id: string;
  name: string;
  description: string | null;
  phase: string;
  chapter_number: number;
  chapter_title: string | null;
  antagonist: string | null;
  start_date: string;
  end_date: string;
  is_active: boolean;
}

export interface ActiveSeason {
  id: string;
  name: string;
  description: string | null;
  phase: SeasonPhase;
  chapterNumber: number;
  chapterTitle: string | null;
  antagonist: string | null;
  startDate: string;
  endDate: string;
  isActive: boolean;
}

export type CalendarStatus = 'not_started' | 'active' | 'between' | 'paused' | 'ended';

export interface SeasonTiming {
  status: CalendarStatus;
  today: string;
  timezone: string;
  /** Semana do calendário da temporada (1-based); null fora do período. */
  currentWeek: number | null;
  totalWeeks: number;
  daysRemaining: number;
  /** Percentual de TEMPO decorrido da temporada (0–100). */
  timeElapsedPct: number;
  /** Só com calendário operacional: dia corrente e total de dias da etapa. */
  stageDay: number | null;
  stageDays: number | null;
  nextStage: SeasonStageId | null;
  nextStageStartsOn: string | null;
}

export type SeasonView =
  | { kind: 'loading' }
  | { kind: 'none' }
  | { kind: 'multiple'; count: number }
  | { kind: 'error'; message: string }
  | { kind: 'invalid'; reasons: string[] }
  | {
      kind: 'ready';
      source: 'legacy' | 'calendar';
      season: ActiveSeason;
      chapterNumber: number;
      phase: SeasonPhase;
      stage: SeasonStageId | null;
      timing: SeasonTiming;
    };

export interface SeasonViewInput {
  isLoading: boolean;
  error: unknown;
  /** Resultado de `select ... where is_active limit 2` (até 2 linhas basta para detectar duplicidade). */
  rows: SeasonRow[] | null | undefined;
  calendar?: SeasonCalendar | null;
  now: Date;
  timezone?: string;
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

function dayNumber(iso: string): number {
  const [y, m, d] = iso.split('-').map(Number);
  return Math.round(Date.UTC(y, m - 1, d) / 86_400_000);
}

function isValidIsoDate(value: unknown): value is string {
  if (typeof value !== 'string' || !ISO_DATE.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
}

function isPhase(value: unknown): value is SeasonPhase {
  return typeof value === 'string' && (SEASON_PHASES as readonly string[]).includes(value);
}

export function validateSeasonRow(row: SeasonRow): string[] {
  const reasons: string[] = [];
  if (!isPhase(row.phase)) reasons.push('fase desconhecida');
  if (!Number.isInteger(row.chapter_number) || row.chapter_number < 0 || row.chapter_number > MAX_CHAPTER) {
    reasons.push('capítulo fora do intervalo 0–12');
  }
  if (!isValidIsoDate(row.start_date) || !isValidIsoDate(row.end_date)) reasons.push('data inválida');
  else if (dayNumber(row.end_date) < dayNumber(row.start_date)) reasons.push('término antes do início');
  return reasons;
}

function toActiveSeason(row: SeasonRow): ActiveSeason {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    phase: row.phase as SeasonPhase,
    chapterNumber: row.chapter_number,
    chapterTitle: row.chapter_title,
    antagonist: row.antagonist,
    startDate: row.start_date,
    endDate: row.end_date,
    isActive: row.is_active,
  };
}

function seasonSpan(startDate: string, endDate: string, today: string) {
  const start = dayNumber(startDate);
  const end = dayNumber(endDate);
  const t = dayNumber(today);
  const totalDays = end - start + 1;
  const elapsed = Math.min(totalDays, Math.max(0, t - start + 1));
  const totalWeeks = Math.ceil(totalDays / 7);
  const inside = t >= start && t <= end;
  return {
    status: (t < start ? 'not_started' : t > end ? 'ended' : 'active') as CalendarStatus,
    totalWeeks,
    currentWeek: inside ? Math.min(totalWeeks, Math.floor((t - start) / 7) + 1) : null,
    daysRemaining: Math.max(0, end - t),
    timeElapsedPct: Math.round((elapsed / totalDays) * 100),
  };
}

export function deriveSeasonView(input: SeasonViewInput): SeasonView {
  if (input.isLoading) return { kind: 'loading' };
  if (input.error) {
    const message = input.error instanceof Error ? input.error.message : 'erro ao consultar temporada';
    return { kind: 'error', message };
  }
  const rows = input.rows ?? [];
  if (rows.length === 0) return { kind: 'none' };
  if (rows.length > 1) return { kind: 'multiple', count: rows.length };

  const row = rows[0];
  const rowReasons = validateSeasonRow(row);
  if (rowReasons.length) return { kind: 'invalid', reasons: rowReasons };
  const season = toActiveSeason(row);

  if (input.calendar) {
    const resolution = resolveSeasonStage(input.calendar, input.now);
    if (resolution.status === 'invalid_config') return { kind: 'invalid', reasons: resolution.reasons };
    if (resolution.status !== 'no_config') {
      const tz = input.calendar.timezone ?? DEFAULT_SEASON_TIMEZONE;
      const windows = input.calendar.windows;
      const first = windows.reduce((a, b) => (dayNumber(a.startDate) <= dayNumber(b.startDate) ? a : b));
      const last = windows.reduce((a, b) => (dayNumber(a.endDate) >= dayNumber(b.endDate) ? a : b));
      const today = resolution.today;
      const span = seasonSpan(first.startDate, last.endDate, today);
      const stage: SeasonStageId =
        resolution.status === 'active' ? resolution.stage
        : resolution.status === 'not_started' ? resolution.nextStage
        : resolution.status === 'paused' ? (resolution.lastStage ?? resolution.nextStage ?? first.stageId)
        : resolution.lastStage;
      const nextStage =
        resolution.status === 'active' || resolution.status === 'paused' ? resolution.nextStage
        : resolution.status === 'not_started' ? resolution.nextStage
        : resolution.status === 'between' ? resolution.nextStage
        : null;
      const nextWindow = nextStage ? windows.find(w => w.stageId === nextStage) ?? null : null;
      return {
        kind: 'ready',
        source: 'calendar',
        season,
        chapterNumber: STAGE_CHAPTERS[stage][0],
        phase: STAGE_PHASE[stage],
        stage,
        timing: {
          ...span,
          // Semana PEDAGÓGICA: S01–S10 = 1–10; P0 e R0 não contam (02_Caderno §1).
          currentWeek: resolution.status === 'active' && /^S\d{2}$/.test(stage) ? Number(stage.slice(1)) : null,
          totalWeeks: 10,
          status: resolution.status,
          today,
          timezone: tz,
          stageDay: resolution.status === 'active' ? resolution.dayOfStage : null,
          stageDays: resolution.status === 'active' ? resolution.stageDays : null,
          nextStage,
          nextStageStartsOn: nextWindow?.startDate ?? null,
        },
      };
    }
  }

  const tz = input.timezone ?? DEFAULT_SEASON_TIMEZONE;
  const today = localDateIn(input.now, tz);
  const span = seasonSpan(season.startDate, season.endDate, today);
  return {
    kind: 'ready',
    source: 'legacy',
    season,
    chapterNumber: season.chapterNumber,
    phase: season.phase,
    stage: null,
    timing: { ...span, today, timezone: tz, stageDay: null, stageDays: null, nextStage: null, nextStageStartsOn: null },
  };
}

function formatDateBr(iso: string): string {
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
}

/** Texto do avanço: tempo decorrido do calendário, não conclusão de atividades. */
export function describeTiming(timing: SeasonTiming): string {
  if (timing.status === 'not_started') return 'A temporada ainda não começou';
  if (timing.status === 'ended') return 'Período da temporada encerrado';
  if (timing.status === 'paused') return 'Temporada pausada pela escola';
  if (timing.status === 'between') {
    return timing.nextStageStartsOn ? `Intervalo · próxima etapa em ${formatDateBr(timing.nextStageStartsOn)}` : 'Intervalo entre etapas';
  }
  if (timing.currentWeek === null) return 'Etapa em andamento (fora das semanas pedagógicas)';
  return `Semana ${timing.currentWeek} de ${timing.totalWeeks}`;
}
