import { spawnSync } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { assertBuildTarget } from "../src/integrations/supabase/config";

const script = resolve(__dirname, "check-env.ts");
// Diretório vazio: sem .env, como no worker de publicação.
const cwd = mkdtempSync(join(tmpdir(), "check-env-"));
const baseEnv = { PATH: process.env.PATH ?? "", HOME: process.env.HOME ?? "" };
const run = (args: string[], env: Record<string, string> = {}) =>
  spawnSync("bun", ["run", script, ...args], { cwd, env: { ...baseEnv, ...env }, encoding: "utf8" });

const fakeJwt = (role: string) =>
  `x.${Buffer.from(JSON.stringify({ role })).toString("base64url")}.y`;

describe("check-env prebuild", () => {
  it("prebuild hook defers destination validation when no target signal is present", () => {
    const r = run(["--stage=prebuild"]);
    expect(r.status).toBe(0);
  });

  it("prebuild still fails on a service_role key in VITE_", () => {
    const r = run(["--stage=prebuild"], { VITE_SUPABASE_PUBLISHABLE_KEY: fakeJwt("service_role") });
    expect(r.status).toBe(1);
  });

  it("prebuild still fails on a private-named VITE_ variable", () => {
    const r = run(["--stage=prebuild"], { VITE_OPENAI_API_KEY: "abc" });
    expect(r.status).toBe(1);
  });

  it("manual check-env keeps full validation and fails without target", () => {
    const r = run([]);
    expect(r.status).toBe(1);
    expect(r.stderr).toContain("VITE_SUPABASE_TARGET");
  });

  it("local build without target fails in vite config before artifacts", () => {
    expect(() => assertBuildTarget({ VITE_SUPABASE_URL: "http://127.0.0.1:54321", VITE_SUPABASE_PUBLISHABLE_KEY: "k" }, "build", "production"))
      .toThrow(/VITE_SUPABASE_TARGET/);
  });
});
