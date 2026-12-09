import contract from './season-contract.json' with { type: 'json' };
import guides from './role-guides.json' with { type: 'json' };
import examples from './guide-examples.json' with { type: 'json' };
import { createSeasonGuideHandler } from './handler.ts';

// Types for the standalone offline compiler used by the review workflow.
declare const Deno: {
  env: { get(key: string): string | undefined };
  serve(handler: (request: Request) => Promise<Response>): void;
};

const base = Deno.env.get('SUPABASE_URL');
const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
const anonKey = Deno.env.get('SUPABASE_ANON_KEY');
const roles = new Set(contract.roles.map(role => role.key.toLowerCase()));
const origins = new Set((Deno.env.get('SEASON_GUIDE_ORIGINS') ?? '').split(',').map(value => value.trim()).filter(Boolean));
const verifier = Deno.env.get('SEASON_GUIDE_PASSWORD_HASH');

async function request<T>(path: string, apiKey: string | undefined, token = apiKey, body?: object): Promise<T | null> {
  if (!base || !apiKey || !token) throw new Error('Missing service configuration');
  const response = await fetch(new URL(path, base), {
    method: body ? 'POST' : 'GET',
    redirect: 'error',
    headers: { apikey: apiKey, Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) {
    if (path === '/auth/v1/user' && (response.status === 401 || response.status === 403)) return null;
    throw new Error('Guide service unavailable');
  }
  return response.json();
}

async function institutionalRole(token: string) {
  const user = await request<{ id: string; is_anonymous?: boolean }>('/auth/v1/user', anonKey, token);
  if (!user?.id || user.is_anonymous) return null;
  const filter = encodeURIComponent(user.id);
  const activeRoles = await request<{ role: string }[]>(`/rest/v1/user_roles?select=role&user_id=eq.${filter}&limit=2`, serviceKey);
  const role = activeRoles?.length === 1 ? activeRoles[0].role : '';
  if (!roles.has(role)) return null;
  if (role === 'admin_rede') return role.toUpperCase();
  const membership = await request<{ id: string }[]>(
    `/rest/v1/org_members?select=id&user_id=eq.${filter}&accepted_at=not.is.null&limit=1`, serviceKey,
  );
  if (membership?.length) return role.toUpperCase();
  const profile = await request<{ school_id: string | null }[]>(
    `/rest/v1/profiles?select=school_id&user_id=eq.${filter}&limit=1`, serviceKey,
  );
  const school = profile?.[0]?.school_id;
  if (!school) return null;
  const invites = await request<{ id: string }[]>(
    `/rest/v1/invite_tokens?select=id&used_by=eq.${filter}&school_id=eq.${encodeURIComponent(school)}&role=eq.${role}&used_at=not.is.null&revoked_at=is.null&limit=1`, serviceKey,
  );
  return invites?.length ? role.toUpperCase() : null;
}

Deno.serve(createSeasonGuideHandler({
  origins,
  verifier: serviceKey ? verifier : undefined,
  content: { contract, guides, examples },
  institutionalRole,
  reserveAttempt: async () =>
    (await request<number>('/rest/v1/rpc/season_guide_reserve_attempt', serviceKey, serviceKey, {})) ?? -1,
  visit: async (action, digest) =>
    (await request<boolean>('/rest/v1/rpc/season_guide_visit', serviceKey, serviceKey, { p_action: action, p_digest: digest })) === true,
}));
