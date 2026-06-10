/**
 * useFoundationTrail — Estado do trilho do Modo Fundação
 *
 * Resolve o progresso real do usuário a partir de dados existentes:
 *   - check_ins (1º check-in feito?)
 *   - diagnostic_results (baseline PERMA+V? respostas COPSOQ na escola?)
 *   - localStorage (passos informativos wwp/nr1 visitados)
 *
 * A lógica de resolução é pura e vive em `@/lib/foundation-trail`.
 */

import { useCallback } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useSupabaseAuth } from '@/hooks/useAuth';
import { ALL_COPSOQ_SURVEY_IDS } from '@/lib/copsoq-constants';
import {
  getFoundationSteps,
  resolveTrailProgress,
  type FoundationStepId,
  type FoundationTrailState,
} from '@/lib/foundation-trail';

const VISITED_KEY = 'foundation:visited-steps';

function readVisitedSteps(): FoundationStepId[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(VISITED_KEY);
    return raw ? (JSON.parse(raw) as FoundationStepId[]) : [];
  } catch {
    return [];
  }
}

export function useFoundationTrail(): {
  trail: FoundationTrailState | null;
  isLoading: boolean;
  markStepVisited: (id: FoundationStepId) => void;
} {
  const { user } = useSupabaseAuth();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['foundation-trail', user?.id],
    enabled: !!user?.id,
    staleTime: 60 * 1000,
    queryFn: async () => {
      const [checkins, diagnostics, copsoq] = await Promise.all([
        supabase
          .from('check_ins')
          .select('id', { count: 'exact', head: true })
          .eq('user_id', user!.id),
        supabase
          .from('diagnostic_results')
          .select('id', { count: 'exact', head: true })
          .eq('user_id', user!.id),
        supabase
          .from('diagnostic_results')
          .select('id', { count: 'exact', head: true })
          .in('survey_id', ALL_COPSOQ_SURVEY_IDS as unknown as string[]),
      ]);

      return {
        hasCheckin: (checkins.count ?? 0) > 0,
        hasDiagnostic: (diagnostics.count ?? 0) > 0,
        hasCopsoqResponses: (copsoq.count ?? 0) > 0,
      };
    },
  });

  const markStepVisited = useCallback(
    (id: FoundationStepId) => {
      if (typeof window === 'undefined') return;
      const visited = readVisitedSteps();
      if (!visited.includes(id)) {
        window.localStorage.setItem(VISITED_KEY, JSON.stringify([...visited, id]));
        queryClient.invalidateQueries({ queryKey: ['foundation-trail', user?.id] });
      }
    },
    [queryClient, user?.id],
  );

  if (!user || !data) {
    return { trail: null, isLoading, markStepVisited };
  }

  const steps = getFoundationSteps(user.role);
  const trail = resolveTrailProgress(steps, {
    ...data,
    visitedSteps: readVisitedSteps(),
  });

  return { trail, isLoading, markStepVisited };
}
