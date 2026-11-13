import "@testing-library/jest-dom/vitest";
import { afterAll, afterEach, beforeAll, vi } from "vitest";
import { cleanup } from "@testing-library/react";
import { setupServer } from "msw/node";
import { http, HttpResponse } from "msw";

// ---------------------------------------------------------------------------
// Env exigida pelo client Supabase (importado transitivamente pelos hooks)
// ---------------------------------------------------------------------------
// Synthetic local destination independent of the developer's shell/.env.
vi.stubEnv('VITE_SUPABASE_TARGET', 'local');
vi.stubEnv('VITE_SUPABASE_URL', 'http://127.0.0.1:54321');
vi.stubEnv('VITE_SUPABASE_PUBLISHABLE_KEY', 'test-anon-key');

// ---------------------------------------------------------------------------
// Mocks de browser APIs ausentes no jsdom
// ---------------------------------------------------------------------------
Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: vi.fn().mockImplementation((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});

class MockIntersectionObserver {
  readonly root = null;
  readonly rootMargin = "";
  readonly thresholds: ReadonlyArray<number> = [];
  observe = vi.fn();
  unobserve = vi.fn();
  disconnect = vi.fn();
  takeRecords = vi.fn(() => [] as IntersectionObserverEntry[]);
}
window.IntersectionObserver =
  MockIntersectionObserver as unknown as typeof IntersectionObserver;

class MockResizeObserver {
  observe = vi.fn();
  unobserve = vi.fn();
  disconnect = vi.fn();
}
window.ResizeObserver = MockResizeObserver as unknown as typeof ResizeObserver;

// ---------------------------------------------------------------------------
// MSW: os handlers específicos retornam respostas sintéticas; o catch-all final
// bloqueia e registra chamadas HTTP não mapeadas dentro do processo Vitest.
// Isto não bloqueia sockets, subprocessos, Deno nem egress do PostgreSQL/Docker.
// ---------------------------------------------------------------------------
export const blockedHttpRequests: Array<{ method: string; origin: string }> = [];
export const takeBlockedHttpRequests = () => blockedHttpRequests.splice(0);

export const mswServer = setupServer(
  http.all(/^http:\/\/(127\.0\.0\.1|localhost|\[::1\]):54321\//, () =>
    HttpResponse.json({ error: 'unmocked-local-supabase-request' }, { status: 500 }),
  ),
  http.all("https://*.supabase.co/*", () =>
    HttpResponse.json(
      {
        error: "unmocked-supabase-request",
        hint: "Adicione um handler via mswServer.use() ou use o mock de src/test/mocks/supabase.ts",
      },
      { status: 500 },
    ),
  ),
  http.all("*", ({ request }) => {
    blockedHttpRequests.push({ method: request.method, origin: new URL(request.url).origin });
    return HttpResponse.json({ error: "blocked-test-egress" }, { status: 503 });
  }),
);

beforeAll(() => mswServer.listen({ onUnhandledRequest: "error" }));
afterEach(() => {
  const unexpectedRequests = takeBlockedHttpRequests();
  mswServer.resetHandlers();
  cleanup();
  if (unexpectedRequests.length > 0) {
    const summary = unexpectedRequests.map(({ method, origin }) => method + " " + origin).join(", ");
    throw new Error("Unexpected HTTP request blocked by test harness: " + summary);
  }
});
afterAll(() => mswServer.close());
