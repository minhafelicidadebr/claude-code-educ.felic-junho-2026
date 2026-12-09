import { createClient } from '@supabase/supabase-js';
import type { Database } from './types';
import { resolveSupabaseConfig } from './config';
import { brokeredPreviewStorage } from './previewAuthStorage';

// Validate before creating Auth/Realtime clients or exposing direct function URLs.
const config = resolveSupabaseConfig(import.meta.env);
if ((import.meta.env.DEV || import.meta.env.MODE === 'test') && config.target !== 'local') {
  throw new Error('[supabase/client] Desenvolvimento e testes exigem alvo local.');
}

export const supabase = createClient<Database>(config.url, config.publicKey, {
  auth: {
    storage: brokeredPreviewStorage(),
    persistSession: true,
    autoRefreshToken: true,
  },
});

export function getFunctionsBaseUrl(): string {
  return `${config.url}/functions/v1`;
}
