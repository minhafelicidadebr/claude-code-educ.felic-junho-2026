import { describe, expect, it } from "vitest";
import { resolveCanaryControlRequest, resolveControlBind } from "./egress-control-server";

describe("local egress positive-control endpoint", () => {
  it("echoes health nonces, records probe nonces, and confirms observations", () => {
    const seen = new Map<string, number>();
    const nonce = "synthetic-canary-nonce-20261029";
    expect(resolveCanaryControlRequest("GET", `/health?nonce=${nonce}`, seen, 1_000)).toMatchObject({
      status: 200, body: { ok: true, nonce },
    });
    expect(resolveCanaryControlRequest("GET", `/seen?nonce=${nonce}`, seen, 1_000).body.seen).toBe(false);
    expect(resolveCanaryControlRequest("POST", `/record?nonce=${nonce}`, seen, 1_000).body.recorded).toBe(true);
    expect(resolveCanaryControlRequest("GET", `/seen?nonce=${nonce}`, seen, 1_001).body.seen).toBe(true);
  });

  it("rejects malformed nonces, unexpected verbs and expired observations", () => {
    const seen = new Map<string, number>([["old-synthetic-nonce-12345", 999]]);
    expect(resolveCanaryControlRequest("GET", "/health?nonce=short", seen, 1_000).status).toBe(400);
    expect(resolveCanaryControlRequest("GET", "/record?nonce=synthetic-canary-nonce-20261029", seen, 1_000).status).toBe(404);
    expect(resolveCanaryControlRequest("GET", "/seen?nonce=old-synthetic-nonce-12345", seen, 1_000).body.seen).toBe(false);
  });

  it("binds to loopback by default and allows all-interface binding only inside the isolated container", () => {
    expect(resolveControlBind({})).toEqual({ host: "127.0.0.1", port: 8080 });
    expect(resolveControlBind({ ONDA1_CONTROL_HOST: "0.0.0.0" })).toBeNull();
    expect(resolveControlBind({ ONDA1_CONTROL_HOST: "0.0.0.0", ONDA1_CONTROL_CONTAINER: "1" }))
      .toEqual({ host: "0.0.0.0", port: 8080 });
    expect(resolveControlBind({ ONDA1_CONTROL_PORT: "99999" })).toBeNull();
  });
});
