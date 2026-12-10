// Offline-first type definitions for durable queue and sync engine

export type EntityType = 'checkin' | 'mission' | 'diagnostic' | 'evidence_meta' | 'draft';
export type QueueItemStatus = 'pending' | 'syncing' | 'failed' | 'synced' | 'conflict';

export interface QueueItem {
  id: string;
  entity_type: EntityType;
  operation: 'insert' | 'update' | 'upsert';
  payload: Record<string, unknown>;
  idempotency_key: string;
  status: QueueItemStatus;
  retry_count: number;
  max_retries: number;
  last_error: string | null;
  created_at: number;
  updated_at: number;
}

export interface DraftItem {
  id: string;
  draft_type: 'ia_mentora' | 'evidence_notes' | 'reflection' | 'checkin_note';
  scope_type: string;
  scope_id: string;
  payload: Record<string, unknown>;
  updated_at: number;
}

export interface SyncMeta {
  id: string;
  entity_type: EntityType;
  last_synced_at: number;
  items_synced: number;
  items_failed: number;
}

export interface SyncIncident {
  id: string;
  entity_type: EntityType;
  queue_item_id: string;
  error_message: string;
  error_code?: string;
  occurred_at: number;
  resolved: boolean;
}

export interface SyncStats {
  pending: number;
  syncing: number;
  failed: number;
  total: number;
  lastSyncAt: number | null;
  incidents: SyncIncident[];
}
