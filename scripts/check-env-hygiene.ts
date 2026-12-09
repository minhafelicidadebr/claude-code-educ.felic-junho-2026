/**
 * check-env-hygiene — gate preventivo de ambientes (Onda 8A).
 *
 * Motivado por um achado real: o `.env` local aponta para o projeto de
 * PRODUÇÃO. Nenhuma barreira isolada pode ser o único controle, então
 * este gate verifica ESTATICAMENTE que as barreiras existem no código —
 * complementa (não substitui) os testes de runtime do guard.
 *
 * NUNCA lê valor de secret. Só nomes de arquivo, tracking do git e
 * padrões de código.
 */
import { readFileSync, existsSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { productionRefViolations } from './lib/production-ref-policy';
import { PRODUCTION_ENV_FILE, productionEnvFileViolations } from './lib/production-env-file';

const ROOT = resolve(fileURLToPath(new URL('.', import.meta.url)), '..');

const failures: string[] = [];
function fail(msg: string) { failures.push(msg); }

// ── 1. Nenhum .env real rastreado pelo git ──────────────────────────
{
  const tracked = execSync('git ls-files', { cwd: ROOT, encoding: 'utf8' })
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  const trackedEnv = tracked.filter((f) => {
    const base = f.split('/').pop() ?? '';
    if (!base.startsWith('.env')) return false;
    // Templates são permitidos e desejáveis.
    if (base === '.env.example' || base.endsWith('.example') || base.endsWith('.template')) return false;
    // Única exceção: config pública do build de release na raiz, validada abaixo.
    return f !== PRODUCTION_ENV_FILE;
  });
  if (tracked.includes(PRODUCTION_ENV_FILE)) {
    for (const v of productionEnvFileViolations(readFileSync(resolve(ROOT, PRODUCTION_ENV_FILE), 'utf8'))) {
      fail(`${PRODUCTION_ENV_FILE}: ${v}. Só a conexão pública (target/URL/ref/chave anon) é permitida.`);
    }
  }
  if (trackedEnv.length > 0) {
    fail(`Arquivo(s) .env real(is) rastreado(s) pelo git: ${trackedEnv.join(', ')}. Remova do índice (git rm --cached) e confirme rotação se houve exposição.`);
  }

  const credLike = tracked.filter((f) => /\.(pem|p12|pfx|key)$|credentials.*\.json$|service-account.*\.json$/i.test(f));
  if (credLike.length > 0) {
    fail(`Arquivo(s) com cara de credencial rastreado(s): ${credLike.join(', ')}.`);
  }
}

// ── 2. .gitignore cobre os arquivos de ambiente ─────────────────────
{
  const gi = existsSync(resolve(ROOT, '.gitignore')) ? readFileSync(resolve(ROOT, '.gitignore'), 'utf8') : '';
  if (!/^\.env$/m.test(gi) || !/^\.env\.\*$/m.test(gi)) {
    fail('.gitignore precisa ignorar `.env` e `.env.*` (com exceção explícita para `.env.example`).');
  }
  if (!/^!\.env\.example$/m.test(gi)) {
    fail('.gitignore precisa manter a exceção `!.env.example` — o template deve permanecer versionado.');
  }
}

// ── 3. Scripts destrutivos: guard canônico + dry-run + commit ───────
// Lista explícita e revisável. Script novo que apaga/altera em lote
// precisa ser adicionado aqui conscientemente — não há descoberta
// automática que substitua a revisão humana disto.
const DESTRUCTIVE_SCRIPTS = [
  'scripts/lgpd/purge-expired-exports.ts',
];

for (const rel of DESTRUCTIVE_SCRIPTS) {
  const path = resolve(ROOT, rel);
  if (!existsSync(path)) { fail(`Script destrutivo listado não existe: ${rel}`); continue; }
  const src = readFileSync(path, 'utf8');

  if (!src.includes('assertDestructiveOperationAllowed')) {
    fail(`${rel}: precisa importar/usar assertDestructiveOperationAllowed (guard canônico de operação destrutiva).`);
  }
  if (!src.includes("assertNonProductionEnvironment")) {
    fail(`${rel}: precisa também do assertNonProductionEnvironment (barreira que vale inclusive em dry-run).`);
  }
  if (!src.includes("'--commit'") && !src.includes('"--commit"')) {
    fail(`${rel}: precisa exigir flag explícita --commit.`);
  }
  if (!/DRY[- ]?RUN/i.test(src)) {
    fail(`${rel}: precisa ter comportamento de dry-run explícito (e ser o padrão).`);
  }
}

// ── 4. Inspect tracked AND untracked source; never exempt a whole guard file.
const sources = execSync('git ls-files --cached --others --exclude-standard -- scripts supabase src .github', { cwd: ROOT, encoding: 'utf8' })
  .split(/\r?\n/).filter((file) => /\.(?:[cm]?[jt]sx?|sql|toml|ya?ml)$/.test(file));
for (const rel of new Set(sources)) {
  const violations = productionRefViolations(rel, readFileSync(resolve(ROOT, rel), 'utf8'));
  if (violations.length) fail(`${rel}:${violations.join(',')}: referência operacional de produção fora de uma declaração de bloqueio permitida.`);
}

// ── 5. Migrations não semeiam identidades nem senhas (achados F-001/F-003) ──
// Um banco novo montado a partir das migrations (homologação, remix, reset)
// não pode ganhar conta de login nem senha conhecida. Contas de teste vêm só
// de fixtures sintéticas fora de supabase/migrations.
{
  const migrationsDir = 'supabase/migrations';
  const migrations = execSync(`git ls-files --cached --others --exclude-standard -- ${migrationsDir}`, { cwd: ROOT, encoding: 'utf8' })
    .split(/\r?\n/).filter((file) => file.endsWith('.sql'));
  const seededIdentity = /INSERT\s+INTO\s+auth\.(users|identities)\b/i;
  const literalPassword = /crypt\s*\(\s*'[^']+'/i;
  for (const rel of migrations) {
    const sql = readFileSync(resolve(ROOT, rel), 'utf8');
    if (seededIdentity.test(sql)) fail(`${rel}: migration insere em auth.users/auth.identities. Contas não podem nascer de migration.`);
    if (literalPassword.test(sql)) fail(`${rel}: migration contém senha literal em crypt(). Use segredo aleatório gerado no banco.`);
  }
}

// ── Resultado ───────────────────────────────────────────────────────
if (failures.length > 0) {
  console.error('❌ check-env-hygiene falhou:');
  failures.forEach((f) => console.error(`   - ${f}`));
  process.exit(1);
}
console.log('✅ check-env-hygiene ok: nenhum .env real rastreado, .gitignore correto, scripts destrutivos com guard+dry-run+commit, ref de produção só no guard.');
