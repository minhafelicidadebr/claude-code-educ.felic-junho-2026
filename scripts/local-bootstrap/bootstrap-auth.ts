import { randomBytes } from "node:crypto";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "../../src/integrations/supabase/types";
import { resolveSupabaseConfig } from "../../src/integrations/supabase/config";
import { createSyntheticBootstrapFixture, materializeAuthBootstrapRows } from "./synthetic-fixtures";

const REQUIRED_CONFIRMATION = "--confirm=game-felicidade-onda1-local";
const BOOTSTRAP_STATE = "onda1-auth-bootstrap";

export type AuthBootstrapEnvironment = Record<string, unknown>;

export function validateAuthBootstrapEnvironment(env: AuthBootstrapEnvironment) {
  const config = resolveSupabaseConfig(env);
  if (config.target !== "local" || config.url !== "http://127.0.0.1:54321") {
    throw new Error("Auth bootstrap accepts only http://127.0.0.1:54321 with VITE_SUPABASE_TARGET=local.");
  }

  const serviceRoleKey = env.SUPABASE_SERVICE_ROLE_KEY;
  if (typeof serviceRoleKey !== "string" || serviceRoleKey.trim().length < 20 || serviceRoleKey === config.publicKey) {
    throw new Error("A separate local SUPABASE_SERVICE_ROLE_KEY is required; its value is never logged.");
  }

  return { url: config.url, publishableKey: config.publicKey, serviceRoleKey };
}

export function hasExplicitApplyConfirmation(args: readonly string[]): boolean {
  return args.includes("--apply") && args.includes(REQUIRED_CONFIRMATION);
}

interface AuthBootstrapCredentials {
  version: 1;
  status: "IN_PROGRESS" | "COMPLETE";
  target: "http://127.0.0.1:54321";
  identities: Array<{ key: string; role: string; email: string; userId: string; password: string }>;
}

function localStatePaths() {
  const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
  const stateDirectory = resolve(repositoryRoot, "supabase/.temp", BOOTSTRAP_STATE);
  return {
    stateDirectory,
    statusPath: resolve(stateDirectory, "status.json"),
    credentialsPath: resolve(stateDirectory, "credentials.json"),
  };
}

function saveStatus(path: string, status: "IN_PROGRESS" | "INCOMPLETE" | "COMPLETE", reason?: string): void {
  writeFileSync(path, JSON.stringify({ version: 1, status, ...(reason ? { reason } : {}) }, null, 2), {
    encoding: "utf8",
    mode: 0o600,
  });
}

async function assertBootstrapTargetIsEmpty(admin: ReturnType<typeof createClient<Database>>): Promise<void> {
  const fixture = createSyntheticBootstrapFixture();
  const duplicateChecks = await Promise.all([
    admin.from("organizations").select("id").in("slug", fixture.organizations.map(({ slug }) => slug)),
    admin.from("school_nodes").select("id").in("id", fixture.schoolNodes.map(({ id }) => id!)),
    admin.from("school_nodes").select("id").in("school_id", fixture.schoolNodes.map(({ school_id }) => school_id)),
    admin.from("class_teams").select("id").in("id", fixture.classTeams.map(({ id }) => id!)),
    admin.from("class_teams").select("id").in("class_id", fixture.classTeams.map(({ class_id }) => class_id)),
    admin.from("class_team_members").select("id").in("id", fixture.classTeamMembers.map(({ id }) => id!)),
    admin.from("collective_missions").select("id").in("id", fixture.collectiveMissions.map(({ id }) => id!)),
    admin.from("family_mission_participations").select("id").in("id", fixture.familyParticipations.map(({ id }) => id!)),
    admin.from("territory_partners").select("id").in("id", fixture.territoryPartners.map(({ id }) => id!)),
    admin.from("profiles").select("id").in("id", fixture.personas.map(({ profile }) => profile.id!)),
    admin.from("profiles").select("id").in("email", fixture.personas.map(({ identityDescriptor }) => identityDescriptor.email)),
  ]);

  if (duplicateChecks.some(({ error, data }) => error || (data?.length ?? 0) > 0)) {
    throw new Error("Schema preflight failed or synthetic fixture IDs already exist; no bootstrap rows were written.");
  }

  const fixtureEmails = new Set(fixture.personas.map(({ identityDescriptor }) => identityDescriptor.email));
  for (let page = 1; ; page += 1) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 1000 });
    if (error || !data) throw new Error("Auth preflight failed; no bootstrap rows were written.");
    if (data.users.some((user) => user.email && fixtureEmails.has(user.email.toLowerCase()))) {
      throw new Error("A synthetic Auth email already exists; inspect the local state before retrying.");
    }
    if (data.users.length < 1000) break;
  }
}

function createCredentialRecord(fixture: ReturnType<typeof createSyntheticBootstrapFixture>): AuthBootstrapCredentials {
  return {
    version: 1,
    status: "IN_PROGRESS",
    target: "http://127.0.0.1:54321",
    identities: fixture.personas.map(({ key, dbRole, identityDescriptor }) => ({
      key,
      role: dbRole,
      email: identityDescriptor.email,
      userId: "",
      password: randomBytes(32).toString("base64url"),
    })),
  };
}

function saveCredentials(path: string, credentials: AuthBootstrapCredentials): void {
  writeFileSync(path, JSON.stringify(credentials, null, 2), { encoding: "utf8", mode: 0o600 });
}

async function insertFixtureRows(
  admin: ReturnType<typeof createClient<Database>>,
  credentials: AuthBootstrapCredentials,
  credentialsPath: string,
) {
  const fixture = createSyntheticBootstrapFixture();
  const identities: Array<{ id: string; email: string }> = [];

  for (const identity of credentials.identities) {
    const { data, error } = await admin.auth.admin.createUser({
      email: identity.email,
      password: identity.password,
      email_confirm: true,
      user_metadata: { display_name: `Pessoa sintética ${identity.key}` },
    });
    if (error || !data.user?.id) throw new Error("Local Auth user creation failed; state marked incomplete.");
    identity.userId = data.user.id;
    saveCredentials(credentialsPath, credentials);
    identities.push({ id: data.user.id, email: identity.email });
  }

  const rows = materializeAuthBootstrapRows(fixture, identities);
  const insertSteps = [
    ["organizations", admin.from("organizations").insert(fixture.organizations)],
    ["school_nodes", admin.from("school_nodes").insert(fixture.schoolNodes)],
    ["class_teams", admin.from("class_teams").insert(fixture.classTeams)],
  ] as const;

  for (const [table, request] of insertSteps) {
    const { error } = await request;
    if (error) throw new Error(`Insert into ${table} failed; state marked incomplete.`);
  }

  await writeSyntheticIdentityRows(admin, rows);
  const relationshipSteps = [
    ["class_team_members", admin.from("class_team_members").insert(rows.classTeamMembers)],
    ["collective_missions", admin.from("collective_missions").insert(rows.collectiveMissions)],
    ["family_mission_participations", admin.from("family_mission_participations").insert(rows.familyParticipations)],
    ["territory_partners", admin.from("territory_partners").insert(rows.territoryPartners)],
  ] as const;

  for (const [table, request] of relationshipSteps) {
    const { error } = await request;
    if (error) throw new Error(`Insert into ${table} failed; state marked incomplete.`);
  }
}

/** Auth's handle_new_user trigger may already have created a profile and default estudante role. */
export async function writeSyntheticIdentityRows(
  admin: Pick<ReturnType<typeof createClient<Database>>, "from">,
  rows: ReturnType<typeof materializeAuthBootstrapRows>,
): Promise<void> {
  // Preserve the generated profile PK; only materialize fields by the newly created Auth user_id.
  const profiles = rows.profiles.map(({ id: _templateId, ...profile }) => profile);
  const { error: profileError } = await admin.from("profiles").upsert(profiles, { onConflict: "user_id" });
  if (profileError) throw new Error("Synthetic profile reconciliation failed; state marked incomplete.");
  const userIds = rows.userRoles.map(({ user_id }) => user_id);
  const { error: roleCleanupError } = await admin.from("user_roles").delete().in("user_id", userIds);
  if (roleCleanupError) throw new Error("Synthetic default-role reconciliation failed; state marked incomplete.");
  const { error: roleError } = await admin.from("user_roles").insert(rows.userRoles);
  if (roleError) throw new Error("Synthetic role insertion failed; state marked incomplete.");
}

export async function runAuthBootstrap(args: readonly string[], env: AuthBootstrapEnvironment = process.env): Promise<void> {
  if (!hasExplicitApplyConfirmation(args)) {
    console.log(`No action taken. To bootstrap the isolated local project, pass --apply ${REQUIRED_CONFIRMATION}.`);
    return;
  }

  const config = validateAuthBootstrapEnvironment(env);
  const paths = localStatePaths();
  mkdirSync(paths.stateDirectory, { recursive: true, mode: 0o700 });
  if (existsSync(paths.statusPath) || existsSync(paths.credentialsPath)) {
    throw new Error("Local bootstrap state already exists; review it and the disposable database before proceeding.");
  }

  const fixture = createSyntheticBootstrapFixture();
  const admin = createClient<Database>(config.url, config.serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });

  await assertBootstrapTargetIsEmpty(admin);

  const credentials = createCredentialRecord(fixture);
  saveStatus(paths.statusPath, "IN_PROGRESS");
  writeFileSync(paths.credentialsPath, JSON.stringify(credentials, null, 2), { encoding: "utf8", flag: "wx", mode: 0o600 });

  try {
    await insertFixtureRows(admin, credentials, paths.credentialsPath);
    credentials.status = "COMPLETE";
    saveCredentials(paths.credentialsPath, credentials);
    saveStatus(paths.statusPath, "COMPLETE");
    console.log(`PASS: created ${credentials.identities.length} synthetic Auth personas and fixture rows in ${paths.stateDirectory}.`);
    console.log("Credentials were written only to the Git-ignored local state directory; values were not logged.");
  } catch {
    saveStatus(paths.statusPath, "INCOMPLETE", "bootstrap-stopped-without-automatic-cleanup");
    console.error("Auth bootstrap is INCOMPLETE. No retry or cleanup was attempted; inspect this disposable local state first.");
    process.exitCode = 1;
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  runAuthBootstrap(process.argv.slice(2)).catch(() => {
    console.error("Auth bootstrap was refused before writes. Check the exact local target and required environment variables.");
    process.exitCode = 1;
  });
}
