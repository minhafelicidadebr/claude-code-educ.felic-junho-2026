/**
 * useNr1Benchmark — Benchmark anônimo cross-escola via RPC SECURITY DEFINER.
 * Anonimato garantido: N≥5 escolas no recorte; caso contrário, retorna `anonymized=false`.
 */
import { useEffect, useState } from 'react';
import { untypedDb } from '@/integrations/supabase/untyped';

export interface Nr1BenchmarkRow {
  own_score: number;
  network_p25: number;
  network_p50: number;
  network_p75: number;
  network_min: number;
  network_max: number;
  network_avg: number;
  percentile_rank: number;
  n_schools: number;
  computed_at: string;
  anonymized: boolean;
}

export function useNr1Benchmark(schoolId: string | null | undefined) {
  const [data, setData] = useState<Nr1BenchmarkRow | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!schoolId) return;
    let cancelled = false;
    setLoading(true);
    Promise.resolve(untypedDb.rpc('nr1_benchmark_anonymous', { _school_id: schoolId }))
      .then(({ data, error }) => {
        if (cancelled) return;
        if (error) setError(error.message);
        else setData(((data as Nr1BenchmarkRow[] | null)?.[0]) ?? null);
      })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [schoolId]);

  return { data, loading, error };
}
