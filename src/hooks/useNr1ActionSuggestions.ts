/**
 * Fase G — AI-assisted Action Suggestions
 * Consome a edge function `nr1-action-suggest` com rows COPSOQ
 * já agregadas (N≥5 server-side). Cache de 30min via React Query.
 */
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { CopsoqAggregatedRow } from '@/hooks/useCopsoqAggregated';
import { logger } from '@/lib/observability/logger';

export interface Nr1SuggestedAction {
  title: string;
  factor: string;
  rationale: string;
  driver: string;
  priority: 'critica' | 'alta' | 'media' | 'baixa';
  owner_role: 'gestor_escolar' | 'professor_mentor' | 'rh' | 'sesmt' | 'direcao';
  horizon_days: 15 | 30 | 60 | 90;
  expected_evidence: string;
  human_validation_required: boolean;
}

export interface Nr1SuggestionsResult {
  actions: Nr1SuggestedAction[];
  summary: string;
  generated_at?: string;
  skipped?: boolean;
}

export function useNr1ActionSuggestions(
  schoolId: string | null,
  rows: CopsoqAggregatedRow[],
) {
  const qc = useQueryClient();

  const generate = useMutation({
    mutationFn: async (): Promise<Nr1SuggestionsResult> => {
      if (!schoolId) throw new Error('school_required');
      const { data, error } = await supabase.functions.invoke('nr1-action-suggest', {
        body: { schoolId, rows },
      });
      if (error) {
        logger.error('nr1', 'ai_suggest_failed', { error: String(error) });
        throw error;
      }
      return data as Nr1SuggestionsResult;
    },
    onSuccess: (data) => {
      qc.setQueryData(['nr1-suggestions', schoolId], data);
    },
  });

  const cached = qc.getQueryData<Nr1SuggestionsResult>(['nr1-suggestions', schoolId]);

  return {
    suggestions: cached ?? null,
    generate: generate.mutate,
    isGenerating: generate.isPending,
    error: generate.error as Error | null,
  };
}
