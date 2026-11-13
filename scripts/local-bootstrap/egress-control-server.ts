import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";

const MAX_TRACKED_NONCES = 10_000;
const NONCE_TTL_MS = 15 * 60 * 1000;
const noncePattern = /^[A-Za-z0-9_-]{16,128}$/;

export function resolveControlBind(env: Record<string, string | undefined>): { host: string; port: number } | null {
  const host = env.ONDA1_CONTROL_HOST ?? "127.0.0.1";
  const port = Number(env.ONDA1_CONTROL_PORT ?? "8080");
  const safeHost = host === "127.0.0.1" || (host === "0.0.0.0" && env.ONDA1_CONTROL_CONTAINER === "1");
  return safeHost && Number.isInteger(port) && port >= 1 && port <= 65535 ? { host, port } : null;
}

export interface CanaryControlResponse {
  status: number;
  body: Record<string, unknown>;
  recordedNonce?: string;
}

export function resolveCanaryControlRequest(
  method: string | undefined,
  requestUrl: string | undefined,
  seen: Map<string, number>,
  now = Date.now(),
): CanaryControlResponse {
  for (const [recordedNonce, expiresAt] of seen) if (expiresAt <= now) seen.delete(recordedNonce);

  let url: URL;
  try {
    url = new URL(requestUrl ?? "/", "http://onda1-egress-control");
  } catch {
    return { status: 400, body: { error: "invalid-request" } };
  }
  const nonce = url.searchParams.get("nonce") ?? "";
  if (!noncePattern.test(nonce)) return { status: 400, body: { error: "invalid-nonce" } };

  if (url.pathname === "/health" && method === "GET") return { status: 200, body: { ok: true, nonce } };
  if (url.pathname === "/record" && method === "POST") {
    if (!seen.has(nonce) && seen.size >= MAX_TRACKED_NONCES) {
      const oldest = seen.keys().next().value;
      if (oldest) seen.delete(oldest);
    }
    seen.set(nonce, now + NONCE_TTL_MS);
    return { status: 200, body: { recorded: true, nonce }, recordedNonce: nonce };
  }
  if (url.pathname === "/seen" && method === "GET") {
    return { status: 200, body: { seen: seen.has(nonce), nonce } };
  }
  return { status: 404, body: { error: "not-found" } };
}

export function createCanaryControlServer() {
  const seen = new Map<string, number>();
  return createServer((request: IncomingMessage, response: ServerResponse) => {
    const result = resolveCanaryControlRequest(request.method, request.url, seen);
    response.writeHead(result.status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
    response.end(JSON.stringify(result.body));
  });
}

export function startCanaryControlServer(env: Record<string, string | undefined> = process.env): void {
  const bind = resolveControlBind(env);
  if (!bind) {
    throw new Error("Control server requires an explicit safe bind host and valid port.");
  }
  const server = createCanaryControlServer();
  server.listen(bind.port, bind.host, () => {
    console.log(`Local egress control is listening on ${bind.host}:${bind.port}; publish no host port.`);
  });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    startCanaryControlServer();
  } catch {
    console.error("Local egress control server refused its bind configuration.");
    process.exitCode = 1;
  }
}
