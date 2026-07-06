import { test, expect } from "@playwright/test";
import { E2E_ALLOW_WRITES, SKIP_WRITES_REASON } from "./support/env";
import { loginAsSeedUser, uniqueTestEmail } from "./support/auth";

/**
 * Fluxo 05 — Convite de membro (Bloco A Fase 3).
 * Gera um convite real (RPC de gestão de assentos) para o usuário
 * seed com role gestor_escolar/admin_rede — requer E2E_ALLOW_WRITES=true
 * contra staging.
 */
test.skip(!E2E_ALLOW_WRITES, SKIP_WRITES_REASON);

test.describe("Convite de membro — /gestor/convites", () => {
  test("gera convite por e-mail e ele aparece no histórico como pendente", async ({ page }) => {
    await loginAsSeedUser(page);
    await page.goto("/gestor/convites");

    const inviteEmail = uniqueTestEmail("convite");

    await page.getByLabel(/E-mails/i).fill(inviteEmail);
    await page.getByRole("combobox").click();
    await page.getByRole("option", { name: "Professor Mentor" }).click();

    await page.getByRole("button", { name: /Gerar convites/i }).click();

    // Histórico: a linha com o e-mail gerado deve aparecer como pendente.
    const row = page.getByRole("row", { name: new RegExp(inviteEmail, "i") });
    await expect(row).toBeVisible({ timeout: 10_000 });
    await expect(row.getByText(/pendente/i)).toBeVisible();
  });
});
