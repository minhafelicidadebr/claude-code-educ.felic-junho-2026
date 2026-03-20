import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface PendingAction {
  type: 'checkin' | 'mission' | 'diagnostic';
  data: Record<string, any>;
  timestamp: number;
}

const STORAGE_KEY = 'offline_pending_actions';

export function useOfflineStatus() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [pendingCount, setPendingCount] = useState(0);
  const [isSyncing, setIsSyncing] = useState(false);

  const getPending = useCallback((): PendingAction[] => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    } catch {
      return [];
    }
  }, []);

  const updateCount = useCallback(() => {
    setPendingCount(getPending().length);
  }, [getPending]);

  const addPending = useCallback((action: PendingAction) => {
    const current = getPending();
    current.push(action);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
    updateCount();
  }, [getPending, updateCount]);

  const syncPending = useCallback(async () => {
    const actions = getPending();
    if (actions.length === 0 || isSyncing) return;

    setIsSyncing(true);
    const failed: PendingAction[] = [];

    for (const action of actions) {
      try {
        if (action.type === 'checkin') {
          await supabase.from('check_ins').insert(action.data as any);
        } else if (action.type === 'mission') {
          await supabase.from('missions_completed').insert(action.data as any);
        } else if (action.type === 'diagnostic') {
          await supabase.from('diagnostic_results').insert(action.data as any);
        }
      } catch {
        failed.push(action);
      }
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(failed));
    updateCount();
    setIsSyncing(false);
  }, [getPending, isSyncing, updateCount]);

  useEffect(() => {
    updateCount();
    const handleOnline = () => {
      setIsOnline(true);
      syncPending();
    };
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [syncPending, updateCount]);

  return { isOnline, pendingCount, isSyncing, addPending, syncPending };
}
