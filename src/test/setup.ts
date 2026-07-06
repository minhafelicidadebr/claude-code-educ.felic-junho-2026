import "@testing-library/jest-dom/vitest";
import { afterAll, afterEach, beforeAll, vi } from "vitest";
import { cleanup } from "@testing-library/react";
import { setupServer } from "msw/node";
import { http, HttpResponse } from "msw";

// ---------------------------------------------------------------------------
// Env exigida pelo client Supabase (importado transitivamente pelos hooks)
// ---------------------------------------------------------------------------
(globalThis as any).process = (globalThis as any).process ?? { env: {} };
(globalThis as any).process.env.VITE_SUPABASE_URL ??= "https://test-project.supabase.co";
(globalThis as any).process.env.VITE_SUPABASE_PUBLISHABLE_KEY ??= "test-anon-key";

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

class MockIntersectionObserver implements IntersectionObserver {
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
// MSW: intercepta todo tráfego *.supabase.co — nenhum teste bate na rede.
// Handlers específicos são adicionados por teste via mswServer.use(...).
// ---------------------------------------------------------------------------
export const mswServer = setupServer(
  http.all("https://*.supabase.co/*", () =>
    HttpResponse.json(
      {
        error: "unmocked-supabase-request",
        hint: "Adicione um handler via mswServer.use() ou use o mock de src/test/mocks/supabase.ts",
      },
      { status: 500 },
    ),
  ),
);

beforeAll(() => mswServer.listen({ onUnhandledRequest: "error" }));
afterEach(() => {
  mswServer.resetHandlers();
  cleanup();
});
afterAll(() => mswServer.close());
