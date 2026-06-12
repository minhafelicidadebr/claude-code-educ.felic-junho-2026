/**
 * Lint Ratchet — o lint só pode melhorar, nunca piorar.
 *
 * Compara a contagem atual de erros do ESLint com o baseline registrado em
 * .lint-baseline.json. CI falha se a contagem SUBIR (código novo introduziu
 * erro). Se a contagem CAIR, o script avisa para apertar o baseline — apertar
 * é commit consciente, nunca automático (evita flutuação).
 *
 * Uso: node scripts/lint-ratchet.mjs
 */
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const baseline = JSON.parse(readFileSync(new URL('../.lint-baseline.json', import.meta.url), 'utf8'));

let report;
try {
  const out = execSync('npx eslint . --format json', {
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  report = JSON.parse(out);
} catch (e) {
  // eslint sai com código 1 quando há erros — o relatório está no stdout
  if (!e.stdout) throw e;
  report = JSON.parse(e.stdout);
}

const errors = report.reduce((s, f) => s + f.errorCount, 0);
const warnings = report.reduce((s, f) => s + f.warningCount, 0);

console.log(`Lint: ${errors} erros, ${warnings} warnings (baseline: ${baseline.maxErrors} erros)`);

if (errors > baseline.maxErrors) {
  console.error(
    `\n❌ RATCHET VIOLADO: ${errors} erros > baseline ${baseline.maxErrors}.\n` +
    `Código novo introduziu erro de lint. Corrija o erro — não suba o baseline.`,
  );
  process.exit(1);
}

if (errors < baseline.maxErrors) {
  console.log(
    `\n✅ Melhorou! ${baseline.maxErrors - errors} erro(s) a menos que o baseline.\n` +
    `Aperte o ratchet: atualize .lint-baseline.json para ${errors} e commit.`,
  );
}

process.exit(0);
