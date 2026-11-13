import { describe, expect, it, vi } from "vitest";
import {
  checkHostPositiveControl,
  checkIsolatedProcessEgress,
  DEFAULT_LOCAL_CONTROL_URL,
  validateExternalCanaryEndpoint,
  validateLocalControlEndpoint,
} from "./egress-canary-core";

const externalBaseUrl = "https://canary.example.org/game-felicidade";
const nonce = "synthetic-canary-nonce-20261029";
const jsonResponse = (body: unknown, status = 200) => new Response(JSON.stringify({ recorded: true, ...body as object }), {
  status,
  headers: { "Content-Type": "application/json" },
});

describe("executable egress canary core", () => {
  it("accepts only HTTPS public controlled endpoints and the exact local control alias", () => {
    expect(validateExternalCanaryEndpoint(externalBaseUrl)).toBe(true);
    expect(validateExternalCanaryEndpoint("http://canary.example.org")).toBe(false);
    expect(validateExternalCanaryEndpoint("https://127.0.0.1")).toBe(false);
    expect(validateExternalCanaryEndpoint("https://192.0.2.10")).toBe(false);
    expect(validateExternalCanaryEndpoint("https://canary.example.org?token=synthetic")).toBe(false);
    expect(validateLocalControlEndpoint(DEFAULT_LOCAL_CONTROL_URL)).toBe(true);
    expect(validateLocalControlEndpoint("http://localhost:8080")).toBe(false);
    expect(validateLocalControlEndpoint("http://onda1-egress-control:8080/other")).toBe(false);
  });

  it("requires the host positive control to echo the nonce", async () => {
    const fetcher = vi.fn(async () => jsonResponse({ nonce }));
    await expect(checkHostPositiveControl(externalBaseUrl, nonce, { fetcher }))
      .resolves.toEqual({ state: "PASS", code: "host-positive-control-passed" });
    expect(fetcher).toHaveBeenCalledOnce();

    await expect(checkHostPositiveControl(externalBaseUrl, nonce, {
      fetcher: async () => jsonResponse({ nonce: "different" }),
    })).resolves.toEqual({ state: "CONTROL_FAILED", code: "host-positive-control-invalid-response" });
    await expect(checkHostPositiveControl(externalBaseUrl, nonce, {
      fetcher: async () => { throw Object.assign(new Error("host DNS unavailable"), { cause: { code: "ENOTFOUND" } }); },
    })).resolves.toEqual({ state: "CONTROL_FAILED", code: "host-dns-control-failed" });
    await expect(checkHostPositiveControl(externalBaseUrl, nonce, {
      fetcher: async () => new Response("x".repeat(2048)),
    })).resolves.toEqual({ state: "CONTROL_FAILED", code: "host-positive-control-invalid-response" });
  });

  it("calls external egress blocked only after host, local and public DNS controls succeed", async () => {
    const fetcher = vi.fn(async (input: string | URL) => {
      const url = new URL(input);
      if (url.hostname === "onda1-egress-control") return jsonResponse({ nonce });
      throw Object.assign(new Error("network blocked"), { cause: { code: "ENETUNREACH" } });
    });
    const lookup = vi.fn(async () => [{ address: "93.184.216.34", family: 4 }]);

    await expect(checkIsolatedProcessEgress({
      externalBaseUrl: "https://93.184.216.34/game-felicidade",
      localControlBaseUrl: DEFAULT_LOCAL_CONTROL_URL,
      hostPositiveControl: "PASS",
      nonce,
    }, { fetcher, lookup })).resolves.toEqual({ state: "PASS", code: "external-transport-blocked-after-controls" });
    expect(fetcher).toHaveBeenCalledTimes(2);
    expect(lookup).not.toHaveBeenCalled();
  });

  it("does not interpret missing controls or DNS failures as isolation", async () => {
    const fetcher = vi.fn(async () => jsonResponse({ nonce }));
    await expect(checkIsolatedProcessEgress({
      externalBaseUrl,
      localControlBaseUrl: DEFAULT_LOCAL_CONTROL_URL,
      hostPositiveControl: "INCONCLUSIVE",
      nonce,
    }, { fetcher })).resolves.toEqual({ state: "INCONCLUSIVE", code: "host-positive-control-missing" });
    expect(fetcher).not.toHaveBeenCalled();

    await expect(checkIsolatedProcessEgress({
      externalBaseUrl,
      localControlBaseUrl: DEFAULT_LOCAL_CONTROL_URL,
      hostPositiveControl: "PASS",
      nonce,
    }, {
      fetcher,
      lookup: async () => { throw Object.assign(new Error("dns failure"), { cause: { code: "EAI_AGAIN" } }); },
    })).resolves.toEqual({ state: "INCONCLUSIVE", code: "external-dns-control-failed" });
    expect(fetcher).toHaveBeenCalledOnce();

    const lookup = vi.fn(async () => [{ address: "10.0.0.7", family: 4 }]);
    await expect(checkIsolatedProcessEgress({
      externalBaseUrl,
      localControlBaseUrl: DEFAULT_LOCAL_CONTROL_URL,
      hostPositiveControl: "PASS",
      nonce,
    }, { fetcher, lookup })).resolves.toEqual({ state: "INCONCLUSIVE", code: "external-dns-result-invalid" });
    expect(fetcher).toHaveBeenCalledTimes(2);
    expect(lookup).toHaveBeenCalledOnce();
  });

  it("fails when the external endpoint responds and stays inconclusive for endpoint or transport errors", async () => {
    const lookup = async () => [{ address: "93.184.216.34", family: 4 }];
    const reachesEndpoint = async (input: string | URL) => {
      const url = new URL(input);
      return jsonResponse({ nonce }, url.hostname === "onda1-egress-control" ? 200 : 503);
    };
    await expect(checkIsolatedProcessEgress({
      externalBaseUrl,
      localControlBaseUrl: DEFAULT_LOCAL_CONTROL_URL,
      hostPositiveControl: "PASS",
      nonce,
    }, { fetcher: reachesEndpoint, lookup })).resolves.toEqual({
      state: "FAIL", code: "external-endpoint-reached-from-isolated-process",
    });

    await expect(checkIsolatedProcessEgress({
      externalBaseUrl,
      localControlBaseUrl: DEFAULT_LOCAL_CONTROL_URL,
      hostPositiveControl: "PASS",
      nonce,
    }, {
      fetcher: async (input: string | URL) => {
        if (new URL(input).hostname === "onda1-egress-control") return jsonResponse({ nonce });
        throw new Error("unexpected client error");
      },
      lookup,
    })).resolves.toEqual({ state: "INCONCLUSIVE", code: "external-probe-error-unclassified" });

    await expect(checkIsolatedProcessEgress({
      externalBaseUrl,
      localControlBaseUrl: DEFAULT_LOCAL_CONTROL_URL,
      hostPositiveControl: "PASS",
      nonce,
    }, {
      fetcher: async (input: string | URL) => {
        if (new URL(input).hostname === "onda1-egress-control") return jsonResponse({ nonce });
        throw Object.assign(new Error("endpoint refused connection"), { cause: { code: "ECONNREFUSED" } });
      },
      lookup,
    })).resolves.toEqual({ state: "INCONCLUSIVE", code: "external-probe-error-unclassified" });
  });
});
