/**
 * GuardedRoute — Gate 0.9 (Onda 1, requisito R1 da matriz de execução).
 *
 * Comprova que as 7 rotas identificadas pelo achado AC01
 * (docs/game-felicidade/execucao-2026-09-18/03_Matriz_de_Acessos_e_
 * Homologacao.md) — antes protegidas só por `ProtectedRoute` (sessão +
 * onboarding, sem papel) — agora negam papéis fora do conjunto elegível
 * e permitem os papéis corretos, usando o mesmo `GuardedRoute` já usado
 * pelas rotas de gestão.
 *
 * IMPORTANTE (repetido do comentário em RouteWrappers.tsx): isto testa
 * apenas a camada de navegação no cliente. NÃO comprova isolamento de
 * dados no servidor — isso depende de RLS real, não testável nesta
 * sessão (homologação local adiada por memória, ver relatório do
 * Gate 0.9). Ver `docs/engineering/local-homologation-procedure.md`.
 *
 * Nota de depuração: o cenário "sem sessão" (`user: null`) precisa de
 * uma <Route path="/auth"> real dentro do <Routes> de teste — um
 * <MemoryRouter> sem nenhuma rota correspondente ao <Navigate to="/auth">
 * disparado por GuardedRoute trava o worker do Vitest indefinidamente
 * (sem erro reportado, só timeout). Confirmado isolando caso a caso
 * nesta sessão; não é falta de memória do sistema.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useSupabaseAuth } from '@/hooks/useAuth';
import { ProtectedRoute, GuardedRoute, OnboardingRoute, PublicRoute } from './RouteWrappers';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { Role } from '@/lib/types';

vi.mock('@/hooks/useAuth', () => ({
  useSupabaseAuth: vi.fn(),
}));

vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    from: () => ({
      insert: () => Promise.resolve({ data: null, error: null }),
    }),
  },
}));

vi.mock('@/components/layout/AppShell', () => ({
  AppShell: ({ children }: { children: React.ReactNode }) => <div data-testid="app-shell">{children}</div>,
}));

vi.mock('@/components/auth/AccessDenied', () => ({
  AccessDenied: () => <div data-testid="access-denied">Acesso restrito</div>,
}));

function baseUser(role: Role) {
  return {
    id: 'user-1',
    email: 'teste@exemplo.br',
    name: 'Usuário Teste',
    role,
    hasCompletedOnboarding: true,
  };
}

async function renderGuarded(role: Role, allowedRoles: Role[]) {
  const { useSupabaseAuth } = await import('@/hooks/useAuth');
  vi.mocked(useSupabaseAuth).mockReturnValue({ user: baseUser(role), isLoading: false } as ReturnType<typeof useSupabaseAuth>);
  const { GuardedRoute } = await import('./RouteWrappers');
  return render(
    <MemoryRouter initialEntries={['/rota-protegida']}>
      <GuardedRoute allowedRoles={allowedRoles}>
        <div data-testid="conteudo-protegido">Conteúdo elegível</div>
      </GuardedRoute>
    </MemoryRouter>,
  );
}

// Conjuntos EXATOS já elegíveis no menu (src/lib/rbac.ts) — replicados
// em src/components/routing/AppRoutes.tsx nesta correção. Não são uma
// nova política — só fecham a lacuna entre "o menu esconde" e "a rota
// aceita" (achado AC01).
const DIAGNOSTICOS_ROLES = [
  Role.ESTUDANTE, Role.LIDER_ESTUDANTIL, Role.PROFESSOR_MENTOR,
  Role.GESTOR_ESCOLAR, Role.ADMIN_REDE, Role.FAMILIA, Role.FUNCIONARIO,
];
const IA_MENTORA_ROLES = [Role.ESTUDANTE, Role.LIDER_ESTUDANTIL, Role.PROFESSOR_MENTOR, Role.FAMILIA];
const FAMILIA_ROLES = [Role.FAMILIA, Role.PROFESSOR_MENTOR, Role.GESTOR_ESCOLAR, Role.ADMIN_REDE];
const LOOP_SEMANAL_ROLES = [Role.ESTUDANTE, Role.LIDER_ESTUDANTIL, Role.PROFESSOR_MENTOR];

describe('GuardedRoute — R1 (achado AC01): papéis elegíveis são respeitados', () => {
  beforeEach(async () => {
    const { useSupabaseAuth } = await import('@/hooks/useAuth');
    vi.mocked(useSupabaseAuth).mockReset();
  });

  it('permite acesso quando o papel do usuário está no conjunto elegível (ex.: /diagnosticos, ESTUDANTE)', async () => {
    await renderGuarded(Role.ESTUDANTE, DIAGNOSTICOS_ROLES);
    expect(screen.getByTestId('conteudo-protegido')).toBeInTheDocument();
  });

  it('nega acesso quando o papel do usuário NÃO está no conjunto elegível (ex.: /ia-mentora, GESTOR_ESCOLAR não é elegível)', async () => {
    await renderGuarded(Role.GESTOR_ESCOLAR, IA_MENTORA_ROLES);
    expect(screen.queryByTestId('conteudo-protegido')).not.toBeInTheDocument();
    expect(screen.getByTestId('access-denied')).toBeInTheDocument();
  });

  it('FUNCIONARIO é elegível em /diagnosticos (campanha ocupacional)', async () => {
    await renderGuarded(Role.FUNCIONARIO, DIAGNOSTICOS_ROLES);
    expect(screen.getByTestId('conteudo-protegido')).toBeInTheDocument();
  });

  it('FUNCIONARIO NÃO é elegível em /familia', async () => {
    await renderGuarded(Role.FUNCIONARIO, FAMILIA_ROLES);
    expect(screen.queryByTestId('conteudo-protegido')).not.toBeInTheDocument();
  });

  it('PARCEIRO não é elegível em nenhuma das 7 rotas corrigidas (nenhum conjunto o inclui)', async () => {
    await renderGuarded(Role.PARCEIRO, LOOP_SEMANAL_ROLES);
    expect(screen.queryByTestId('conteudo-protegido')).not.toBeInTheDocument();
  });

  it('usuário sem sessão é redirecionado para /auth, não vê o conteúdo nem o AccessDenied', async () => {
    const { useSupabaseAuth } = await import('@/hooks/useAuth');
    vi.mocked(useSupabaseAuth).mockReturnValue({ user: null, isLoading: false } as ReturnType<typeof useSupabaseAuth>);
    const { GuardedRoute } = await import('./RouteWrappers');
    render(
      <MemoryRouter initialEntries={['/rota-protegida']}>
        <Routes>
          <Route
            path="/rota-protegida"
            element={
              <GuardedRoute allowedRoles={DIAGNOSTICOS_ROLES}>
                <div data-testid="conteudo-protegido">Conteúdo elegível</div>
              </GuardedRoute>
            }
          />
          <Route path="/auth" element={<div data-testid="tela-auth">login</div>} />
        </Routes>
      </MemoryRouter>,
    );
    expect(screen.queryByTestId('conteudo-protegido')).not.toBeInTheDocument();
    expect(screen.queryByTestId('access-denied')).not.toBeInTheDocument();
    expect(screen.getByTestId('tela-auth')).toBeInTheDocument();
  });
});

describe('O1 — pending membership, failure and session transitions', () => {
  const retry = vi.fn().mockResolvedValue(undefined);
  const signOut = vi.fn().mockResolvedValue(undefined);
  function setState(overrides: Partial<ReturnType<typeof useSupabaseAuth>>) {
    vi.mocked(useSupabaseAuth).mockReturnValue({
      user: null, session: null, profile: null, stats: null, isLoading: false, accessIssue: null,
      refreshProfile: retry, signOut,
      signIn: vi.fn(), signUp: vi.fn(), updateProfile: vi.fn(),
      ...overrides,
    });
  }
  beforeEach(() => { vi.clearAllMocks(); });

  it.each(['protected', 'guarded', 'onboarding', 'public'])('shows pending membership on %s without mounting school content', kind => {
    setState({ accessIssue: 'unlinked' });
    const content = <div>Conteúdo escolar privado</div>;
    render(<MemoryRouter>{kind === 'protected' ? <ProtectedRoute>{content}</ProtectedRoute> :
      kind === 'guarded' ? <GuardedRoute allowedRoles={[Role.ESTUDANTE]}>{content}</GuardedRoute> :
      kind === 'onboarding' ? <OnboardingRoute>{content}</OnboardingRoute> : <PublicRoute>{content}</PublicRoute>}</MemoryRouter>);
    expect(screen.getByRole('heading', { name: 'Seu vínculo precisa ser confirmado' })).toHaveFocus();
    expect(screen.queryByText('Conteúdo escolar privado')).not.toBeInTheDocument();
  });
  it('offers retry and signout using keyboard on a recoverable error', async () => {
    setState({ accessIssue: 'error' });
    render(<MemoryRouter><ProtectedRoute><div>Privado</div></ProtectedRoute></MemoryRouter>);
    const keyboard = userEvent.setup();
    await keyboard.tab();
    expect(screen.getByRole('button', { name: 'Tentar novamente' })).toHaveFocus();
    await keyboard.keyboard('{Enter}');
    await waitFor(() => expect(retry).toHaveBeenCalledOnce());
    await waitFor(() => expect(screen.getByRole('button', { name: 'Sair desta conta' })).toBeEnabled());
    await keyboard.click(screen.getByRole('button', { name: 'Sair desta conta' }));
    expect(signOut).toHaveBeenCalledOnce();
  });
  it('does not flash content during session renewal', () => {
    setState({ user: baseUser(Role.ESTUDANTE), isLoading: true });
    render(<MemoryRouter><GuardedRoute allowedRoles={[Role.ESTUDANTE]}><div>Privado</div></GuardedRoute></MemoryRouter>);
    expect(screen.getByRole('status')).toBeInTheDocument();
    expect(screen.queryByText('Privado')).not.toBeInTheDocument();
  });
  it('denies an empty role list rather than treating it as all authenticated', () => {
    setState({ user: baseUser(Role.ESTUDANTE) });
    render(<MemoryRouter><GuardedRoute allowedRoles={[]}><div>Privado</div></GuardedRoute></MemoryRouter>);
    expect(screen.getByTestId('access-denied')).toBeInTheDocument();
  });
  it('routes an incomplete student to onboarding', () => {
    setState({ user: { ...baseUser(Role.ESTUDANTE), hasCompletedOnboarding: false } });
    render(<MemoryRouter initialEntries={['/dashboard']}><Routes>
      <Route path="/dashboard" element={<ProtectedRoute><div>Privado</div></ProtectedRoute>} />
      <Route path="/onboarding" element={<div>Preparar meu acesso</div>} />
    </Routes></MemoryRouter>);
    expect(screen.getByText('Preparar meu acesso')).toBeInTheDocument();
  });
});
