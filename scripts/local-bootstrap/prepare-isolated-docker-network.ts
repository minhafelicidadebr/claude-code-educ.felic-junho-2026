import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import { fingerprintEndpoint, validateHostCanaryEvidence, type RuntimeCanaryResult } from "./host-canary-evidence";
import type { CanaryProfile } from "./egress-canary-core";

export const ISOLATED_NETWORK_NAME = "game-felicidade-onda1-egress-deny";
export const ISOLATION_LABEL = "com.game-felicidade.disposable-profile";
export const ISOLATION_LABEL_VALUE = "onda1";
export const LOOPBACK_BINDING_OPTION = "com.docker.network.bridge.host_binding_ipv4";

export type ExternalProbeState = "blocked" | "reachable" | "not-run" | "inconclusive";
export interface EgressCanaryEvidence {
  hostCanReachCanary: boolean;
  postgresCanReachInternalControl: boolean;
  edgeCanReachInternalControl: boolean;
  postgresExternalProbe: ExternalProbeState;
  edgeExternalProbe: ExternalProbeState;
}
export interface EgressCanaryAssessment {
  state: "PASS" | "FAIL" | "INCONCLUSIVE";
  reasons: string[];
}

export interface DockerContainerInspectionLike {
  Config?: { Env?: unknown };
  HostConfig?: {
    Binds?: unknown;
    CapAdd?: unknown;
    ExtraHosts?: unknown;
    NetworkMode?: unknown;
    PortBindings?: unknown;
    Privileged?: unknown;
  };
  Mounts?: unknown;
  NetworkSettings?: { Networks?: unknown; Ports?: unknown };
}

/** Require reachable positive controls before treating a failed external probe as isolation. */
export function assessEgressCanary(evidence: EgressCanaryEvidence): EgressCanaryAssessment {
  if (evidence.postgresExternalProbe === "reachable" || evidence.edgeExternalProbe === "reachable") {
    return { state: "FAIL", reasons: ["at least one runtime reached the external canary"] };
  }

  const reasons: string[] = [];
  if (evidence.hostCanReachCanary !== true) reasons.push("host positive control did not reach the controlled endpoint");
  if (evidence.postgresCanReachInternalControl !== true) reasons.push("Postgres could not reach its local positive control");
  if (evidence.edgeCanReachInternalControl !== true) reasons.push("Edge Runtime could not reach its local positive control");
  if (evidence.postgresExternalProbe === "not-run") reasons.push("Postgres external probe was not run");
  if (evidence.edgeExternalProbe === "not-run") reasons.push("Edge Runtime external probe was not run");
  if (!["blocked", "reachable", "not-run"].includes(evidence.postgresExternalProbe)) reasons.push("Postgres external probe was inconclusive or invalid");
  if (!["blocked", "reachable", "not-run"].includes(evidence.edgeExternalProbe)) reasons.push("Edge Runtime external probe was inconclusive or invalid");
  if (reasons.length > 0) return { state: "INCONCLUSIVE", reasons };

  return { state: "PASS", reasons: ["both runtime probes were blocked while host and local controls succeeded"] };
}

/** Adapters return PASS only after their own local positive control and external transport proof. */
export function assessRuntimeCanaries(
  endpoint: string, hostEvidence: unknown, postgres: RuntimeCanaryResult, edge: RuntimeCanaryResult, now = Date.now(),
  postflightHostEvidence?: unknown,
  profile: CanaryProfile = "public-https",
): EgressCanaryAssessment {
  const host = validateHostCanaryEvidence(hostEvidence, endpoint, now, profile);
  const externalState = (result: RuntimeCanaryResult, runtime: RuntimeCanaryResult["runtime"]): ExternalProbeState => {
    if (result.state === "FAIL") return "reachable";
    const bound = host && (result.profile ?? "public-https") === profile && result.runtime === runtime && result.nonce === host.nonce &&
      result.endpointFingerprint === fingerprintEndpoint(endpoint) && Number.isFinite(result.checkedAt) &&
      result.checkedAt >= host.checkedAt && result.checkedAt <= now && now - result.checkedAt <= 120_000;
    return bound && result.state === "PASS" ? "blocked" : "inconclusive";
  };
  const assessment = assessEgressCanary({
    hostCanReachCanary: host !== null,
    postgresCanReachInternalControl: postgres.state === "PASS" || postgres.state === "FAIL",
    edgeCanReachInternalControl: edge.state === "PASS" || edge.state === "FAIL",
    postgresExternalProbe: externalState(postgres, "postgres"), edgeExternalProbe: externalState(edge, "edge"),
  });
  if (assessment.state !== "PASS") return assessment;
  // A timeout is not isolation if the endpoint became unavailable during the probes.
  const postflight = validateHostCanaryEvidence(postflightHostEvidence, endpoint, now, profile);
  if (!postflight || postflight.nonce !== host?.nonce ||
    postflight.checkedAt < Math.max(postgres.checkedAt, edge.checkedAt)) {
    return { state: "INCONCLUSIVE", reasons: ["host endpoint was not revalidated with the same nonce after both runtime probes"] };
  }
  return assessment;
}

export function buildNetworkCreateArgs(): string[] {
  return [
    "network",
    "create",
    "--driver",
    "bridge",
    "--internal",
    "--opt",
    `${LOOPBACK_BINDING_OPTION}=127.0.0.1`,
    "--label",
    `${ISOLATION_LABEL}=${ISOLATION_LABEL_VALUE}`,
    ISOLATED_NETWORK_NAME,
  ];
}

export function validateIsolatedNetwork(network: unknown, expectedNetworkName = ISOLATED_NETWORK_NAME): string[] {
  if (!network || typeof network !== "object") return ["Docker did not return a network object"];

  const value = network as Record<string, unknown>;
  const labels = value.Labels && typeof value.Labels === "object" ? (value.Labels as Record<string, unknown>) : {};
  const options = value.Options && typeof value.Options === "object" ? (value.Options as Record<string, unknown>) : {};
  const attached = value.Containers && typeof value.Containers === "object" ? Object.keys(value.Containers) : [];
  const errors: string[] = [];

  if (value.Name !== expectedNetworkName) errors.push("network name does not match this disposable profile");
  if (typeof value.Id !== "string" || value.Id.length === 0) errors.push("Docker did not return the isolated network ID");
  if (value.Driver !== "bridge" || value.Scope !== "local") errors.push("network must use the local bridge driver");
  if (value.Internal !== true) errors.push("network must be internal (no default external route)");
  if (options[LOOPBACK_BINDING_OPTION] !== "127.0.0.1") errors.push("published ports must bind to 127.0.0.1");
  if (labels[ISOLATION_LABEL] !== ISOLATION_LABEL_VALUE) errors.push("network is missing the expected project profile label");
  if (attached.length > 0) errors.push("refusing to reuse a network that already has attached containers");

  return errors;
}

/** Validate post-start `docker inspect` data without starting or changing containers. */
export function validateContainerIsolation(
  container: DockerContainerInspectionLike,
  expectedNetworkName = ISOLATED_NETWORK_NAME,
): string[] {
  if (!container || typeof container !== "object") return ["Docker did not return a container inspection object"];

  const hostConfig = container.HostConfig && typeof container.HostConfig === "object" ? container.HostConfig : {};
  const networkSettings =
    container.NetworkSettings && typeof container.NetworkSettings === "object" ? container.NetworkSettings : {};
  const config = container.Config && typeof container.Config === "object" ? container.Config : {};
  const errors = new Set<string>();

  if (hostConfig.NetworkMode === "host" || String(hostConfig.NetworkMode ?? "").startsWith("container:")) {
    errors.add("container uses host or another container network namespace");
  }
  if (hostConfig.Privileged === true) errors.add("privileged containers can bypass network controls");
  if (Array.isArray(hostConfig.CapAdd) && hostConfig.CapAdd.some((cap) => ["NET_ADMIN", "SYS_ADMIN"].includes(String(cap).toUpperCase()))) {
    errors.add("container has a capability that can alter network or host isolation");
  }

  const networks = networkSettings.Networks && typeof networkSettings.Networks === "object"
    ? Object.keys(networkSettings.Networks as Record<string, unknown>)
    : [];
  if (networks.length !== 1 || networks[0] !== expectedNetworkName) {
    errors.add(`container must attach only to ${expectedNetworkName}`);
  }

  for (const ports of [networkSettings.Ports, hostConfig.PortBindings]) {
    if (!ports || typeof ports !== "object") continue;
    for (const [port, bindings] of Object.entries(ports as Record<string, unknown>)) {
      if (bindings === null) continue;
      if (!Array.isArray(bindings)) {
        errors.add(`published port ${port} has an invalid inspection shape`);
        continue;
      }
      for (const binding of bindings) {
        const hostIp = binding && typeof binding === "object" ? (binding as Record<string, unknown>).HostIp : undefined;
        if (hostIp !== "127.0.0.1") errors.add(`published port ${port} is not bound only to 127.0.0.1`);
      }
    }
  }

  if (Array.isArray(config.Env) && config.Env.some((entry) => {
    if (typeof entry !== "string") return false;
    const [key, ...value] = entry.split("=");
    return ["http_proxy", "https_proxy", "all_proxy"].includes(key.toLowerCase()) && value.join("=").length > 0;
  })) {
    errors.add("container has a configured outbound proxy path");
  }

  const extraHosts = Array.isArray(hostConfig.ExtraHosts) ? hostConfig.ExtraHosts : [];
  if (extraHosts.some((entry) => typeof entry === "string" && /host\.docker\.internal|host-gateway/i.test(entry))) {
    errors.add("container has a host gateway alias that could bypass network isolation");
  }

  const mounts = [
    ...(Array.isArray(container.Mounts) ? container.Mounts : []),
    ...(Array.isArray(hostConfig.Binds) ? hostConfig.Binds : []),
  ];
  if (mounts.some((mount) => {
    const value = typeof mount === "string"
      ? mount
      : mount && typeof mount === "object"
        ? `${String((mount as Record<string, unknown>).Source ?? "")} ${String((mount as Record<string, unknown>).Destination ?? "")}`
        : "";
    return /docker\.sock|docker_engine/i.test(value);
  })) {
    errors.add("container can control the Docker daemon through a mounted socket");
  }

  return [...errors];
}

function runDocker(args: string[]) {
  return spawnSync("docker", args, { encoding: "utf8", windowsHide: true });
}

function inspectNetwork(): Record<string, unknown> {
  const result = runDocker(["network", "inspect", ISOLATED_NETWORK_NAME]);
  if (result.status !== 0) throw new Error("Docker could not inspect the project network");

  let parsed: unknown;
  try {
    parsed = JSON.parse(result.stdout ?? "");
  } catch {
    throw new Error("Docker returned invalid network inspection data");
  }

  if (!Array.isArray(parsed) || parsed.length !== 1 || !parsed[0] || typeof parsed[0] !== "object") {
    throw new Error("Docker returned an unexpected network inspection shape");
  }

  return parsed[0] as Record<string, unknown>;
}

export function prepareIsolatedNetwork(): void {
  const daemon = runDocker(["info", "--format", "{{.ServerVersion}}"]);
  if (daemon.status !== 0) throw new Error("Docker daemon is unavailable; no network was created");

  const existing = runDocker(["network", "inspect", ISOLATED_NETWORK_NAME]);
  if (existing.status !== 0) {
    const created = runDocker(buildNetworkCreateArgs());
    if (created.status !== 0) throw new Error("Could not create the project-scoped internal network");
  }

  const network = inspectNetwork();
  const errors = validateIsolatedNetwork(network);
  if (errors.length > 0) throw new Error(`Isolated network check failed: ${errors.join("; ")}`);
  const networkId = String(network.Id);

  console.log(`PASS: ${ISOLATED_NETWORK_NAME} is an empty internal bridge with host bindings pinned to 127.0.0.1.`);
  console.log("No Supabase service or container was started.");
  console.log(`When all other gates pass, use the pinned Supabase CLI with --network-id ${networkId}.`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    prepareIsolatedNetwork();
  } catch (error) {
    console.error(error instanceof Error ? error.message : "Isolated network preparation failed");
    process.exitCode = 1;
  }
}
