// ============================================
// HOOK: useCurrentChapter
// Capítulo vigente a partir da MESMA resolução de useActiveSeason
// (src/lib/season-state.ts). Banner e herói não podem divergir.
// Tempo decorrido não é conclusão: não há "capítulo completo" por data.
// ============================================

import { useActiveSeason, type SeasonProgress, type SeasonStatus } from '@/hooks/useActiveSeason';
import type { SeasonChapter } from '@/lib/season-data';
import type { SeasonStageId } from '@/lib/season-calendar';

export interface CurrentChapterData {
  status: SeasonStatus;
  currentChapter: SeasonChapter | null;
  nextChapter: SeasonChapter | null;
  /** Semana do calendário da temporada (1-based); null fora do período ou sem temporada. */
  weekNumber: number | null;
  stage: SeasonStageId | null;
  source: 'legacy' | 'calendar' | null;
  timing: SeasonProgress | null;
}

export const useCurrentChapter = (): CurrentChapterData => {
  const { status, chapter, nextChapter, progress, stage, source } = useActiveSeason();
  return {
    status,
    currentChapter: chapter,
    nextChapter,
    weekNumber: progress?.currentWeek ?? null,
    stage,
    source,
    timing: progress,
  };
};
