// ============================================
// HOOK: useCurrentChapter
// Calcula automaticamente qual capítulo está ativo
// baseado na start_date da temporada
// ============================================

import { useMemo } from 'react';
import { useActiveSeason } from '@/hooks/useActiveSeason';
import { SEASON_CHAPTERS, SeasonChapter } from '@/lib/season-data';
import { differenceInWeeks, differenceInDays, parseISO, isMonday, isWednesday } from 'date-fns';

export interface CurrentChapterData {
  currentChapter: SeasonChapter;
  nextChapter: SeasonChapter | null;
  weekNumber: number;
  isChapterComplete: boolean;
  phraseCombat: string;
  antagonist: string;
  weekProgress: number; // 0-100 progress within the week
  isNewChapterDay: boolean;
  isMidWeekReminder: boolean;
}

export const useCurrentChapter = (): CurrentChapterData => {
  const { season } = useActiveSeason();

  return useMemo(() => {
    const defaults: CurrentChapterData = {
      currentChapter: SEASON_CHAPTERS[0],
      nextChapter: SEASON_CHAPTERS[1] || null,
      weekNumber: 0,
      isChapterComplete: false,
      phraseCombat: SEASON_CHAPTERS[0].phraseCombat,
      antagonist: SEASON_CHAPTERS[0].antagonist,
      weekProgress: 0,
      isNewChapterDay: false,
      isMidWeekReminder: false,
    };

    if (!season?.startDate) return defaults;

    const now = new Date();
    const startDate = parseISO(season.startDate);
    const weeksSinceStart = differenceInWeeks(now, startDate);
    const daysSinceStart = differenceInDays(now, startDate);

    const chapterIndex = Math.max(0, Math.min(weeksSinceStart, SEASON_CHAPTERS.length - 1));
    const currentChapter = SEASON_CHAPTERS[chapterIndex];
    const nextChapter = chapterIndex < SEASON_CHAPTERS.length - 1
      ? SEASON_CHAPTERS[chapterIndex + 1]
      : null;

    // Progress within the current week (0-100)
    const daysIntoWeek = daysSinceStart % 7;
    const weekProgress = Math.round((daysIntoWeek / 7) * 100);

    return {
      currentChapter,
      nextChapter,
      weekNumber: chapterIndex,
      isChapterComplete: weekProgress >= 85,
      phraseCombat: currentChapter.phraseCombat,
      antagonist: currentChapter.antagonist,
      weekProgress,
      isNewChapterDay: isMonday(now),
      isMidWeekReminder: isWednesday(now),
    };
  }, [season]);
};
