/**
 * Hook seguro para leitura agregada COPSOQ — usa a RPC server-side
 * `get_copsoq_aggregated_scores` que aplica N≥5 e autorização por papel.
 *
 * Substitui leituras client-side de `diagnostic_results` em dashboards.
 * Fase A.2 do plano NR-1 Wellbeing OS.
 */
import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface CopsoqAggregatedRow {
  factor: string;
  avg_score: number | null;
  min_score: number | null;
  max_score: number | null;
  std_dev: number | null;
  respondents: number;
  risk_level: 'low' | 'medium' | 'high' | 'insufficient_n';
  meets_min_n: boolean;
}

interface State {
  rows: CopsoqAggregatedRow[];
  isLoading: boolean;
  error: string | null;
  /** factors that returned but did not meet the min N — useful for transparency UI */
  suppressedFactors: string[];
}

export function useCopsoqAggregated(schoolId: string | null | undefined, minN = 5) {
  const [state, setState] = useState<State>({
    rows: [],
    isLoading: false,
    error: null,
    suppressedFactors: [],
  });

  const fetchData = useCallback(async () => {
    if (!schoolId) return;
    setState((s) => ({ ...s, isLoading: true, error: null }));

    const { data, error } = await supabase.rpc('get_copsoq_aggregated_scores', {
      p_school_id: schoolId,
      p_min_n: Math.max(5, minN),
    });

    if (error) {
      setState({ rows: [], isLoading: false, error: error.message, suppressedFactors: [] });
      return;
    }

    const rows = (data ?? []) as CopsoqAggregatedRow[];
    const suppressed = rows.filter((r) => !r.meets_min_n).map((r) => r.factor);

    setState({
      rows,
      isLoading: false,
      error: null,
      suppressedFactors: suppressed,
    });
  }, [schoolId, minN]);

  useEffect(() => {
    void fetchData();
  }, [fetchData]);

  return { ...state, refetch: fetchData };
}
