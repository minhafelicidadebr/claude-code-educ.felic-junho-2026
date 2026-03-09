// ============================================
// HOOK: useActiveSeason
// Gerencia dados da temporada ativa (Brasília Viva)
// ============================================

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { SEASON_CHAPTERS, PHASE_CONFIG, SeasonChapter } from '@/lib/season-data';

export interface ActiveSeason {
  id: string;
  name: string;
  description: string | null;
  phase: 'mensurar' | 'educar' | 'transformar' | 'evoluir';
  chapterNumber: number;
  chapterTitle: string | null;
  antagonist: string | null;
  startDate: string;
  endDate: string;
  isActive: boolean;
}

export interface SeasonProgress {
  totalWeeks: number;
  currentWeek: number;
  daysRemaining: number;
  phaseProgress: number; // 0-100
  overallProgress: number; // 0-100
}

export const useActiveSeason = () => {
  const [season, setSeason] = useState<ActiveSeason | null>(null);
  const [chapter, setChapter] = useState<SeasonChapter | null>(null);
  const [progress, setProgress] = useState<SeasonProgress | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const calculateProgress = useCallback((seasonData: ActiveSeason): SeasonProgress => {
    const start = new Date(seasonData.startDate);
    const end = new Date(seasonData.endDate);
    const now = new Date();
    
    const totalDays = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    const daysElapsed = Math.ceil((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    const daysRemaining = Math.max(0, Math.ceil((end.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)));
    
    const totalWeeks = Math.ceil(totalDays / 7);
    const currentWeek = Math.min(Math.ceil(Math.max(1, daysElapsed) / 7), totalWeeks);
    
    // Phase progress (4 phases = 25% each)
    const phases = ['mensurar', 'educar', 'transformar', 'evoluir'];
    const phaseIndex = phases.indexOf(seasonData.phase);
    const phaseProgress = Math.min(100, ((phaseIndex + 1) / phases.length) * 100);
    
    // Overall progress based on time
    const overallProgress = Math.min(100, Math.max(0, (daysElapsed / totalDays) * 100));
    
    return {
      totalWeeks,
      currentWeek,
      daysRemaining,
      phaseProgress,
      overallProgress: Math.round(overallProgress),
    };
  }, []);

  const fetchActiveSeason = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const { data, error: fetchError } = await supabase
        .from('seasons')
        .select('*')
        .eq('is_active', true)
        .single();

      if (fetchError) {
        // No active season found - use default from local data
        if (fetchError.code === 'PGRST116') {
          const defaultSeason: ActiveSeason = {
            id: 'default',
            name: 'Brasília Viva',
            description: 'A Rede que Conecta',
            phase: 'mensurar',
            chapterNumber: 1,
            chapterTitle: 'O Espelho da Rede',
            antagonist: 'O Ruído',
            startDate: new Date().toISOString().split('T')[0],
            endDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            isActive: true,
          };
          setSeason(defaultSeason);
          setChapter(SEASON_CHAPTERS[1]);
          setProgress(calculateProgress(defaultSeason));
          return;
        }
        throw fetchError;
      }

      if (data) {
        const activeSeason: ActiveSeason = {
          id: data.id,
          name: data.name,
          description: data.description,
          phase: data.phase as ActiveSeason['phase'],
          chapterNumber: data.chapter_number,
          chapterTitle: data.chapter_title,
          antagonist: data.antagonist,
          startDate: data.start_date,
          endDate: data.end_date,
          isActive: data.is_active,
        };
        
        setSeason(activeSeason);
        setChapter(SEASON_CHAPTERS[data.chapter_number] || SEASON_CHAPTERS[0]);
        setProgress(calculateProgress(activeSeason));
      }
    } catch (err) {
      console.error('Error fetching active season:', err);
      setError(err as Error);
    } finally {
      setIsLoading(false);
    }
  }, [calculateProgress]);

  useEffect(() => {
    fetchActiveSeason();
  }, [fetchActiveSeason]);

  // Get phase config
  const phaseConfig = season?.phase ? PHASE_CONFIG[season.phase] : null;

  // Get next chapter preview
  const nextChapter = chapter && chapter.number < SEASON_CHAPTERS.length - 1
    ? SEASON_CHAPTERS[chapter.number + 1]
    : null;

  return {
    season,
    chapter,
    progress,
    phaseConfig,
    nextChapter,
    isLoading,
    error,
    refresh: fetchActiveSeason,
  };
};
