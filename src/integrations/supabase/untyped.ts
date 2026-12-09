import type { SupabaseClient } from '@supabase/supabase-js';
import { supabase } from './client';

/**
 * Acesso a tabelas e RPCs que ainda não constam em `types.ts`.
 *
 * `types.ts` está defasado em relação às migrations; o lugar certo de cada
 * chamada é o cliente tipado. Ao regenerar os tipos a partir do banco de
 * homologação (`supabase gen types`), migrar as chamadas deste cliente para
 * `supabase` e apagar este arquivo. Ponto único de escape, em vez de
 * `supabase as any` espalhado pelo código.
 */
export const untypedDb: SupabaseClient = supabase as unknown as SupabaseClient;
