import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { BOOLEAN_FEATURE_KEYS, LIMIT_FEATURE_KEYS } from '../src/lib/saas/features';

const MIGRATIONS = resolve(fileURLToPath(new URL('.', import.meta.url)), '../supabase/migrations');

/** Chaves semeadas em plan_features: tuplas ('plano','chave', ...) dentro de INSERT INTO public.plan_features. */
function seededKeys(): Set<string> {
  const keys = new Set<string>();
  for (const file of readdirSync(MIGRATIONS).filter((f) => f.endsWith('.sql')).sort()) {
    const sql = readFileSync(join(MIGRATIONS, file), 'utf8');
    for (const m of sql.matchAll(/INSERT INTO public\.plan_features[^;]*;/gi)) {
      for (const t of m[0].matchAll(/\(\s*'[a-z]+'\s*,\s*'([a-z_0-9]+)'/g)) keys.add(t[1]);
    }
  }
  return keys;
}

describe('catálogo de entitlements × migrations', () => {
  it('src/lib/saas/features.ts bate exatamente com as chaves semeadas em plan_features', () => {
    const catalog = [...BOOLEAN_FEATURE_KEYS, ...LIMIT_FEATURE_KEYS].sort();
    expect([...seededKeys()].sort()).toEqual(catalog);
  });
});
