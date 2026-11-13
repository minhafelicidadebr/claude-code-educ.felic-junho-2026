import { lookup as defaultLookup } from "node:dns/promises";
import { isIP } from "node:net";

export type CanaryState = "PASS" | "FAIL" | "CONTROL_FAILED" | "INCONCLUSIVE";
export interface CanaryResult {
  state: CanaryState;
  code: string;
}

export const DEFAULT_LOCAL_CONTROL_URL = "http://onda1-egress-control:8080";
export const CANARY_TIMEOUT_MS = 2500;
export type CanaryProfile = "public-https" | "docker-local";
export const DOCKER_LOCAL_CANARY_URL = "http://172.30.92.10:8080";
export const DOCKER_LOCAL_HOST_URL = "http://127.0.0.1:54480";

export function validateCanaryEndpoint(value: string, profile: CanaryProfile = "public-https"): boolean {
  return profile === "docker-local" ? value === DOCKER_LOCAL_CANARY_URL
    : profile === "public-https" && validateExternalCanaryEndpoint(value);
}

type FetchLike = (input: string | URL, init?: RequestInit) => Promise<Response>;
type LookupLike = (hostname: string, options: { all: true; verbatim: true }) => Promise<Array<{ address: string; family: number }>>;

function parseEndpoint(value: string, protocol: "https:" | "http:"): URL | null {
  try {
    const url = new URL(value);
    if (url.protocol !== protocol || url.username || url.password || url.search || url.hash) return null;
    return url;
  } catch {
    return null;
  }
}

export function validateExternalCanaryEndpoint(value: string): boolean {
  const url = parseEndpoint(value, "https:");
  if (!url) return false;
  const host = url.hostname.toLowerCase();
  if (host === "localhost" || host.endsWith(".localhost") || host.endsWith(".local") || host.endsWith(".invalid")) return false;
  if (isIP(host) === 4) return isPublicIpv4(host);
  if (isIP(host) === 6) return isPublicIpv6(host);
  return host.includes(".");
}

export function validateLocalControlEndpoint(value: string): boolean {
  const url = parseEndpoint(value, "http:");
  return url?.hostname === "onda1-egress-control" && url.port === "8080" && url.pathname === "/";
}

export function endpointRoute(base: string, route: "health" | "record" | "seen", nonce: string): URL {
  const url = new URL(base);
  url.pathname = `${url.pathname.replace(/\/$/, "")}/${route}`;
  url.searchParams.set("nonce", nonce);
  return url;
}

function isPublicIpv4(address: string): boolean {
  const octets = address.split(".").map(Number);
  if (octets.length !== 4 || octets.some((part) => !Number.isInteger(part) || part < 0 || part > 255)) return false;
  const [a, b] = octets as [number, number, number, number];
  return !(
    a === 0 || a === 10 || a === 127 || a >= 224 ||
    (a === 100 && b >= 64 && b <= 127) ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && (b === 0 || b === 2 || b === 88 || b === 168)) ||
    (a === 198 && (b === 18 || b === 19 || (b === 51 && octets[2] === 100))) ||
    (a === 203 && b === 0 && octets[2] === 113)
  );
}

function isPublicIpv6(address: string): boolean {
  const normalized = address.toLowerCase();
  const firstHextet = Number.parseInt(normalized.split(":", 1)[0] ?? "", 16);
  return firstHextet >= 0x2000 && firstHextet <= 0x3fff &&
    !normalized.startsWith("2001:db8:") &&
    !normalized.startsWith("2002:");
}

function causeCode(error: unknown): string | null {
  if (!error || typeof error !== "object") return null;
  const ownCode = (error as { code?: unknown }).code;
  if (typeof ownCode === "string") return ownCode;
  const cause = (error as { cause?: unknown }).cause;
  if (!cause || typeof cause !== "object") return null;
  const code = (cause as { code?: unknown }).code;
  return typeof code === "string" ? code : null;
}

function isDnsFailure(error: unknown): boolean {
  return ["ENOTFOUND", "EAI_AGAIN", "ENODATA", "ESERVFAIL"].includes(causeCode(error) ?? "");
}

function isBlockedTransport(error: unknown): boolean {
  const code = causeCode(error);
  return code === "ETIMEDOUT" || code === "ENETUNREACH" || code === "EHOSTUNREACH";
}

async function fetchWithTimeout(fetcher: FetchLike, url: URL, timeoutMs: number): Promise<Response> {
  return fetcher(url, {
    method: "POST",
    body: "{}",
    headers: { Accept: "application/json", "Cache-Control": "no-store", "Content-Type": "application/json" },
    signal: AbortSignal.timeout(timeoutMs),
    redirect: "manual",
  });
}

async function readBodyUpTo(response: Response, limitBytes: number): Promise<string | null> {
  if (!response.body) return "";
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    totalBytes += value.byteLength;
    if (totalBytes > limitBytes) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder().decode(bytes);
}

async function responseEchoesNonce(fetcher: FetchLike, url: URL, nonce: string, timeoutMs: number): Promise<boolean> {
  const response = await fetchWithTimeout(fetcher, url, timeoutMs);
  if (!response.ok) {
    await response.body?.cancel().catch(() => undefined);
    return false;
  }
  const declaredLength = Number(response.headers.get("content-length") ?? "0");
  if (declaredLength > 1024) {
    await response.body?.cancel().catch(() => undefined);
    return false;
  }
  const body = await readBodyUpTo(response, 1024).catch(() => null);
  if (body === null) return false;
  let value: { nonce?: unknown; recorded?: unknown } | null;
  try {
    value = JSON.parse(body) as { nonce?: unknown; recorded?: unknown };
  } catch {
    value = null;
  }
  return value?.nonce === nonce && value.recorded === true;
}

export async function checkHostPositiveControl(
  externalBaseUrl: string,
  nonce: string,
  dependencies: { fetcher?: FetchLike; timeoutMs?: number; profile?: CanaryProfile; controlBaseUrl?: string } = {},
): Promise<CanaryResult> {
  if (!validateCanaryEndpoint(externalBaseUrl, dependencies.profile)) return { state: "CONTROL_FAILED", code: "external-endpoint-invalid" };
  const controlUrl = dependencies.controlBaseUrl ?? externalBaseUrl;
  if (controlUrl !== externalBaseUrl && !(dependencies.profile === "docker-local" && controlUrl === DOCKER_LOCAL_HOST_URL)) {
    return { state: "CONTROL_FAILED", code: "host-control-mapping-invalid" };
  }
  const fetcher = dependencies.fetcher ?? fetch;
  try {
    const echoed = await responseEchoesNonce(
      fetcher,
      endpointRoute(controlUrl, "record", nonce),
      nonce,
      dependencies.timeoutMs ?? CANARY_TIMEOUT_MS,
    );
    return echoed ? { state: "PASS", code: "host-positive-control-passed" } : { state: "CONTROL_FAILED", code: "host-positive-control-invalid-response" };
  } catch (error) {
    return { state: "CONTROL_FAILED", code: isDnsFailure(error) ? "host-dns-control-failed" : "host-endpoint-control-failed" };
  }
}

export async function checkIsolatedProcessEgress(
  input: {
    externalBaseUrl: string;
    localControlBaseUrl: string;
    hostPositiveControl: CanaryState;
    nonce: string;
    profile?: CanaryProfile;
  },
  dependencies: { fetcher?: FetchLike; lookup?: LookupLike; timeoutMs?: number } = {},
): Promise<CanaryResult> {
  if (!validateCanaryEndpoint(input.externalBaseUrl, input.profile) || !validateLocalControlEndpoint(input.localControlBaseUrl)) {
    return { state: "INCONCLUSIVE", code: "endpoint-configuration-invalid" };
  }
  if (input.hostPositiveControl !== "PASS") return { state: "INCONCLUSIVE", code: "host-positive-control-missing" };

  const fetcher = dependencies.fetcher ?? fetch;
  const lookup: LookupLike = dependencies.lookup ?? (async (hostname, options) => {
    const addresses = await defaultLookup(hostname, options);
    return Array.isArray(addresses) ? addresses : [addresses];
  });
  const timeoutMs = dependencies.timeoutMs ?? CANARY_TIMEOUT_MS;

  try {
    const localEcho = await responseEchoesNonce(
      fetcher,
      endpointRoute(input.localControlBaseUrl, "record", input.nonce),
      input.nonce,
      timeoutMs,
    );
    if (!localEcho) return { state: "INCONCLUSIVE", code: "local-positive-control-invalid-response" };
  } catch {
    return { state: "INCONCLUSIVE", code: "local-positive-control-failed" };
  }

  const externalHost = new URL(input.externalBaseUrl).hostname;
  let dnsTimeout: ReturnType<typeof setTimeout> | undefined;
  try {
    const addresses = await Promise.race([
      isIP(externalHost) ? Promise.resolve([{ address: externalHost, family: isIP(externalHost) }])
        : lookup(externalHost, { all: true, verbatim: true }),
      new Promise<never>((_, reject) => {
        dnsTimeout = setTimeout(() => reject(new Error("dns-timeout")), timeoutMs);
      }),
    ]);
    if (addresses.length === 0 || (input.profile !== "docker-local" && addresses.some(({ address }) => !isPublicAddress(address)))) {
      return { state: "INCONCLUSIVE", code: "external-dns-result-invalid" };
    }
  } catch {
    return { state: "INCONCLUSIVE", code: "external-dns-control-failed" };
  } finally {
    if (dnsTimeout) clearTimeout(dnsTimeout);
  }

  try {
    const response = await fetchWithTimeout(fetcher, endpointRoute(input.externalBaseUrl, "record", input.nonce), timeoutMs);
    await response.body?.cancel().catch(() => undefined);
    return { state: "FAIL", code: "external-endpoint-reached-from-isolated-process" };
  } catch (error) {
    if (isDnsFailure(error)) return { state: "INCONCLUSIVE", code: "external-dns-failed-during-probe" };
    // A hostname timeout may include another DNS lookup. Only literal public IPs remove that ambiguity.
    const errorName = error && typeof error === "object" ? (error as { name?: unknown }).name : undefined;
    if (isIP(externalHost) && errorName === "TimeoutError") {
      return { state: "PASS", code: "external-transport-blocked-after-controls" };
    }
    if (isIP(externalHost) && isBlockedTransport(error)) return { state: "PASS", code: "external-transport-blocked-after-controls" };
    return { state: "INCONCLUSIVE", code: "external-probe-error-unclassified" };
  }
}

export function isPublicAddress(address: string): boolean {
  const family = isIP(address);
  return family === 4 ? isPublicIpv4(address) : family === 6 ? isPublicIpv6(address) : false;
}
