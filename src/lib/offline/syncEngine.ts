import { getPendingItems, getFailedItems, updateItemStatus, markSynced, logIncident } from './queue';
import { syncItem } from './domainAdapters';
import type { QueueItem } from '@/types/offline';

let isSyncing = false;
const BACKOFF_BASE = 1000; // 1s
const MAX_BACKOFF = 30000; // 30s

function getBackoff(retryCount: number): number {
  return Math.min(BACKOFF_BASE * Math.pow(2, retryCount), MAX_BACKOFF);
}

export async function processSyncQueue(): Promise<{
  synced: number;
  failed: number;
  remaining: number;
}> {
  if (isSyncing || !navigator.onLine) {
    return { synced: 0, failed: 0, remaining: 0 };
  }

  isSyncing = true;
  let synced = 0;
  let failed = 0;

  try {
    // Process pending items first, then retry failed with backoff
    const pending = await getPendingItems();
    const retryable = (await getFailedItems()).filter(
      item => item.retry_count < item.max_retries
    );

    const items: QueueItem[] = [...pending, ...retryable];

    for (const item of items) {
      // Check backoff for retried items
      if (item.retry_count > 0) {
        const backoff = getBackoff(item.retry_count);
        const elapsed = Date.now() - item.updated_at;
        if (elapsed < backoff) continue; // Not yet time to retry
      }

      await updateItemStatus(item.id, 'syncing');

      const result = await syncItem(item.entity_type, item.payload);

      if (result.success) {
        await markSynced(item.id);
        synced++;
      } else {
        await updateItemStatus(item.id, 'failed', result.error);
        failed++;

        // Log incident for items exceeding 3 retries
        if (item.retry_count >= 2) {
          await logIncident(
            item.entity_type,
            item.id,
            result.error || 'Sync failed after multiple retries'
          );
        }
      }
    }
  } finally {
    isSyncing = false;
  }

  const pendingAfter = await getPendingItems();
  return { synced, failed, remaining: pendingAfter.length };
}

export function getIsSyncing(): boolean {
  return isSyncing;
}
