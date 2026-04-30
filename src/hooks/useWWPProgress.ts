/**
 * Hook · persistência de progresso WWP por dinâmica
 * - upsert na tabela wwp_dynamic_progress (chave: user_id, driver_slug, dynamic_id)
 * - calcula mastery por driver: média ponderada dos scores das dinâmicas concluídas
 * - retorna recharge da carteira via Realtime/refetch leve
 */
import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import type { DynamicId } from '@/lib/wwp/learning-dynamics';
import type { DriverSlug } from '@/lib/wwp/drivers';

export type DynamicProgress = {
  dynamic_id: DynamicId | string;
  driver_slug: DriverSlug | string;
  status: 'started' | 'in_progress' | 'completed' | 'mastered';
  score: number | null;
  attempts: number;
  metadata: Record<string, unknown>;
  completed_at: string | null;
};

export function useWWPProgress(driverSlug?: DriverSlug) {
  const [items, setItems] = useState<DynamicProgress[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchProgress = useCallback(async () => {
    setLoading(true);
    let q = supabase
      .from('wwp_dynamic_progress')
      .select('dynamic_id, driver_slug, status, score, attempts, metadata, completed_at');
    if (driverSlug) q = q.eq('driver_slug', driverSlug);
    const { data, error } = await q;
    if (!error && data) setItems(data as DynamicProgress[]);
    setLoading(false);
  }, [driverSlug]);

  useEffect(() => { fetchProgress(); }, [fetchProgress]);

  const completed = items.filter((i) => i.status === 'completed' || i.status === 'mastered');
  const completedIds = new Set(completed.map((i) => i.dynamic_id));

  // Mastery: média de scores das concluídas (default 70 quando sem score)
  const masteryFor = (slug: DriverSlug, totalDynamics = 9): number => {
    const ds = items.filter((i) => i.driver_slug === slug && (i.status === 'completed' || i.status === 'mastered'));
    if (ds.length === 0) return 0;
    const sum = ds.reduce((a, i) => a + (i.score ?? 70), 0);
    const avgScore = sum / ds.length;            // 0..100 (qualidade)
    const coverage = ds.length / totalDynamics;  // 0..1 (cobertura)
    // Domínio = 70% qualidade × 30% cobertura → recompensa profundidade + amplitude
    return Math.round(avgScore * 0.7 + coverage * 100 * 0.3);
  };

  /** Salva ou atualiza progresso (upsert por unique constraint) */
  const saveProgress = useCallback(
    async (
      dynamicId: DynamicId,
      slug: DriverSlug,
      score: number,
      status: DynamicProgress['status'] = 'completed',
      metadata: Record<string, unknown> = {},
    ) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return { ok: false, error: 'no-user' };

      // Tenta atualizar primeiro
      const { data: existing } = await supabase
        .from('wwp_dynamic_progress')
        .select('id, attempts, score')
        .eq('user_id', user.id)
        .eq('driver_slug', slug)
        .eq('dynamic_id', dynamicId)
        .maybeSingle();

      if (existing) {
        const newScore = Math.max(existing.score ?? 0, score); // mantém o melhor score
        const { error } = await supabase
          .from('wwp_dynamic_progress')
          .update({
            score: newScore,
            status,
            attempts: (existing.attempts ?? 1) + 1,
            metadata: metadata as never,
            completed_at: status === 'completed' || status === 'mastered' ? new Date().toISOString() : null,
          })
          .eq('id', existing.id);
        if (error) return { ok: false, error: error.message };
      } else {
        const { error } = await supabase
          .from('wwp_dynamic_progress')
          .insert({
            user_id: user.id,
            driver_slug: slug,
            dynamic_id: dynamicId,
            score,
            status,
            attempts: 1,
            metadata: metadata as never,
            completed_at: status === 'completed' || status === 'mastered' ? new Date().toISOString() : null,
          } as never);
        if (error) return { ok: false, error: error.message };
      }
      await fetchProgress();
      return { ok: true };
    },
    [fetchProgress],
  );

  return { items, completed, completedIds, masteryFor, loading, refetch: fetchProgress, saveProgress };
}
