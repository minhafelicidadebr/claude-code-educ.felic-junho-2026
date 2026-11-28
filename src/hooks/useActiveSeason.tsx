// ============================================
// HOOK: useActiveSeason
// Temporada ativa resolvida por src/lib/season-state.ts (fonte única).
// Não fabrica temporada: ausência, duplicidade, erro e configuração inválida
// são estados explícitos. O escopo continua GLOBAL (public.seasons não tem
// school_id) até existir calendário por escola.
// ============================================

import React, { createContext, useContext, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { SEASON_CHAPTERS, PHASE_CONFIG, SeasonChapter } from '@/lib/season-data';
import type { SeasonCalendar } from '@/lib/season-calendar';
import {
  deriveSeasonView,
  type ActiveSeason,
  type SeasonRow,
  type SeasonTiming,
  type SeasonView,
} from '@/lib/season-state';

export type { ActiveSeason } from '@/lib/season-state';

/** Avanço do calendário: TEMPO decorrido, nunca conclusão de atividade. */
export type SeasonProgress = SeasonTiming;

export type SeasonStatus = SeasonView['kind'];

interface SeasonEnvironment {
  /** Relógio injetável (testes e demonstração sintética). */
  now: () => Date;
  /** Calendário operacional. Hoje só sintético ou configuração aprovada; padrão: nenhum. */
  calendar: SeasonCalendar | null;
  /** Linhas injetadas (somente demonstração/teste): desliga a consulta ao Supabase. */
  rows: SeasonRow[] | null;
}

const defaultEnvironment: SeasonEnvironment = { now: () => new Date(), calendar: null, rows: null };
const SeasonEnvironmentContext = createContext<SeasonEnvironment>(defaultEnvironment);

export const SeasonEnvironmentProvider: React.FC<{
  now?: () => Date;
  calendar?: SeasonCalendar | null;
  rows?: SeasonRow[] | null;
  children: React.ReactNode;
}> = ({ now, calendar, rows, children }) => {
  const value = useMemo(
    () => ({ now: now ?? defaultEnvironment.now, calendar: calendar ?? null, rows: rows ?? null }),
    [now, calendar, rows],
  );
  return <SeasonEnvironmentContext.Provider value={value}>{children}</SeasonEnvironmentContext.Provider>;
};

export const ACTIVE_SEASON_QUERY_KEY = ['active-season'] as const;

async function fetchActiveSeasonRows(): Promise<SeasonRow[]> {
  // limit(2): suficiente para distinguir zero, um e múltiplos ativos.
  const { data, error } = await supabase
    .from('seasons')
    .select('id, name, description, phase, chapter_number, chapter_title, antagonist, start_date, end_date, is_active')
    .eq('is_active', true)
    .order('start_date', { ascending: false })
    .limit(2);
  if (error) throw error;
  return (data ?? []) as SeasonRow[];
}

export const useActiveSeason = () => {
  const env = useContext(SeasonEnvironmentContext);
  const query = useQuery({
    queryKey: ACTIVE_SEASON_QUERY_KEY,
    queryFn: fetchActiveSeasonRows,
    staleTime: 5 * 60 * 1000,
    retry: 1,
    enabled: env.rows === null,
  });
  const injected = env.rows !== null;

  const now = env.now();
  const minuteKey = now.toISOString().slice(0, 16); // recalcula no máximo por minuto
  const view = useMemo(
    () => deriveSeasonView({
      isLoading: injected ? false : query.isLoading,
      error: injected ? null : query.error,
      rows: injected ? env.rows : query.data,
      calendar: env.calendar,
      now,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [injected, env.rows, query.isLoading, query.error, query.data, env.calendar, minuteKey],
  );

  const ready = view.kind === 'ready' ? view : null;
  const season = ready ? { ...ready.season, phase: ready.phase, chapterNumber: ready.chapterNumber } : null;
  const chapter: SeasonChapter | null = ready ? SEASON_CHAPTERS[ready.chapterNumber] ?? null : null;
  const nextChapter = chapter && chapter.number < SEASON_CHAPTERS.length - 1 ? SEASON_CHAPTERS[chapter.number + 1] : null;

  return {
    view,
    status: view.kind,
    season: season as ActiveSeason | null,
    chapter,
    progress: (ready?.timing ?? null) as SeasonProgress | null,
    phaseConfig: ready ? PHASE_CONFIG[ready.phase] ?? null : null,
    nextChapter,
    stage: ready?.stage ?? null,
    source: ready?.source ?? null,
    isLoading: view.kind === 'loading',
    error: view.kind === 'error' ? (query.error as Error) : null,
    refresh: () => query.refetch(),
  };
};
