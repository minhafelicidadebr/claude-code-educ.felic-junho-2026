import { useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useSupabaseAuth } from '@/hooks/useAuth';
import type { Json } from '@/integrations/supabase/types';

const FIRED = new Set<string>();

export function useProductAnalytics() {
  const { user } = useSupabaseAuth();

  const trackEvent = useCallback(
    async (eventType: string, metadata?: Record<string, unknown>) => {
      if (!user?.id) return;
      const key = `${user.id}:${eventType}`;
      if (FIRED.has(key)) return;
      FIRED.add(key);

      try {
        await supabase.from('activation_events').insert({
          user_id: user.id,
          school_id: user.schoolId || null,
          event_type: eventType,
          metadata: (metadata ?? {}) as Json,
        });
      } catch {
        FIRED.delete(key);
      }
    },
    [user?.id, user?.schoolId]
  );

  return { trackEvent };
}
