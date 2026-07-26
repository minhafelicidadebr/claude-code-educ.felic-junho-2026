/**
 * check-typecheck-gate — teste de sanidade DO PRÓPRIO GATE de typecheck.
 * Plano Master Plus, Onda 6.
 *
 * Motivo de existir: durante as Ondas 4 e 5, toda verificação de
 * typecheck foi feita com `bunx tsc --noEmit`, que roda contra o
 * `tsconfig.json` raiz — e esse arquivo tem `"files": []` + `references`.
 * Sem `--build`, o `tsc` não segue as referências: ele checa ZERO
 * arquivos e sai com código 0 SEMPRE, mesmo com erro real no projeto.
 * O bug real que isso escondeu (SetupEscola.tsx acessando propriedades
 * de um retorno `Json` sem narrow) sobreviveu ao fechamento de uma onda
 * inteira sendo reportado como "typecheck ✓".
 *
 * "Sair com código 0" nunca mais deve ser aceito como prova de que o
 * typecheck verificou alguma coisa. Este script prova, a cada execução,
 * que o gate REALMENTE falha diante de um erro real — injetando um erro
 * de tipo temporário em cada projeto do tsconfig e exigindo que o
 * comando canônico o rejeite.
 *
 * Uso: `bun run check-typecheck-gate` (roda no CI, junto dos demais gates).
 */
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const ROOT = resolve(fileURLToPath(new URL('.', import.meta.url)), '..');

/** Comando canônico de typecheck do repo — o mesmo que o CI roda. */
const TYPECHECK_CMD = ['run', 'typecheck'];

/**
 * Um probe por projeto do tsconfig raiz. Se alguém adicionar um projeto
 * novo em `tsconfig.json` sem cobrir aqui, o gate volta a ter uma área
 * cega — por isso a contagem é conferida contra as `references` reais.
 */
const PROBES = [
  { project: 'tsconfig.app.json', file: 'src/__typecheck_gate_probe__.ts' },
  { project: 'tsconfig.node.json', file: 'scripts/__typecheck_gate_probe__.ts' },
  { project: 'tsconfig.edge.json', file: 'supabase/functions/_shared/__typecheck_gate_probe__.ts' },
] as const;

const BROKEN_SOURCE = 'export const typecheckGateProbe: number = "isto nao e um numero";\n';

function runTypecheck(): { code: number; output: string } {
  const result = spawnSync('bun', TYPECHECK_CMD, { cwd: ROOT, encoding: 'utf8', shell: true });
  return { code: result.status ?? -1, output: `${result.stdout ?? ''}${result.stderr ?? ''}` };
}

function fail(message: string): never {
  console.error(`❌ check-typecheck-gate: ${message}`);
  process.exit(1);
}

// ── 0. Os projetos cobertos aqui batem com as referências reais? ─────
const rootRaw = readFileSync(resolve(ROOT, 'tsconfig.json'), 'utf8');
const referenced = [...rootRaw.matchAll(/"path"\s*:\s*"\.\/([^"]+)"/g)].map((m) => m[1]);
const uncovered = referenced.filter((p) => !PROBES.some((probe) => probe.project === p));
if (uncovered.length > 0) {
  fail(
    `tsconfig.json referencia projeto(s) sem probe de sanidade: ${uncovered.join(', ')}.\n` +
      `   Adicione um probe em PROBES (scripts/check-typecheck-gate.ts) apontando para um\n` +
      `   arquivo dentro do "include" desse projeto — senão ele pode parar de ser checado sem ninguém notar.`,
);
}

// ── 1. Baseline: o repo limpo passa? ─────────────────────────────────
const clean = runTypecheck();
if (clean.code !== 0) {
  fail(
    `o repo NÃO está limpo — \`bun run typecheck\` já falha antes de qualquer probe.\n` +
      `   Corrija os erros reais primeiro:\n${clean.output}`,
  );
}

// ── 2. Cada projeto rejeita um erro real? ────────────────────────────
const createdFiles: string[] = [];
try {
  for (const probe of PROBES) {
    const absolute = resolve(ROOT, probe.file);
    mkdirSync(dirname(absolute), { recursive: true });
    writeFileSync(absolute, BROKEN_SOURCE, 'utf8');
    createdFiles.push(absolute);

    const result = runTypecheck();

    // Limpa ANTES de avaliar, para nunca deixar o probe pra trás numa falha.
    rmSync(absolute, { force: true });
    createdFiles.pop();

    if (result.code === 0) {
      fail(
        `o projeto ${probe.project} NÃO é verificado de verdade.\n` +
          `   Injetei um erro de tipo em ${probe.file} e \`bun run typecheck\` mesmo assim passou (exit 0).\n` +
          `   Esse é exatamente o modo de falha que escondeu um bug real durante as Ondas 4-5.`,
      );
    }
    if (!result.output.includes(probe.file.replace(/\//g, '/'))) {
      fail(
        `o projeto ${probe.project} falhou, mas a saída não menciona ${probe.file} —\n` +
          `   o erro pode estar vindo de outro lugar. Saída:\n${result.output}`,
      );
    }
    console.log(`✅ ${probe.project} — erro real em ${probe.file} bloqueia o gate.`);
  }
} finally {
  for (const leftover of createdFiles) rmSync(leftover, { force: true });
}

// ── 3. O repo voltou ao estado limpo? ────────────────────────────────
for (const probe of PROBES) {
  if (existsSync(resolve(ROOT, probe.file))) fail(`probe não removido: ${probe.file}`);
}
const afterCleanup = runTypecheck();
if (afterCleanup.code !== 0) {
  fail(`o repo ficou sujo após os probes — \`bun run typecheck\` falha agora:\n${afterCleanup.output}`);
}

console.log(
  `\n✅ check-typecheck-gate ok: ${PROBES.length} projeto(s) verificados de verdade pelo comando canônico ` +
    `(\`bun run typecheck\`). Sair com código 0 agora significa alguma coisa.`,
);
