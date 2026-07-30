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

const ROOT = resolve(fileURLToPath(new URL('.', import.meta.url)), '..');
const PRODUCTION_REF = 'kyiovirzsjhltxyhwakf';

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
    return !(base === '.env.example' || base.endsWith('.example') || base.endsWith('.template'));
  });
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

// ── 4. Ref de produção só pode aparecer no guard (como blocklist) ───
{
  const allowed = new Set([
    'scripts/lib/assert-non-production.ts',      // blocklist canônica
    'scripts/lib/assert-non-production.test.ts', // testa o bloqueio
    'scripts/seed-aurora/00-guard.ts',           // redundância deliberada (ver comentário lá)
    'scripts/check-env-hygiene.ts',              // este arquivo
    // RISCO CONHECIDO E ACEITO, não resolvido (Onda 8A):
    // `supabase/config.toml` tem `project_id = <ref de produção>`, o que
    // faz `supabase db push` / `functions deploy` / `link` mirarem
    // PRODUÇÃO por padrão. Não alterado por mim de propósito — é a
    // wiring da CLI do founder e mudar quebraria o fluxo atual dele.
    // Registrado como FOUNDER ACTION em EXTERNAL_ACTIONS.md #11.
    // Quando staging existir, este valor deve passar a apontar pra
    // staging e produção passar a exigir `--project-ref` explícito.
    'supabase/config.toml',
  ]);
  const hits = execSync(
    `git grep -l ${PRODUCTION_REF} -- "scripts/*" "supabase/*" ".github/*" || true`,
    { cwd: ROOT, encoding: 'utf8' },
  ).split('\n').map((l) => l.trim()).filter(Boolean);

  const unexpected = hits.filter((f) => !allowed.has(f));
  if (unexpected.length > 0) {
    fail(`Project ref de PRODUÇÃO hardcoded fora do guard: ${unexpected.join(', ')}. Scripts de manutenção nunca devem embutir o ref de produção.`);
  }
}

// ── Resultado ───────────────────────────────────────────────────────
if (failures.length > 0) {
  console.error('❌ check-env-hygiene falhou:');
  failures.forEach((f) => console.error(`   - ${f}`));
  process.exit(1);
}
console.log('✅ check-env-hygiene ok: nenhum .env real rastreado, .gitignore correto, scripts destrutivos com guard+dry-run+commit, ref de produção só no guard.');
