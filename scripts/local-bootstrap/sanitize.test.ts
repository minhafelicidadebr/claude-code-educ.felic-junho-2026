import { createHash } from "node:crypto";
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  HISTORICAL_BOOTSTRAP_MIGRATIONS,
  sanitizeMigrationHistory,
  sanitizeKnownMigrationContent,
  sanitizePinnedMigration,
} from "./sanitize";

describe("fail-closed sanitization boundaries", () => {
  it("rejects unknown names, incomplete identity migrations and missing invite markers", () => {
    expect(() => sanitizeKnownMigrationContent("constructor", Buffer.from("SELECT 1;"))).toThrow(/Sanitiza/);
    expect(() =>
      sanitizeKnownMigrationContent(
        HISTORICAL_BOOTSTRAP_MIGRATIONS.identity,
        Buffer.from("INSERT INTO auth.users (email) VALUES ('synthetic@example.invalid');"),
      ),
    ).toThrow(/Sanitiza/);
    expect(() =>
      sanitizeKnownMigrationContent(
        HISTORICAL_BOOTSTRAP_MIGRATIONS.inviteSeed,
        Buffer.from("CREATE OR REPLACE FUNCTION public.consume_invite_token() RETURNS void AS $$ SELECT; $$ LANGUAGE sql;"),
      ),
    ).toThrow(/Sanitiza/);
  });

  it("rejects invite tails without all retained/discarded capability anchors", () => {
    const incompleteInvite = Buffer.from(`CREATE OR REPLACE FUNCTION public.consume_invite_token() RETURNS void AS $$ SELECT; $$ LANGUAGE sql;
      INSERT INTO public.profiles (user_id, name, email, school_id, has_completed_onboarding) VALUES ('user-marker', 'name-marker', 'x@example.invalid', 'school-marker', true);
      INSERT INTO public.user_roles (user_id, role) VALUES ('user-marker', 'role-marker');
      INSERT INTO public.gamification_stats (user_id) VALUES ('user-marker');`);

    expect(() => sanitizeKnownMigrationContent(HISTORICAL_BOOTSTRAP_MIGRATIONS.inviteSeed, incompleteInvite)).toThrow(
      /Sanitiza/,
    );
  });

  it("rejects missing or ambiguous email targets and unsafe migration histories", () => {
    expect(() =>
      sanitizeKnownMigrationContent(
        HISTORICAL_BOOTSTRAP_MIGRATIONS.identityCleanup,
        Buffer.from("UPDATE auth.users SET encrypted_password = 'randomized';"),
      ),
    ).toThrow(/Sanitiza/);
    expect(() =>
      sanitizeKnownMigrationContent(HISTORICAL_BOOTSTRAP_MIGRATIONS.verificationExample, Buffer.from("SELECT 1;")),
    ).toThrow(/Sanitiza/);
    expect(() =>
      sanitizeKnownMigrationContent(
        HISTORICAL_BOOTSTRAP_MIGRATIONS.verificationExample,
        Buffer.from("-- examples: 'one@example.invalid', 'two@example.invalid'\nSELECT 1;"),
      ),
    ).toThrow(/Sanitiza/);

    const duplicate = [
      { name: "unrelated.sql", contents: Buffer.from("SELECT 1;") },
      { name: "unrelated.sql", contents: Buffer.from("SELECT 2;") },
    ];
    expect(() => sanitizeMigrationHistory(duplicate)).toThrow(/Sanitiza/);
    expect(() => sanitizeMigrationHistory([])).toThrow(/Sanitiza/);
  });
});

function digest(contents: Uint8Array) {
  return createHash("sha256").update(contents).digest("hex");
}

describe("sanitização do histórico local", () => {
  it("remove fixtures de identidade e convite, preserva função necessária e migrations estruturais", () => {
    const identityName = HISTORICAL_BOOTSTRAP_MIGRATIONS.identity;
    const identityFixture = Buffer.from(`DO $$ BEGIN
      INSERT INTO auth.users (email, encrypted_password) VALUES ('person-marker@example.test', 'password-marker');
      INSERT INTO auth.identities (provider_id) VALUES ('identity-marker');
      INSERT INTO public.profiles (email) VALUES ('person-marker@example.test');
      INSERT INTO public.user_roles (role) VALUES ('admin-marker');
    END $$;`);
    const identity = sanitizeKnownMigrationContent(identityName, identityFixture);
    const identityText = identity.contents.toString("utf8");

    expect(identity.decision).toBe("identity-rows-omitted");
    expect(identityText.includes("SELECT 1;")).toBe(true);
    for (const marker of ["person-marker@example.test", "password-marker", "identity-marker", "admin-marker", "INSERT INTO auth.users"]) {
      expect(identityText.includes(marker)).toBe(false);
    }

    const inviteName = HISTORICAL_BOOTSTRAP_MIGRATIONS.inviteSeed;
    const inviteFixture = Buffer.from(`CREATE OR REPLACE FUNCTION public.consume_invite_token(text, uuid) RETURNS jsonb AS $$ SELECT true $$ LANGUAGE sql;
      INSERT INTO public.profiles (user_id, name, email, school_id, has_completed_onboarding) VALUES ('user-marker', 'name-marker', 'person-marker@example.test', 'school-marker', true);
      INSERT INTO public.user_roles (user_id, role) VALUES ('user-marker', 'role-marker');
      INSERT INTO public.gamification_stats (user_id) VALUES ('user-marker');
      UPDATE public.invite_tokens SET used_by = 'user-marker' WHERE token = 'invite-marker';`);
    const invite = sanitizeKnownMigrationContent(inviteName, inviteFixture);
    const inviteText = invite.contents.toString("utf8");

    expect(invite.decision).toBe("invite-profile-rows-omitted");
    expect(inviteText.includes("CREATE OR REPLACE FUNCTION public.consume_invite_token")).toBe(true);
    for (const marker of ["user-marker", "name-marker", "person-marker@example.test", "school-marker", "role-marker", "invite-marker", "INSERT INTO public.profiles"]) {
      expect(inviteText.includes(marker)).toBe(false);
    }

  });

  it("substitui só a referência de email da rotina de neutralização", () => {
    const name = HISTORICAL_BOOTSTRAP_MIGRATIONS.identityCleanup;
    const fixture = Buffer.from("UPDATE auth.users SET encrypted_password = 'randomized' WHERE email = 'person-marker@example.test';");
    const result = sanitizeKnownMigrationContent(name, fixture);
    const text = result.contents.toString("utf8");

    expect(result.decision).toBe("email-reference-sanitized");
    expect(text.includes("person-marker@example.test")).toBe(false);
    expect(text.includes("bootstrap-omitted@example.invalid")).toBe(true);
    expect(text.includes("encrypted_password = 'randomized'")).toBe(true);
  });

  it("sanitiza também o endereço de exemplo do comentário de verificação", () => {
    const name = HISTORICAL_BOOTSTRAP_MIGRATIONS.verificationExample;
    const fixture = Buffer.from("-- invite example: ARRAY['sample-person@example.test']\nSELECT 1;");
    const result = sanitizeKnownMigrationContent(name, fixture);
    const text = result.contents.toString("utf8");

    expect(result.decision).toBe("example-email-sanitized");
    expect(text.includes("sample-person@example.test")).toBe(false);
    expect(text.includes("bootstrap-omitted@example.invalid")).toBe(true);
    expect(text.includes("SELECT 1;")).toBe(true);
  });

  it("accepts pinned migration content with LF and CRLF working-tree endings", async () => {
    const name = HISTORICAL_BOOTSTRAP_MIGRATIONS.identity;
    const sourcePath = path.join(process.cwd(), "supabase", "migrations", name);
    const source = await readFile(sourcePath);
    const lf = Buffer.from(source.toString("utf8").replace(/\r\n/g, "\n"), "utf8");
    const crlf = Buffer.from(lf.toString("utf8").replace(/\n/g, "\r\n"), "utf8");
    const expectedSha256 = digest(lf);

    expect(sanitizePinnedMigration(name, lf, expectedSha256).decision).toBe("identity-rows-omitted");
    expect(sanitizePinnedMigration(name, crlf, expectedSha256).decision).toBe("identity-rows-omitted");
  });

  it("falha fechado quando a fonte não corresponde ao hash autorizado", () => {
    const source = Buffer.from("SELECT 'unreviewed';");
    expect(() => sanitizePinnedMigration(HISTORICAL_BOOTSTRAP_MIGRATIONS.identity, source, digest(source))).toThrow(
      /Sanitização recusada/,
    );
  });

  it("valida o histórico real sem imprimir valores e mantém a matriz rota × perfil documentada", async () => {
    const root = process.cwd();
    const migrationDir = path.join(root, "supabase", "migrations");
    const names = (await readdir(migrationDir)).filter((name) => name.endsWith(".sql")).sort();
    const files = await Promise.all(names.map(async (name) => ({ name, contents: await readFile(path.join(migrationDir, name)) })));
    const prepared = sanitizeMigrationHistory(files);
    const allSource = files.map(({ contents }) => contents.toString("utf8")).join("\n");
    const allPrepared = prepared.migrations.map(({ contents }) => contents.toString("utf8")).join("\n");
    const sourceAddresses = new Set(
      [...allSource.matchAll(/'([A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,})'/gi)]
        .map((match) => match[1])
        .filter((address): address is string => Boolean(address)),
    );
    const retainedSource = files.find(({ name }) => name === "20260120190543_e4bdb97d-5b72-4752-8b44-372a6e3b33ee.sql");
    const retainedCopy = prepared.migrations.find(({ name }) => name === retainedSource?.name);
    const sanitizedCleanup = prepared.migrations.find(({ name }) => name === HISTORICAL_BOOTSTRAP_MIGRATIONS.identityCleanup);
    const checkpoint = await readFile(path.join(root, "docs", "game-felicidade", "HANDOFF_CODEX.md"), "utf8");
    const prDescription = await readFile(path.join(root, "docs", "game-felicidade", "PR_DESCRIPTION.md"), "utf8");

    // Count the tracked branch inputs; local security-reviewed candidates stay outside this tree.
    expect(prepared.report.sourceMigrationCount).toBe(89);
    expect(prepared.report.transformedMigrationCount).toBe(4);
    expect(prepared.report.preservedUnmodifiedCount).toBe(85);
    expect(prepared.report.syntheticFixtureRowCount).toBe(0);
    expect(
      retainedSource !== undefined && retainedCopy !== undefined && retainedCopy.contents.equals(retainedSource.contents),
    ).toBe(true);
    expect(sanitizedCleanup?.contents.toString("utf8").includes("bootstrap-omitted@example.invalid")).toBe(true);
    for (const address of sourceAddresses) {
      expect(address === "bootstrap-omitted@example.invalid" || !allPrepared.includes(address)).toBe(true);
    }
    expect(checkpoint.includes("72 combinações")).toBe(true);
    expect(prDescription.includes("72 combinações")).toBe(true);
  });
});
