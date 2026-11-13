/**
 * check-test-floor — Plano Master Plus, Onda 6J.
 *
 * Impede que a suíte "passe" tendo rodado menos testes do que deveria.
 * O brief exige explicitamente: "ausência de falha quando uma suíte é
 * ignorada" é um defeito de CI.
 *
 * Cenário real que isto pega: alguém edita `include` em vitest.config.ts,
 * renomeia um diretório, ou quebra um import de teste — a suíte roda,
 * fica verde, e ninguém percebe que 40 testes sumiram. Vitest só falha
 * sozinho quando NENHUM arquivo é encontrado; perder metade dos arquivos
 * passa em silêncio.
 *
 * Regra: piso só sobe. Ao adicionar testes, suba FLOOR — nunca desça
 * para "consertar" o CI (isso é apagar o alarme, não o incêndio).
 *
 * Uso: `bun run check-test-floor`
 */
import { spawnSync } from 'node:child_process';
import { readFileSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// Medido em 2026-11-13 (CI #122): 645 testes / 195 suítes (`describe`).
// numTotalTestSuites do vitest conta BLOCOS describe, não arquivos.
// Só pode subir.
const FLOOR_TESTS = 645;
const FLOOR_SUITES = 195;

const ROOT = resolve(fileURLToPath(new URL('.', import.meta.url)), '..');

const proc = spawnSync('bunx', ['vitest', 'run', '--reporter=json', '--outputFile=.vitest-result.json'], {
  cwd: ROOT, encoding: 'utf8', shell: true,
});

interface VitestJsonResult {
  numTotalTests?: number;
  numPassedTests?: number;
  numTotalTestSuites?: number;
}

const resultPath = resolve(ROOT, '.vitest-result.json');
let parsed: VitestJsonResult | null = null;
try {
  parsed = JSON.parse(readFileSync(resultPath, 'utf8')) as VitestJsonResult;
} catch {
  parsed = null;
} finally {
  rmSync(resultPath, { force: true });
}

if (!parsed || typeof parsed.numTotalTests !== 'number') {
  console.error('❌ check-test-floor: não consegui ler o resultado da suíte.');
  console.error(`   exit=${proc.status}`);
  console.error(`${proc.stdout ?? ''}${proc.stderr ?? ''}`.slice(-2000));
  process.exit(1);
}

const total = parsed.numTotalTests;
const passed = parsed.numPassedTests ?? 0;
const suites = parsed.numTotalTestSuites ?? 0;

if (proc.status !== 0 || passed !== total) {
  console.error(`❌ check-test-floor: suíte não está verde (${passed}/${total} passando).`);
  process.exit(1);
}

if (total < FLOOR_TESTS || suites < FLOOR_SUITES) {
  console.error(
    `❌ check-test-floor: a suíte encolheu — ${total} testes em ${suites} suítes, ` +
      `piso é ${FLOOR_TESTS}/${FLOOR_SUITES}.\n` +
      `   Testes não somem sozinhos: verifique 'include' em vitest.config.ts, arquivos\n` +
      `   renomeados/movidos, ou um import quebrado que fez o vitest ignorar o arquivo.\n` +
      `   NUNCA baixe o piso para consertar o CI — isso apaga o alarme, não o incêndio.`,
  );
  process.exit(1);
}

const grew = total > FLOOR_TESTS || suites > FLOOR_SUITES;
console.log(
  `✅ check-test-floor ok: ${total} testes em ${suites} suítes (piso ${FLOOR_TESTS}/${FLOOR_SUITES}).` +
    (grew ? `\n   Cresceu — SUBA o piso para ${total}/${suites} em scripts/check-test-floor.ts.` : ''),
);
