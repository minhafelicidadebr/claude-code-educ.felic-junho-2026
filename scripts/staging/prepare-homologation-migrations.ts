/**
 * Grava em supabase/.temp/homologacao/ (ignorado pelo Git) a cópia de
 * migrations segura para o banco de homologação. Não conecta em banco.
 *
 *   bun run homologacao:preparar
 *
 * A aplicação é outro passo, com autorização da responsável:
 * docs/game-felicidade/HOMOLOGACAO_PASSO_A_PASSO.md.
 */
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { buildHomologationMigrations } from '../lib/homologation-migrations';

const root = process.cwd();
const sourceDir = resolve(root, 'supabase/migrations');
const targetDir = resolve(root, 'supabase/.temp/homologacao/supabase');

const source = readdirSync(sourceDir)
  .filter((name) => name.endsWith('.sql'))
  .sort()
  .map((name) => ({ name, contents: readFileSync(resolve(sourceDir, name)) }));
const migrations = buildHomologationMigrations(source);

rmSync(targetDir, { recursive: true, force: true });
mkdirSync(resolve(targetDir, 'migrations'), { recursive: true });
for (const { name, contents } of migrations) writeFileSync(resolve(targetDir, 'migrations', name), contents);
writeFileSync(resolve(targetDir, 'config.toml'), 'project_id = "game-felicidade-homologacao"\n\n[db.seed]\nenabled = false\n');

console.log(`✅ ${migrations.length} migrations preparadas em supabase/.temp/homologacao/ (nada foi aplicado).`);
