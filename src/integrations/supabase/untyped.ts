import type { SupabaseClient } from '@supabase/supabase-js';
import { supabase } from './client';

/**
 * Acesso a tabelas e RPCs que ainda não constam em `types.ts`.
 *
 * `types.ts` está defasado em relação às migrations; o lugar certo de cada
 * chamada é o cliente tipado. Ao regenerar os tipos a partir do banco de
 * homologação (`supabase gen types`), migrar as chamadas deste cliente para
 * `supabase` e apagar este arquivo. Ponto único de escape, em vez de
 * casts genéricos do cliente espalhados pelo código.
 *
 * A leitura de `supabase` é feita a cada acesso (Proxy), não capturada no
 * carregamento do módulo: assim os testes que trocam o mock do cliente por
 * teste (getter em `vi.mock`) continuam valendo para este cliente também.
 */
export const untypedDb: SupabaseClient = new Proxy({} as SupabaseClient, {
  get(_target, prop) {
    const client = supabase as unknown as Record<PropertyKey, unknown>;
    const value = client[prop];
    return typeof value === 'function' ? value.bind(client) : value;
  },
});
