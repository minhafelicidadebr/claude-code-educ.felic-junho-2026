import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { FeatureGate } from './FeatureGate';

const flags = vi.hoisted(() => ({ planEnforcement: false }));
vi.mock('@/lib/saas/flags', () => ({ isSaasFlagOn: (f: 'planEnforcement') => flags[f] === true }));
const sub = vi.hoisted(() => ({ has: false }));
vi.mock('@/hooks/useSubscription', () => ({
  useSubscription: () => ({ hasFeature: () => sub.has, plan: 'free' }),
}));

const ui = () =>
  render(
    <MemoryRouter>
      <FeatureGate feature="white_label"><p>conteúdo</p></FeatureGate>
    </MemoryRouter>,
  );

beforeEach(() => {
  flags.planEnforcement = false;
  sub.has = false;
});

describe('FeatureGate atrás da flag planEnforcement', () => {
  it('flag desligada: mostra o conteúdo mesmo fora do plano (comportamento de hoje)', () => {
    ui();
    expect(screen.getByText('conteúdo')).toBeInTheDocument();
  });

  it('flag ligada e recurso fora do plano: bloqueia e oferece os planos', () => {
    flags.planEnforcement = true;
    ui();
    expect(screen.queryByText('conteúdo')).not.toBeInTheDocument();
    expect(screen.getByText('Recurso não incluído no seu plano')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /ver planos/i })).toBeInTheDocument();
  });

  it('flag ligada e recurso no plano: mostra o conteúdo', () => {
    flags.planEnforcement = true;
    sub.has = true;
    ui();
    expect(screen.getByText('conteúdo')).toBeInTheDocument();
  });
});
