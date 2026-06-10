/**
 * Testes do RBAC — papéis e integridade do mapa de navegação.
 * O sidebar é a superfície de autorização visível: um item com roles
 * errados expõe rota administrativa a estudante (ou esconde feature paga).
 */
import { describe, it, expect } from 'vitest';
import { ROLE_HIERARCHY, hasRole, SIDEBAR_SECTIONS, SIDEBAR_ITEMS, ROLE_LABELS } from '@/lib/rbac';
import { Role } from '@/lib/types';

const ALL_ROLES = Object.values(Role);

describe('hasRole', () => {
  it('ALL_AUTHED permite qualquer papel', () => {
    for (const role of ALL_ROLES) {
      expect(hasRole(role, 'ALL_AUTHED')).toBe(true);
    }
  });

  it('lista explícita permite apenas os papéis listados', () => {
    expect(hasRole(Role.ADMIN_REDE, [Role.ADMIN_REDE])).toBe(true);
    expect(hasRole(Role.ESTUDANTE, [Role.ADMIN_REDE])).toBe(false);
    expect(hasRole(Role.ESTUDANTE, [])).toBe(false);
  });
});

describe('ROLE_HIERARCHY e ROLE_LABELS — completude', () => {
  it('hierarquia contém todos os papéis exatamente uma vez', () => {
    expect(new Set(ROLE_HIERARCHY).size).toBe(ROLE_HIERARCHY.length);
    expect(new Set(ROLE_HIERARCHY)).toEqual(new Set(ALL_ROLES));
  });

  it('todo papel tem label humano não-vazio', () => {
    for (const role of ALL_ROLES) {
      expect(ROLE_LABELS[role], `Papel ${role} sem label`).toBeTruthy();
      expect(ROLE_LABELS[role].length).toBeGreaterThan(3);
    }
  });
});

describe('INTEGRIDADE: mapa de navegação (superfície de autorização)', () => {
  it('rotas únicas no sidebar (sem item duplicado)', () => {
    const routes = SIDEBAR_ITEMS.map((i) => i.to);
    expect(new Set(routes).size, `Rotas duplicadas: ${routes.filter((r, idx) => routes.indexOf(r) !== idx)}`).toBe(routes.length);
  });

  it('todo item tem roles válido: ALL_AUTHED ou lista não-vazia de papéis existentes', () => {
    for (const item of SIDEBAR_ITEMS) {
      if (item.roles === 'ALL_AUTHED') continue;
      expect(item.roles.length, `"${item.label}" com lista de papéis vazia — invisível para todos`).toBeGreaterThan(0);
      for (const role of item.roles) {
        expect(ALL_ROLES, `"${item.label}" referencia papel inexistente "${role}"`).toContain(role);
      }
    }
  });

  it('rotas /admin/* são restritas (nunca ALL_AUTHED, nunca acessíveis a estudante)', () => {
    const adminItems = SIDEBAR_ITEMS.filter((i) => i.to.startsWith('/admin'));
    expect(adminItems.length).toBeGreaterThan(0);
    for (const item of adminItems) {
      expect(item.roles, `"${item.label}" (${item.to}) aberta a todos`).not.toBe('ALL_AUTHED');
      expect(
        (item.roles as Role[]).includes(Role.ESTUDANTE),
        `"${item.label}" (${item.to}) acessível a estudante`,
      ).toBe(false);
      expect((item.roles as Role[]).includes(Role.FAMILIA), `"${item.label}" acessível a família`).toBe(false);
    }
  });

  it('rota NR-1 compliance restrita a papéis ocupacionais (coerente com diagnostic-access)', () => {
    const nr1 = SIDEBAR_ITEMS.find((i) => i.to === '/nr1-compliance');
    expect(nr1).toBeDefined();
    const roles = nr1!.roles as Role[];
    expect(roles).not.toContain(Role.ESTUDANTE);
    expect(roles).not.toContain(Role.FAMILIA);
  });

  it('toda seção tem título e ao menos um item', () => {
    for (const section of SIDEBAR_SECTIONS) {
      expect(section.title.length).toBeGreaterThan(2);
      expect(section.items.length, `Seção "${section.title}" vazia`).toBeGreaterThan(0);
    }
  });

  it('estudante tem acesso ao essencial do loop: dashboard, checkin, missões, diagnósticos', () => {
    const essential = ['/dashboard', '/checkin', '/missoes', '/diagnosticos'];
    for (const route of essential) {
      const item = SIDEBAR_ITEMS.find((i) => i.to === route)!;
      expect(item, `Rota essencial ${route} ausente do sidebar`).toBeDefined();
      const allowed = item.roles === 'ALL_AUTHED' || (item.roles as Role[]).includes(Role.ESTUDANTE);
      expect(allowed, `Estudante sem acesso a ${route} — loop principal quebrado`).toBe(true);
    }
  });
});
