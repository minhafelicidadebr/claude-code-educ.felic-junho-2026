import { describe, expect, it, vi } from 'vitest';
import { reconcileSyntheticIdentity } from './synthetic-identity';

function fakeAdmin(opts: { schoolId?: string | null; profileError?: string; roleError?: string }) {
  const upsert = vi.fn(() => ({ select: () => ({ single: async () => opts.profileError
    ? { data: null, error: { message: opts.profileError } }
    : { data: { school_id: opts.schoolId ?? null }, error: null } }) }));
  const insert = vi.fn(async () => ({ error: opts.roleError ? { message: opts.roleError } : null }));
  const eq = vi.fn(async () => ({ error: null }));
  const from = vi.fn((table: string) => (table === 'profiles' ? { upsert } : { insert, delete: () => ({ eq }) }));
  return { admin: { from } as unknown as Parameters<typeof reconcileSyntheticIdentity>[0], upsert, insert, eq };
}
const identity = { userId: 'u1', email: 'a@teste.exemplo.br', name: 'Teste', schoolId: 'escola-a', role: 'gestor_escolar' as const };

describe('identidade sintética dos testes de isolamento', () => {
  it('atualiza o perfil criado pelo trigger e troca o papel padrão', async () => {
    const fake = fakeAdmin({ schoolId: 'escola-a' });
    await reconcileSyntheticIdentity(fake.admin, identity);
    expect(fake.upsert).toHaveBeenCalledWith(expect.objectContaining({ school_id: 'escola-a' }), { onConflict: 'user_id' });
    expect(fake.eq).toHaveBeenCalledWith('user_id', 'u1');
    expect(fake.insert).toHaveBeenCalledWith({ user_id: 'u1', role: 'gestor_escolar' });
  });

  it('para o teste em vez de seguir com usuário sem escola ou sem papel', async () => {
    await expect(reconcileSyntheticIdentity(fakeAdmin({ schoolId: null }).admin, identity)).rejects.toThrow(/sem a escola/);
    await expect(reconcileSyntheticIdentity(fakeAdmin({ profileError: 'x' }).admin, identity)).rejects.toThrow(/Perfil/);
    await expect(reconcileSyntheticIdentity(fakeAdmin({ schoolId: 'escola-a', roleError: 'x' }).admin, identity)).rejects.toThrow(/Papel/);
  });
});
