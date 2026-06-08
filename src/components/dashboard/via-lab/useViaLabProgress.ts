/**
 * Persistência local de progresso do VIALearningLab.
 * (Lean: localStorage; pode evoluir para Supabase futuramente.)
 */
import { useCallback, useEffect, useState } from 'react';

const KEY = 'via-lab-progress-v1';

export type ModuleProgress = {
  completedAt: string | null;
  practiceCount: number;
  lastTouchedAt: string | null;
};
export type LabProgress = Record<string, ModuleProgress>;

const empty = (): ModuleProgress => ({ completedAt: null, practiceCount: 0, lastTouchedAt: null });

const load = (): LabProgress => {
  if (typeof window === 'undefined') return {};
  try {
    return JSON.parse(localStorage.getItem(KEY) || '{}');
  } catch {
    return {};
  }
};
const save = (p: LabProgress) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    /* ignore */
  }
};

export const useViaLabProgress = () => {
  const [progress, setProgress] = useState<LabProgress>({});

  useEffect(() => setProgress(load()), []);

  const touch = useCallback((moduleId: string) => {
    setProgress((p) => {
      const cur = p[moduleId] || empty();
      const next: LabProgress = {
        ...p,
        [moduleId]: {
          ...cur,
          practiceCount: cur.practiceCount + 1,
          lastTouchedAt: new Date().toISOString(),
        },
      };
      save(next);
      return next;
    });
  }, []);

  const complete = useCallback((moduleId: string) => {
    setProgress((p) => {
      const cur = p[moduleId] || empty();
      const next: LabProgress = {
        ...p,
        [moduleId]: {
          ...cur,
          completedAt: cur.completedAt || new Date().toISOString(),
          practiceCount: cur.practiceCount + 1,
          lastTouchedAt: new Date().toISOString(),
        },
      };
      save(next);
      return next;
    });
  }, []);

  const reset = useCallback(() => {
    save({});
    setProgress({});
  }, []);

  const get = (id: string): ModuleProgress => progress[id] || empty();

  const stats = (totalModules: number) => {
    const entries = Object.values(progress);
    const completed = entries.filter((m) => !!m.completedAt).length;
    const touched = entries.filter((m) => m.practiceCount > 0).length;
    return {
      completed,
      touched,
      total: totalModules,
      percent: totalModules ? Math.round((completed / totalModules) * 100) : 0,
      percentTouched: totalModules ? Math.round((touched / totalModules) * 100) : 0,
    };
  };

  return { progress, get, touch, complete, reset, stats };
};
