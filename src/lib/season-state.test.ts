import { describe, expect, it } from 'vitest';
import { buildWeeklyCalendar } from './season-calendar';
import { deriveSeasonView, type SeasonRow } from './season-state';

const at = (isoLocal: string) => new Date(`${isoLocal}-03:00`);

const row = (over: Partial<SeasonRow> = {}): SeasonRow => ({
  id: 'season-sintetica',
  name: 'Temporada Sintética',
  description: null,
  phase: 'educar',
  chapter_number: 4,
  chapter_title: null,
  antagonist: null,
  start_date: '2026-03-02',
  end_date: '2026-05-22',
  is_active: true,
  ...over,
});

const base = { isLoading: false, error: null, now: at('2026-03-10T10:00:00') };

describe('deriveSeasonView — estados explícitos', () => {
  it('carregando', () => {
    expect(deriveSeasonView({ ...base, isLoading: true, rows: undefined })).toEqual({ kind: 'loading' });
  });

  it('ausência confirmada (0 linhas) não fabrica temporada', () => {
    expect(deriveSeasonView({ ...base, rows: [] })).toEqual({ kind: 'none' });
  });

  it('erro de consulta é distinto de ausência', () => {
    expect(deriveSeasonView({ ...base, error: new Error('rede'), rows: undefined })).toEqual({ kind: 'error', message: 'rede' });
  });

  it('múltiplos ativos sinalizam inconsistência', () => {
    expect(deriveSeasonView({ ...base, rows: [row(), row({ id: 'outra' })] })).toEqual({ kind: 'multiple', count: 2 });
  });

  it('linha inválida', () => {
    const v = deriveSeasonView({ ...base, rows: [row({ phase: 'x', end_date: '2026-01-01' })] });
    expect(v).toEqual({ kind: 'invalid', reasons: ['fase desconhecida', 'término antes do início'] });
  });
});

describe('deriveSeasonView — legado (regra de compatibilidade única)', () => {
  it('capítulo vem de chapter_number, não das datas; avanço é tempo decorrido', () => {
    const v = deriveSeasonView({ ...base, rows: [row()] });
    expect(v).toMatchObject({
      kind: 'ready', source: 'legacy', chapterNumber: 4, phase: 'educar', stage: null,
      timing: { status: 'active', today: '2026-03-10', currentWeek: 2, totalWeeks: 12 },
    });
    if (v.kind === 'ready') expect(v.timing.timeElapsedPct).toBe(11); // 9 de 82 dias
  });

  it('fora do período: semana null e status explícito', () => {
    const v = deriveSeasonView({ ...base, now: at('2026-06-01T10:00:00'), rows: [row()] });
    expect(v).toMatchObject({ kind: 'ready', timing: { status: 'ended', currentWeek: null, timeElapsedPct: 100 } });
  });
});

describe('deriveSeasonView — calendário operacional sintético', () => {
  const calendar = buildWeeklyCalendar('2026-03-02');

  it('virada S01→S02 no fuso de Brasília', () => {
    const sunday = deriveSeasonView({ ...base, rows: [row()], calendar, now: at('2026-03-15T23:59:00') });
    expect(sunday).toMatchObject({
      kind: 'ready', source: 'calendar', stage: 'S01', chapterNumber: 1, phase: 'mensurar',
      timing: { status: 'between', nextStage: 'S02', nextStageStartsOn: '2026-03-16' },
    });
    const monday = deriveSeasonView({ ...base, rows: [row()], calendar, now: at('2026-03-16T00:05:00') });
    expect(monday).toMatchObject({
      kind: 'ready', stage: 'S02', chapterNumber: 2,
      timing: { status: 'active', stageDay: 1, stageDays: 5, nextStage: 'S03', currentWeek: 2, totalWeeks: 10 },
    });
  });

  it('calendário sobrepõe o capítulo legado da linha', () => {
    const v = deriveSeasonView({ ...base, rows: [row({ chapter_number: 9 })], calendar, now: at('2026-03-10T10:00:00') });
    expect(v).toMatchObject({ stage: 'S01', chapterNumber: 1 });
  });

  it('pausa mantém etapa e não calcula dia da etapa', () => {
    const v = deriveSeasonView({ ...base, rows: [row()], calendar: { ...calendar, paused: true } });
    expect(v).toMatchObject({ kind: 'ready', stage: 'S01', timing: { status: 'paused', stageDay: null } });
  });

  it('calendário inválido vira invalid', () => {
    const v = deriveSeasonView({ ...base, rows: [row()], calendar: { windows: [{ stageId: 'S01', startDate: 'x', endDate: 'y' }] } });
    expect(v.kind).toBe('invalid');
  });

  it('sem linha ativa, calendário sozinho não cria temporada', () => {
    expect(deriveSeasonView({ ...base, rows: [], calendar })).toEqual({ kind: 'none' });
  });
});
