/**
 * useIFTWallet — saldo + transações + award via RPC `award_wwp_ift`
 * Aplica caps diários do servidor, nunca expõe a regra para o cliente.
 */
import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

type Wallet = { balance: number; lifetimeEarned: number };

export function useIFTWallet() {
  const [wallet, setWallet] = useState<Wallet>({ balance: 0, lifetimeEarned: 0 });
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);

  const refresh = useCallback(async (uid?: string) => {
    const id = uid ?? userId;
    if (!id) return;
    const { data, error } = await (supabase as any)
      .from('wwp_ift_wallet')
      .select('balance,lifetime_earned')
      .eq('user_id', id)
      .maybeSingle();
    if (!error && data) {
      setWallet({ balance: data.balance ?? 0, lifetimeEarned: data.lifetime_earned ?? 0 });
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

  /** Credita IFT por uma ação canônica. ruleKey deve existir em gamification-economy.earnRules */
  const award = useCallback(async (ruleKey: string, driverSlug?: string, dynamicId?: string) => {
    if (!userId) return { ok: false, reason: 'not_authenticated' as const };
    const { data, error } = await (supabase as any).rpc('award_wwp_ift', {
      p_rule_key: ruleKey,
      p_driver_slug: driverSlug ?? null,
      p_dynamic_id: dynamicId ?? null,
    });
    if (error) {
      toast.error('Não consegui creditar IFT agora.');
      return { ok: false, reason: 'rpc_error' as const, error };
    }
    const credited = (data as any)?.credited ?? 0;
    if (credited > 0) {
      toast.success(`+${credited} IFT`, { description: ruleKey });
      await refresh();
    } else if ((data as any)?.cap_reached) {
      toast.info('Limite diário desta ação atingido.');
    }
    return { ok: true, credited };
  }, [userId, refresh]);

  return { wallet, loading, userId, award, refresh };
}
