import { describe, expect, it } from "vitest";
import { resolve } from "node:path";
import {
  hasExplicitCanaryConfirmation,
  hostCanaryEvidenceReadPath,
  validateHostCanaryEvidence,
} from "./run-egress-canary";

const endpoint = "https://canary.example.org/game-felicidade";
const validEvidence = {
  version: 1,
  state: "PASS",
  code: "host-positive-control-passed",
  endpointFingerprint: "",
  nonce: "synthetic-canary-nonce-20261029",
  checkedAt: 1_000,
};

describe("egress canary runner guard", () => {
  it("requires explicit confirmation before making a network request", () => {
    expect(hasExplicitCanaryConfirmation(["host"])).toBe(false);
    expect(hasExplicitCanaryConfirmation(["isolated", "--apply"])).toBe(false);
    expect(hasExplicitCanaryConfirmation(["host", "--apply", "--confirm=game-felicidade-egress-canary"])).toBe(true);
  });

  it("supports mounting only the host result file into the isolated helper", () => {
    expect(hostCanaryEvidenceReadPath("C:/repo", "mounted/host-control.json"))
      .toBe(resolve("C:/repo", "mounted/host-control.json"));
    expect(hostCanaryEvidenceReadPath("C:/repo", undefined))
      .toBe(resolve("C:/repo", "supabase/.temp/onda1-egress-canary/host-control.json"));
  });

  it("accepts only a fresh host PASS for the same endpoint and rejects stale or mismatched evidence", async () => {
    const { createHash } = await import("node:crypto");
    const fingerprint = createHash("sha256").update(endpoint).digest("hex");
    const evidence = { ...validEvidence, endpointFingerprint: fingerprint };

    expect(validateHostCanaryEvidence(evidence, endpoint, 2_000)).toMatchObject({ state: "PASS", nonce: validEvidence.nonce });
    expect(validateHostCanaryEvidence(evidence, endpoint, 2_000 + 11 * 60 * 1000)).toBeNull();
    expect(validateHostCanaryEvidence(evidence, "https://other.example.org", 2_000)).toBeNull();
    expect(validateHostCanaryEvidence({ ...evidence, state: "FAIL" }, endpoint, 2_000)).toBeNull();
    expect(validateHostCanaryEvidence({ ...evidence, checkedAt: NaN }, endpoint, 2_000)).toBeNull();
    expect(validateHostCanaryEvidence({ ...evidence, checkedAt: Infinity }, endpoint, 2_000)).toBeNull();
    expect(validateHostCanaryEvidence({ ...evidence, code: "arbitrary-pass" }, endpoint, 2_000)).toBeNull();
  });
});
