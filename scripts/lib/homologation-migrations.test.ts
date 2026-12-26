import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { buildHomologationMigrations, CRON_MIGRATION } from './homologation-migrations';

const dir = resolve(process.cwd(), 'supabase/migrations');
const source = readdirSync(dir)
  .filter((name) => name.endsWith('.sql'))
  .sort()
  .map((name) => ({ name, contents: readFileSync(resolve(dir, name)) }));

describe('cópia de migrations para homologação', () => {
  it('mantém todos os nomes e a ordem, e neutraliza só o agendamento', () => {
    const result = buildHomologationMigrations(source);
    expect(result.map(({ name }) => name)).toEqual(source.map(({ name }) => name));
    const cron = result.find(({ name }) => name === CRON_MIGRATION)!.contents.toString('utf8');
    expect(cron).toContain('SELECT 1;');
    expect(cron).not.toMatch(/cron\.|net\.http/);
  });

  it('libera a API antes da primeira tabela, como nos projetos antigos', () => {
    const first = buildHomologationMigrations(source)[0]!.contents.toString('utf8');
    expect(first.indexOf('ALTER DEFAULT PRIVILEGES')).toBeGreaterThanOrEqual(0);
    expect(first.indexOf('ALTER DEFAULT PRIVILEGES')).toBeLessThan(first.search(/CREATE TABLE/i));
    expect(first.endsWith(source[0]!.contents.toString('utf8'))).toBe(true);
  });

  it('não deixa agendamento nem extensão de saída HTTP em nenhum arquivo', () => {
    const extra = { name: '20991231235959_x.sql', contents: Buffer.from("SELECT cron.schedule('x', '* * * * *', 'SELECT 1');") };
    expect(() => buildHomologationMigrations([...source, extra])).toThrow(/agenda tarefa/);
    const ext = { name: '20991231235959_x.sql', contents: Buffer.from('CREATE EXTENSION IF NOT EXISTS pg_net;') };
    expect(() => buildHomologationMigrations([...source, ext])).toThrow(/saída HTTP/);
  });

  it('recusa quando a migration do cron some ou muda', () => {
    expect(() => buildHomologationMigrations(source.filter(({ name }) => name !== CRON_MIGRATION))).toThrow(/ausente/);
    const changed = source.map((m) => (m.name === CRON_MIGRATION ? { ...m, contents: Buffer.from('SELECT 2;') } : m));
    expect(() => buildHomologationMigrations(changed)).toThrow(/mudou/);
  });
});
