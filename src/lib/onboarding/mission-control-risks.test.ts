import { describe, it, expect } from "vitest";
import { computeOperationalRisks, type RiskInput } from "./mission-control-risks";

function input(overrides: Partial<RiskInput> = {}): RiskInput {
  return {
    subscriptionStatus: "active",
    cancelAtPeriodEnd: false,
    seatsAvailable: 10,
    overdueActions: 0,
    ...overrides,
  };
}

describe("computeOperationalRisks", () => {
  it("nenhum risco quando tudo está saudável", () => {
    expect(computeOperationalRisks(input())).toEqual([]);
  });

  it("sinaliza past_due como risco alto", () => {
    const risks = computeOperationalRisks(input({ subscriptionStatus: "past_due" }));
    expect(risks.map((r) => r.id)).toContain("past_due");
    expect(risks.find((r) => r.id === "past_due")?.severity).toBe("high");
  });

  it("sinaliza suspended e expired como risco alto", () => {
    expect(computeOperationalRisks(input({ subscriptionStatus: "suspended" })).find((r) => r.id === "suspended")?.severity).toBe("high");
    expect(computeOperationalRisks(input({ subscriptionStatus: "expired" })).find((r) => r.id === "expired")?.severity).toBe("high");
  });

  it("cancelamento agendado é risco médio, não some com status active", () => {
    const risks = computeOperationalRisks(input({ cancelAtPeriodEnd: true }));
    expect(risks.map((r) => r.id)).toEqual(["cancel_scheduled"]);
    expect(risks[0].severity).toBe("medium");
  });

  it("zero assentos disponíveis é sinalizado; assentos positivos ou null não geram risco", () => {
    expect(computeOperationalRisks(input({ seatsAvailable: 0 })).map((r) => r.id)).toContain("no_seats");
    expect(computeOperationalRisks(input({ seatsAvailable: 5 })).map((r) => r.id)).not.toContain("no_seats");
    expect(computeOperationalRisks(input({ seatsAvailable: null })).map((r) => r.id)).not.toContain("no_seats");
  });

  it("ações atrasadas geram risco com contagem certa no texto, singular vs plural", () => {
    const one = computeOperationalRisks(input({ overdueActions: 1 }));
    expect(one.find((r) => r.id === "overdue_actions")?.label).toContain("1 ação");
    expect(one.find((r) => r.id === "overdue_actions")?.label).not.toContain("ações");

    const many = computeOperationalRisks(input({ overdueActions: 3 }));
    expect(many.find((r) => r.id === "overdue_actions")?.label).toContain("3 ações");
  });

  it("combina múltiplos riscos simultâneos sem se sobrescreverem", () => {
    const risks = computeOperationalRisks({
      subscriptionStatus: "past_due", cancelAtPeriodEnd: true, seatsAvailable: 0, overdueActions: 2,
    });
    expect(risks.map((r) => r.id).sort()).toEqual(["cancel_scheduled", "no_seats", "overdue_actions", "past_due"]);
  });
});
