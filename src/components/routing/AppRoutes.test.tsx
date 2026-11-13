import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import AppRoutes from './AppRoutes';
import { useSupabaseAuth } from '@/hooks/useAuth';
import { Role } from '@/lib/types';
import { SIDEBAR_ITEMS, hasRole } from '@/lib/rbac';
import { canAccessRoute, canPerformAction, getRouteRoles, type SchoolRoutePath } from '@/config/routePermissions';

vi.mock('@/hooks/useAuth', () => ({ useSupabaseAuth: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: () => ({ insert: () => Promise.resolve({ error: null }) }) } }));
vi.mock('@/components/layout/AppShell', () => ({ AppShell: ({ children }: { children: React.ReactNode }) => <>{children}</> }));
vi.mock('@/components/auth/AccessDenied', () => ({ AccessDenied: () => <div data-testid="denied">Acesso restrito</div> }));
// Only page contents/data dependencies are replaced; the actual route definitions and guards run.
vi.mock('@/lib/lazy-pages', async importOriginal => {
  const pages = await importOriginal<typeof import('@/lib/lazy-pages')>();
  return Object.fromEntries(Object.keys(pages).map(name => [name, () => <div data-testid="page">{name}</div>]));
});

const learners = [Role.ESTUDANTE, Role.LIDER_ESTUDANTIL, Role.PROFESSOR_MENTOR];
const school = [...learners, Role.GESTOR_ESCOLAR, Role.ADMIN_REDE];
const journeys: Array<{ path: string; policy: SchoolRoutePath; page: string; roles: Role[] }> = [
  { path: '/turma', policy: '/turma', page: 'MinhaTurma', roles: school },
  { path: '/diagnosticos', policy: '/diagnosticos', page: 'Diagnosticos', roles: [...school, Role.FAMILIA, Role.FUNCIONARIO] },
  { path: '/diagnosticos/synthetic-instrument', policy: '/diagnosticos', page: 'Diagnosticos', roles: [...school, Role.FAMILIA, Role.FUNCIONARIO] },
  { path: '/ia-mentora', policy: '/ia-mentora', page: 'IAMentora', roles: [...learners, Role.FAMILIA] },
  { path: '/embaixadoria', policy: '/embaixadoria', page: 'Embaixadoria', roles: school },
  { path: '/projetos-ods', policy: '/projetos-ods', page: 'ProjetosODS', roles: school },
  { path: '/familia', policy: '/familia', page: 'EscolaDePais', roles: [Role.FAMILIA, Role.PROFESSOR_MENTOR, Role.GESTOR_ESCOLAR, Role.ADMIN_REDE] },
  { path: '/loop-semanal', policy: '/loop-semanal', page: 'LoopSemanal', roles: learners },
  { path: '/semana-tematica', policy: '/semana-tematica', page: 'SemanaTematica', roles: [Role.PROFESSOR_MENTOR, Role.GESTOR_ESCOLAR, Role.ADMIN_REDE, Role.LIDER_ESTUDANTIL] },
];
const cases = journeys.flatMap(journey => Object.values(Role).map(role => ({ ...journey, role, permitted: journey.roles.includes(role) })));

beforeEach(() => vi.clearAllMocks());
describe('O1 — menu and direct school routes agree for eight profiles', () => {
  it.each(cases)('$path / $role → $permitted', ({ path, policy, page, role, permitted }) => {
    const menuItem = SIDEBAR_ITEMS.find(item => item.to === policy);
    expect(menuItem).toBeDefined();
    expect(hasRole(role, menuItem!.roles)).toBe(permitted);
    expect(canAccessRoute(role, policy)).toBe(permitted);
    vi.mocked(useSupabaseAuth).mockReturnValue({
      user: { id: 'synthetic-user', name: 'Pessoa sintética', email: 'person@example.test', role, schoolId: 'synthetic-school', classId: 'synthetic-class', hasCompletedOnboarding: true },
      session: null, profile: null, stats: null, accessIssue: null, isLoading: false,
      signUp: vi.fn(), signIn: vi.fn(), signOut: vi.fn(), updateProfile: vi.fn(), refreshProfile: vi.fn(),
    });
    render(<MemoryRouter initialEntries={[path]}><AppRoutes /></MemoryRouter>);
    if (permitted) {
      expect(screen.getByTestId('page')).toHaveTextContent(page);
      expect(screen.queryByTestId('denied')).not.toBeInTheDocument();
    } else {
      expect(screen.getByTestId('denied')).toBeInTheDocument();
      expect(screen.queryByTestId('page')).not.toBeInTheDocument();
    }
  });
  it.each(['/unknown', 'constructor', '__proto__', 'toString'])('denies unregistered route/action policy %s', path => {
    expect(getRouteRoles(path)).toEqual([]);
    for (const role of Object.values(Role)) {
      expect(canAccessRoute(role, path)).toBe(false);
      expect(canPerformAction(role, path)).toBe(false);
    }
  });
});
