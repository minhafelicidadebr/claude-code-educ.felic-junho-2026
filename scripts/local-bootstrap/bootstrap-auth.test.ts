import { describe, expect, it, vi } from "vitest";
import { hasExplicitApplyConfirmation, validateAuthBootstrapEnvironment, writeSyntheticIdentityRows } from "./bootstrap-auth";
import { createSyntheticBootstrapFixture, materializeAuthBootstrapRows } from "./synthetic-fixtures";

const localEnvironment = {
  VITE_SUPABASE_TARGET: "local",
  VITE_SUPABASE_URL: "http://127.0.0.1:54321",
  VITE_SUPABASE_PUBLISHABLE_KEY: "synthetic-public-key",
  SUPABASE_SERVICE_ROLE_KEY: "synthetic-local-service-role-key-only",
};

describe("local Auth bootstrap guard", () => {
  it("accepts only the explicit local loopback target and a separate server key", () => {
    expect(validateAuthBootstrapEnvironment(localEnvironment)).toMatchObject({
      url: "http://127.0.0.1:54321",
      publishableKey: "synthetic-public-key",
    });
  });

  it("rejects hosted targets before any request can be made", () => {
    expect(() => validateAuthBootstrapEnvironment({
      ...localEnvironment,
      VITE_SUPABASE_TARGET: "staging",
      VITE_SUPABASE_URL: "https://abcdefghijklmnopqrst.supabase.co",
      VITE_SUPABASE_PROJECT_ID: "abcdefghijklmnopqrst",
    })).toThrow(/only http:\/\/127\.0\.0\.1:54321/);
  });

  it("rejects missing or reused public credentials without revealing their values", () => {
    expect(() => validateAuthBootstrapEnvironment({ ...localEnvironment, SUPABASE_SERVICE_ROLE_KEY: undefined }))
      .toThrow(/separate local SUPABASE_SERVICE_ROLE_KEY/);
    expect(() => validateAuthBootstrapEnvironment({
      ...localEnvironment,
      SUPABASE_SERVICE_ROLE_KEY: localEnvironment.VITE_SUPABASE_PUBLISHABLE_KEY,
    })).toThrow(/separate local SUPABASE_SERVICE_ROLE_KEY/);
  });

  it("requires both apply and the exact local confirmation", () => {
    expect(hasExplicitApplyConfirmation([])).toBe(false);
    expect(hasExplicitApplyConfirmation(["--apply"])).toBe(false);
    expect(hasExplicitApplyConfirmation(["--confirm=another-target"])).toBe(false);
    expect(hasExplicitApplyConfirmation(["--apply", "--confirm=game-felicidade-onda1-local"])).toBe(true);
  });

  it("reconciles trigger-created profiles and replaces default roles only for the newly created synthetic identities", async () => {
    const fixture = createSyntheticBootstrapFixture();
    const rows = materializeAuthBootstrapRows(fixture, fixture.personas.map(({ identityDescriptor }, index) => ({
      email: identityDescriptor.email, id: `10000000-0000-4000-8000-${String(index + 1).padStart(12, "0")}`,
    })));
    const upsert = vi.fn(async () => ({ error: null }));
    const removeScoped = vi.fn(async () => ({ error: null }));
    const insert = vi.fn(async () => ({ error: null }));
    const admin = { from: vi.fn((table: string) => table === "profiles" ? { upsert } : {
      delete: () => ({ in: removeScoped }), insert,
    }) } as unknown as Parameters<typeof writeSyntheticIdentityRows>[0];
    await writeSyntheticIdentityRows(admin, rows);
    expect(upsert).toHaveBeenCalledWith(rows.profiles.map(({ id: _id, ...profile }) => profile), { onConflict: "user_id" });
    expect(removeScoped).toHaveBeenCalledWith("user_id", rows.userRoles.map(({ user_id }) => user_id));
    expect(insert).toHaveBeenCalledWith(rows.userRoles);
    // A failed profile reconciliation must stop before the role deletion or insertion.
    removeScoped.mockClear(); insert.mockClear();
    upsert.mockRejectedValueOnce(new Error("synthetic profile failure"));
    await expect(writeSyntheticIdentityRows(admin, rows)).rejects.toThrow("synthetic profile failure");
    expect(removeScoped).not.toHaveBeenCalled();
    expect(insert).not.toHaveBeenCalled();
  });
});
