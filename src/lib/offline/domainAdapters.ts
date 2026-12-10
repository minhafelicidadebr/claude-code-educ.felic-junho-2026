import { supabase } from '@/integrations/supabase/client';
import type { EntityType } from '@/types/offline';
import type { TablesInsert } from '@/integrations/supabase/types';
import { errorMessage } from '@/lib/errors';

type SyncResult = { success: boolean; error?: string };

const adapters: Record<EntityType, (payload: Record<string, unknown>) => Promise<SyncResult>> = {
  checkin: async (payload) => {
    const { error } = await supabase.from('check_ins').insert(payload as TablesInsert<'check_ins'>);
    if (error) return { success: false, error: error.message };
    return { success: true };
  },

  mission: async (payload) => {
    const { error } = await supabase.from('missions_completed').insert(payload as TablesInsert<'missions_completed'>);
    if (error) return { success: false, error: error.message };
    return { success: true };
  },

  diagnostic: async (payload) => {
    const { error } = await supabase.from('diagnostic_results').insert(payload as TablesInsert<'diagnostic_results'>);
    if (error) return { success: false, error: error.message };
    return { success: true };
  },

  evidence_meta: async (payload) => {
    // Evidence metadata inserts — will be expanded with JSON_13
    const { error } = await supabase.from('practice_progress').upsert(payload as TablesInsert<'practice_progress'>);
    if (error) return { success: false, error: error.message };
    return { success: true };
  },

  draft: async () => {
    // Drafts are local-only, never synced to server
    return { success: true };
  },
};

export async function syncItem(entityType: EntityType, payload: Record<string, unknown>): Promise<SyncResult> {
  const adapter = adapters[entityType];
  if (!adapter) return { success: false, error: `No adapter for entity type: ${entityType}` };
  
  try {
    return await adapter(payload);
  } catch (err) {
    return { success: false, error: errorMessage(err, 'Unknown sync error') };
  }
}
