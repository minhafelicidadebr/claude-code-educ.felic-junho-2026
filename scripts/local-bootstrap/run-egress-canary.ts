import { randomBytes } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, isAbsolute, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { checkHostPositiveControl, checkIsolatedProcessEgress, DEFAULT_LOCAL_CONTROL_URL } from "./egress-canary-core";
import type { CanaryResult } from "./egress-canary-core";
import { fingerprintEndpoint, validCanaryNonce, validateHostCanaryEvidence, type HostCanaryEvidence } from "./host-canary-evidence";
export { validateHostCanaryEvidence } from "./host-canary-evidence";
export type { HostCanaryEvidence } from "./host-canary-evidence";

const REQUIRED_CONFIRMATION = "--confirm=game-felicidade-egress-canary";

function repositoryRoot(): string {
  return resolve(dirname(fileURLToPath(import.meta.url)), "../..");
}

export function hostCanaryEvidencePath(root = repositoryRoot()): string {
  return resolve(root, "supabase/.temp/onda1-egress-canary/host-control.json");
}

export function hostCanaryEvidenceReadPath(root = repositoryRoot(), configuredPath?: string): string {
  return configuredPath
    ? isAbsolute(configuredPath) ? resolve(configuredPath) : resolve(root, configuredPath)
    : hostCanaryEvidencePath(root);
}

export function hasExplicitCanaryConfirmation(args: readonly string[]): boolean {
  return args.includes("--apply") && args.includes(REQUIRED_CONFIRMATION);
}

function printResult(result: CanaryResult): void {
  console.log(JSON.stringify({ state: result.state, code: result.code }));
  if (result.state !== "PASS") process.exitCode = 1;
}

async function runHostControl(endpoint: string | undefined, env: NodeJS.ProcessEnv): Promise<void> {
  const path = hostCanaryEvidencePath();
  mkdirSync(dirname(path), { recursive: true, mode: 0o700 });
  rmSync(path, { force: true });

  const configuredNonce = env.ONDA1_EGRESS_NONCE;
  const nonce = configuredNonce && validCanaryNonce(configuredNonce)
    ? configuredNonce
    : randomBytes(24).toString("base64url");
  const result = !endpoint
    ? { state: "CONTROL_FAILED" as const, code: "external-endpoint-not-configured" }
    : configuredNonce && !validCanaryNonce(configuredNonce)
      ? { state: "CONTROL_FAILED" as const, code: "nonce-configuration-invalid" }
      : await checkHostPositiveControl(endpoint, nonce);
  const evidence: HostCanaryEvidence = {
    version: 1,
    ...result,
    endpointFingerprint: fingerprintEndpoint(endpoint ?? ""),
    nonce,
    checkedAt: Date.now(),
  };
  writeFileSync(path, JSON.stringify(evidence, null, 2), { encoding: "utf8", mode: 0o600 });
  printResult(result);
}

async function runIsolatedProbe(endpoint: string | undefined, env: NodeJS.ProcessEnv): Promise<void> {
  if (!endpoint) {
    printResult({ state: "INCONCLUSIVE", code: "external-endpoint-not-configured" });
    return;
  }
  const path = hostCanaryEvidenceReadPath(repositoryRoot(), env.ONDA1_HOST_CONTROL_EVIDENCE_PATH);
  if (!existsSync(path)) {
    printResult({ state: "INCONCLUSIVE", code: "host-positive-control-evidence-missing" });
    return;
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(readFileSync(path, "utf8"));
  } catch {
    printResult({ state: "INCONCLUSIVE", code: "host-positive-control-evidence-invalid" });
    return;
  }
  const evidence = validateHostCanaryEvidence(parsed, endpoint);
  if (!evidence) {
    printResult({ state: "INCONCLUSIVE", code: "host-positive-control-evidence-stale-or-mismatched" });
    return;
  }

  printResult(await checkIsolatedProcessEgress({
    externalBaseUrl: endpoint,
    localControlBaseUrl: env.ONDA1_LOCAL_CONTROL_URL ?? DEFAULT_LOCAL_CONTROL_URL,
    hostPositiveControl: evidence.state,
    nonce: evidence.nonce,
  }));
}

export async function runEgressCanary(args: readonly string[], env: NodeJS.ProcessEnv = process.env): Promise<void> {
  if (args.includes("round")) {
    const { executeDisposableRound, ROUND_PLAN } = await import("./disposable-egress-round");
    if (!args.includes("--apply") || !args.includes("--confirm=game-felicidade-disposable-egress-round")) {
      console.log(JSON.stringify(ROUND_PLAN, null, 2));
      return; // Plan only: no Docker, filesystem mutation or network.
    }
    await executeDisposableRound();
    return;
  }
  const mode = args.find((arg) => arg === "host" || arg === "isolated");
  if (!mode) {
    printResult({ state: "CONTROL_FAILED", code: "mode-must-be-host-or-isolated" });
    return;
  }
  if (!hasExplicitCanaryConfirmation(args)) {
    console.log(`No network request made. To run ${mode} mode, pass --apply ${REQUIRED_CONFIRMATION}.`);
    return;
  }

  if (mode === "host") await runHostControl(env.ONDA1_EGRESS_CANARY_URL, env);
  else await runIsolatedProbe(env.ONDA1_EGRESS_CANARY_URL, env);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  runEgressCanary(process.argv.slice(2)).catch(() => {
    console.log(JSON.stringify({ state: "INCONCLUSIVE", code: "canary-runner-failed" }));
    process.exitCode = 1;
  });
}
