/**
 * check-release-gate — Plano Master Plus, Onda 6E.
 *
 * Executa os gates locais, deriva GREEN/YELLOW/RED de
 * `scripts/lib/release-indicator.ts` e SAI COM ERRO em RED. É a trava
 * que o brief exige: "release gate RED impede promoção".
 *
 * Não substitui o CI (que roda os mesmos gates em jobs separados, com
 * cache e paralelismo) — serve para responder localmente, antes de abrir
 * PR, "esta release está apta?".
 *
 * Uso: `bun run check-release-gate`          (completo — veredito real)
 *      `bun run check-release-gate --fast`   (pré-checagem, NÃO é veredito)
 *      `bun run check-release-gate --json`   (saída legível por máquina)
 *
 * Por que o padrão é o completo: um veredito de release que omite
 * `test`/`build` não é um veredito. O modo `--fast` existe para o loop
 * de desenvolvimento e diz explicitamente que não decide promoção —
 * nunca imprime GREEN, para ninguém confundir pré-checagem com aprovação.
 */
import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { classifyGate, evaluateRelease, type GateResult } from './lib/release-indicator';

const ROOT = resolve(fileURLToPath(new URL('.', import.meta.url)), '..');
const asJson = process.argv.includes('--json');

const FAST_GATES = [
  'check-env-hygiene',
  'typecheck',
  'check-typecheck-gate',
  'check-rls',
  'check-claims',
  'check-migration-parity',
  'check-any',
  'check-hex',
];
/** Lentos — omitidos só no modo de pré-checagem explícito. */
const SLOW_GATES = ['test', 'build'];

const fastMode = process.argv.includes('--fast');
const gatesToRun = fastMode ? FAST_GATES : [...FAST_GATES, ...SLOW_GATES];

function runGate(name: string): GateResult {
  const kind = classifyGate(name);
  const started = Date.now();
  const proc = spawnSync('bun', ['run', name], { cwd: ROOT, encoding: 'utf8', shell: true });
  const ms = Date.now() - started;

  if (proc.status === 0) {
    if (!asJson) console.log(`✅ ${name} (${kind}) — ${ms}ms`);
    return { name, kind, outcome: 'pass' };
  }

  // Última linha não-vazia da saída: suficiente pra identificar a causa
  // sem despejar centenas de linhas no relatório.
  const output = `${proc.stdout ?? ''}${proc.stderr ?? ''}`.trim().split('\n').filter(Boolean);
  const detail = output[output.length - 1]?.slice(0, 200) ?? `exit ${proc.status}`;
  if (!asJson) console.log(`❌ ${name} (${kind}) — ${detail}`);
  return { name, kind, outcome: 'fail', detail };
}

const results = gatesToRun.map(runGate);

// ── Modo pré-checagem: NÃO emite veredito de release ─────────────────
// Reportar RED aqui (por test/build não terem rodado) seria tecnicamente
// correto e praticamente inútil: o comando falharia sempre, e um gate
// que sempre falha é um gate que todo mundo aprende a ignorar. Então o
// modo rápido só reporta o que de fato mediu, e diz o que falta.
if (fastMode) {
  const failed = results.filter((r) => r.outcome === 'fail');
  if (asJson) {
    console.log(JSON.stringify({ mode: 'pre-check', state: null, gates: results }, null, 2));
  } else {
    console.log(`\n── Pré-checagem (${results.length - failed.length}/${results.length} ok) — NÃO é veredito de release ──`);
    for (const f of failed) console.log(`   • ${f.name}: ${f.detail ?? 'falhou'}`);
    console.log(`\n   Veredito real exige \`bun run check-release-gate\` (inclui ${SLOW_GATES.join('/')}).`);
  }
  process.exit(failed.length > 0 ? 1 : 0);
}

const verdict = evaluateRelease(results);

if (asJson) {
  console.log(JSON.stringify({ mode: 'release', ...verdict, gates: results }, null, 2));
} else {
  console.log(`\n── Release: ${verdict.state} ${verdict.promotable ? '(promovível)' : '(BLOQUEADO)'} ──`);
  for (const r of verdict.reasons) console.log(`   • ${r}`);
}

// RED bloqueia. YELLOW passa (com ressalva registrada na saída).
process.exit(verdict.state === 'RED' ? 1 : 0);
