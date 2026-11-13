import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import type { Session } from '@supabase/supabase-js';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import AcceptInvite from './AcceptInvite';
import { useSupabaseAuth } from '@/hooks/useAuth';

const { rpc } = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc } }));
vi.mock('@/hooks/useAuth', () => ({ useSupabaseAuth: vi.fn() }));
const refresh = vi.fn();
const signIn = vi.fn();
const signUp = vi.fn();
const authState = (session: Session | null) => ({
  user: null, session, isLoading: false, accessIssue: 'unlinked' as const, profile: null, stats: null,
  refreshProfile: refresh, signIn, signUp, signOut: vi.fn().mockResolvedValue(undefined), updateProfile: vi.fn(),
});
const sessionFor = (id: string) => ({ user: { id } } as Session);
const tree = () => <MemoryRouter initialEntries={['/convite/synthetic-token']}><Routes>
  <Route path="/convite/:token" element={<AcceptInvite />} />
  <Route path="/dashboard" element={<h1>Painel autorizado pelo guard</h1>} />
</Routes></MemoryRouter>;
const mount = () => render(tree());
const ready = () => screen.findByRole('button', { name: 'Aceitar convite' });
beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(useSupabaseAuth).mockReturnValue(authState(sessionFor('a')));
  refresh.mockResolvedValue(undefined);
  signIn.mockResolvedValue({ error: null });
  signUp.mockResolvedValue({ error: null });
  rpc.mockImplementation(async (name: string) => ({ data: name === 'get_invite_school_name' ? 'Escola sintética A' : { success: true }, error: null }));
});

describe('O1 — invitation entry using an authenticated session', () => {
  it('keeps lookup loading distinct from an invalid invitation', async () => {
    let complete!: (result: { data: string; error: null }) => void;
    rpc.mockReturnValueOnce(new Promise(done => { complete = done; }));
    mount();
    expect(screen.getByRole('status')).toHaveTextContent('Conferindo');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    await act(async () => complete({ data: 'Escola sintética A', error: null }));
    await ready();
  });
  it('accepts with session and no existing school profile, awaiting server and hydration before navigation', async () => {
    let finishRefresh!: () => void;
    refresh.mockReturnValueOnce(new Promise<void>(done => { finishRefresh = done; }));
    mount();
    fireEvent.click(await ready());
    await waitFor(() => expect(refresh).toHaveBeenCalledOnce());
    expect(rpc).toHaveBeenCalledWith('redeem_invite_token', { p_token: 'synthetic-token' });
    expect(screen.queryByText('Painel autorizado pelo guard')).not.toBeInTheDocument();
    await act(async () => finishRefresh());
    expect(await screen.findByText('Painel autorizado pelo guard')).toBeInTheDocument();
  });
  it('does not send role, school or user-controlled privilege fields', async () => {
    mount();
    fireEvent.click(await ready());
    await screen.findByText('Painel autorizado pelo guard');
    expect(rpc.mock.calls.find(([name]) => name === 'redeem_invite_token')?.[1]).toEqual({ p_token: 'synthetic-token' });
  });
  it('shows invalid or expired invitations without attempting a write', async () => {
    rpc.mockResolvedValueOnce({ data: null, error: null });
    mount();
    expect(await screen.findByRole('alert')).toHaveTextContent('Convite inválido ou expirado');
    expect(rpc).toHaveBeenCalledOnce();
  });
  it('recovers a lookup failure using a labeled retry', async () => {
    rpc.mockRejectedValueOnce(new Error('synthetic-offline'));
    mount();
    fireEvent.click(await screen.findByRole('button', { name: 'Tentar novamente' }));
    await ready();
    expect(rpc).toHaveBeenCalledTimes(2);
  });
  it.each([
    { data: { success: false, error: 'synthetic-denied' }, error: null },
    { data: null, error: { message: 'synthetic-server-error' } },
    { data: { success: 'true' }, error: null },
  ])('never navigates or claims success for a refused/invalid result %#', async result => {
    rpc.mockImplementation(async (name: string) => name === 'get_invite_school_name' ? { data: 'Escola sintética A', error: null } : result);
    mount();
    fireEvent.click(await ready());
    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível aceitar');
    expect(refresh).not.toHaveBeenCalled();
    expect(screen.queryByText('Painel autorizado pelo guard')).not.toBeInTheDocument();
  });
  it('prevents duplicate submits while a redemption is pending', async () => {
    rpc.mockImplementation((name: string) => name === 'get_invite_school_name' ? Promise.resolve({ data: 'Escola sintética A', error: null }) : new Promise(() => {}));
    mount();
    const button = await ready();
    fireEvent.click(button);
    fireEvent.click(button);
    expect(rpc.mock.calls.filter(([name]) => name === 'redeem_invite_token')).toHaveLength(1);
  });
  it('ignores an old redemption response after switching accounts', async () => {
    let complete!: (result: { data: { success: boolean }; error: null }) => void;
    rpc.mockImplementation((name: string) => name === 'get_invite_school_name' ? Promise.resolve({ data: 'Escola sintética A', error: null }) : new Promise(done => { complete = done; }));
    const view = mount();
    fireEvent.click(await ready());
    vi.mocked(useSupabaseAuth).mockReturnValue(authState(sessionFor('b')));
    view.rerender(tree());
    await act(async () => complete({ data: { success: true }, error: null }));
    expect(refresh).not.toHaveBeenCalled();
    expect(screen.queryByText('Painel autorizado pelo guard')).not.toBeInTheDocument();
  });
  it('offers labeled login fields and never redeems without a session', async () => {
    vi.mocked(useSupabaseAuth).mockReturnValue(authState(null));
    mount();
    const keyboard = userEvent.setup();
    await keyboard.click(await screen.findByRole('button', { name: 'Já tenho conta' }));
    await keyboard.type(screen.getByLabelText('Email'), 'pessoa@example.test');
    await keyboard.type(screen.getByLabelText('Senha'), 'synthetic-password');
    await keyboard.click(screen.getByRole('button', { name: 'Entrar' }));
    expect(signIn).toHaveBeenCalledWith('pessoa@example.test', 'synthetic-password');
    expect(rpc.mock.calls.filter(([name]) => name === 'redeem_invite_token')).toHaveLength(0);
  });
});
