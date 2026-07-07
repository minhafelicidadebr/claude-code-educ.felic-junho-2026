/**
 * Cliente Supabase com service_role — usado SOMENTE pelos scripts de
 * seed (ambiente Node/Bun, nunca no bundle do cliente). Bypassa RLS de
 * propósito: o seed precisa inserir em nome de ~480 pessoas diferentes.
 *
 * Chame assertSeedEnvironmentIsSafe() (00-guard.ts) ANTES de importar
 * este módulo — ele não repete a checagem.
 */
import { createClient } from '@supabase/supabase-js';
import type { Database } from '../../src/integrations/supabase/types';

export function createAdminClient() {
  const url = process.env.VITE_SUPABASE_URL!;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
  return createClient<Database>(url, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

export type AdminClient = ReturnType<typeof createAdminClient>;
