import { describe, expect, it } from "vitest";
import { hasUnscopedTrueUsing, policyAppliesToOperation } from "./effective-rls-policy";

describe("effective SELECT policy scope", () => {
  it("treats FOR ALL as applicable to reads and writes", () => {
    const policy = { action: "ALL", body: "TO authenticated USING (true)" };

    expect(policyAppliesToOperation(policy, "SELECT")).toBe(true);
    expect(policyAppliesToOperation(policy, "UPDATE")).toBe(true);
  });

  it("does not apply SELECT policies to unrelated write operations", () => {
    expect(policyAppliesToOperation({ action: "SELECT", body: "USING (true)" }, "UPDATE")).toBe(false);
    expect(policyAppliesToOperation({ action: "SELECT", body: "USING (true)" }, "SELECT")).toBe(true);
  });

  it("fails closed for an unconditional SELECT or ALL policy", () => {
    expect(hasUnscopedTrueUsing({ action: "SELECT", body: "TO authenticated USING (true)" })).toBe(true);
    expect(hasUnscopedTrueUsing({ action: "ALL", body: "TO authenticated USING (true)" })).toBe(true);
  });

  it("detects a TRUE disjunct even when another branch mentions a tenant predicate", () => {
    expect(
      hasUnscopedTrueUsing({
        action: "ALL",
        body: "TO authenticated USING (true OR school_id = get_user_school_id(auth.uid()))",
      }),
    ).toBe(true);
  });

  it("does not treat TRUE joined by AND as an unscoped policy", () => {
    expect(
      hasUnscopedTrueUsing({
        action: "SELECT",
        body: "TO authenticated USING (true AND school_id = get_user_school_id(auth.uid()))",
      }),
    ).toBe(false);
  });

  it("keeps explicitly scoped school/admin predicates distinguishable", () => {
    expect(
      hasUnscopedTrueUsing({
        action: "ALL",
        body: "USING (is_admin(auth.uid()) OR school_id = get_user_school_id(auth.uid()))",
      }),
    ).toBe(false);
  });
});
