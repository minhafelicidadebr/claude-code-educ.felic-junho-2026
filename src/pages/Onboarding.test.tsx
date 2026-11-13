import { fireEvent, render, screen, waitFor, act } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import Onboarding from './Onboarding';
import { AVATARS } from '@/lib/store-data';
import { Role } from '@/lib/types';

const { updateProfile } = vi.hoisted(() => ({ updateProfile: vi.fn() }));
vi.mock('@/hooks/useAuth', () => ({ useSupabaseAuth: () => ({
  user: { id: 'synthetic-partner', name: 'Pessoa sintética', role: Role.PARCEIRO }, updateProfile,
}) }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: {
  from: () => ({ select: () => ({ order: () => Promise.resolve({ data: [] }) }) }),
} }));
// This suite tests saving, not the independent consent/eligibility contract.
vi.mock('@/components/onboarding/ConsentStep', () => ({
  ConsentStep: () => <p>Consentimento simulado no teste de salvamento</p>,
  isConsentValid: () => true, isMinorAgeBand: () => false,
}));
async function reachSave() {
  render(<MemoryRouter initialEntries={['/onboarding']}><Routes>
    <Route path="/onboarding" element={<Onboarding />} />
    <Route path="/dashboard" element={<h1>Painel após salvar</h1>} />
  </Routes></MemoryRouter>);
  fireEvent.click(screen.getByRole('button', { name: 'Continuar' }));
  await screen.findByText('Consentimento simulado no teste de salvamento');
  fireEvent.click(screen.getByRole('button', { name: 'Continuar' }));
  await waitFor(() => expect(screen.queryByText('Consentimento simulado no teste de salvamento')).not.toBeInTheDocument());
  fireEvent.click(screen.getByRole('button', { name: 'Continuar' }));
  const avatar = AVATARS.find(item => item.rarity === 'COMMON')!;
  fireEvent.click(await screen.findByRole('button', { name: avatar.name }));
  fireEvent.click(screen.getByRole('button', { name: 'Continuar' }));
  return screen.findByRole('button', { name: 'Começar Jornada!' });
}
beforeEach(() => { vi.clearAllMocks(); });
describe('onboarding save confirmation', () => {
  it('keeps choices and permits retry after a returned persistence error', async () => {
    updateProfile.mockResolvedValueOnce({ error: new Error('synthetic-save-error') }).mockResolvedValueOnce({ error: null });
    fireEvent.click(await reachSave());
    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível salvar');
    expect(screen.queryByText('Painel após salvar')).not.toBeInTheDocument();
    expect(screen.queryByText(/100 XP/)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Começar Jornada!' }));
    expect(await screen.findByText('Painel após salvar')).toBeInTheDocument();
    expect(updateProfile.mock.calls[1][0]).toMatchObject({
      avatar_id: updateProfile.mock.calls[0][0].avatar_id,
      bio: updateProfile.mock.calls[0][0].bio,
      has_completed_onboarding: true,
    });
  });
  it('waits for persistence before navigating', async () => {
    let finish!: (value: { error: null }) => void;
    updateProfile.mockReturnValueOnce(new Promise(done => { finish = done; }));
    fireEvent.click(await reachSave());
    expect(screen.getByRole('button', { name: 'Salvando...' })).toBeDisabled();
    expect(screen.queryByText('Painel após salvar')).not.toBeInTheDocument();
    await act(async () => finish({ error: null }));
    expect(await screen.findByText('Painel após salvar')).toBeInTheDocument();
  });
});
