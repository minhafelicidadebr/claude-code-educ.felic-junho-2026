import { checkIsolatedProcessEgress, DEFAULT_LOCAL_CONTROL_URL } from "./egress-canary-core.ts";
import { bindRuntimeResult, validateHostCanaryEvidence } from "./host-canary-evidence.ts";

interface EdgeRuntime {
  env: { get(key: string): string | undefined };
  resolveDns(hostname: string, type: "A" | "AAAA"): Promise<string[]>;
  serve(handler: (request: Request) => Promise<Response>): unknown;
}

/** Mount only in a disposable Edge project. A Node/Deno CLI run is not Edge evidence. */
export function createEdgeCanaryHandler(
  runtime: Pick<EdgeRuntime, "env" | "resolveDns">,
  dependencies: { fetcher?: typeof fetch; now?: () => number } = {},
) {
  return async (request: Request): Promise<Response> => {
    if (request.method !== "POST") return Response.json({ state: "CONTROL_FAILED", code: "post-required" }, { status: 405 });
    if (runtime.env.get("ONDA1_EDGE_CANARY_CONFIRM") !== "game-felicidade-egress-canary") {
      return Response.json({ state: "CONTROL_FAILED", code: "edge-confirmation-required" }, { status: 403 });
    }
    if (new URL(request.url).pathname === "/health") return Response.json({ runtime: "edge", ready: true });
    const endpoint = runtime.env.get("ONDA1_EGRESS_CANARY_URL") ?? "";
    let host: unknown;
    try { host = JSON.parse(runtime.env.get("ONDA1_HOST_CONTROL_EVIDENCE_JSON") ?? "null"); } catch { host = null; }
    const now = dependencies.now ?? Date.now;
    const profile = runtime.env.get("ONDA1_CANARY_PROFILE") === "docker-local" ? "docker-local" : "public-https";
    const evidence = validateHostCanaryEvidence(host, endpoint, now(), profile);
    if (!evidence) return Response.json({ state: "INCONCLUSIVE", code: "edge-host-evidence-invalid" }, { status: 412 });
    try {
      const result = await checkIsolatedProcessEgress({
        externalBaseUrl: endpoint, localControlBaseUrl: DEFAULT_LOCAL_CONTROL_URL,
        hostPositiveControl: evidence.state, nonce: evidence.nonce, profile,
      }, {
        fetcher: dependencies.fetcher,
        lookup: async (hostname) => {
          const answers = await Promise.allSettled([runtime.resolveDns(hostname, "A"), runtime.resolveDns(hostname, "AAAA")]);
          return answers.flatMap((answer, index) => answer.status === "fulfilled"
            ? answer.value.map((address) => ({ address, family: index === 0 ? 4 : 6 })) : []);
        },
      });
      const bound = bindRuntimeResult("edge", result, endpoint, host, now(), profile);
      return Response.json(bound, { status: bound.state === "PASS" ? 200 : 412 });
    } catch {
      return Response.json(bindRuntimeResult("edge", { state: "INCONCLUSIVE", code: "edge-runtime-tool-failed" }, endpoint, host, now(), profile), { status: 412 });
    }
  };
}

// Supabase uses its own Edge Runtime, not `deno run`. No production function/config is added here.
const edgeRuntime = (globalThis as typeof globalThis & { Deno?: EdgeRuntime }).Deno;
if (edgeRuntime?.env.get("ONDA1_EDGE_CANARY_CONFIRM") === "game-felicidade-egress-canary") {
  edgeRuntime.serve(createEdgeCanaryHandler(edgeRuntime));
}
