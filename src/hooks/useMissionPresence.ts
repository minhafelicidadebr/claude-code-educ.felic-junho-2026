// ============================================
// HOOK: useMissionPresence (Sprint 3 — Realtime Collaborative Missions)
// Presença ao vivo: quem está vendo / contribuindo numa missão coletiva
// Heartbeat a cada 25s; canal Realtime escutando UPSERTs.
// ============================================

import { useEffect, useState, useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useSupabaseAuth } from '@/hooks/useAuth';
import { logger } from '@/lib/observability/logger';

export type PresenceStatus = 'viewing' | 'contributing' | 'idle';

export interface MissionPresenceEntry {
  user_id: string;
  status: PresenceStatus;
  last_seen: string;
}

const HEARTBEAT_INTERVAL_MS = 25_000;
const STALE_THRESHOLD_MS = 90_000;

export function useMissionPresence(missionId: string | null) {
  const { session } = useSupabaseAuth();
  const userId = session?.user?.id;
  const [presence, setPresence] = useState<MissionPresenceEntry[]>([]);
  const [myStatus, setMyStatus] = useState<PresenceStatus>('viewing');
  const heartbeatRef = useRef<number | null>(null);

  const sendHeartbeat = useCallback(
    async (status: PresenceStatus = 'viewing') => {
      if (!missionId || !userId) return;
      try {
        await supabase.rpc('heartbeat_mission_presence', {
          p_mission_id: missionId,
          p_status: status,
        });
      } catch (err) {
        logger.warn('mission_presence', 'heartbeat_failed', { missionId, err: String(err) });
      }
    },
    [missionId, userId]
  );

  const refresh = useCallback(async () => {
    if (!missionId) return;
    const since = new Date(Date.now() - STALE_THRESHOLD_MS).toISOString();
    const { data, error } = await supabase
      .from('mission_presence')
      .select('user_id, status, last_seen')
      .eq('mission_id', missionId)
      .gte('last_seen', since);
    if (!error && data) {
      setPresence(data as MissionPresenceEntry[]);
    }
  }, [missionId]);

  // Initial heartbeat + load + interval
  useEffect(() => {
    if (!missionId || !userId) return;
    void sendHeartbeat(myStatus);
    void refresh();

    heartbeatRef.current = window.setInterval(() => {
      void sendHeartbeat(myStatus);
    }, HEARTBEAT_INTERVAL_MS);

    return () => {
      if (heartbeatRef.current) {
        window.clearInterval(heartbeatRef.current);
        heartbeatRef.current = null;
      }
      // best-effort: mark as idle on unmount
      void supabase.rpc('heartbeat_mission_presence', {
        p_mission_id: missionId,
        p_status: 'idle',
      });
    };
  }, [missionId, userId, myStatus, sendHeartbeat, refresh]);

  // Realtime subscription
  useEffect(() => {
    if (!missionId) return;
    const channel = supabase
      .channel(`mission-presence-${missionId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'mission_presence',
          filter: `mission_id=eq.${missionId}`,
        },
        () => void refresh()
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [missionId, refresh]);

  const updateStatus = useCallback(
    (status: PresenceStatus) => {
      setMyStatus(status);
      void sendHeartbeat(status);
    },
    [sendHeartbeat]
  );

  const liveCount = presence.filter(
    (p) => Date.now() - new Date(p.last_seen).getTime() < STALE_THRESHOLD_MS
  ).length;

  return { presence, liveCount, myStatus, updateStatus };
}
