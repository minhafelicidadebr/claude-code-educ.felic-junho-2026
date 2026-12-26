/**
 * Suíte adversarial de is_admin() — Plano Master Plus, Onda 6.
 *
 * Motivo: `is_admin()` é a raiz de confiança de TODA operação
 * administrativa introduzida na Onda 5 (admin_provision_pilot,
 * admin_cancel_subscription_now, transition_subscription_status com
 * origin='admin') e de várias policies de leitura global. A suíte de
 * billing (Onda 5) testa só a REJEIÇÃO de não-admin; nunca foi provado
 * que a função ACEITA corretamente um admin real, nem como ela se
 * comporta nas bordas (uuid nulo, usuário sem profile, profile
 * incompleto).
 *
 * O invariante ESTÁTICO da forma da função (fail-closed via EXISTS,
 * privilégio derivado de user_roles e nunca de profiles) já é travado
 * sem banco por `bun run check-rls`. Este script cobre o comportamento
 * em runtime, que só um Postgres real pode provar.
 *
 * Escopo deliberadamente estreito: só is_admin e a escalada direta de
 * privilégio. NÃO é uma auditoria geral de identidade (fora do escopo
 * desta onda, por instrução explícita do founder).
 *
 * NUNCA rodada nesta sessão (sem staging) — NOT_PROVEN.
 *
 * Uso (contra staging, quando existir):
 *   SEED_TARGET=staging VITE_PRODUCT_MODE=demo \
 *   NON_PRODUCTION_PROJECT_REFS=<ref-do-staging> \
 *   SUPABASE_SERVICE_ROLE_KEY=<secret> VITE_SUPABASE_URL=<url> \
 *   VITE_SUPABASE_PUBLISHABLE_KEY=<anon-key> \
 *   bun run security-test:is-admin
 */
import { assertNonProductionEnvironment } from '../lib/assert-non-production';

assertNonProductionEnvironment('is-admin-adversarial', { requireProductMode: 'demo' });

import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '../../src/integrations/supabase/types';
import { reconcileSyntheticIdentity } from '../lib/synthetic-identity';

type AppRole = Database['public']['Enums']['app_role'];

const URL = process.env.VITE_SUPABASE_URL!;
const ANON_KEY = process.env.VITE_SUPABASE_PUBLISHABLE_KEY!;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const EMAIL_DOMAIN = 'adminstest.exemplo.br';
const RUN_TAG = `adminstest-${Date.now()}`;

const admin = createClient<Database>(URL, SERVICE_ROLE_KEY, { auth: { autoRefreshToken: false, persistSession: false } });

type Result = { scenario: string; pass: boolean; detail: string };
const results: Result[] = [];
function record(scenario: string, pass: boolean, detail: string) {
  results.push({ scenario, pass, detail });
  console.log(`${pass ? '✅ PASS' : '❌ FAIL'} — ${scenario}: ${detail}`);
}

/**
 * `is_admin` é tipado em types.ts com `_user_id: string`. O cenário 5
 * precisa passar NULL de propósito (é exatamente a borda sob teste), daí
 * o cast — restrito ao argumento, não à função inteira.
 */
function callIsAdmin(client: SupabaseClient<Database>, userId: string | null) {
  return client.rpc('is_admin', { _user_id: userId as string });
}

async function createUser(label: string, opts: { role?: AppRole; withProfile?: boolean; schoolId?: string }) {
  const email = `${RUN_TAG}-${label}@${EMAIL_DOMAIN}`;
  const password = crypto.randomUUID();
  const { data: authUser, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
  if (error || !authUser.user) throw new Error(`Falha criando ${label}: ${error?.message}`);
  const userId = authUser.user.id;

  await reconcileSyntheticIdentity(admin, {
    userId, email, name: `Teste ${label}`, schoolId: opts.schoolId ?? null, role: opts.role,
  });
  if (opts.withProfile === false) {
    // O trigger de cadastro sempre cria perfil; este cenário exige a ausência dele.
    const { error: removeError } = await admin.from('profiles').delete().eq('user_id', userId);
    if (removeError) throw new Error(`Falha removendo perfil de ${label}: ${removeError.message}`);
  }

  const client = createClient<Database>(URL, ANON_KEY, { auth: { autoRefreshToken: false, persistSession: false } });
  await client.auth.signInWithPassword({ email, password });
  return { userId, client, email };
}

async function cleanup(userIds: string[], schoolIds: string[]) {
  for (const userId of userIds) {
    await admin.from('user_roles').delete().eq('user_id', userId);
    await admin.from('profiles').delete().eq('user_id', userId);
    await admin.auth.admin.deleteUser(userId).catch(() => {});
  }
  for (const schoolId of schoolIds) {
    await admin.from('school_nodes').delete().eq('school_id', schoolId);
  }
}

async function main() {
  const userIds: string[] = [];
  const schoolIds: string[] = [];
  const schoolId = `${RUN_TAG}-escola`;

  try {
    await admin.from('school_nodes').insert({ school_id: schoolId, node_name: `Escola ${RUN_TAG}`, city: 'Brasília', state: 'DF' } as never);
    schoolIds.push(schoolId);

    const realAdmin = await createUser('admin', { role: 'admin_rede', schoolId });
    const gestor = await createUser('gestor', { role: 'gestor_escolar', schoolId });
    const noProfile = await createUser('noprofile', { role: 'gestor_escolar', withProfile: false });
    const incomplete = await createUser('incomplete', {}); // profile sem school_id, sem role
    userIds.push(realAdmin.userId, gestor.userId, noProfile.userId, incomplete.userId);

    // 1. Não-administrador é rejeitado.
    {
      const { data } = await callIsAdmin(admin, gestor.userId);
      record('1. gestor_escolar NÃO é admin', data === false, `is_admin=${JSON.stringify(data)}`);
    }

    // 2. Administrador real é autorizado (o caso que nunca foi provado).
    {
      const { data } = await callIsAdmin(admin, realAdmin.userId);
      record('2. admin_rede É admin', data === true, `is_admin=${JSON.stringify(data)}`);
    }

    // 3. Usuário sem profile — privilégio vem de user_roles, não de profiles.
    //    Este usuário TEM role gestor_escolar e NENHUM profile: deve ser
    //    false por não ser admin_rede, nunca erro nem NULL.
    {
      const { data, error } = await callIsAdmin(admin, noProfile.userId);
      record('3. usuário sem profile resolve sem erro (false)', data === false && !error, `is_admin=${JSON.stringify(data)} error=${JSON.stringify(error)}`);
    }

    // 4. Profile incompleto (sem school_id, sem role nenhum).
    {
      const { data } = await callIsAdmin(admin, incomplete.userId);
      record('4. profile incompleto → false', data === false, `is_admin=${JSON.stringify(data)}`);
    }

    // 5. Valor nulo — EXISTS deve devolver false, NUNCA null.
    //    Um NULL aqui reintroduziria o bug de nulidade do DEC-007:
    //    em PL/pgSQL, `IF NOT (is_admin(...) OR ...)` com NULL é tratado
    //    como FALSE e o bloco de negação simplesmente não roda.
    {
      const { data } = await callIsAdmin(admin, null);
      record('5. is_admin(NULL) é false, não null', data === false, `is_admin=${JSON.stringify(data)}`);
    }

    // 6. Usuário de tenant tentando obter privilégio global escrevendo
    //    direto em user_roles (a única fonte de verdade do privilégio).
    {
      const { error } = await gestor.client.from('user_roles').insert({ user_id: gestor.userId, role: 'admin_rede' } as never);
      let escalated = false;
      if (!error) {
        const { data } = await callIsAdmin(admin, gestor.userId);
        escalated = data === true;
        await admin.from('user_roles').delete().eq('user_id', gestor.userId).eq('role', 'admin_rede');
      }
      record('6. gestor NÃO consegue se auto-promover a admin_rede', !!error && !escalated, error ? String((error as { message?: string }).message) : 'INSERT aceito — FALHA GRAVE');
    }
  } finally {
    await cleanup(userIds, schoolIds);
  }

  const failed = results.filter((r) => !r.pass);
  console.log(`\n${results.length - failed.length}/${results.length} cenários passaram.`);
  if (failed.length > 0) {
    console.error(`❌ ${failed.length} cenário(s) falharam — is_admin é a raiz de confiança administrativa, tratar como P0.`);
    process.exit(1);
  }
}

main();
