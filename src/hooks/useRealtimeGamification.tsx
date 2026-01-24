import { useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { RealtimePostgresChangesPayload } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';

type GamificationStats = Database['public']['Tables']['gamification_stats']['Row'];
type BadgeEarned = Database['public']['Tables']['badges_earned']['Row'];
type XpHistory = Database['public']['Tables']['xp_history']['Row'];
type Notification = Database['public']['Tables']['notifications']['Row'];

interface UseRealtimeGamificationProps {
  userId: string | undefined;
  onStatsChange: (stats: GamificationStats) => void;
  onBadgeEarned: (badge: BadgeEarned) => void;
  onXpChange: (xpEntry: XpHistory) => void;
  onNotification: (notification: Notification) => void;
}

export const useRealtimeGamification = ({
  userId,
  onStatsChange,
  onBadgeEarned,
  onXpChange,
  onNotification,
}: UseRealtimeGamificationProps) => {
  
  const handleStatsChange = useCallback(
    (payload: RealtimePostgresChangesPayload<GamificationStats>) => {
      if (payload.eventType === 'UPDATE' && payload.new) {
        const newStats = payload.new as GamificationStats;
        if (newStats.user_id === userId) {
          onStatsChange(newStats);
        }
      }
    },
    [userId, onStatsChange]
  );

  const handleBadgeEarned = useCallback(
    (payload: RealtimePostgresChangesPayload<BadgeEarned>) => {
      if (payload.eventType === 'INSERT' && payload.new) {
        const newBadge = payload.new as BadgeEarned;
        if (newBadge.user_id === userId) {
          onBadgeEarned(newBadge);
        }
      }
    },
    [userId, onBadgeEarned]
  );

  const handleXpChange = useCallback(
    (payload: RealtimePostgresChangesPayload<XpHistory>) => {
      if (payload.eventType === 'INSERT' && payload.new) {
        const newXp = payload.new as XpHistory;
        if (newXp.user_id === userId) {
          onXpChange(newXp);
        }
      }
    },
    [userId, onXpChange]
  );

  const handleNotification = useCallback(
    (payload: RealtimePostgresChangesPayload<Notification>) => {
      if (payload.eventType === 'INSERT' && payload.new) {
        const newNotification = payload.new as Notification;
        if (newNotification.user_id === userId) {
          onNotification(newNotification);
        }
      }
    },
    [userId, onNotification]
  );

  useEffect(() => {
    if (!userId) return;

    // Create a single channel for all gamification updates
    const channel = supabase
      .channel(`gamification-${userId}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'gamification_stats',
          filter: `user_id=eq.${userId}`,
        },
        handleStatsChange
      )
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'badges_earned',
          filter: `user_id=eq.${userId}`,
        },
        handleBadgeEarned
      )
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'xp_history',
          filter: `user_id=eq.${userId}`,
        },
        handleXpChange
      )
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${userId}`,
        },
        handleNotification
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          console.log('✅ Realtime gamification subscribed');
        }
      });

    return () => {
      console.log('🔌 Unsubscribing from realtime gamification');
      supabase.removeChannel(channel);
    };
  }, [userId, handleStatsChange, handleBadgeEarned, handleXpChange, handleNotification]);
};
