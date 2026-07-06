/**
 * useWeeklyLeaderboard — fecha a prioridade 2 do Bloco A Fase 2
 * (gamificação). Cobre: busca condicional de placares (escola/turma
 * só quando o rank do usuário os fornece), leaderboard estável e
 * getLeaderboard(scope) roteando para o board certo.
 */
import { describe, expect, it, vi, beforeEach } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { createSupabaseMock, type SupabaseMock } from "@/test/mocks/supabase";

const mocks = vi.hoisted(() => ({
  client: null as unknown,
  user: { id: "user-test" } as { id: string } | null,
}));

vi.mock("@/integrations/supabase/client", () => ({
  get supabase() {
    return mocks.client;
  },
}));

vi.mock("./useAuth", () => ({
  useSupabaseAuth: () => ({ user: mocks.user }),
}));

import { useWeeklyLeaderboard } from "./useWeeklyLeaderboard";

const globalEntries = [
  { rank: 1, user_id: "u1", name: "Ana", avatar_id: null, xp_earned: 500 },
  { rank: 2, user_id: "u2", name: "Bia", avatar_id: null, xp_earned: 300 },
];

function setupClient(overrides: {
  rankData?: Record<string, unknown> | null;
  rankError?: { message: string } | null;
} = {}) {
  const client = createSupabaseMock();
  const rpc = client.rpc as ReturnType<typeof vi.fn>;
  rpc.mockImplementation((fn: string, _args: unknown) => {
    if (fn === "get_weekly_leaderboard") {
      return Promise.resolve({ data: globalEntries, error: null });
    }
    if (fn === "get_user_rank_details") {
      if (overrides.rankError) return Promise.resolve({ data: null, error: overrides.rankError });
      return Promise.resolve({
        data: overrides.rankData ?? null,
        error: null,
      });
    }
    if (fn === "get_school_leaderboard") {
      return Promise.resolve({
        data: [{ rank: 1, user_id: "u1", name: "Ana", avatar_id: null, xp_earned: 500 }],
        error: null,
      });
    }
    if (fn === "get_class_leaderboard") {
      return Promise.resolve({
        data: [{ rank: 1, user_id: "u3", name: "Caio", avatar_id: null, xp_earned: 120 }],
        error: null,
      });
    }
    return Promise.resolve({ data: null, error: null });
  });
  mocks.client = client;
  return client;
}

beforeEach(() => {
  mocks.user = { id: "user-test" };
});

describe("useWeeklyLeaderboard — busca condicional por escopo", () => {
  it("sem school_id/class_id no rank, não busca placar de escola nem de turma", async () => {
    const client = setupClient({ rankData: { global_rank: 5, xp_earned: 200 } });
    const { result } = renderHook(() => useWeeklyLeaderboard());

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.leaderboard).toEqual(globalEntries);
    expect(result.current.schoolBoard).toEqual([]);
    expect(result.current.classBoard).toEqual([]);
    expect(client.rpc).not.toHaveBeenCalledWith(
      "get_school_leaderboard",
      expect.anything(),
    );
  });

  it("com school_id e class_id, busca os três placares", async () => {
    setupClient({
      rankData: {
        global_rank: 5,
        school_id: "school-1",
        class_id: "class-1",
        xp_earned: 200,
      },
    });
    const { result } = renderHook(() => useWeeklyLeaderboard());

    await waitFor(() => expect(result.current.schoolBoard.length).toBe(1));
    await waitFor(() => expect(result.current.classBoard.length).toBe(1));
    expect(result.current.schoolBoard[0].user_id).toBe("u1");
    expect(result.current.classBoard[0].user_id).toBe("u3");
  });

  it("getLeaderboard(scope) roteia para o board correto", async () => {
    setupClient({
      rankData: { global_rank: 1, school_id: "school-1", class_id: "class-1" },
    });
    const { result } = renderHook(() => useWeeklyLeaderboard());
    await waitFor(() => expect(result.current.classBoard.length).toBe(1));

    expect(result.current.getLeaderboard("global")).toBe(result.current.leaderboard);
    expect(result.current.getLeaderboard("school")).toBe(result.current.schoolBoard);
    expect(result.current.getLeaderboard("class")).toBe(result.current.classBoard);
  });

  it("sem usuário autenticado, não busca rank nem placares locais", async () => {
    mocks.user = null;
    const client = setupClient();
    const { result } = renderHook(() => useWeeklyLeaderboard());

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.leaderboard).toEqual(globalEntries);
    expect(result.current.userRank).toBeNull();
    expect(client.rpc).not.toHaveBeenCalledWith(
      "get_user_rank_details",
      expect.anything(),
    );
  });
});

describe("useWeeklyLeaderboard — resiliência", () => {
  it("erro no rank não quebra o placar global já carregado", async () => {
    setupClient({ rankError: { message: "timeout" } });
    const { result } = renderHook(() => useWeeklyLeaderboard());

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.leaderboard).toEqual(globalEntries);
    expect(result.current.userRank).toBeNull();
    expect(result.current.error).toBeNull();
  });

  it("erro no placar global marca error e não deixa loading travado", async () => {
    const client = createSupabaseMock();
    (client.rpc as ReturnType<typeof vi.fn>).mockResolvedValue({
      data: null,
      error: { message: "falha geral" },
    });
    mocks.client = client;

    const { result } = renderHook(() => useWeeklyLeaderboard());
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.error).toBe("Erro ao carregar ranking");
  });
});
