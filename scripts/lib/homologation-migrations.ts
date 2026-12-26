/**
 * Monta, em memória, a cópia das migrations usada SÓ no banco de homologação.
 *
 * Parte da cópia sanitizada (scripts/local-bootstrap/sanitize.ts) e troca uma
 * migration por um no-op: `20260609234327_sre_cron_scheduler.sql`. Ela
 *   1. não passa num banco novo: aninha `$$` dentro de `DO $$` (erro de
 *      sintaxe) e cria policy sobre uma view, o que o Postgres recusa;
 *   2. agendaria chamadas HTTP a cada 5 minutos (achado F-002).
 * Nada depois dela depende do que ela cria: `trigger_health_check_manual` é
 * recriada em 20260709180000. A migration original não é alterada.
 *
 * A primeira migration ganha um prefixo com os privilégios padrão que os
 * projetos Supabase antigos tinham. Projetos criados desde 30/5/2026 não
 * liberam tabelas novas à API sozinhos, e quase nenhuma migration daqui faz
 * GRANT: sem o prefixo, tudo seria negado por falta de permissão e os testes
 * de RLS passariam sem exercitar RLS.
 * https://supabase.com/changelog/45329-breaking-change-tables-not-exposed-to-data-and-graphql-api-automatically
 */
import { createHash } from 'node:crypto';
import { sanitizeMigrationHistory, type SourceMigration } from '../local-bootstrap/sanitize';

export const CRON_MIGRATION = '20260609234327_sre_cron_scheduler.sql';
const CRON_SOURCE_SHA256 = '588904da12c23e67f72e2ef24e10e527f0e50c8c13aafd9b3917b0cfc2d43d12';

const CRON_NO_OP = `-- Homologação: agendamento HTTP omitido de propósito (achado F-002).
-- O arquivo original em supabase/migrations/ não foi alterado.
SELECT 1;
`;

const LEGACY_DEFAULT_PRIVILEGES = `-- Homologação: privilégios padrão dos projetos Supabase anteriores a 30/5/2026.
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  GRANT USAGE, SELECT ON SEQUENCES TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  GRANT EXECUTE ON FUNCTIONS TO anon, authenticated, service_role;

`;

/** Efeitos externos que não podem existir na cópia, fora de comentários. */
const FORBIDDEN = [/\bcron\.schedule\s*\(/i, /CREATE\s+EXTENSION[^;]*\b(?:pg_cron|pg_net)\b/i];

export interface HomologationMigration { name: string; contents: Buffer }

export function buildHomologationMigrations(source: SourceMigration[]): HomologationMigration[] {
  const cron = source.filter(({ name }) => name === CRON_MIGRATION);
  if (cron.length !== 1) throw new Error(`Cópia recusada: ${CRON_MIGRATION} ausente ou repetida.`);
  const digest = createHash('sha256')
    .update(Buffer.from(cron[0]!.contents).toString('utf8').replace(/\r\n/g, '\n'))
    .digest('hex');
  if (digest !== CRON_SOURCE_SHA256) {
    throw new Error(`Cópia recusada: ${CRON_MIGRATION} mudou; revise antes de substituir.`);
  }

  const migrations = sanitizeMigrationHistory(source).migrations.map(({ name, contents }) => ({
    name,
    contents: name === CRON_MIGRATION ? Buffer.from(CRON_NO_OP, 'utf8') : contents,
  }));

  const first = migrations[0]!;
  first.contents = Buffer.concat([Buffer.from(LEGACY_DEFAULT_PRIVILEGES, 'utf8'), first.contents]);

  for (const { name, contents } of migrations) {
    const sql = contents.toString('utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/--.*$/gm, '');
    if (FORBIDDEN.some((pattern) => pattern.test(sql))) {
      throw new Error(`Cópia recusada: ${name} agenda tarefa ou habilita saída HTTP no banco.`);
    }
  }
  return migrations;
}
