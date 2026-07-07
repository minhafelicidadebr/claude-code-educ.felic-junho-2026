/**
 * Cliente Supabase fake com API encadeável para testes de hooks.
 *
 * Uso:
 *   const client = createSupabaseMock({
 *     diagnostic_results: [makeDiagnosticResult(), makeDiagnosticResult()],
 *   });
 *   vi.mock("@/integrations/supabase/client", () => ({ supabase: client }));
 *
 * Qualquer cadeia from().select().eq().in().order().limit()... resolve com
 * as fixtures da tabela. Filtros eq/in/is são aplicados de verdade sobre as
 * fixtures; demais modificadores (order, limit, range) são aplicados de forma
 * simplificada. single()/maybeSingle() retornam o primeiro registro.
 */
import { vi } from "vitest";

type Row = Record<string, unknown>;
export type TableFixtures = Record<string, Row[]>;

interface MockResult {
  data: unknown;
  error: { message: string; code?: string } | null;
  count: number | null;
}

type Resolve = (value: MockResult) => void;

class QueryBuilder implements PromiseLike<MockResult> {
  private rows: Row[];
  private singleMode: "single" | "maybe" | null = null;
  private error: MockResult["error"] = null;

  constructor(
    rows: Row[],
    private readonly onMutation?: (rows: Row[]) => void,
  ) {
    this.rows = [...rows];
  }

  // --- filtros reais sobre fixtures ---
  eq(column: string, value: unknown) {
    this.rows = this.rows.filter((r) => r[column] === value);
    return this;
  }
  neq(column: string, value: unknown) {
    this.rows = this.rows.filter((r) => r[column] !== value);
    return this;
  }
  in(column: string, values: unknown[]) {
    this.rows = this.rows.filter((r) => values.includes(r[column]));
    return this;
  }
  is(column: string, value: unknown) {
    this.rows = this.rows.filter((r) => r[column] === value);
    return this;
  }
  gte(column: string, value: string | number) {
    this.rows = this.rows.filter((r) => (r[column] as string | number) >= value);
    return this;
  }
  lte(column: string, value: string | number) {
    this.rows = this.rows.filter((r) => (r[column] as string | number) <= value);
    return this;
  }
  gt(column: string, value: string | number) {
    this.rows = this.rows.filter((r) => (r[column] as string | number) > value);
    return this;
  }
  lt(column: string, value: string | number) {
    this.rows = this.rows.filter((r) => (r[column] as string | number) < value);
    return this;
  }

  // --- modificadores ---
  select(_columns?: string) {
    return this;
  }
  order(column: string, opts?: { ascending?: boolean }) {
    const asc = opts?.ascending ?? true;
    this.rows.sort((a, b) => {
      const av = a[column] as never;
      const bv = b[column] as never;
      if (av === bv) return 0;
      return (av < bv ? -1 : 1) * (asc ? 1 : -1);
    });
    return this;
  }
  limit(n: number) {
    this.rows = this.rows.slice(0, n);
    return this;
  }
  range(from: number, to: number) {
    this.rows = this.rows.slice(from, to + 1);
    return this;
  }
  single() {
    this.singleMode = "single";
    return this;
  }
  maybeSingle() {
    this.singleMode = "maybe";
    return this;
  }

  // --- mutações (registram no fixture store para asserções) ---
  insert(values: Row | Row[]) {
    const inserted = Array.isArray(values) ? values : [values];
    this.onMutation?.(inserted);
    this.rows = inserted;
    return this;
  }
  update(values: Row) {
    this.rows = this.rows.map((r) => ({ ...r, ...values }));
    this.onMutation?.(this.rows);
    return this;
  }
  upsert(values: Row | Row[]) {
    return this.insert(values);
  }
  delete() {
    this.onMutation?.([]);
    return this;
  }

  // --- resolução (thenable, como o builder real) ---
  private result(): MockResult {
    if (this.error) return { data: null, error: this.error, count: null };
    if (this.singleMode === "single") {
      if (this.rows.length === 0) {
        return {
          data: null,
          error: { message: "no rows returned", code: "PGRST116" },
          count: null,
        };
      }
      return { data: this.rows[0], error: null, count: null };
    }
    if (this.singleMode === "maybe") {
      return { data: this.rows[0] ?? null, error: null, count: null };
    }
    return { data: this.rows, error: null, count: this.rows.length };
  }

  then<T1 = MockResult, T2 = never>(
    onfulfilled?: ((value: MockResult) => T1 | PromiseLike<T1>) | null,
    onrejected?: ((reason: unknown) => T2 | PromiseLike<T2>) | null,
  ): PromiseLike<T1 | T2> {
    return Promise.resolve(this.result()).then(onfulfilled, onrejected);
  }
}

interface StorageBucketStub {
  upload: ReturnType<typeof vi.fn>;
  download: ReturnType<typeof vi.fn>;
  getPublicUrl: ReturnType<typeof vi.fn>;
}

export interface SupabaseMock {
  from: (table: string) => QueryBuilder;
  rpc: ReturnType<typeof vi.fn>;
  auth: {
    getUser: ReturnType<typeof vi.fn>;
    getSession: ReturnType<typeof vi.fn>;
    onAuthStateChange: ReturnType<typeof vi.fn>;
    signOut: ReturnType<typeof vi.fn>;
  };
  functions: { invoke: ReturnType<typeof vi.fn> };
  storage: { from: (bucket: string) => StorageBucketStub };
  channel: ReturnType<typeof vi.fn>;
  removeChannel: ReturnType<typeof vi.fn>;
  /** Mutações registradas por tabela, para asserções nos testes. */
  mutations: Record<string, Row[][]>;
}

export function createSupabaseMock(
  fixtures: TableFixtures = {},
  options: { userId?: string } = {},
): SupabaseMock {
  const mutations: Record<string, Row[][]> = {};
  const userId = options.userId ?? "user-test";
  const user = { id: userId, email: "teste@escola.exemplo.br" };

  const channelStub = {
    on: vi.fn().mockReturnThis(),
    subscribe: vi.fn().mockReturnThis(),
    unsubscribe: vi.fn(),
  };

  return {
    from: (table: string) =>
      new QueryBuilder(fixtures[table] ?? [], (rows) => {
        (mutations[table] ??= []).push(rows);
      }),
    rpc: vi.fn().mockResolvedValue({ data: null, error: null }),
    auth: {
      getUser: vi.fn().mockResolvedValue({ data: { user }, error: null }),
      getSession: vi
        .fn()
        .mockResolvedValue({ data: { session: { user } }, error: null }),
      onAuthStateChange: vi.fn().mockReturnValue({
        data: { subscription: { unsubscribe: vi.fn() } },
      }),
      signOut: vi.fn().mockResolvedValue({ error: null }),
    },
    functions: {
      invoke: vi.fn().mockResolvedValue({ data: null, error: null }),
    },
    storage: {
      from: vi.fn((bucket: string) => ({
        upload: vi.fn().mockResolvedValue({ data: { path: "mock-path" }, error: null }),
        download: vi.fn().mockResolvedValue({ data: new Blob(["mock"]), error: null }),
        getPublicUrl: vi.fn().mockReturnValue({
          data: { publicUrl: `https://test-project.supabase.co/storage/v1/object/public/${bucket}/mock-path` },
        }),
      })),
    },
    channel: vi.fn().mockReturnValue(channelStub),
    removeChannel: vi.fn(),
    mutations,
  };
}
