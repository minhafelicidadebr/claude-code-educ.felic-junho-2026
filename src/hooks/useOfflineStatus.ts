import { useState, useEffect, useCallback, useRef } from 'react';
import { enqueue, getQueueStats, getUnresolvedIncidents, getFailedItems, updateItemStatus } from '@/lib/offline/queue';
import { processSyncQueue } from '@/lib/offline/syncEngine';
import type { EntityType, SyncStats, SyncIncident } from '@/types/offline';

const SYNC_INTERVAL = 30_000; // 30s auto-sync

export function useOfflineStatus() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [pendingCount, setPendingCount] = useState(0);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncStats, setSyncStats] = useState<SyncStats>({
    pending: 0, syncing: 0, failed: 0, total: 0,
    lastSyncAt: null, incidents: [],
  });
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const refreshStats = useCallback(async () => {
    try {
      const stats = await getQueueStats();
      const incidents = await getUnresolvedIncidents();
      setPendingCount(stats.pending + stats.failed);
      setSyncStats(prev => ({
        ...stats,
        lastSyncAt: prev.lastSyncAt,
        incidents,
      }));
    } catch {
      // IndexedDB might not be ready yet
    }
  }, []);

  const addPending = useCallback(async (action: { type: EntityType; data: Record<string, unknown> }) => {
    await enqueue(action.type, action.data);
    await refreshStats();
  }, [refreshStats]);

  const syncPending = useCallback(async () => {
    if (isSyncing || !navigator.onLine) return;
    setIsSyncing(true);
    try {
      await processSyncQueue();
      setSyncStats(prev => ({ ...prev, lastSyncAt: Date.now() }));
    } finally {
      setIsSyncing(false);
      await refreshStats();
    }
  }, [isSyncing, refreshStats]);

  const retryFailed = useCallback(async () => {
    const failed = await getFailedItems();
    for (const item of failed) {
      if (item.retry_count < item.max_retries) {
        await updateItemStatus(item.id, 'pending');
      }
    }
    await refreshStats();
    await syncPending();
  }, [refreshStats, syncPending]);

  // Initialize
  useEffect(() => {
    refreshStats();
  }, [refreshStats]);

  // Online/offline listeners + auto-sync
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      syncPending();
    };
    const handleOffline = () => setIsOnline(false);
    const handleFocus = () => {
      if (navigator.onLine) syncPending();
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && navigator.onLine) syncPending();
    });

    // Auto-sync interval
    intervalRef.current = setInterval(() => {
      if (navigator.onLine) syncPending();
    }, SYNC_INTERVAL);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('focus', handleFocus);
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [syncPending]);

  return {
    isOnline,
    pendingCount,
    isSyncing,
    addPending,
    syncPending,
    retryFailed,
    syncStats,
  };
}
