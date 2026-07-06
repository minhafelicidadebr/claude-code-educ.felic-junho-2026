/**
 * Economia de gamificação — Bloco A Fase 2, prioridade 2.
 * Invariantes de dinheiro/progresso do lado do cliente:
 * custo de reparo progressivo, agenda de bônus monotônica,
 * guarda contra claim duplo, leaderboard estável sob empate.
 * (Débito de moedas e idempotência final vivem nas RPCs — cobertos
 * por testes de integração quando o staging do Bloco A Fase 5 existir.)
 */
import { describe, expect, it, vi, beforeEach } from "vitest";
import { renderHook, waitFor, act } from "@testing-library/react";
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

vi.mock("@/hooks/useAuth", () => ({
  useSupabaseAuth: () => ({ user: mocks.user }),
}));

import { useStreakRepair } from "./useStreakRepair";
import { BONUS_SCHEDULE, useDailyLoginBonus } from "./useDailyLoginBonus";
import { useBossBattle } from "./useBossBattle";

const todayISO = () => new Date().toISOString().split("T")[0];
const yesterdayISO = () =>
  new Date(Date.now() - 86400_000).toISOString().split("T")[0];
const currentMonth = () => new Date().toISOString().slice(0, 7);

beforeEach(() => {
  mocks.user = { id: "user-test" };
  mocks.client = createSupabaseMock();
});

describe("BONUS_SCHEDULE — a tabela de economia do login diário", () => {
  it("XP e moedas estritamente crescentes: nenhum dia vale menos que o anterior", () => {
    for (let i = 1; i < BONUS_SCHEDULE.length; i++) {
      expect(BONUS_SCHEDULE[i].xp).toBeGreaterThan(BONUS_SCHEDULE[i - 1].xp);
      expect(BONUS_SCHEDULE[i].coins).toBeGreaterThan(
        BONUS_SCHEDULE[i - 1].coins,
      );
    }
  });

  it("cobre exatamente 7 dias, com gema apenas na semana perfeita", () => {
    expect(BONUS_SCHEDULE).toHaveLength(7);
    expect(BONUS_SCHEDULE.map((b) => b.day)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    const withGems = BONUS_SCHEDULE.filter((b) => "gems" in b && b.gems);
    expect(withGems).toEqual([expect.objectContaining({ day: 7, gems: 1 })]);
  });
});

describe("useStreakRepair — custo progressivo", () => {
  it("primeiro reparo do mês custa 50, e cada reparo seguinte +25", async () => {
    // 2 reparos já feitos neste mês → próximo custa 50 + 2×25 = 100
    mocks.client = createSupabaseMock({
      streak_repairs: [
        { id: "r1", user_id: "user-test", month_year: currentMonth() },
        { id: "r2", user_id: "user-test", month_year: currentMonth() },
      ],
    });
    const { result } = renderHook(() => useStreakRepair());
    await expect(result.current.getRepairCost()).resolves.toBe(100);
  });

  it("reparos de meses anteriores não encarecem o mês atual", async () => {
    mocks.client = createSupabaseMock({
      streak_repairs: [
        { id: "r1", user_id: "user-test", month_year: "2025-01" },
      ],
    });
    const { result } = renderHook(() => useStreakRepair());
    await expect(result.current.getRepairCost()).resolves.toBe(50);
  });

  it("reparos de OUTRO usuário não encarecem o meu", async () => {
    mocks.client = createSupabaseMock({
      streak_repairs: [
        { id: "r1", user_id: "outra-pessoa", month_year: currentMonth() },
      ],
    });
    const { result } = renderHook(() => useStreakRepair());
    await expect(result.current.getRepairCost()).resolves.toBe(50);
  });

  it("sem usuário autenticado não chama a RPC de reparo", async () => {
    mocks.user = null;
    const client = createSupabaseMock();
    mocks.client = client;
    const { result } = renderHook(() => useStreakRepair());

    await expect(result.current.repairStreak()).resolves.toBeNull();
    expect((client as SupabaseMock).rpc).not.toHaveBeenCalled();
  });

  it("erro da RPC vira { success: false } — nunca lança para a UI", async () => {
    const client = createSupabaseMock();
    (client as SupabaseMock).rpc.mockResolvedValueOnce({
      data: null,
      error: { message: "saldo insuficiente" },
    });
    mocks.client = client;
    const { result } = renderHook(() => useStreakRepair());

    await expect(result.current.repairStreak()).resolves.toEqual({
      success: false,
      error: "saldo insuficiente",
    });
  });
});

describe("useDailyLoginBonus — previsão de dia e guarda de claim", () => {
  it("bônus de hoje já resgatado → claimed=true com o dia registrado", async () => {
    mocks.client = createSupabaseMock({
      daily_login_bonus: [
        { user_id: "user-test", login_date: todayISO(), consecutive_day: 4 },
      ],
    });
    const { result } = renderHook(() => useDailyLoginBonus());

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.claimed).toBe(true);
    expect(result.current.currentDay).toBe(4);
  });

  it("resgatou ontem → hoje prevê dia seguinte", async () => {
    mocks.client = createSupabaseMock({
      daily_login_bonus: [
        {
          user_id: "user-test",
          login_date: yesterdayISO(),
          consecutive_day: 3,
        },
      ],
    });
    const { result } = renderHook(() => useDailyLoginBonus());

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.claimed).toBe(false);
    expect(result.current.currentDay).toBe(4);
  });

  it("dia consecutivo satura em 7 — nunca prevê dia 8", async () => {
    mocks.client = createSupabaseMock({
      daily_login_bonus: [
        {
          user_id: "user-test",
          login_date: yesterdayISO(),
          consecutive_day: 7,
        },
      ],
    });
    const { result } = renderHook(() => useDailyLoginBonus());

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.currentDay).toBe(7);
  });

  it("sem histórico → começa no dia 1", async () => {
    const { result } = renderHook(() => useDailyLoginBonus());
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.currentDay).toBe(1);
    expect(result.current.claimed).toBe(false);
  });

  it("claim duplo é bloqueado no cliente: segunda chamada não dispara RPC", async () => {
    const client = createSupabaseMock();
    (client as SupabaseMock).rpc.mockResolvedValue({
      data: { success: true, day: 1, xp: 30, coins: 5 },
      error: null,
    });
    mocks.client = client;
    const { result } = renderHook(() => useDailyLoginBonus());
    await waitFor(() => expect(result.current.loading).toBe(false));

    await act(async () => {
      await result.current.claimBonus();
    });
    expect(result.current.claimed).toBe(true);

    await act(async () => {
      await expect(result.current.claimBonus()).resolves.toBeNull();
    });
    expect((client as SupabaseMock).rpc).toHaveBeenCalledTimes(1);
  });
});

describe("useBossBattle — agregação do placar de heróis", () => {
  const battle = {
    id: "battle-1",
    school_id: "school-1",
    antagonist_id: "apatia",
    antagonist_name: "Apatia",
    antagonist_emoji: "🌫️",
    max_hp: 1000,
    current_hp: 400,
    starts_at: "2026-07-01",
    ends_at: "2026-07-14",
    status: "active",
    winner_summary: null,
  };

  it("soma dano por usuário, ordena decrescente e corta no top 10", async () => {
    const damageLog = [
      // ana: 30+30=60 · bia: 50 · caio: 60 (empate com ana, aparece depois)
      { battle_id: "battle-1", user_id: "ana", damage_dealt: 30 },
      { battle_id: "battle-1", user_id: "bia", damage_dealt: 50 },
      { battle_id: "battle-1", user_id: "ana", damage_dealt: 30 },
      { battle_id: "battle-1", user_id: "caio", damage_dealt: 60 },
      // 9 usuários de 1 de dano para estourar o top 10
      ...Array.from({ length: 9 }, (_, i) => ({
        battle_id: "battle-1",
        user_id: `fig-${i}`,
        damage_dealt: 1,
      })),
    ];
    mocks.client = createSupabaseMock({
      boss_battles: [battle],
      boss_damage_log: damageLog,
    });

    const { result } = renderHook(() => useBossBattle("battle-1"));
    await waitFor(() => expect(result.current.leaderboard.length).toBe(10));

    const top = result.current.leaderboard;
    // Empate 60×60: ana aparece antes de caio (primeira aparição no log)
    // — sort estável garante ranking determinístico sob empate
    expect(top[0]).toEqual({ user_id: "ana", total_damage: 60, actions_count: 2 });
    expect(top[1]).toEqual({ user_id: "caio", total_damage: 60, actions_count: 1 });
    expect(top[2]).toEqual({ user_id: "bia", total_damage: 50, actions_count: 1 });
    expect(top).toHaveLength(10); // 12 usuários no log, corte em 10
  });

  it("sem usuário autenticado, dealDamage não chama a RPC", async () => {
    mocks.user = null;
    const client = createSupabaseMock({ boss_battles: [battle] });
    mocks.client = client;

    const { result } = renderHook(() => useBossBattle("battle-1"));
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    await expect(result.current.dealDamage("checkin")).resolves.toBeNull();
    expect((client as SupabaseMock).rpc).not.toHaveBeenCalled();
  });
});
