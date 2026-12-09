import { getDB } from './db';
import type { QueueItem, EntityType, DraftItem, SyncIncident } from '@/types/offline';

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function generateIdempotencyKey(entityType: string, payload: Record<string, unknown>): string {
  const userKey = payload.user_id || 'anon';
  const dateKey = payload.check_in_date || payload.completed_at || new Date().toISOString().slice(0, 10);
  return `${entityType}:${userKey}:${dateKey}:${Date.now()}`;
}

// ── Queue Operations ──

export async function enqueue(
  entity_type: EntityType,
  payload: Record<string, unknown>,
  operation: QueueItem['operation'] = 'insert'
): Promise<QueueItem> {
  const db = await getDB();
  const item: QueueItem = {
    id: generateId(),
    entity_type,
    operation,
    payload,
    idempotency_key: generateIdempotencyKey(entity_type, payload),
    status: 'pending',
    retry_count: 0,
    max_retries: 5,
    last_error: null,
    created_at: Date.now(),
    updated_at: Date.now(),
  };
  await db.put('queue', item);
  return item;
}

export async function getPendingItems(): Promise<QueueItem[]> {
  const db = await getDB();
  return db.getAllFromIndex('queue', 'by-status', 'pending');
}

export async function getFailedItems(): Promise<QueueItem[]> {
  const db = await getDB();
  return db.getAllFromIndex('queue', 'by-status', 'failed');
}

export async function getAllQueueItems(): Promise<QueueItem[]> {
  const db = await getDB();
  return db.getAll('queue');
}

export async function updateItemStatus(
  id: string,
  status: QueueItem['status'],
  error?: string
): Promise<void> {
  const db = await getDB();
  const item = await db.get('queue', id);
  if (!item) return;
  item.status = status;
  item.updated_at = Date.now();
  if (error) item.last_error = error;
  if (status === 'failed') item.retry_count += 1;
  await db.put('queue', item);
}

export async function markSynced(id: string): Promise<void> {
  const db = await getDB();
  const item = await db.get('queue', id);
  if (!item) return;
  item.status = 'synced';
  item.updated_at = Date.now();
  await db.put('queue', item);
  // Clean up synced items older than 24h
  setTimeout(() => pruneSynced(), 1000);
}

export async function pruneSynced(): Promise<void> {
  const db = await getDB();
  const all = await db.getAllFromIndex('queue', 'by-status', 'synced');
  const cutoff = Date.now() - 24 * 60 * 60 * 1000;
  for (const item of all) {
    if (item.updated_at < cutoff) {
      await db.delete('queue', item.id);
    }
  }
}

export async function getQueueStats(): Promise<{ pending: number; syncing: number; failed: number; total: number }> {
  const db = await getDB();
  const all = await db.getAll('queue');
  const active = all.filter(i => i.status !== 'synced');
  return {
    pending: active.filter(i => i.status === 'pending').length,
    syncing: active.filter(i => i.status === 'syncing').length,
    failed: active.filter(i => i.status === 'failed').length,
    total: active.length,
  };
}

// ── Draft Operations ──

export async function saveDraft(draft: Omit<DraftItem, 'id' | 'updated_at'> & { id?: string }): Promise<DraftItem> {
  const db = await getDB();
  const item: DraftItem = {
    id: draft.id || generateId(),
    draft_type: draft.draft_type,
    scope_type: draft.scope_type,
    scope_id: draft.scope_id,
    payload: draft.payload,
    updated_at: Date.now(),
  };
  await db.put('drafts', item);
  return item;
}

export async function getDraft(id: string): Promise<DraftItem | undefined> {
  const db = await getDB();
  return db.get('drafts', id);
}

export async function getDraftsByScope(scopeId: string): Promise<DraftItem[]> {
  const db = await getDB();
  return db.getAllFromIndex('drafts', 'by-scope', scopeId);
}

export async function deleteDraft(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('drafts', id);
}

// ── Incident Operations ──

export async function logIncident(
  entity_type: EntityType,
  queue_item_id: string,
  error_message: string,
  error_code?: string
): Promise<void> {
  const db = await getDB();
  const incident: SyncIncident = {
    id: generateId(),
    entity_type,
    queue_item_id,
    error_message,
    error_code,
    occurred_at: Date.now(),
    resolved: false,
  };
  await db.put('sync_incidents', incident);
}

export async function getUnresolvedIncidents(): Promise<SyncIncident[]> {
  const db = await getDB();
  // IndexedDB stores boolean as 0/1 — we query for false (unresolved)
  const all = await db.getAll('sync_incidents');
  return all.filter(i => !i.resolved);
}

export async function resolveIncident(id: string): Promise<void> {
  const db = await getDB();
  const incident = await db.get('sync_incidents', id);
  if (!incident) return;
  incident.resolved = true;
  await db.put('sync_incidents', incident);
}
