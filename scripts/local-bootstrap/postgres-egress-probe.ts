import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { isIP } from "node:net";
import { CANARY_TIMEOUT_MS, DEFAULT_LOCAL_CONTROL_URL, endpointRoute, validateCanaryEndpoint, type CanaryProfile } from "./egress-canary-core";
import type { CanaryResult } from "./egress-canary-core";
import { bindRuntimeResult, validateHostCanaryEvidence, type RuntimeCanaryResult } from "./host-canary-evidence";
import { hasExplicitCanaryConfirmation, hostCanaryEvidenceReadPath } from "./run-egress-canary";

// pg_net queues work until commit. Each query below must be a separate autocommit session.
// Contract: https://supabase.com/docs/guides/database/extensions/pg_net
export type PostgresQuery = (sql: string) => Promise<string>;
export interface PostgresCanaryResult extends RuntimeCanaryResult {
  ownedRequestIds: string[];
  pendingResponseIds: string[];
  cleanup: "complete" | "pending" | "failed";
}
interface PgNetResponse {
  status_code: number | null;
  content: string | null;
  timed_out: boolean | null;
  error_msg: string | null;
}

export function classifyPgNetExternalResponse(value: PgNetResponse, externalEndpoint: string): CanaryResult {
  if (Number.isInteger(value.status_code) && value.status_code! >= 100 && value.status_code! <= 599) {
    return { state: "FAIL", code: "postgres-external-http-reached" };
  }
  const error = value.error_msg ?? "";
  // timed_out alone can describe DNS failure. Do not parse arbitrary errors as proof of isolation.
  if (isIP(new URL(externalEndpoint).hostname) === 4 && value.timed_out === true &&
    /^(Timeout of \d+ ms reached|Operation timed out|Connection timed out|Timeout was reached)/i.test(error) &&
    !/resolve|dns|refused|ssl|tls|certificate/i.test(error)) {
    return { state: "PASS", code: "postgres-transport-blocked-after-controls" };
  }
  return { state: "INCONCLUSIVE", code: "postgres-external-error-or-dns-unproven" };
}

const literal = (value: string) => `'${value.replace(/'/g, "''")}'`;
const delay = (ms: number) => new Promise<void>((resolveDelay) => setTimeout(resolveDelay, ms));

export async function probePostgresEgress(
  endpoint: string, hostEvidence: unknown,
  dependencies: { query: PostgresQuery; sleep?: typeof delay; now?: () => number; profile?: CanaryProfile },
): Promise<PostgresCanaryResult> {
  const now = dependencies.now ?? Date.now;
  const ids: string[] = [];
  const completed = new Set<string>();
  let cleanup: PostgresCanaryResult["cleanup"] = "complete";
  const finish = (result: CanaryResult): PostgresCanaryResult => ({
    ...bindRuntimeResult("postgres", result, endpoint, hostEvidence, now(), dependencies.profile),
    ownedRequestIds: ids, pendingResponseIds: ids.filter((id) => !completed.has(id)), cleanup,
  });
  const host = validateHostCanaryEvidence(hostEvidence, endpoint, now(), dependencies.profile);
  if (!host || !validateCanaryEndpoint(endpoint, dependencies.profile)) return finish({ state: "INCONCLUSIVE", code: "postgres-preflight-invalid" });
  const query = dependencies.query;
  let result: CanaryResult = { state: "INCONCLUSIVE", code: "postgres-probe-unavailable" };
  async function request(base: string): Promise<PgNetResponse | null> {
    const url = endpointRoute(base, "record", host!.nonce).href;
    const id = (await query(`select net.http_post(url := ${literal(url)}, body := '{}'::jsonb, timeout_milliseconds := ${CANARY_TIMEOUT_MS})::text;`)).trim();
    if (!/^[1-9][0-9]{0,18}$/.test(id) || ids.includes(id)) throw new Error("invalid-request-id");
    ids.push(id);
    // Bounded independently of pg_net version/worker health. No response is INCONCLUSIVE.
    for (let attempt = 0; attempt < 16; attempt++) {
      const text = (await query(`select json_build_object('status_code', status_code, 'content', left(content, 1025), 'timed_out', timed_out, 'error_msg', left(error_msg, 1025))::text from net._http_response where id = ${id};`)).trim();
      if (text) {
        const row: unknown = JSON.parse(text);
        if (!row || typeof row !== "object") throw new Error("invalid-response");
        const value = row as PgNetResponse;
        if (!(value.status_code === null || Number.isInteger(value.status_code)) ||
          !(value.content === null || typeof value.content === "string") ||
          !(value.timed_out === null || typeof value.timed_out === "boolean") ||
          !(value.error_msg === null || typeof value.error_msg === "string")) throw new Error("invalid-response");
        completed.add(id);
        return value;
      }
      await (dependencies.sleep ?? delay)(200);
    }
    return null;
  }
  try {
    const local = await request(DEFAULT_LOCAL_CONTROL_URL);
    let echo: { nonce?: unknown; recorded?: unknown } | null = null;
    try { echo = JSON.parse(local?.content ?? "null"); } catch { /* control failed */ }
    if (!local || local.status_code !== 200 || local.timed_out || local.error_msg ||
      echo?.nonce !== host.nonce || echo.recorded !== true) {
      result = { state: "CONTROL_FAILED", code: "postgres-local-pg-net-control-failed" };
    } else {
      const external = await request(endpoint);
      result = external ? classifyPgNetExternalResponse(external, endpoint)
        : { state: "INCONCLUSIVE", code: "postgres-worker-response-missing" };
    }
  } catch {
    result = { state: "INCONCLUSIVE", code: "postgres-tool-or-contract-failed" };
  } finally {
    try {
      // Only delete responses owned by this probe. Never truncate, drop, reset or cancel queues.
      if (completed.size) await query(`delete from net._http_response where id in (${[...completed].join(",")});`);
      if (completed.size !== ids.length && result.state !== "FAIL") {
        cleanup = "pending";
        result = { state: "INCONCLUSIVE", code: "postgres-response-or-cleanup-pending" };
      }
    } catch {
      cleanup = "failed";
      if (result.state !== "FAIL") result = { state: "INCONCLUSIVE", code: "postgres-response-cleanup-failed" };
    }
  }
  return finish(result);
}

export function createLocalPsqlQuery(env: NodeJS.ProcessEnv): PostgresQuery {
  if (!env.ONDA1_LOCAL_POSTGRES_PASSWORD) throw new Error("local-password-required");
  // Whitelist the child environment: no inherited PGHOST/PGSERVICE/PGOPTIONS or credential logging.
  const childEnv: NodeJS.ProcessEnv = {
    PATH: env.PATH, SystemRoot: env.SystemRoot, TEMP: env.TEMP, TMP: env.TMP,
    PGHOST: "127.0.0.1", PGPORT: "54322", PGDATABASE: "postgres", PGUSER: "postgres",
    PGPASSWORD: env.ONDA1_LOCAL_POSTGRES_PASSWORD, PGCONNECT_TIMEOUT: "3",
    PGOPTIONS: "-c statement_timeout=5000 -c standard_conforming_strings=on",
  };
  return async (sql) => {
    const child = spawnSync("psql", ["-X", "-w", "-qAt", "-v", "ON_ERROR_STOP=1", "-f", "-"], {
      input: sql, env: childEnv, encoding: "utf8", windowsHide: true, timeout: 8000, maxBuffer: 64 * 1024,
    });
    if (child.error || child.status !== 0) throw new Error("local-psql-query-failed");
    return child.stdout;
  };
}

export async function runPostgresEgressProbe(args: readonly string[], env = process.env): Promise<void> {
  if (!hasExplicitCanaryConfirmation(args)) {
    console.log("No SQL or network request made. Requires --apply --confirm=game-felicidade-egress-canary.");
    return;
  }
  const endpoint = env.ONDA1_EGRESS_CANARY_URL ?? "";
  const host: unknown = JSON.parse(readFileSync(hostCanaryEvidenceReadPath(undefined, env.ONDA1_HOST_CONTROL_EVIDENCE_PATH), "utf8"));
  const result = await probePostgresEgress(endpoint, host, { query: createLocalPsqlQuery(env) });
  console.log(JSON.stringify(result));
  if (result.state !== "PASS") process.exitCode = 1;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  runPostgresEgressProbe(process.argv.slice(2)).catch(() => {
    console.log(JSON.stringify({ state: "INCONCLUSIVE", code: "postgres-preflight-or-tool-failed" }));
    process.exitCode = 1;
  });
}
