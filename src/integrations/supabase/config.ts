/** Shared by browser, Vite and scripts. Destination selection is never server authorization. */
export type SupabaseTarget = 'local' | 'staging' | 'production';
type Environment = Record<string, unknown>;

/** The publish worker supplies its generated config path, not sandbox-only env vars. */
export function isManagedCloudBuild(argv: readonly string[]): boolean {
  return argv.some((arg, index) => {
    const configPath = arg === '--config' ? argv[index + 1] : arg.startsWith('--config=') ? arg.slice('--config='.length) : undefined;
    return typeof configPath === 'string' && /(?:^|\/)\.lovable\/preview-supabase\.config\.ts$/.test(configPath.replace(/\\/g, '/'));
  });
}

/**
 * Managed Lovable preview requires a positive platform marker. The target may be
 * absent or explicitly production; local/staging targets are never managed.
 */
export function isManagedCloudEnvironment(env: Environment): boolean {
  const marked = (typeof env.LOVABLE_PROJECT_ID === 'string' && !!env.LOVABLE_PROJECT_ID) || env.VITE_GAME_HOSTED_BUILD === 'true';
  return marked && (env.VITE_SUPABASE_TARGET === undefined || env.VITE_SUPABASE_TARGET === 'production');
}

export function assertPublicEnvironment(env: Environment): void {
  for (const [name, value] of Object.entries(env)) {
    if (!name.startsWith('VITE_') || typeof value !== 'string' || !value) continue;
    let role: unknown;
    try {
      const payload = value.split('.')[1];
      if (payload) role = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/'))).role;
    } catch { /* Public keys need not be JWTs. */ }
    if (/SERVICE_ROLE|SECRET|PASSWORD|ACCESS_TOKEN|(?:OPENAI|GOOGLE|GEMINI|STRIPE|ANTHROPIC).*KEY/i.test(name) ||
        /^sb_secret_|^sk-(?:proj-|ant-|live_|test_)/.test(value.trim()) || role === 'service_role') {
      throw new Error(`[supabase/config] ${name}: credencial privada proibida no frontend.`);
    }
  }
}

export function resolveSupabaseDestination(input: Environment) {
  const env = input;
  assertPublicEnvironment(env);
  const target = isManagedCloudEnvironment(env) ? 'production' : env.VITE_SUPABASE_TARGET;
  if (target !== 'local' && target !== 'staging' && target !== 'production') {
    throw new Error('[supabase/config] VITE_SUPABASE_TARGET explícito é obrigatório (local, staging ou production).');
  }
  const rawUrl = env.VITE_SUPABASE_URL;
  if (typeof rawUrl !== 'string' || !rawUrl) {
    throw new Error('[supabase/config] VITE_SUPABASE_URL é obrigatória.');
  }
  let url: URL;
  try { url = new URL(rawUrl); } catch {
    throw new Error('[supabase/config] URL Supabase inválida.');
  }
  if (url.username || url.password || url.search || url.hash || url.pathname !== '/') {
    throw new Error('[supabase/config] Use somente a origem Supabase, sem credenciais, caminho ou parâmetros.');
  }
  if (target === 'local') {
    if (url.protocol !== 'http:' || !['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname) || url.port !== '54321') {
      throw new Error('[supabase/config] Alvo local exige loopback exato na porta 54321 do Game.');
    }
  } else {
    const ref = env.VITE_SUPABASE_PROJECT_ID;
    if (typeof ref !== 'string' || !/^[a-z0-9]{20}$/.test(ref) ||
        url.protocol !== 'https:' || url.port || url.hostname !== `${ref}.supabase.co`) {
      throw new Error('[supabase/config] Alvo hospedado exige HTTPS e VITE_SUPABASE_PROJECT_ID correspondente.');
    }
  }
  return { target: target as SupabaseTarget, url: url.origin };
}

export function resolveSupabaseConfig(input: Environment) {
  const env = input;
  const destination = resolveSupabaseDestination(env);
  const publicKey = env.VITE_SUPABASE_PUBLISHABLE_KEY;
  if (typeof publicKey !== 'string' || !publicKey.trim()) {
    throw new Error('[supabase/config] VITE_SUPABASE_PUBLISHABLE_KEY é obrigatória.');
  }
  return { ...destination, publicKey };
}

/** Standalone dev/test/preview stay local; the managed Cloud preview uses its hosted connection. */
export function assertBuildTarget(env: Environment, command: 'serve' | 'build', mode: string): void {
  const { target } = resolveSupabaseConfig(env);
  if (isManagedCloudEnvironment(env) && mode !== 'test') return;
  if (target !== 'local' && (command !== 'build' || mode !== target || env.GAME_BUILD_TARGET !== target)) {
    throw new Error('[supabase/config] Execução local exige alvo local; build hospedado exige modo e GAME_BUILD_TARGET correspondentes.');
  }
}
