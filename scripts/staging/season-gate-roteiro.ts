/**
 * Gera o roteiro de homologação das entregas da temporada (stdout).
 *
 *   bun run scripts/staging/season-gate-roteiro.ts > roteiro.md
 *
 * Não conecta em banco, não lê .env e não executa caso nenhum: a execução
 * é manual/pgTAP em banco ISOLADO, pelo procedimento de
 * docs/engineering/local-homologation-procedure.md.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { buildRoteiro, parseGateCases } from '../lib/season-gate-cases';

const doc = readFileSync(resolve(import.meta.dirname ?? __dirname, '../../docs/security/season-delivery-gate-cases.md'), 'utf8');
const date = new Date().toISOString().slice(0, 10);
process.stdout.write(buildRoteiro(parseGateCases(doc), date));
