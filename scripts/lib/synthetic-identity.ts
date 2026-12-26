/**
 * Ajusta perfil e papel de um usuário SINTÉTICO recém-criado pela Admin API.
 *
 * O trigger `handle_new_user` já cria o perfil (sem escola) e o papel
 * `estudante` assim que o usuário nasce. Um `insert` depois disso viola o
 * UNIQUE de `profiles.user_id`; se o erro for ignorado, o usuário de teste
 * fica SEM escola e um teste de isolamento passa sem provar nada.
 *
 * Por isso: upsert por `user_id`, papel substituído, e qualquer erro lança.
 */
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '../../src/integrations/supabase/types';

type AppRole = Database['public']['Enums']['app_role'];

export interface SyntheticIdentity {
  userId: string;
  email: string;
  name: string;
  schoolId: string | null;
  /** Ausente = nenhum papel (remove o `estudante` criado pelo trigger). */
  role?: AppRole;
}

export async function reconcileSyntheticIdentity(
  admin: Pick<SupabaseClient<Database>, 'from'>,
  identity: SyntheticIdentity,
): Promise<void> {
  const { userId, email, name, schoolId, role } = identity;

  const { data: profile, error: profileError } = await admin
    .from('profiles')
    .upsert({ user_id: userId, email, name, school_id: schoolId }, { onConflict: 'user_id' })
    .select('school_id')
    .single();
  if (profileError) throw new Error(`Perfil sintético não gravado: ${profileError.message}`);
  if (profile.school_id !== schoolId) throw new Error('Perfil sintético gravado sem a escola esperada.');

  const { error: cleanupError } = await admin.from('user_roles').delete().eq('user_id', userId);
  if (cleanupError) throw new Error(`Papel padrão não removido: ${cleanupError.message}`);
  if (!role) return;

  const { error: roleError } = await admin.from('user_roles').insert({ user_id: userId, role });
  if (roleError) throw new Error(`Papel sintético não gravado: ${roleError.message}`);
}
