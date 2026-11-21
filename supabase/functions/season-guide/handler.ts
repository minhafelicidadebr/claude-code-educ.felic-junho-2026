const VISITOR_TTL_SECONDS = 30 * 60;
const encoder = new TextEncoder();
const hex = (bytes: ArrayBuffer | Uint8Array) =>
  Array.from(bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes), byte => byte.toString(16).padStart(2, '0')).join('');

export async function createGuideVerifier(password: string, salt: string) {
  const bytes = Uint8Array.from(salt.match(/../g) ?? [], pair => Number.parseInt(pair, 16));
  const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: bytes, iterations: 600_000 }, key, 256);
  return `${salt}:${hex(bits)}`;
}

function equalVerifier(candidate: string, verifier: string) {
  let diff = 0;
  for (let i = 0; i < verifier.length; i++) diff |= candidate.charCodeAt(i) ^ verifier.charCodeAt(i);
  return diff === 0;
}

type VisitAction = 'issue' | 'read' | 'exit';
type Dependencies = {
  origins: ReadonlySet<string>;
  verifier?: string;
  content: unknown;
  institutionalRole: (token: string) => Promise<string | null>;
  reserveAttempt: () => Promise<number>;
  visit: (action: VisitAction, digest: string) => Promise<boolean>;
};

// Bounded body even when omitted or streamed with no Content-Length.
async function readGuideBody(request: Request): Promise<{ action?: string; password?: string } | null> {
  if (!request.headers.get('content-type')?.startsWith('application/json') || !request.body) return null;
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let length = 0;
  let text = '';
  try {
    for (;;) {
      const chunk = await reader.read();
      if (chunk.done) break;
      length += chunk.value.length;
      if (length > 2048) {
        // A cancellation failure must not turn a large request into a read.
        void reader.cancel().catch(() => {});
        return null;
      }
      text += decoder.decode(chunk.value, { stream: true });
    }
    const value: unknown = JSON.parse(text + decoder.decode());
    return value !== null && typeof value === 'object' && !Array.isArray(value) ? value : null;
  } catch {
    return null;
  } finally {
    reader.releaseLock();
  }
}

export function createSeasonGuideHandler(deps: Dependencies) {
  const verifier = deps.verifier;
  const salt = verifier?.match(/^([0-9a-f]{32}):[0-9a-f]{64}$/)?.[1];
  const visitDigest = async (token: string) =>
    hex(await crypto.subtle.digest('SHA-256', encoder.encode(`${verifier}:${token}`)));
  return async (request: Request) => {
    const origin = request.headers.get('origin');
    const allowed = origin !== null && deps.origins.has(origin);
    const headers = new Headers({ 'Cache-Control': 'private, no-store', 'Vary': 'Origin', 'X-Content-Type-Options': 'nosniff' });
    if (allowed) headers.set('Access-Control-Allow-Origin', origin);
    const reply = (status: number, body: object) => Response.json(body, { status, headers });
    if (!allowed) return reply(403, { code: 'origin_denied' });
    if (request.method === 'OPTIONS') {
      headers.set('Access-Control-Allow-Methods', 'POST, OPTIONS');
      headers.set('Access-Control-Allow-Headers', 'authorization, content-type, x-guide-session');
      return new Response(null, { status: 204, headers });
    }
    if (request.method !== 'POST') return reply(405, { code: 'method_denied' });

    const body = await readGuideBody(request);
    if (!body || !['open', 'unlock', 'exit'].includes(body.action ?? '')) return reply(400, { code: 'invalid_request' });
    try {
      const visitor = request.headers.get('x-guide-session');
      const validVisitor = salt && visitor && /^[0-9a-f]{64}$/.test(visitor);
      if (body.action === 'open') {
        const credential = request.headers.get('authorization')?.match(/^Bearer ([^\s]+)$/i)?.[1];
        if (credential) {
          const role = await deps.institutionalRole(credential);
          if (role) return reply(200, { content: deps.content, access: 'institution', role });
        }
        if (validVisitor && await deps.visit('read', await visitDigest(visitor))) {
          return reply(200, { content: deps.content, access: 'visitor' });
        }
        return reply(401, { code: 'access_required' });
      }
      if (body.action === 'exit') {
        if (validVisitor) await deps.visit('exit', await visitDigest(visitor));
        return new Response(null, { status: 204, headers });
      }
      if (!salt || !verifier) return reply(503, { code: 'unavailable' });
      if (typeof body.password !== 'string' || !body.password.length || body.password.length > 256) {
        return reply(401, { code: 'access_required' });
      }
      const wait = await deps.reserveAttempt();
      if (!Number.isSafeInteger(wait) || wait < 0) return reply(503, { code: 'unavailable' });
      if (wait) {
        headers.set('Retry-After', String(wait));
        return reply(429, { code: 'retry_later', retryAfter: wait });
      }
      if (!equalVerifier(await createGuideVerifier(body.password, salt), verifier)) {
        return reply(401, { code: 'access_required' });
      }
      const token = hex(crypto.getRandomValues(new Uint8Array(32)));
      if (!(await deps.visit('issue', await visitDigest(token)))) return reply(503, { code: 'unavailable' });
      return reply(200, { content: deps.content, access: 'visitor', token, expiresIn: VISITOR_TTL_SECONDS });
    } catch {
      return reply(503, { code: 'unavailable' });
    }
  };
}
