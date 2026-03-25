import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { QueueItem, DraftItem, SyncMeta, SyncIncident } from '@/types/offline';

interface OfflineDB extends DBSchema {
  queue: {
    key: string;
    value: QueueItem;
    indexes: {
      'by-status': QueueItemStatus;
      'by-entity': string;
      'by-idempotency': string;
    };
  };
  drafts: {
    key: string;
    value: DraftItem;
    indexes: {
      'by-type': string;
      'by-scope': string;
    };
  };
  sync_meta: {
    key: string;
    value: SyncMeta;
  };
  sync_incidents: {
    key: string;
    value: SyncIncident;
    indexes: {
      'by-entity': string;
      'by-resolved': number; // 0 or 1
    };
  };
}

type QueueItemStatus = QueueItem['status'];

const DB_NAME = 'rede-bem-estar-offline';
const DB_VERSION = 1;

let dbPromise: Promise<IDBPDatabase<OfflineDB>> | null = null;

export function getDB(): Promise<IDBPDatabase<OfflineDB>> {
  if (!dbPromise) {
    dbPromise = openDB<OfflineDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        // Queue store
        const queueStore = db.createObjectStore('queue', { keyPath: 'id' });
        queueStore.createIndex('by-status', 'status');
        queueStore.createIndex('by-entity', 'entity_type');
        queueStore.createIndex('by-idempotency', 'idempotency_key');

        // Drafts store
        const draftsStore = db.createObjectStore('drafts', { keyPath: 'id' });
        draftsStore.createIndex('by-type', 'draft_type');
        draftsStore.createIndex('by-scope', 'scope_id');

        // Sync metadata
        db.createObjectStore('sync_meta', { keyPath: 'id' });

        // Sync incidents
        const incidentsStore = db.createObjectStore('sync_incidents', { keyPath: 'id' });
        incidentsStore.createIndex('by-entity', 'entity_type');
        incidentsStore.createIndex('by-resolved', 'resolved');
      },
    });
  }
  return dbPromise;
}
