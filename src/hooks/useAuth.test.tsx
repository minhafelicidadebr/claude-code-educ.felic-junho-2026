import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { AuthChangeEvent, Session } from '@supabase/supabase-js';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthProvider, useSupabaseAuth } from './useAuth';
import { Role } from '@/lib/types';

type Result = { data: unknown; error: { code: string } | null };
const db = vi.hoisted(() => ({
  read: vi.fn<(table: string, id: string) => Promise<Result>>(),
  getSession: vi.fn(),
  signOut: vi.fn(),
  write: vi.fn(),
  listener: null as ((event: AuthChangeEvent, session: Session | null) => void) | null,
}));
vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    from: (table: string) => ({
      select: () => ({ eq: (_column: string, id: string) => ({ single: () => db.read(table, id) }) }),
      update: (updates: unknown) => ({ eq: (_column: string, id: string) => db.write(table, id, updates) }),
    }),
    auth: {
      getSession: db.getSession,
      signOut: db.signOut,
      onAuthStateChange: (listener: typeof db.listener) => {
        db.listener = listener;
        return { data: { subscription: { unsubscribe: vi.fn() } } };
      },
    },
  },
}));

const sessionFor = (id: string) => ({ user: { id } } as Session);
const profileFor = (id: string) => ({ user_id: id, name: 'Pessoa sintética', email: 'pessoa@example.test', school_id: `school-${id}`, class_id: `class-${id}`, has_completed_onboarding: true });
let role = 'estudante';
let school: string | undefined;
let latestAuth: ReturnType<typeof useSupabaseAuth>;
function read(table: string, id: string): Result {
  return { data: table === 'profiles' ? { ...profileFor(id), ...(school === undefined ? {} : { school_id: school }) } : table === 'user_roles' ? { role } : null, error: null };
}
function Probe() {
  const auth = useSupabaseAuth();
  latestAuth = auth;
  return <>
    <output data-testid="loading">{String(auth.isLoading)}</output>
    <output data-testid="identity">{auth.user ? `${auth.user.id}:${auth.user.role}:${auth.user.schoolId}` : 'none'}</output>
    <output data-testid="issue">{auth.accessIssue ?? 'none'}</output>
    <button onClick={() => void auth.refreshProfile()}>Recarregar vínculo</button>
    <button onClick={() => void auth.signOut()}>Sair</button>
  </>;
}
function mount() {
  const cache = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const view = render(<QueryClientProvider client={cache}><AuthProvider><Probe /></AuthProvider></QueryClientProvider>);
  return { ...view, cache };
}
async function settled() { await waitFor(() => expect(screen.getByTestId('loading')).toHaveTextContent('false')); }
function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>(done => { resolve = done; });
  return { promise, resolve };
}
beforeEach(() => {
  vi.clearAllMocks();
  sessionStorage.clear();
  role = 'estudante';
  school = undefined;
  db.listener = null;
  db.read.mockImplementation(async (table, id) => read(table, id));
  db.getSession.mockResolvedValue({ data: { session: sessionFor('a') }, error: null });
  db.signOut.mockResolvedValue({ error: null });
});

describe('school access hydration', () => {
  it.each([
    ['admin_rede', Role.ADMIN_REDE], ['gestor_escolar', Role.GESTOR_ESCOLAR], ['professor_mentor', Role.PROFESSOR_MENTOR],
    ['lider_estudantil', Role.LIDER_ESTUDANTIL], ['estudante', Role.ESTUDANTE], ['familia', Role.FAMILIA],
    ['parceiro', Role.PARCEIRO], ['funcionario', Role.FUNCIONARIO],
  ])('uses the confirmed server role %s', async (dbRole, expected) => {
    role = dbRole;
    mount();
    await settled();
    expect(screen.getByTestId('identity')).toHaveTextContent(`a:${expected}:school-a`);
  });
  it.each(['missing', 'unknown', 'profile'])('does not invent a student role for %s data', async kind => {
    db.read.mockImplementation(async (table, id) => {
      if (kind === 'missing' && table === 'user_roles' || kind === 'profile' && table === 'profiles') return { data: null, error: { code: 'PGRST116' } };
      if (kind === 'unknown' && table === 'user_roles') return { data: { role: 'unexpected' }, error: null };
      return read(table, id);
    });
    mount();
    await settled();
    expect(screen.getByTestId('identity')).toHaveTextContent('none');
    expect(screen.getByTestId('issue')).toHaveTextContent('unlinked');
  });
  it('blocks missing school membership and recovers when the school confirms it', async () => {
    school = '';
    mount();
    await settled();
    expect(screen.getByTestId('issue')).toHaveTextContent('unlinked');
    school = 'school-confirmed';
    fireEvent.click(screen.getByText('Recarregar vínculo'));
    await settled();
    expect(screen.getByTestId('identity')).toHaveTextContent('school-confirmed');
  });
  it('shows a recoverable error on role query failure, including ambiguous roles', async () => {
    db.read.mockResolvedValue({ data: null, error: { code: 'network-error' } });
    mount();
    await settled();
    expect(screen.getByTestId('issue')).toHaveTextContent('error');
    db.read.mockImplementation(async (table, id) => read(table, id));
    fireEvent.click(screen.getByText('Recarregar vínculo'));
    await settled();
    expect(screen.getByTestId('identity')).toHaveTextContent('a:ESTUDANTE');
  });
  it('ignores demo role elevation by an ordinary user even in DEV', async () => {
    mount();
    await settled();
    sessionStorage.setItem('demoActiveRole', 'admin_rede');
    fireEvent.click(screen.getByText('Recarregar vínculo'));
    await settled();
    expect(screen.getByTestId('identity')).toHaveTextContent('a:ESTUDANTE');
  });
  it('clears the previous school cache when switching accounts', async () => {
    const { cache } = mount();
    await settled();
    cache.setQueryData(['school-private'], { school: 'a' });
    act(() => db.listener?.('SIGNED_IN', sessionFor('b')));
    expect(screen.getByTestId('identity')).toHaveTextContent('none');
    expect(cache.getQueryData(['school-private'])).toBeUndefined();
    await settled();
    expect(screen.getByTestId('identity')).toHaveTextContent('b:ESTUDANTE:school-b');
  });
  it('does not restore identity from a late query after session expiry', async () => {
    const pending = deferred<Result>();
    db.read.mockImplementation((table, id) => table === 'profiles' ? pending.promise : Promise.resolve(read(table, id)));
    mount();
    await waitFor(() => expect(db.read).toHaveBeenCalled());
    act(() => db.listener?.('SIGNED_OUT', null));
    await act(async () => pending.resolve({ data: profileFor('a'), error: null }));
    await settled();
    expect(screen.getByTestId('identity')).toHaveTextContent('none');
  });
  it('does not restore account A after account B has loaded', async () => {
    const pending = deferred<Result>();
    db.read.mockImplementation((table, id) => id === 'a' && table === 'profiles' ? pending.promise : Promise.resolve(read(table, id)));
    mount();
    await waitFor(() => expect(db.read).toHaveBeenCalled());
    act(() => db.listener?.('SIGNED_IN', sessionFor('b')));
    await settled();
    await act(async () => pending.resolve({ data: profileFor('a'), error: null }));
    expect(screen.getByTestId('identity')).toHaveTextContent('b:ESTUDANTE:school-b');
  });
  it('ignores a stale initial getSession after a newer auth event', async () => {
    const pending = deferred<{ data: { session: Session }; error: null }>();
    db.getSession.mockReturnValue(pending.promise);
    mount();
    act(() => db.listener?.('SIGNED_IN', sessionFor('b')));
    await settled();
    await act(async () => pending.resolve({ data: { session: sessionFor('a') }, error: null }));
    expect(screen.getByTestId('identity')).toHaveTextContent('b:ESTUDANTE');
  });
  it('recovers a failed session read without redirect loops', async () => {
    db.getSession.mockRejectedValueOnce(new Error('synthetic-offline'));
    mount();
    await settled();
    expect(screen.getByTestId('issue')).toHaveTextContent('error');
    fireEvent.click(screen.getByText('Recarregar vínculo'));
    await settled();
    expect(screen.getByTestId('identity')).toHaveTextContent('a:ESTUDANTE');
  });
  it('clears identity immediately on local signout', async () => {
    const { cache } = mount();
    await settled();
    cache.setQueryData(['private'], 'school-a');
    fireEvent.click(screen.getByText('Sair'));
    expect(screen.getByTestId('identity')).toHaveTextContent('none');
    expect(cache.getQueryData(['private'])).toBeUndefined();
    expect(db.signOut).toHaveBeenCalledWith({ scope: 'local' });
  });
  it('ignores a late session recovery response after signing out', async () => {
    db.getSession.mockRejectedValueOnce(new Error('synthetic-offline'));
    mount();
    await settled();
    const pending = deferred<{ data: { session: Session }; error: null }>();
    db.getSession.mockReturnValueOnce(pending.promise);
    fireEvent.click(screen.getByText('Recarregar vínculo'));
    fireEvent.click(screen.getByText('Sair'));
    await act(async () => pending.resolve({ data: { session: sessionFor('a') }, error: null }));
    expect(screen.getByTestId('identity')).toHaveTextContent('none');
    expect(screen.getByTestId('loading')).toHaveTextContent('false');
  });
  it('a stale refresh cannot cancel the new account hydration or write its old profile', async () => {
    mount();
    await settled();
    const previousAuth = latestAuth;
    const pending = deferred<Result>();
    db.read.mockImplementation((table, id) => id === 'b' && table === 'profiles' ? pending.promise : Promise.resolve(read(table, id)));
    act(() => db.listener?.('SIGNED_IN', sessionFor('b')));
    await waitFor(() => expect(db.read).toHaveBeenCalledWith('profiles', 'b'));
    await act(async () => { await previousAuth.refreshProfile(); });
    await act(async () => pending.resolve({ data: profileFor('b'), error: null }));
    await settled();
    expect(screen.getByTestId('identity')).toHaveTextContent('b:ESTUDANTE');
    const result = await previousAuth.updateProfile({ name: 'synthetic-stale-update' });
    expect(result.error).toBeInstanceOf(Error);
    expect(db.write).not.toHaveBeenCalled();
  });
});
