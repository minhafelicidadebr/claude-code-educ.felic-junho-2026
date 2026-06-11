/**
 * useIFTWallet — saldo + award via RPC `award_wwp_ift` (server-side caps)
 * Schema: wwp_ift_wallet { ift_balance, total_xp, level }
 */
import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { WWP_EARN_RULES, type EarnAction } from '@/lib/wwp/gamification-economy';
import type { Json } from '@/integrations/supabase/types';

type Wallet = { balance: number; totalXp: number; level: number };

export function useIFTWallet() {
  const [wallet, setWallet] = useState<Wallet>({ balance: 0, totalXp: 0, level: 1 });
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);

  const refresh = useCallback(async (uid?: string) => {
    const id = uid ?? userId;
    if (!id) return;
    const { data } = await supabase
      .from('wwp_ift_wallet')
      .select('ift_balance,total_xp,level')
      .eq('user_id', id)
      .maybeSingle();
    if (data) {
      setWallet({
        balance: data.ift_balance ?? 0,
        totalXp: data.total_xp ?? 0,
        level: data.level ?? 1,
      });
    }
    setLoading(false);
  }, [userId]);

  useEffect(() => {
    let mounted = true;
    supabase.auth.getUser().then(({ data }) => {
      if (!mounted) return;
      const id = data.user?.id ?? null;
      setUserId(id);
      if (id) refresh(id);
      else setLoading(false);
    });
    return () => { mounted = false; };
  }, [refresh]);

  /** Credita IFT por uma ação canônica (EarnAction). Cap diário aplicado server-side. */
  const award = useCallback(
    async (actionId: EarnAction, driverSlug?: string, metadata: Record<string, unknown> = {}) => {
      if (!userId) return { ok: false, reason: 'not_authenticated' as const };
      const rule = WWP_EARN_RULES[actionId];
      if (!rule) return { ok: false, reason: 'unknown_action' as const };

      const { data, error } = await supabase.rpc('award_wwp_ift', {
        p_action_id: actionId,
        p_driver_slug: driverSlug ?? null,
        p_ift_delta: rule.rewardIft,
        p_daily_cap: rule.capPerDay,
        p_metadata: metadata as Json,
      });

      if (error) {
        toast.error('Não consegui creditar IFT agora.');
        return { ok: false, reason: 'rpc_error' as const, error };
      }
      const result = data as { ok: boolean; reason?: string; awarded?: number };
      if (result?.ok) {
        toast.success(rule.toastPt);
        await refresh();
        return { ok: true, awarded: result.awarded ?? rule.rewardIft };
      }
      if (result?.reason === 'daily_cap_reached') {
        toast.info('Limite diário desta ação atingido — volte amanhã!');
      }
      return { ok: false, reason: result?.reason ?? 'unknown' };
    },
    [userId, refresh],
  );

  return { wallet, loading, userId, award, refresh };
}
