import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useSupabaseAuth } from '@/hooks/useAuth';

export const useStorePurchases = () => {
  const { user } = useSupabaseAuth();
  const [ownedItems, setOwnedItems] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchPurchases = useCallback(async () => {
    if (!user?.id) {
      setOwnedItems([]);
      setIsLoading(false);
      return;
    }

    const { data } = await supabase
      .from('store_purchases')
      .select('item_id')
      .eq('user_id', user.id);

    setOwnedItems(data?.map(d => d.item_id) || []);
    setIsLoading(false);
  }, [user?.id]);

  useEffect(() => {
    fetchPurchases();
  }, [fetchPurchases]);

  // Realtime subscription for purchases
  useEffect(() => {
    if (!user?.id) return;

    const channel = supabase
      .channel(`store-${user.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'store_purchases',
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          const newItem = payload.new as { item_id: string };
          setOwnedItems(prev =>
            prev.includes(newItem.item_id) ? prev : [...prev, newItem.item_id]
          );
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user?.id]);

  const purchaseItem = async (itemId: string, category: string, price: number) => {
    const { data, error } = await supabase.rpc('purchase_store_item', {
      p_item_id: itemId,
      p_item_category: category,
      p_price: price,
    });

    if (error) throw error;
    return data as { success: boolean; error?: string; new_coins?: number; item_id?: string };
  };

  return {
    ownedItems,
    isLoading,
    purchaseItem,
    refreshPurchases: fetchPurchases,
  };
};
