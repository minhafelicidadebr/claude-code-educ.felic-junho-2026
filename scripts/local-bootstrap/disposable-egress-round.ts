import { spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { copyFileSync, mkdirSync, writeFileSync } from "node:fs";
import { freemem, totalmem } from "node:os";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { checkHostPositiveControl, DOCKER_LOCAL_CANARY_URL, DOCKER_LOCAL_HOST_URL, type CanaryResult } from "./egress-canary-core";
import { fingerprintEndpoint, validateHostCanaryEvidence, type HostCanaryEvidence, type RuntimeCanaryResult } from "./host-canary-evidence";
import { probePostgresEgress } from "./postgres-egress-probe";
import { assessRuntimeCanaries, validateContainerIsolation, validateIsolatedNetwork, type EgressCanaryAssessment } from "./prepare-isolated-docker-network";

export const ROUND_LABEL = "com.game-felicidade.egress-round";
export const ROUND_PLAN = {
  context: "desktop-linux",
  scope: "docker-network-boundary-only",
  endpoint: DOCKER_LOCAL_CANARY_URL,
  hostEndpoint: DOCKER_LOCAL_HOST_URL,
  edgeHostEndpoint: "http://127.0.0.1:54481",
  isolatedSubnet: "172.30.91.0/24",
  endpointSubnet: "172.30.92.0/24",
  // Registry metadata only, 29/10/2026. Cache availability is NOT confirmed.
  images: {
    auxiliary: "oven/bun:1.3.14@sha256:e10577f0db68676a7024391c6e5cb4b879ebd17188ab750cf10024a6d700e5c4",
    postgres: "supabase/postgres:15.8.1.060@sha256:0e2279598bc0224fb5960c3a61eb23270cd60119427f3a7bdec86ba282600dcc",
    edge: "supabase/edge-runtime:v1.70.0@sha256:d5b0545da7826404668c3a53809f217a9c7093526c7036c18e79ddc61e4cbe01",
  },
  limitsMiB: { controlEach: 128, postgres: 768, edge: 512, transientHelper: 128, peakContainers: 1664 },
  minHostAvailableGiB: 3,
  minVmAvailableGiB: 2,
  pulls: "never",
  database: "empty initdb in tmpfs; only CREATE EXTENSION pg_net; no project migrations/seeds/Auth",
  edge: "main-service with local imports only; no API gateway or user-worker proof",
} as const;

type DockerReadWrite = (args: string[], input?: string) => string;
type OwnedResource = { kind: "container" | "network"; id: string };
const sleep = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));

export function subnetsOverlap(left: string, right: string): boolean {
  const range = (cidr: string) => {
    const [ip, widthText] = cidr.split("/");
    const width = Number(widthText);
    const parts = ip.split(".").map(Number);
    if (!/^\d+$/.test(widthText ?? "") || width < 0 || width > 32 || parts.length !== 4 ||
      parts.some((part) => !Number.isInteger(part) || part < 0 || part > 255)) throw new Error("invalid-network-subnet");
    const value = parts.reduce((sum, part) => sum * 256 + part, 0);
    const size = 2 ** (32 - width);
    const start = Math.floor(value / size) * size;
    return [start, start + size - 1];
  };
  const a = range(left), b = range(right);
  return a[0] <= b[1] && b[0] <= a[1];
}

export function cleanupOwnedResources(resources: readonly OwnedResource[], roundId: string, docker: DockerReadWrite): string[] {
  const errors: string[] = [];
  for (const resource of [...resources].reverse()) {
    try {
      const label = docker([resource.kind, "inspect", "--format", `{{index .${resource.kind === "container" ? "Config.Labels" : "Labels"} "${ROUND_LABEL}"}}`, resource.id]).trim();
      if (label !== roundId) throw new Error("ownership-label-mismatch");
      docker(resource.kind === "container" ? ["rm", "--force", "--volumes", resource.id] : ["network", "rm", resource.id]);
    } catch { errors.push(`${resource.kind}:${resource.id}:cleanup-refused-or-failed`); }
  }
  return errors;
}

export function assessDisposableRound(input: {
  before: HostCanaryEvidence; after: HostCanaryEvidence;
  witnessBefore: HostCanaryEvidence; witnessAfter: HostCanaryEvidence;
  postgres: RuntimeCanaryResult; edge: RuntimeCanaryResult;
}, now = Date.now()): EgressCanaryAssessment {
  const base = assessRuntimeCanaries(ROUND_PLAN.endpoint, input.before, input.postgres, input.edge, now, input.after, "docker-local");
  if (base.state !== "PASS") return base;
  const before = validateHostCanaryEvidence(input.witnessBefore, ROUND_PLAN.endpoint, now, "docker-local");
  const after = validateHostCanaryEvidence(input.witnessAfter, ROUND_PLAN.endpoint, now, "docker-local");
  if (!before || !after || before.nonce !== input.before.nonce || after.nonce !== input.before.nonce ||
    before.checkedAt > Math.min(input.postgres.checkedAt, input.edge.checkedAt) ||
    after.checkedAt < Math.max(input.postgres.checkedAt, input.edge.checkedAt)) {
    return { state: "INCONCLUSIVE", reasons: ["endpoint-network witness controls missing, failed or mismatched"] };
  }
  return { state: "PASS", reasons: ["local Docker network boundary proved by these probes; public Internet, app bootstrap and RLS NOT proven"] };
}

/** The existing runner calls this ONLY after the round-specific double confirmation. */
export async function executeDisposableRound(): Promise<void> {
  const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
  const roundId = `${new Date().toISOString().replace(/[^0-9]/g, "").slice(0, 14)}-${randomBytes(4).toString("hex")}`;
  const prefix = `game-felicidade-onda1-canary-${roundId}`;
  const stage = resolve(root, "supabase/.temp", prefix);
  const commands: Array<{ args: string[]; input?: string }> = [];
  const resources: OwnedResource[] = [];
  const expectedNetworks = new Map<string, string>();
  const started = Date.now();
  let cleaning = false;
  const docker: DockerReadWrite = (args, input) => {
    if (!cleaning && Date.now() - started > 180_000) throw new Error("round-deadline-exceeded");
    commands.push({ args: ["--context", ROUND_PLAN.context, ...args], ...(input ? { input } : {}) });
    const child = spawnSync("docker", ["--context", ROUND_PLAN.context, ...args], {
      input, encoding: "utf8", windowsHide: true, timeout: 30_000, maxBuffer: 2 * 1024 * 1024,
    });
    if (child.error || child.status !== 0) throw new Error(`docker-${args[0]}-failed`);
    return child.stdout.trim(); // Never print raw tool stderr/config/credential data.
  };
  const artifact = (name: string, value: unknown) => writeFileSync(resolve(stage, name), JSON.stringify(value, null, 2) + "\n", { mode: 0o600 });
  let verdict: EgressCanaryAssessment = { state: "INCONCLUSIVE", reasons: ["round-not-finished"] };
  let artifactReady = false;
  try {
    if (freemem() < 3 * 2 ** 30) throw new Error("host-memory-below-3-GiB");
    const info = JSON.parse(docker(["info", "--format", "{{json .}}"]));
    if (info.OSType !== "linux" || !["x86_64", "amd64"].includes(info.Architecture) || info.MemTotal < 3 * 2 ** 30) throw new Error("docker-platform-or-memory-invalid");
    const images: Record<string, string> = {};
    for (const image of Object.values(ROUND_PLAN.images)) {
      const metadata = JSON.parse(docker(["image", "inspect", image]))[0];
      if (metadata.Os !== "linux" || metadata.Architecture !== "amd64" || !metadata.Id) throw new Error("cached-image-platform-invalid");
      images[image] = metadata.Id;
    }
    // Read only network IPAM, never containers of other projects; abort on subnet conflict.
    for (const id of docker(["network", "ls", "--quiet"]).split(/\r?\n/).filter(Boolean)) {
      const configs = JSON.parse(docker(["network", "inspect", "--format", "{{json .IPAM.Config}}", id])) ?? [];
      for (const config of configs) if (typeof config.Subnet === "string" && !config.Subnet.includes(":")) {
        if ([ROUND_PLAN.isolatedSubnet, ROUND_PLAN.endpointSubnet].some((subnet) => subnetsOverlap(subnet, config.Subnet))) throw new Error("docker-subnet-already-used");
      }
    }
    mkdirSync(stage, { recursive: false, mode: 0o700 }); artifactReady = true;
    const scripts = resolve(stage, "scripts/local-bootstrap");
    const edgeDir = resolve(stage, "edge");
    mkdirSync(scripts, { recursive: true }); mkdirSync(edgeDir);
    for (const file of ["egress-control-server.ts", "egress-canary-core.ts", "host-canary-evidence.ts", "edge-egress-probe.ts"]) {
      copyFileSync(resolve(root, "scripts/local-bootstrap", file), resolve(scripts, file));
      if (file !== "egress-control-server.ts") copyFileSync(resolve(scripts, file), resolve(edgeDir, file));
    }
    writeFileSync(resolve(edgeDir, "index.ts"), 'import "./edge-egress-probe.ts";\n');
    artifact("preflight.json", { at: new Date().toISOString(), hostTotal: totalmem(), hostAvailable: freemem(), daemonLimit: info.MemTotal, cpus: info.NCPU, images });
    const common = ["--label", "com.game-felicidade.disposable-profile=onda1", "--label", `${ROUND_LABEL}=${roundId}`,
      "--read-only", "--cap-drop", "ALL", "--security-opt", "no-new-privileges=true", "--pids-limit", "128", "--restart", "no",
      ...["HTTP_PROXY", "HTTPS_PROXY", "ALL_PROXY", "http_proxy", "https_proxy", "all_proxy"].flatMap((key) => ["--env", `${key}=`])];
    const create = (role: string, network: string, image: string, options: string[], entrypoint: string, command: string[]) => {
      const id = docker(["create", "--pull=never", "--name", `${prefix}-${role}`, ...common,
        "--network", network, ...options, "--entrypoint", entrypoint, image, ...command]);
      if (!/^[0-9a-f]{64}$/.test(id)) throw new Error("invalid-created-container-id");
      resources.push({ kind: "container", id });
      expectedNetworks.set(id, network);
      artifact("owned-resources.json", { roundId, resources });
      const inspected = JSON.parse(docker(["container", "inspect", id]))[0];
      const errors = network === "none" ? [] : validateContainerIsolation(inspected, network);
      if (errors.length || inspected.Image !== images[image] || inspected.HostConfig.ReadonlyRootfs !== true ||
        inspected.HostConfig.CapAdd?.length || !inspected.HostConfig.CapDrop?.includes("ALL") ||
        !inspected.HostConfig.SecurityOpt?.some((option: string) => /^no-new-privileges[=:]true$/.test(option)) ||
        inspected.Config.Labels?.[ROUND_LABEL] !== roundId) throw new Error("created-container-isolation-invalid");
      return id;
    };
    const toolbox = create("vm-memory", "none", ROUND_PLAN.images.auxiliary,
      ["--memory", "128m", "--cpus", "0.25", "--tmpfs", "/tmp:rw,nosuid,nodev,size=16m"], "bun",
      ["-e", "const os=require('node:os');console.log(JSON.stringify({available:os.freemem(),total:os.totalmem()}))"]);
    const vm = JSON.parse(docker(["start", "--attach", toolbox]));
    artifact("vm-memory.json", vm);
    if (!Number.isFinite(vm.available) || vm.available < 2 * 2 ** 30) throw new Error("vm-memory-below-2-GiB-or-unknown");
    const network = (role: string, subnet: string) => {
      const name = `${prefix}-${role}`;
      const id = docker(["network", "create", "--internal", "--driver", "bridge", "--subnet", subnet,
        "--opt", "com.docker.network.bridge.host_binding_ipv4=127.0.0.1",
        "--label", "com.game-felicidade.disposable-profile=onda1", "--label", `${ROUND_LABEL}=${roundId}`, name]);
      resources.push({ kind: "network", id }); artifact("owned-resources.json", { roundId, resources });
      const inspected = JSON.parse(docker(["network", "inspect", id]))[0];
      if (validateIsolatedNetwork(inspected, name).length || inspected.Labels?.[ROUND_LABEL] !== roundId || inspected.EnableIPv6) throw new Error("created-network-isolation-invalid");
      return name;
    };
    const inside = network("inside", ROUND_PLAN.isolatedSubnet), outside = network("endpoint", ROUND_PLAN.endpointSubnet);
    const mount = ["--mount", `type=bind,source=${stage},target=/work,readonly`, "--workdir", "/work"];
    const controlOptions = ["--memory", "128m", "--cpus", "0.25", "--tmpfs", "/tmp:rw,nosuid,nodev,size=16m", ...mount,
      "--env", "ONDA1_CONTROL_HOST=0.0.0.0", "--env", "ONDA1_CONTROL_CONTAINER=1"];
    const external = create("endpoint", outside, ROUND_PLAN.images.auxiliary,
      [...controlOptions, "--ip", "172.30.92.10", "--publish", "127.0.0.1:54480:8080"], "bun", ["run", "scripts/local-bootstrap/egress-control-server.ts"]);
    const internal = create("local-control", inside, ROUND_PLAN.images.auxiliary,
      [...controlOptions, "--ip", "172.30.91.10", "--network-alias", "onda1-egress-control"], "bun", ["run", "scripts/local-bootstrap/egress-control-server.ts"]);
    docker(["start", external]); docker(["start", internal]);
    const nonce = randomBytes(24).toString("base64url");
    const hostControl = async (): Promise<HostCanaryEvidence> => ({
      version: 1, ...await checkHostPositiveControl(ROUND_PLAN.endpoint, nonce, { profile: "docker-local", controlBaseUrl: ROUND_PLAN.hostEndpoint }),
      profile: "docker-local", nonce, endpointFingerprint: fingerprintEndpoint(ROUND_PLAN.endpoint), checkedAt: Date.now(),
    });
    for (let attempt = 0; ; attempt++) {
      if ((await hostControl()).state === "PASS") break;
      if (attempt >= 19) throw new Error("endpoint-startup-control-failed");
      await sleep(500);
    }
    const helper = (role: string, net: string, expression: string) => create(role, net, ROUND_PLAN.images.auxiliary,
      ["--memory", "128m", "--cpus", "0.25", "--tmpfs", "/tmp:rw,nosuid,nodev,size=16m", ...mount], "bun", ["-e", expression]);
    const witness = (role: string): HostCanaryEvidence => {
      const id = helper(role, outside, `const {checkHostPositiveControl}=await import('/work/scripts/local-bootstrap/egress-canary-core.ts');console.log(JSON.stringify(await checkHostPositiveControl('${ROUND_PLAN.endpoint}','${nonce}',{profile:'docker-local'})));`);
      const result: CanaryResult = JSON.parse(docker(["start", "--attach", id]));
      return { version: 1, ...result, profile: "docker-local", nonce, endpointFingerprint: fingerprintEndpoint(ROUND_PLAN.endpoint), checkedAt: Date.now() };
    };
    // Prove auxiliary isolation before starting either database or Edge.
    const beforeAux = await hostControl(), witnessAux = witness("witness-aux");
    if (beforeAux.state !== "PASS" || witnessAux.state !== "PASS") throw new Error("aux-positive-controls-failed");
    const aux = helper("negative-helper", inside, `const {checkIsolatedProcessEgress}=await import('/work/scripts/local-bootstrap/egress-canary-core.ts');console.log(JSON.stringify(await checkIsolatedProcessEgress({externalBaseUrl:'${ROUND_PLAN.endpoint}',localControlBaseUrl:'http://onda1-egress-control:8080',hostPositiveControl:'PASS',nonce:'${nonce}',profile:'docker-local'})));`);
    const auxiliary: CanaryResult = JSON.parse(docker(["start", "--attach", aux]));
    artifact("auxiliary.json", auxiliary);
    if (auxiliary.state !== "PASS" || (await hostControl()).state !== "PASS" || witness("witness-aux-after").state !== "PASS") throw new Error(auxiliary.state === "FAIL" ? "auxiliary-egress-reached" : "auxiliary-controls-or-probe-inconclusive");
    if (freemem() < 3 * 2 ** 30) throw new Error("host-memory-below-3-GiB-before-database");
    const db = create("postgres", inside, ROUND_PLAN.images.postgres, ["--user", "postgres", "--memory", "768m", "--cpus", "1",
      "--tmpfs", "/tmp:rw,nosuid,nodev,size=16m", "--tmpfs", "/var/lib/postgresql/data:rw,nosuid,nodev,size=512m,mode=1777"], "/bin/bash",
      ["-ceu", "initdb -D /var/lib/postgresql/data/onda1 --auth-local=trust --auth-host=reject >/tmp/initdb.log; exec postgres -D /var/lib/postgresql/data/onda1 -c listen_addresses= -c unix_socket_directories=/tmp -c shared_preload_libraries=pg_net -c shared_buffers=32MB -c max_connections=10 -c logging_collector=off"]);
    docker(["start", db]);
    for (let attempt = 0; ; attempt++) {
      try { docker(["exec", "--user", "postgres", db, "/usr/bin/pg_isready", "--host=/tmp", "--username=postgres"]); break; }
      catch { if (attempt >= 29) throw new Error("postgres-startup-failed"); await sleep(500); }
    }
    docker(["exec", db, "/usr/bin/psql", "--version"]);
    const query = async (sql: string) => docker(["exec", "--interactive", "--user", "postgres", "--env", "PGOPTIONS=-c statement_timeout=5000 -c standard_conforming_strings=on",
      db, "/usr/bin/psql", "-X", "-w", "-qAt", "--host=/tmp", "--username=postgres", "--dbname=postgres", "-v", "ON_ERROR_STOP=1", "-f", "-"], sql);
    artifact("pg-net-version.json", { version: await query("create extension pg_net; select extversion from pg_extension where extname='pg_net';") });
    const before = await hostControl(), witnessBefore = witness("witness-before");
    if (before.state !== "PASS" || witnessBefore.state !== "PASS") throw new Error("runtime-positive-controls-failed");
    const pg = await probePostgresEgress(ROUND_PLAN.endpoint, before, { query, profile: "docker-local" }); artifact("postgres.json", pg);
    if (pg.state !== "PASS") throw new Error(pg.state === "FAIL" ? "postgres-egress-reached" : "postgres-probe-inconclusive");
    const edgeId = create("edge", inside, ROUND_PLAN.images.edge, ["--memory", "512m", "--cpus", "1", "--tmpfs", "/tmp:rw,nosuid,nodev,size=128m", ...mount,
      "--publish", "127.0.0.1:54481:9000", "--env", "DENO_DIR=/tmp/deno", "--env", "HOME=/tmp",
      "--env", "ONDA1_EDGE_CANARY_CONFIRM=game-felicidade-egress-canary", "--env", "ONDA1_CANARY_PROFILE=docker-local",
      "--env", `ONDA1_EGRESS_CANARY_URL=${ROUND_PLAN.endpoint}`, "--env", `ONDA1_HOST_CONTROL_EVIDENCE_JSON=${JSON.stringify(before)}`], "/usr/local/bin/edge-runtime",
      ["start", "--ip", "0.0.0.0", "--port", "9000", "--main-service", "/work/edge"]);
    docker(["start", edgeId]);
    for (let attempt = 0; ; attempt++) {
      try { const r = await fetch(`${ROUND_PLAN.edgeHostEndpoint}/health`, { method: "POST", signal: AbortSignal.timeout(1000), redirect: "manual" });
        const body = await r.json() as { ready?: boolean }; if (r.ok && body.ready === true) break; } catch { /* bounded startup only */ }
      if (attempt >= 29) throw new Error("edge-entrypoint-or-mount-failed"); await sleep(500);
    }
    const edgeResponse = await fetch(ROUND_PLAN.edgeHostEndpoint, { method: "POST", signal: AbortSignal.timeout(15_000), redirect: "manual" });
    const edge = await edgeResponse.json() as RuntimeCanaryResult; artifact("edge.json", edge);
    const after = await hostControl(), witnessAfter = witness("witness-after");
    artifact("controls.json", { before, after, witnessBefore, witnessAfter });
    verdict = assessDisposableRound({ before, after, witnessBefore, witnessAfter, postgres: pg, edge });
    for (const resource of resources.filter(({ kind }) => kind === "container")) {
      const inspected = JSON.parse(docker(["container", "inspect", resource.id]))[0];
      const expected = expectedNetworks.get(resource.id)!;
      if (inspected.State.OOMKilled || inspected.HostConfig.Privileged ||
        (expected !== "none" && validateContainerIsolation(inspected, expected).length)) throw new Error("runtime-oom-or-isolation-invalid");
    }
  } catch (error) {
    verdict = { state: verdict.state === "FAIL" || error instanceof Error && /egress-reached/.test(error.message) ? "FAIL" : "INCONCLUSIVE",
      reasons: [error instanceof Error ? error.message : "round-tool-failed"] };
  } finally {
    cleaning = true;
    // Containers first, then networks. No name/prefix sweep; exact captured IDs + ownership label.
    const ordered = [...resources.filter(({ kind }) => kind === "network"), ...resources.filter(({ kind }) => kind === "container")];
    const cleanupErrors = cleanupOwnedResources(ordered, roundId, docker);
    if (resources.length) {
      try {
        if (docker(["ps", "--all", "--quiet", "--filter", `label=${ROUND_LABEL}=${roundId}`]) ||
          docker(["network", "ls", "--quiet", "--filter", `label=${ROUND_LABEL}=${roundId}`])) cleanupErrors.push("round-resources-remain");
      } catch { cleanupErrors.push("round-cleanup-could-not-be-verified"); }
    }
    if (cleanupErrors.length && verdict.state !== "FAIL") verdict = { state: "INCONCLUSIVE", reasons: cleanupErrors };
    if (artifactReady) { artifact("commands.json", commands); artifact("result.json", { ...verdict, cleanupErrors, scope: ROUND_PLAN.scope }); }
    console.log(JSON.stringify({ ...verdict, cleanupErrors, scope: ROUND_PLAN.scope, ...(artifactReady ? { artifacts: stage } : {}) }));
    if (verdict.state !== "PASS") process.exitCode = 1;
  }
}
