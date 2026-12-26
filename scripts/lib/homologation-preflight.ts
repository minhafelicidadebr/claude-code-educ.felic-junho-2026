/**
 * Confere a configuração da homologação SEM rede e sem imprimir valores.
 * Quem decide se o alvo é seguro é o guard multi-sinal já existente; aqui
 * só se acrescenta o que ele não vê: a string de conexão do Postgres.
 */
import { checkNonProductionEnvironment } from './assert-non-production';

export type HomologationStage = 'banco' | 'testes';

const REQUIRED: Record<HomologationStage, readonly string[]> = {
  banco: ['SUPABASE_DB_URL'],
  testes: ['VITE_SUPABASE_PUBLISHABLE_KEY', 'SUPABASE_SERVICE_ROLE_KEY'],
};

/** Project ref embutido na conexão (direta ou pelo pooler); null se irreconhecível. */
export function projectRefFromDbUrl(value: string): string | null {
  let url: URL;
  try { url = new URL(value); } catch { return null; }
  if (url.protocol !== 'postgresql:' && url.protocol !== 'postgres:') return null;
  // `?host=` e afins poderiam trocar o destino depois da conferência.
  if (url.search || url.hash) return null;
  const direct = url.hostname.match(/^db\.([a-z0-9]{20})\.supabase\.co$/);
  if (direct) return direct[1]!;
  const pooled = decodeURIComponent(url.username).match(/^postgres\.([a-z0-9]{20})$/);
  return pooled && url.hostname.endsWith('.pooler.supabase.com') ? pooled[1]! : null;
}

export function homologationProblems(stage: HomologationStage, env: NodeJS.ProcessEnv = process.env): string[] {
  const problems = [...checkNonProductionEnvironment().reasons];
  if (env.VITE_SUPABASE_TARGET !== 'staging') problems.push('VITE_SUPABASE_TARGET precisa ser "staging".');
  for (const name of REQUIRED[stage]) {
    if (!env[name]?.trim()) problems.push(`${name} ausente.`);
  }
  if (stage === 'banco' && env.SUPABASE_DB_URL?.trim()) {
    const ref = projectRefFromDbUrl(env.SUPABASE_DB_URL.trim());
    if (!ref) problems.push('SUPABASE_DB_URL em formato não reconhecido (use a conexão "Session pooler", sem parâmetros).');
    else if (ref !== env.VITE_SUPABASE_PROJECT_ID) problems.push('SUPABASE_DB_URL é de outro projeto, diferente de VITE_SUPABASE_PROJECT_ID.');
  }
  return problems;
}
