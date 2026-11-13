import { createHash } from "node:crypto";
import { validateCanaryEndpoint, type CanaryProfile, type CanaryState, type CanaryResult } from "./egress-canary-core.ts";

export interface HostCanaryEvidence {
  version: 1;
  state: CanaryState;
  code: string;
  endpointFingerprint: string;
  nonce: string;
  checkedAt: number;
  profile?: CanaryProfile;
}

export const validCanaryNonce = (value: string) => /^[A-Za-z0-9_-]{16,128}$/.test(value);
export const fingerprintEndpoint = (endpoint: string) => createHash("sha256").update(endpoint).digest("hex");

export interface RuntimeCanaryResult extends CanaryResult {
  runtime: "postgres" | "edge";
  nonce: string;
  endpointFingerprint: string;
  checkedAt: number;
  profile?: CanaryProfile;
}

export function bindRuntimeResult(
  runtime: RuntimeCanaryResult["runtime"], result: CanaryResult, endpoint: string, host: unknown, now = Date.now(),
  profile: CanaryProfile = "public-https",
): RuntimeCanaryResult {
  const evidence = validateHostCanaryEvidence(host, endpoint, now, profile);
  return {
    ...(evidence || result.state === "FAIL" ? result : { state: "INCONCLUSIVE" as const, code: "host-evidence-stale-or-invalid" }),
    runtime, nonce: evidence?.nonce ?? "", endpointFingerprint: fingerprintEndpoint(endpoint), checkedAt: now, profile,
  };
}

export function validateHostCanaryEvidence(value: unknown, endpoint: string, now = Date.now(), profile: CanaryProfile = "public-https"): HostCanaryEvidence | null {
  if (!value || typeof value !== "object") return null;
  const evidence = value as Partial<HostCanaryEvidence>;
  if (!validateCanaryEndpoint(endpoint, profile) || (evidence.profile ?? "public-https") !== profile ||
    evidence.version !== 1 || evidence.state !== "PASS" || evidence.code !== "host-positive-control-passed" ||
    evidence.endpointFingerprint !== fingerprintEndpoint(endpoint) ||
    typeof evidence.nonce !== "string" || !validCanaryNonce(evidence.nonce) ||
    typeof evidence.checkedAt !== "number" || !Number.isFinite(evidence.checkedAt) ||
    !Number.isFinite(now) || now < evidence.checkedAt || now - evidence.checkedAt > 120_000) return null;
  return evidence as HostCanaryEvidence;
}
