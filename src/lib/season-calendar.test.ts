import { describe, expect, it } from 'vitest';
import {
  buildWeeklyCalendar,
  localDateIn,
  resolveSeasonStage,
  validateCalendar,
  type SeasonCalendar,
} from './season-calendar';

// Calendário sintético: P0 começa segunda 02/03/2026; S01 em 09/03; S02 em 16/03.
const calendar = buildWeeklyCalendar('2026-03-02');
// Brasília (UTC-3, sem horário de verão em 2026).
const at = (isoLocal: string) => new Date(`${isoLocal}-03:00`);

describe('localDateIn', () => {
  it('usa o fuso da escola, não o UTC', () => {
    // 23:30 em Brasília já é dia seguinte em UTC.
    expect(localDateIn(at('2026-03-15T23:30:00'))).toBe('2026-03-15');
    expect(localDateIn(at('2026-03-15T23:30:00'), 'UTC')).toBe('2026-03-16');
  });
});

describe('resolveSeasonStage', () => {
  it('sem calendário retorna no_config, nunca temporada padrão', () => {
    expect(resolveSeasonStage(null, at('2026-03-10T10:00:00'))).toEqual({ status: 'no_config' });
    expect(resolveSeasonStage({ windows: [] }, at('2026-03-10T10:00:00'))).toEqual({ status: 'no_config' });
  });

  it('antes de P0 retorna not_started com contagem', () => {
    const r = resolveSeasonStage(calendar, at('2026-02-27T09:00:00'));
    expect(r).toMatchObject({ status: 'not_started', nextStage: 'P0', startsOn: '2026-03-02', daysUntil: 3 });
  });

  it('S01 ativa na segunda e S02 na segunda seguinte', () => {
    const s01 = resolveSeasonStage(calendar, at('2026-03-09T00:05:00'));
    expect(s01).toMatchObject({ status: 'active', stage: 'S01', chapters: [1], dayOfStage: 1, stageDays: 5, nextStage: 'S02' });
    const s02 = resolveSeasonStage(calendar, at('2026-03-16T08:00:00'));
    expect(s02).toMatchObject({ status: 'active', stage: 'S02', chapters: [2], daysRemaining: 4 });
  });

  it('virada da semana respeita o fuso: domingo 23:59 em Brasília não é S02', () => {
    const r = resolveSeasonStage(calendar, at('2026-03-15T23:59:00'));
    expect(r).toMatchObject({ status: 'between', lastStage: 'S01', nextStage: 'S02', resumesOn: '2026-03-16' });
  });

  it('fim de semana/feriado entre janelas é between, sem etapa inventada', () => {
    const r = resolveSeasonStage(calendar, at('2026-03-14T12:00:00'));
    expect(r.status).toBe('between');
  });

  it('S10 cobre os capítulos 10 e 11 (proposta DM01)', () => {
    const s10 = calendar.windows.find(w => w.stageId === 'S10')!;
    const r = resolveSeasonStage(calendar, at(`${s10.startDate}T10:00:00`));
    expect(r).toMatchObject({ status: 'active', stage: 'S10', chapters: [10, 11] });
  });

  it('após R0 retorna ended', () => {
    const r = resolveSeasonStage(calendar, at('2026-12-01T10:00:00'));
    expect(r).toMatchObject({ status: 'ended', lastStage: 'R0' });
  });

  it('pausa preserva última e próxima etapa', () => {
    const r = resolveSeasonStage({ ...calendar, paused: true }, at('2026-03-10T10:00:00'));
    expect(r).toMatchObject({ status: 'paused', lastStage: 'S01', nextStage: 'S02' });
  });

  it('replanejamento (S02 adiada uma semana) desloca só a etapa afetada', () => {
    const replanned: SeasonCalendar = {
      ...calendar,
      windows: calendar.windows
        .filter(w => !['S03', 'S04', 'S05', 'S06', 'S07', 'S08', 'S09', 'S10', 'R0'].includes(w.stageId))
        .map(w => (w.stageId === 'S02' ? { ...w, startDate: '2026-03-23', endDate: '2026-03-27' } : w)),
    };
    expect(resolveSeasonStage(replanned, at('2026-03-17T10:00:00'))).toMatchObject({ status: 'between', lastStage: 'S01', nextStage: 'S02' });
    expect(resolveSeasonStage(replanned, at('2026-03-24T10:00:00'))).toMatchObject({ status: 'active', stage: 'S02' });
  });
});

describe('validateCalendar', () => {
  it('rejeita data inexistente, término antes do início, sobreposição, ordem e fuso', () => {
    const bad: SeasonCalendar = {
      timezone: 'Mars/Olympus',
      windows: [{ stageId: 'S01', startDate: '2026-02-30', endDate: '2026-03-05' }],
    };
    expect(validateCalendar(bad)).toEqual(expect.arrayContaining([expect.stringContaining('fuso'), 'S01: data inválida']));
    expect(validateCalendar({ windows: [{ stageId: 'S01', startDate: '2026-03-10', endDate: '2026-03-09' }] }))
      .toEqual(['S01: término antes do início']);
    expect(validateCalendar({
      windows: [
        { stageId: 'S01', startDate: '2026-03-09', endDate: '2026-03-13' },
        { stageId: 'S02', startDate: '2026-03-12', endDate: '2026-03-20' },
      ],
    })).toEqual(['S01 e S02 se sobrepõem']);
    expect(validateCalendar({
      windows: [
        { stageId: 'S02', startDate: '2026-03-09', endDate: '2026-03-13' },
        { stageId: 'S01', startDate: '2026-03-16', endDate: '2026-03-20' },
      ],
    })).toEqual(['S01 fora da ordem metodológica']);
  });

  it('calendário inválido não resolve etapa', () => {
    const r = resolveSeasonStage({ windows: [{ stageId: 'S01', startDate: 'x', endDate: 'y' }] }, new Date());
    expect(r.status).toBe('invalid_config');
  });
});
