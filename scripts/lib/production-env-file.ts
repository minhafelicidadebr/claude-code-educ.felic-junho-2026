/**
 * Allowlist do único arquivo .env versionado: `.env.production`, lido pelo
 * `vite build` padrão (modo production) da Lovable. Só aceita a conexão
 * PÚBLICA do frontend; qualquer outro nome ou chave não-anon é violação.
 */
export const PRODUCTION_ENV_FILE = '.env.production';

const ALLOWED = ['VITE_SUPABASE_TARGET', 'GAME_BUILD_TARGET', 'VITE_SUPABASE_PROJECT_ID', 'VITE_SUPABASE_URL', 'VITE_SUPABASE_PUBLISHABLE_KEY'] as const;

function jwtPayload(value: string): Record<string, unknown> | null {
  const part = value.split('.')[1];
  if (value.split('.').length !== 3 || !part) return null;
  try { return JSON.parse(Buffer.from(part, 'base64url').toString('utf8')); } catch { return null; }
}

export function productionEnvFileViolations(source: string): string[] {
  const violations: string[] = [];
  const values = new Map<string, string>();
  source.split(/\r?\n/).forEach((raw, index) => {
    const line = raw.trim();
    if (!line || line.startsWith('#')) return;
    const match = /^([A-Z0-9_]+)=([^\s'"`$#]+)$/.exec(line);
    if (!match) { violations.push(`linha ${index + 1}: use NOME=valor literal, sem aspas, espaços ou expansão`); return; }
    const [, name, value] = match;
    if (!(ALLOWED as readonly string[]).includes(name)) violations.push(`${name}: nome fora da allowlist pública`);
    else if (values.has(name)) violations.push(`${name}: duplicado`);
    values.set(name, value);
  });
  for (const name of ALLOWED) if (!values.has(name)) violations.push(`${name}: ausente`);
  if (values.get('VITE_SUPABASE_TARGET') !== 'production') violations.push('VITE_SUPABASE_TARGET deve ser production');
  if (values.get('GAME_BUILD_TARGET') !== 'production') violations.push('GAME_BUILD_TARGET deve ser production');
  const ref = values.get('VITE_SUPABASE_PROJECT_ID') ?? '';
  if (!/^[a-z0-9]{20}$/.test(ref)) violations.push('VITE_SUPABASE_PROJECT_ID inválido');
  if (values.get('VITE_SUPABASE_URL') !== `https://${ref}.supabase.co`) violations.push('VITE_SUPABASE_URL não corresponde ao ref');
  const key = values.get('VITE_SUPABASE_PUBLISHABLE_KEY') ?? '';
  const payload = jwtPayload(key);
  const publishable = key.startsWith('sb_publishable_') || (payload?.role === 'anon' && payload?.ref === ref);
  if (!publishable) violations.push('VITE_SUPABASE_PUBLISHABLE_KEY precisa ser publishable/anon do mesmo ref');
  return violations;
}
