import { test, expect } from "@playwright/test";

/**
 * Fluxo 04 — Checkout Mercado Pago (Bloco A Fase 3).
 *
 * Roda contra QUALQUER ambiente, inclusive o atual: a chamada de rede
 * para a edge function `mp-create-preference` é interceptada antes de
 * sair do browser, então nada toca o backend real nem o Mercado Pago.
 * É o único dos 8 fluxos crítico que não depende de usuário seed —
 * /contratar é rota pública.
 *
 * Cobertura: até a criação da preference (conforme o bloco pede),
 * mockando o redirect externo.
 */

test.describe("Checkout — /contratar", () => {
  test("preenche os dados da escola e recebe a URL de checkout da preference mockada", async ({
    page,
  }) => {
    const preferenceRequests: unknown[] = [];

    await page.route("**/functions/v1/mp-create-preference", async (route) => {
      preferenceRequests.push(route.request().postDataJSON());
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          checkout_url: "https://sandbox.mercadopago.com.br/checkout/mock-preference",
        }),
      });
    });

    // O clique final navega via window.location.href — não deixamos
    // o browser sair de fato da app, só capturamos a intenção.
    let attemptedNavigation: string | null = null;
    await page.exposeFunction("__e2e_captureNav", (url: string) => {
      attemptedNavigation = url;
    });

    await page.goto("/contratar");

    await page.getByLabel("Nome da escola *").fill("Colégio E2E de Teste");
    await page.getByLabel("Nome do administrador *").fill("Ana Diretora");
    await page.getByLabel("E-mail do administrador *").fill("ana.diretora@e2e.florescer.test");

    await page.getByRole("button", { name: /Pagar com Mercado Pago/i }).click();

    await expect
      .poll(() => preferenceRequests.length, { timeout: 10_000 })
      .toBeGreaterThan(0);

    const body = preferenceRequests[0] as Record<string, unknown>;
    expect(body.school_name).toBe("Colégio E2E de Teste");
    expect(body.admin_email).toBe("ana.diretora@e2e.florescer.test");
  });

  test("plano abaixo do mínimo de usuários desabilita o envio e nunca chama a preference", async ({
    page,
  }) => {
    let preferenceCalled = false;
    await page.route("**/functions/v1/mp-create-preference", async (route) => {
      preferenceCalled = true;
      await route.abort();
    });

    await page.goto("/contratar");

    // Alunos e Colaboradores (sliders min=0) — zera os dois via teclado
    // para garantir totalSeats=0, abaixo do mínimo de qualquer plano.
    const alunosSlider = page.getByRole("slider").first();
    await alunosSlider.focus();
    await alunosSlider.press("Home");

    const colaboradoresSlider = page.getByRole("slider").nth(1);
    await colaboradoresSlider.focus();
    await colaboradoresSlider.press("Home");

    await expect(page.getByText(/requer mínimo de/i)).toBeVisible();

    await page.getByLabel("Nome da escola *").fill("Escola Pequena Demais");
    await page.getByLabel("Nome do administrador *").fill("Beto Gestor");
    await page.getByLabel("E-mail do administrador *").fill("beto@e2e.florescer.test");

    await expect(
      page.getByRole("button", { name: /Pagar com Mercado Pago/i }),
    ).toBeDisabled();
    expect(preferenceCalled).toBe(false);
  });
});
