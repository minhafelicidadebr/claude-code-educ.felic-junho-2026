/**
 * rbac.ts controla o que cada papel vê no menu — é código de controle
 * de acesso client-side (defesa em profundidade; RLS no Supabase é a
 * fonte de verdade). Um typo aqui vaza item de menu para papel errado.
 */
import { describe, expect, it } from "vitest";
import { hasRole, ROLE_LABELS, SIDEBAR_ITEMS } from "./rbac";
import { Role } from "./types";

describe("hasRole", () => {
  it("'ALL_AUTHED' libera qualquer papel autenticado", () => {
    for (const role of Object.values(Role)) {
      expect(hasRole(role, "ALL_AUTHED")).toBe(true);
    }
  });

  it("lista explícita libera apenas os papéis nela contidos", () => {
    expect(hasRole(Role.ESTUDANTE, [Role.ESTUDANTE, Role.PROFESSOR_MENTOR])).toBe(true);
    expect(hasRole(Role.FAMILIA, [Role.ESTUDANTE, Role.PROFESSOR_MENTOR])).toBe(false);
  });

  it("lista vazia nunca libera ninguém", () => {
    for (const role of Object.values(Role)) {
      expect(hasRole(role, [])).toBe(false);
    }
  });
});

describe("SIDEBAR_ITEMS — integridade de configuração", () => {
  it("todo item usa 'ALL_AUTHED' ou apenas valores válidos do enum Role", () => {
    const validRoles = new Set(Object.values(Role));
    for (const item of SIDEBAR_ITEMS) {
      if (item.roles === "ALL_AUTHED") continue;
      for (const role of item.roles) {
        expect(validRoles.has(role)).toBe(true);
      }
    }
  });

  it("nenhum item tem lista de papéis vazia (item inacessível por engano)", () => {
    for (const item of SIDEBAR_ITEMS) {
      if (item.roles === "ALL_AUTHED") continue;
      expect(item.roles.length).toBeGreaterThan(0);
    }
  });

  it("rotas administrativas (/admin/*) nunca incluem ESTUDANTE ou FAMILIA", () => {
    const adminItems = SIDEBAR_ITEMS.filter((i) => i.to.startsWith("/admin/"));
    expect(adminItems.length).toBeGreaterThan(0);
    for (const item of adminItems) {
      if (item.roles === "ALL_AUTHED") continue;
      expect(item.roles).not.toContain(Role.ESTUDANTE);
      expect(item.roles).not.toContain(Role.FAMILIA);
    }
  });
});

describe("ROLE_LABELS", () => {
  it("tem um rótulo em PT-BR para cada valor do enum Role", () => {
    for (const role of Object.values(Role)) {
      expect(ROLE_LABELS[role]).toBeTruthy();
      expect(typeof ROLE_LABELS[role]).toBe("string");
    }
  });
});
