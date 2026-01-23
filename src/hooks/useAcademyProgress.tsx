// ============================================
// HOOK: ACADEMY PROGRESS PERSISTENCE
// Manages course/module/content progress in Supabase
// ============================================

import { useCallback, useState, useEffect, useMemo } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useSupabaseAuth } from '@/hooks/useAuth';
import { Database } from '@/integrations/supabase/types';

type AcademyProgressRow = Database['public']['Tables']['academy_progress']['Row'];
type AcademyProgressInsert = Database['public']['Tables']['academy_progress']['Insert'];

export interface ContentProgress {
  contentId: string;
  moduleId: string;
  courseId: string;
  completed: boolean;
  completedAt: string | null;
  progressPercent: number;
  quizScore: number | null;
  timeSpent: number;
}

export interface ModuleProgress {
  moduleId: string;
  courseId: string;
  completedContents: number;
  totalContents: number;
  progressPercent: number;
}

export interface CourseProgress {
  courseId: string;
  completedModules: number;
  totalModules: number;
  completedContents: number;
  totalContents: number;
  progressPercent: number;
}

export interface AcademyProgressData {
  contentProgress: Map<string, ContentProgress>;
  moduleProgress: Map<string, ModuleProgress>;
  courseProgress: Map<string, CourseProgress>;
}

export const useAcademyProgress = () => {
  const { user } = useSupabaseAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [progressData, setProgressData] = useState<AcademyProgressRow[]>([]);

  // Fetch all progress for user
  const fetchProgress = useCallback(async () => {
    if (!user?.id) {
      setProgressData([]);
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      const { data, error } = await supabase
        .from('academy_progress')
        .select('*')
        .eq('user_id', user.id);

      if (error) {
        console.error('Error fetching academy progress:', error);
        return;
      }

      setProgressData(data || []);
    } catch (error) {
      console.error('Error in fetchProgress:', error);
    } finally {
      setIsLoading(false);
    }
  }, [user?.id]);

  // Load progress on mount and when user changes
  useEffect(() => {
    fetchProgress();
  }, [fetchProgress]);

  // Mark content as completed
  const completeContent = useCallback(async (
    contentId: string,
    moduleId: string,
    courseId: string,
    quizScore?: number,
    timeSpent?: number
  ): Promise<{ success: boolean; error?: string }> => {
    if (!user?.id) {
      return { success: false, error: 'User not authenticated' };
    }

    try {
      // Check if already exists
      const existing = progressData.find(p => p.content_id === contentId);

      if (existing) {
        // Update existing progress
        const { error } = await supabase
          .from('academy_progress')
          .update({
            completed: true,
            completed_at: new Date().toISOString(),
            progress_percent: 100,
            quiz_score: quizScore ?? existing.quiz_score,
            time_spent: (existing.time_spent || 0) + (timeSpent || 0),
            updated_at: new Date().toISOString(),
          })
          .eq('id', existing.id);

        if (error) {
          console.error('Error updating progress:', error);
          return { success: false, error: error.message };
        }
      } else {
        // Create new progress record
        const newProgress: AcademyProgressInsert = {
          user_id: user.id,
          content_id: contentId,
          module_id: moduleId,
          course_id: courseId,
          completed: true,
          completed_at: new Date().toISOString(),
          progress_percent: 100,
          quiz_score: quizScore ?? null,
          time_spent: timeSpent ?? 0,
        };

        const { error } = await supabase
          .from('academy_progress')
          .insert(newProgress);

        if (error) {
          console.error('Error inserting progress:', error);
          return { success: false, error: error.message };
        }
      }

      // Refresh local data
      await fetchProgress();
      return { success: true };
    } catch (error) {
      console.error('Error completing content:', error);
      return { success: false, error: 'Failed to save progress' };
    }
  }, [user?.id, progressData, fetchProgress]);

  // Update progress percent (for partial completion like video watch time)
  const updateProgress = useCallback(async (
    contentId: string,
    moduleId: string,
    courseId: string,
    progressPercent: number,
    timeSpent?: number
  ): Promise<{ success: boolean; error?: string }> => {
    if (!user?.id) {
      return { success: false, error: 'User not authenticated' };
    }

    try {
      const existing = progressData.find(p => p.content_id === contentId);

      if (existing) {
        const { error } = await supabase
          .from('academy_progress')
          .update({
            progress_percent: Math.max(progressPercent, existing.progress_percent || 0),
            time_spent: (existing.time_spent || 0) + (timeSpent || 0),
            updated_at: new Date().toISOString(),
          })
          .eq('id', existing.id);

        if (error) {
          console.error('Error updating progress:', error);
          return { success: false, error: error.message };
        }
      } else {
        const newProgress: AcademyProgressInsert = {
          user_id: user.id,
          content_id: contentId,
          module_id: moduleId,
          course_id: courseId,
          completed: false,
          progress_percent: progressPercent,
          time_spent: timeSpent ?? 0,
        };

        const { error } = await supabase
          .from('academy_progress')
          .insert(newProgress);

        if (error) {
          console.error('Error inserting progress:', error);
          return { success: false, error: error.message };
        }
      }

      await fetchProgress();
      return { success: true };
    } catch (error) {
      console.error('Error updating progress:', error);
      return { success: false, error: 'Failed to update progress' };
    }
  }, [user?.id, progressData, fetchProgress]);

  // Check if content is completed
  const isContentCompleted = useCallback((contentId: string): boolean => {
    return progressData.some(p => p.content_id === contentId && p.completed);
  }, [progressData]);

  // Get content progress percent
  const getContentProgress = useCallback((contentId: string): number => {
    const progress = progressData.find(p => p.content_id === contentId);
    return progress?.progress_percent || 0;
  }, [progressData]);

  // Get all completed content IDs
  const getCompletedContentIds = useCallback((): Set<string> => {
    return new Set(
      progressData
        .filter(p => p.completed)
        .map(p => p.content_id)
    );
  }, [progressData]);

  // Calculate module progress
  const getModuleProgress = useCallback((moduleId: string, totalContents: number): ModuleProgress => {
    const moduleProgress = progressData.filter(p => p.module_id === moduleId);
    const completedContents = moduleProgress.filter(p => p.completed).length;
    
    return {
      moduleId,
      courseId: moduleProgress[0]?.course_id || '',
      completedContents,
      totalContents,
      progressPercent: totalContents > 0 ? Math.round((completedContents / totalContents) * 100) : 0,
    };
  }, [progressData]);

  // Calculate course progress
  const getCourseProgress = useCallback((courseId: string, totalContents: number, totalModules: number): CourseProgress => {
    const courseProgressData = progressData.filter(p => p.course_id === courseId);
    const completedContents = courseProgressData.filter(p => p.completed).length;
    
    // Get unique completed modules
    const modulesWithCompletedContent = new Set(
      courseProgressData
        .filter(p => p.completed)
        .map(p => p.module_id)
    );

    return {
      courseId,
      completedModules: modulesWithCompletedContent.size,
      totalModules,
      completedContents,
      totalContents,
      progressPercent: totalContents > 0 ? Math.round((completedContents / totalContents) * 100) : 0,
    };
  }, [progressData]);

  // Get quiz score for content
  const getQuizScore = useCallback((contentId: string): number | null => {
    const progress = progressData.find(p => p.content_id === contentId);
    return progress?.quiz_score ? Number(progress.quiz_score) : null;
  }, [progressData]);

  return useMemo(() => ({
    isLoading,
    progressData,
    completeContent,
    updateProgress,
    isContentCompleted,
    getContentProgress,
    getCompletedContentIds,
    getModuleProgress,
    getCourseProgress,
    getQuizScore,
    refreshProgress: fetchProgress,
  }), [
    isLoading,
    progressData,
    completeContent,
    updateProgress,
    isContentCompleted,
    getContentProgress,
    getCompletedContentIds,
    getModuleProgress,
    getCourseProgress,
    getQuizScore,
    fetchProgress,
  ]);
};
