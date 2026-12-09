import { useCallback } from 'react';
import { useSupabaseAuth } from '@/hooks/useAuth';
import { untypedDb } from '@/integrations/supabase/untyped';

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
        await untypedDb.from('activation_events').insert({
          user_id: user.id,
          school_id: user.schoolId || null,
          event_type: eventType,
          metadata: metadata || {},
        });
      } catch {
        FIRED.delete(key);
      }
    },
    [user?.id, user?.schoolId]
  );

  return { trackEvent };
}
