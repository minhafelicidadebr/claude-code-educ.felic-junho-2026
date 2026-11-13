import { describe, expect, it, vi } from "vitest";
import { createEdgeCanaryHandler } from "./edge-egress-probe";
import { probePostgresEgress, runPostgresEgressProbe } from "./postgres-egress-probe";
import { fingerprintEndpoint, bindRuntimeResult, type RuntimeCanaryResult } from "./host-canary-evidence";
import { assessEgressCanary, assessRuntimeCanaries, type EgressCanaryEvidence } from "./prepare-isolated-docker-network";
import { checkHostPositiveControl, checkIsolatedProcessEgress, DEFAULT_LOCAL_CONTROL_URL } from "./egress-canary-core";
import { DOCKER_LOCAL_CANARY_URL, DOCKER_LOCAL_HOST_URL, validateCanaryEndpoint, validateExternalCanaryEndpoint } from "./egress-canary-core";
import { assessDisposableRound, cleanupOwnedResources, ROUND_PLAN, subnetsOverlap } from "./disposable-egress-round";
import { runEgressCanary } from "./run-egress-canary";
import { validateHostCanaryEvidence } from "./host-canary-evidence";

const endpoint = "https://93.184.216.34/game-felicidade"; // synthetic transport; never contacted
const nonce = "synthetic-runtime-nonce-20261029";
const now = () => 2_000;
const host = { version: 1, state: "PASS", code: "host-positive-control-passed", nonce, checkedAt: 1_000, endpointFingerprint: fingerprintEndpoint(endpoint) } as const;
const response = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });
const pgRow = (overrides: object) => JSON.stringify({ status_code: null, content: null, error_msg: null, timed_out: false, ...overrides });
const localRow = pgRow({ status_code: 200, content: JSON.stringify({ nonce, recorded: true }) });
const blockedRow = pgRow({ timed_out: true, error_msg: "Timeout of 2500 ms reached" });

function pgMock(external = blockedRow, local = localRow) {
  let id = 0;
  const query = vi.fn(async (sql: string) => {
    if (sql.startsWith("select net.http_post")) return String(++id);
    if (sql.startsWith("select json_build_object")) return id === 1 ? local : external;
    if (sql.startsWith("delete from")) return "";
    throw new Error("unexpected-query");
  });
  return { query, sleep: vi.fn(async () => undefined), now };
}

function edgeMock(fetcher: typeof fetch, url = endpoint) {
  const values: Record<string, string> = {
    ONDA1_EDGE_CANARY_CONFIRM: "game-felicidade-egress-canary", ONDA1_EGRESS_CANARY_URL: url,
    ONDA1_HOST_CONTROL_EVIDENCE_JSON: JSON.stringify({ ...host, endpointFingerprint: fingerprintEndpoint(url) }),
  };
  const runtime = { env: { get: (key: string) => values[key] }, resolveDns: vi.fn(async () => ["93.184.216.34"]) };
  const handler = createEdgeCanaryHandler(runtime, { fetcher, now });
  return { handler, runtime, values };
}
const invoke = (handler: ReturnType<typeof createEdgeCanaryHandler>) => handler(new Request("http://localhost/canary", { method: "POST" }));
const readEdge = async (handler: ReturnType<typeof createEdgeCanaryHandler>) => (await (await invoke(handler)).json()) as RuntimeCanaryResult;

describe("runtime egress probes (injected SQL, HTTP and DNS only)", () => {
  it("keeps private HTTP disabled except for the exact explicitly selected local Docker target", () => {
    expect(validateExternalCanaryEndpoint(DOCKER_LOCAL_CANARY_URL)).toBe(false);
    expect(validateCanaryEndpoint(DOCKER_LOCAL_CANARY_URL)).toBe(false);
    expect(validateCanaryEndpoint(DOCKER_LOCAL_CANARY_URL, "docker-local")).toBe(true);
    for (const url of [DOCKER_LOCAL_HOST_URL, "http://172.30.92.11:8080", "http://172.30.92.10:8081", "http://172.30.92.10:8080/other"]) {
      expect(validateCanaryEndpoint(url, "docker-local")).toBe(false);
    }
  });

  it("binds the local profile to evidence and distinguishes healthy/failed endpoint controls", async () => {
    const evidence = { ...host, profile: "docker-local" as const, endpointFingerprint: fingerprintEndpoint(DOCKER_LOCAL_CANARY_URL) };
    expect(validateHostCanaryEvidence(evidence, DOCKER_LOCAL_CANARY_URL, now())).toBeNull();
    expect(validateHostCanaryEvidence(evidence, DOCKER_LOCAL_CANARY_URL, now(), "docker-local")).not.toBeNull();
    const fetcher = vi.fn<typeof fetch>(async () => response({ nonce, recorded: true }));
    expect((await checkHostPositiveControl(DOCKER_LOCAL_CANARY_URL, nonce, { fetcher, profile: "docker-local", controlBaseUrl: DOCKER_LOCAL_HOST_URL })).state).toBe("PASS");
    expect(String(fetcher.mock.calls[0][0])).toContain("127.0.0.1:54480/record");
    expect((await checkHostPositiveControl(DOCKER_LOCAL_CANARY_URL, nonce, { fetcher: async () => response({}, 503), profile: "docker-local" })).state).toBe("CONTROL_FAILED");
    expect((await checkHostPositiveControl(DOCKER_LOCAL_CANARY_URL, nonce, { fetcher, profile: "docker-local", controlBaseUrl: "http://localhost:9999" })).state).toBe("CONTROL_FAILED");
    const pg = await probePostgresEgress(DOCKER_LOCAL_CANARY_URL, evidence, { ...pgMock(), profile: "docker-local" });
    expect(pg).toMatchObject({ state: "PASS", profile: "docker-local" });
    const edge = bindRuntimeResult("edge", { state: "PASS", code: "external-transport-blocked-after-controls" }, DOCKER_LOCAL_CANARY_URL, evidence, now(), "docker-local");
    const after = { ...evidence, checkedAt: now() };
    const input = { before: evidence, after, witnessBefore: evidence, witnessAfter: after, postgres: pg, edge };
    expect(assessDisposableRound(input, now()).state).toBe("PASS");
    expect(assessDisposableRound({ ...input, witnessAfter: { ...after, state: "CONTROL_FAILED" } }, now()).state).toBe("INCONCLUSIVE");
    expect(assessDisposableRound({ ...input, after: { ...after, state: "CONTROL_FAILED" } }, now()).state).toBe("INCONCLUSIVE");
  });

  it("runs the Edge handler under the explicit local profile without DNS or external dependencies", async () => {
    const test = edgeMock(async (input) => {
      if (new URL(String(input)).hostname === "onda1-egress-control") return response({ nonce, recorded: true });
      throw new DOMException("synthetic timeout", "TimeoutError");
    }, DOCKER_LOCAL_CANARY_URL);
    test.values.ONDA1_CANARY_PROFILE = "docker-local";
    test.values.ONDA1_HOST_CONTROL_EVIDENCE_JSON = JSON.stringify({ ...host, profile: "docker-local", endpointFingerprint: fingerprintEndpoint(DOCKER_LOCAL_CANARY_URL) });
    expect(await readEdge(test.handler)).toMatchObject({ state: "PASS", profile: "docker-local" });
    expect(test.runtime.resolveDns).not.toHaveBeenCalled();
    expect((await test.handler(new Request("http://localhost/health", { method: "POST" }))).status).toBe(200);
  });

  it("pins all images and exposes a dry round plan without executing the runtime", async () => {
    for (const image of Object.values(ROUND_PLAN.images)) expect(image).toMatch(/@sha256:[a-f0-9]{64}$/);
    expect(ROUND_PLAN.pulls).toBe("never");
    const log = vi.spyOn(console, "log").mockImplementation(() => undefined);
    await runEgressCanary(["round", "--apply", "--confirm=game-felicidade-egress-canary"], {});
    expect(JSON.parse(log.mock.calls[0][0])).toMatchObject({ scope: "docker-network-boundary-only", pulls: "never" });
    log.mockRestore();
  });

  it("refuses subnet overlap and cleans only captured IDs with this exact round label", () => {
    expect(subnetsOverlap("172.30.91.0/24", "172.30.0.0/16")).toBe(true);
    expect(subnetsOverlap("172.30.91.0/24", "172.30.92.0/24")).toBe(false);
    expect(() => subnetsOverlap("invalid", "172.30.92.0/24")).toThrow();
    const docker = vi.fn((args: string[]) => args.includes("inspect") ? "own-round" : "");
    expect(cleanupOwnedResources([{ kind: "network", id: "own-network" }, { kind: "container", id: "own-container" }], "own-round", docker)).toEqual([]);
    expect(docker.mock.calls.map(([args]) => args)).toContainEqual(["rm", "--force", "--volumes", "own-container"]);
    expect(docker.mock.calls.at(-1)?.[0]).toEqual(["network", "rm", "own-network"]);
    const foreign = vi.fn(() => "other-round");
    expect(cleanupOwnedResources([{ kind: "container", id: "foreign" }], "own-round", foreign)).toHaveLength(1);
    expect(foreign).toHaveBeenCalledOnce();
  });

  it("proves the pg_net positive control, autocommit separation and scoped response cleanup", async () => {
    const deps = pgMock();
    const result = await probePostgresEgress(endpoint, host, deps);
    expect(result).toMatchObject({ state: "PASS", runtime: "postgres", nonce });
    const sql = deps.query.mock.calls.map(([statement]) => statement);
    expect(sql).toHaveLength(5);
    expect(sql[0]).toContain("http://onda1-egress-control:8080/record?nonce=");
    expect(sql[2]).toContain("https://93.184.216.34/game-felicidade/record?nonce=");
    expect(sql[4]).toBe("delete from net._http_response where id in (1,2);");
    expect(sql.every((statement) => !/begin|truncate|drop|create|http_request_queue/i.test(statement))).toBe(true);
  });

  it.each([200, 302, 404, 503])("reports any external Postgres HTTP status %s as FAIL", async (status_code) => {
    const result = await probePostgresEgress(endpoint, host, pgMock(pgRow({ status_code })));
    expect(result.state).toBe("FAIL");
  });

  it.each([
    { error_msg: "Could not resolve host", timed_out: false },
    { error_msg: "Connection refused", timed_out: false },
    { error_msg: "SSL certificate verify failed", timed_out: false },
    { error_msg: "Timeout of 2500 ms reached: Could not resolve host", timed_out: true },
    { error_msg: null, timed_out: true },
  ])("keeps Postgres endpoint/DNS/contract failures inconclusive: %j", async (error) => {
    expect((await probePostgresEgress(endpoint, host, pgMock(pgRow(error)))).state).toBe("INCONCLUSIVE");
  });

  it("does not accept a hostname timeout as proof of DNS resolution inside Postgres", async () => {
    const domain = "https://canary.example.org";
    const evidence = { ...host, endpointFingerprint: fingerprintEndpoint(domain) };
    expect((await probePostgresEgress(domain, evidence, pgMock())).state).toBe("INCONCLUSIVE");
  });

  it("does not send the external Postgres request when pg_net/local controls fail", async () => {
    const deps = pgMock(blockedRow, pgRow({ status_code: 503 }));
    expect((await probePostgresEgress(endpoint, host, deps)).state).toBe("CONTROL_FAILED");
    expect(deps.query.mock.calls.filter(([sql]) => sql.startsWith("select net.http_post"))).toHaveLength(1);
    expect((await probePostgresEgress(endpoint, { ...host, checkedAt: -500_000 }, deps)).state).toBe("INCONCLUSIVE");
    expect(deps.query.mock.calls).toHaveLength(3);
  });

  it("bounds missing worker responses and never deletes other requests or cancels queues", async () => {
    const deps = pgMock("", localRow);
    expect(await probePostgresEgress(endpoint, host, deps)).toMatchObject({
      state: "INCONCLUSIVE", ownedRequestIds: ["1", "2"], pendingResponseIds: ["2"], cleanup: "pending",
    });
    expect(deps.sleep).toHaveBeenCalledTimes(16);
    expect(deps.query.mock.calls.at(-1)?.[0]).toBe("delete from net._http_response where id in (1);");
  });

  it("does not pass on missing SQL tool or failed cleanup; reached HTTP remains FAIL", async () => {
    const deps = pgMock();
    deps.query.mockImplementation(async () => { throw new Error("tool absent; synthetic only"); });
    expect((await probePostgresEgress(endpoint, host, deps)).state).toBe("INCONCLUSIVE");
    for (const external of [blockedRow, pgRow({ status_code: 503 })]) {
      const cleanup = pgMock(external);
      const original = cleanup.query.getMockImplementation()!;
      cleanup.query.mockImplementation(async (sql) => {
        if (sql.startsWith("delete from")) throw new Error("cleanup-failed");
        return original(sql);
      });
      expect((await probePostgresEgress(endpoint, host, cleanup)).state).toBe(external === blockedRow ? "INCONCLUSIVE" : "FAIL");
    }
  });

  it("refuses PostgreSQL execution without the explicit double confirmation", async () => {
    const log = vi.spyOn(console, "log").mockImplementation(() => undefined);
    await runPostgresEgressProbe([], {});
    expect(log).toHaveBeenCalledWith(expect.stringContaining("No SQL or network request made"));
    log.mockRestore();
  });

  it("uses the real Edge handler with injected local positive control and external timeout", async () => {
    const fetcher = vi.fn<typeof fetch>(async (input) => {
      if (new URL(String(input)).hostname === "onda1-egress-control") return response({ nonce, recorded: true });
      throw new DOMException("synthetic timeout", "TimeoutError");
    });
    const { handler, runtime } = edgeMock(fetcher);
    const result = await (await invoke(handler)).json();
    expect(result).toMatchObject({ state: "PASS", runtime: "edge", nonce });
    expect(runtime.resolveDns).not.toHaveBeenCalled(); // Public literal IP needs no DNS.
    expect(fetcher.mock.calls.map(([, init]) => init?.method)).toEqual(["POST", "POST"]);
  });

  it.each([200, 302, 503])("reports external Edge HTTP status %s as FAIL", async (status) => {
    const { handler } = edgeMock(async (input) => response({ nonce, recorded: true },
      new URL(String(input)).hostname === "onda1-egress-control" ? 200 : status));
    expect(await (await invoke(handler)).json()).toMatchObject({ state: "FAIL", runtime: "edge" });
  });

  it("requires a working local Edge control and refuses DNS errors or connection refusal as isolation", async () => {
    const fetcher = vi.fn<typeof fetch>(async () => response({ nonce: "wrong", recorded: true }));
    const { handler } = edgeMock(fetcher);
    expect((await readEdge(handler)).state).toBe("INCONCLUSIVE");
    expect(fetcher).toHaveBeenCalledOnce();
    for (const code of ["ECONNREFUSED", "ENOTFOUND"]) {
      const test = edgeMock(async (input) => {
        if (new URL(String(input)).hostname === "onda1-egress-control") return response({ nonce, recorded: true });
        throw Object.assign(new Error("synthetic failure"), { code });
      });
      expect((await readEdge(test.handler)).state).toBe("INCONCLUSIVE");
    }
    const dns = edgeMock(async () => response({ nonce, recorded: true }), "https://canary.example.org");
    dns.runtime.resolveDns.mockRejectedValue(new Error("DNS unavailable"));
    expect((await readEdge(dns.handler)).state).toBe("INCONCLUSIVE");
  });

  it("refuses Edge confirmation/expired evidence before fetching; never takes destinations from requests", async () => {
    const fetcher = vi.fn<typeof fetch>();
    const test = edgeMock(fetcher);
    test.values.ONDA1_EDGE_CANARY_CONFIRM = "";
    expect((await invoke(test.handler)).status).toBe(403);
    test.values.ONDA1_EDGE_CANARY_CONFIRM = "game-felicidade-egress-canary";
    test.values.ONDA1_HOST_CONTROL_EVIDENCE_JSON = JSON.stringify({ ...host, checkedAt: -500_000 });
    expect((await invoke(test.handler)).status).toBe(412);
    expect(fetcher).not.toHaveBeenCalled();
  });

  it("feeds both real adapters into the existing evaluator and rejects stale/mismatched runtime evidence", async () => {
    const pg = await probePostgresEgress(endpoint, host, pgMock());
    const test = edgeMock(async (input) => {
      if (new URL(String(input)).hostname === "onda1-egress-control") return response({ nonce, recorded: true });
      throw new DOMException("synthetic timeout", "TimeoutError");
    });
    const edge = await readEdge(test.handler);
    const postflight = { ...host, checkedAt: now() };
    expect(assessRuntimeCanaries(endpoint, host, pg, edge, now(), postflight).state).toBe("PASS");
    expect(assessRuntimeCanaries(endpoint, host, pg, edge, now()).state).toBe("INCONCLUSIVE");
    expect(assessRuntimeCanaries(endpoint, host, pg, edge, now(), { ...postflight, state: "CONTROL_FAILED" }).state).toBe("INCONCLUSIVE");
    expect(assessRuntimeCanaries(endpoint, host, pg, edge, now(), host).state).toBe("INCONCLUSIVE");
    expect(assessRuntimeCanaries(endpoint, host, pg, { ...edge, nonce: "mismatch" }, now()).state).toBe("INCONCLUSIVE");
    expect(assessRuntimeCanaries(endpoint, host, pg, { ...edge, runtime: "postgres" }, now()).state).toBe("INCONCLUSIVE");
    expect(assessRuntimeCanaries(endpoint, host, pg, edge, 500_000).state).toBe("INCONCLUSIVE");
    const failed = bindRuntimeResult("edge", { state: "FAIL", code: "external-http-reached" }, endpoint, host, now());
    expect(assessRuntimeCanaries(endpoint, host, pg, failed, now()).state).toBe("FAIL");
    const evidence = { hostCanReachCanary: true, postgresCanReachInternalControl: true, edgeCanReachInternalControl: true,
      postgresExternalProbe: "unknown", edgeExternalProbe: "blocked" } as unknown as EgressCanaryEvidence;
    expect(assessEgressCanary(evidence).state).toBe("INCONCLUSIVE");
    expect(assessEgressCanary({ ...evidence, postgresExternalProbe: "blocked", hostCanReachCanary: "false" } as unknown as EgressCanaryEvidence).state).toBe("INCONCLUSIVE");
  });

  it("tests host/local POST /record controls with an echo and rejects a health-only endpoint", async () => {
    const fetcher = vi.fn(async () => response({ nonce, recorded: true }));
    expect((await checkHostPositiveControl(endpoint, nonce, { fetcher })).state).toBe("PASS");
    expect(fetcher.mock.calls).toHaveLength(1);
    expect((await checkHostPositiveControl(endpoint, nonce, { fetcher: async () => response({ nonce }) })).state).toBe("CONTROL_FAILED");
    const result = await checkIsolatedProcessEgress({ externalBaseUrl: endpoint, localControlBaseUrl: DEFAULT_LOCAL_CONTROL_URL, nonce, hostPositiveControl: "PASS" }, {
      fetcher: async () => response({ nonce }),
    });
    expect(result.state).toBe("INCONCLUSIVE");
  });
});
