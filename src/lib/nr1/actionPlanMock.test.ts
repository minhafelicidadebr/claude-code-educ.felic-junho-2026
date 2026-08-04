import { describe, it, expect } from "vitest";
import {
  summarizeActionPlan,
  isOpenActionStatus,
  isClosedActionStatus,
  ACTION_STATUS_META,
  type ActionStatus,
  type NR1ActionItem,
} from "./actionPlanMock";

function item(overrides: Partial<NR1ActionItem> = {}): NR1ActionItem {
  return {
    id: "a1",
    title: "Ação de teste",
    description: "desc",
    driverId: 1,
    driverName: "Driver",
    copsoqSubscale: "sub",
    ownerRole: "Coordenação",
    ownerScope: "Escopo",
    status: "planejada",
    priority: "P2",
    dueAt: new Date(Date.now() + 10 * 86_400_000).toISOString(),
    expectedEvidence: "algo",
    requiresHumanValidation: false,
    evidences: [],
    createdAt: new Date().toISOString(),
    ...overrides,
  };
}

describe("ACTION_STATUS_META", () => {
  it("tem uma entrada para cada estado do enum (incluindo os aditivos da Onda 7)", () => {
    const statuses: ActionStatus[] = ["backlog", "planejada", "em_andamento", "evidenciada", "concluida", "blocked", "cancelled"];
    for (const s of statuses) {
      expect(ACTION_STATUS_META[s]).toBeDefined();
      expect(ACTION_STATUS_META[s].label.length).toBeGreaterThan(0);
    }
  });
});

describe("isOpenActionStatus / isClosedActionStatus", () => {
  it("blocked é aberta, cancelled é fechada", () => {
    expect(isOpenActionStatus("blocked")).toBe(true);
    expect(isClosedActionStatus("blocked")).toBe(false);
    expect(isClosedActionStatus("cancelled")).toBe(true);
    expect(isOpenActionStatus("cancelled")).toBe(false);
  });

  it("concluida é fechada, backlog/planejada/em_andamento/evidenciada são abertas", () => {
    expect(isClosedActionStatus("concluida")).toBe(true);
    expect(isOpenActionStatus("backlog")).toBe(true);
    expect(isOpenActionStatus("planejada")).toBe(true);
    expect(isOpenActionStatus("em_andamento")).toBe(true);
    expect(isOpenActionStatus("evidenciada")).toBe(true);
  });

  it("toda ActionStatus é aberta OU fechada, nunca as duas nem nenhuma", () => {
    const statuses: ActionStatus[] = ["backlog", "planejada", "em_andamento", "evidenciada", "concluida", "blocked", "cancelled"];
    for (const s of statuses) {
      expect(isOpenActionStatus(s) !== isClosedActionStatus(s)).toBe(true);
    }
  });
});

describe("summarizeActionPlan", () => {
  it("conta ações abertas, sem quebrar com os 2 estados novos presentes", () => {
    const items = [
      item({ status: "planejada" }),
      item({ status: "blocked" }),
      item({ status: "cancelled" }),
      item({ status: "concluida" }),
    ];
    const summary = summarizeActionPlan(items);
    expect(summary.open).toBe(2); // planejada + blocked
    expect(summary.byStatus.blocked).toBe(1);
    expect(summary.byStatus.cancelled).toBe(1);
  });

  it("ação cancelada vencida não conta como atrasada", () => {
    const items = [
      item({ status: "cancelled", dueAt: new Date(Date.now() - 86_400_000).toISOString() }),
      item({ status: "planejada", dueAt: new Date(Date.now() - 86_400_000).toISOString() }),
    ];
    const summary = summarizeActionPlan(items);
    expect(summary.overdue).toBe(1);
  });

  it("lista vazia não divide por zero", () => {
    const summary = summarizeActionPlan([]);
    expect(summary.total).toBe(0);
    expect(summary.completion).toBe(0);
    expect(summary.open).toBe(0);
  });
});
