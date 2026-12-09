import { createHash } from "node:crypto";

export const HISTORICAL_BOOTSTRAP_MIGRATIONS = {
  identity: "20260529181632_f9e49866-eafb-4194-a78e-4361ac1a58b8.sql",
  inviteSeed: "20260612184146_1d3926af-459e-4ebf-8385-12527a71902a.sql",
  identityCleanup: "20260709180000_onda0_security_hardening.sql",
  verificationExample: "20260725150000_masterplus_onda4_onboarding_state_and_invite_role_guard.sql",
} as const;

const PINNED_SOURCE_SHA256: Record<string, string> = {
  [HISTORICAL_BOOTSTRAP_MIGRATIONS.identity]:
    "4aef1164c421f0a823efe59de061fd1ade58ff09fd4fb4d1eb2136242fda95f3",
  [HISTORICAL_BOOTSTRAP_MIGRATIONS.inviteSeed]:
    "e739a787c5c1900cf151226f43d8a630b2a723cd4ffb7ead74ed0cac7419ea01",
  [HISTORICAL_BOOTSTRAP_MIGRATIONS.identityCleanup]:
    "bddb34c2617945afcb6e77937e328d37953312fc6c0973ff2fffeb02143665a7",
  [HISTORICAL_BOOTSTRAP_MIGRATIONS.verificationExample]:
    "e23224868708302dae8de3521fa871c7e3e0bcd5fa0bd7a355fea634114705d7",
};

// Fontes canônicas já neutralizadas no repositório (F-001/F-003, 9/12/2026).
// Aceitas como entrada já sanitizada e copiadas sem alteração.
const NEUTRALIZED_SOURCE_SHA256: Record<string, string> = {
  [HISTORICAL_BOOTSTRAP_MIGRATIONS.identity]:
    "d1bbdc94439a174eadce8619a22f630510ae42b917c3132901e8b993bc247d2d",
  [HISTORICAL_BOOTSTRAP_MIGRATIONS.inviteSeed]:
    "d9eb2d5dacc37ccec00743da4e797e8bff2752237727546c5fb356b7dd45e9f5",
};

const NO_OP_MIGRATION =`-- Cópia local sanitizada: registros históricos de identidade omitidos.
-- Não adicionar este artefato ao CLI antes dos gates de isolamento e memória.
SELECT 1;
`;

const RESERVED_SYNTHETIC_EMAIL = "bootstrap-omitted@example.invalid";

export type SourceMigration = { name: string; contents: Uint8Array };
export type SanitizedMigration = {
  name: string;
  contents: Buffer;
  decision: "preserved" | "identity-rows-omitted" | "invite-profile-rows-omitted" | "email-reference-sanitized" | "example-email-sanitized";
};

export type SanitizationReport = {
  status: "PREPARED_ONLY_NOT_APPLIED";
  sourceMigrationCount: number;
  preservedUnmodifiedCount: number;
  transformedMigrationCount: number;
  syntheticFixtureRowCount: 0;
  transformations: Array<{ migration: string; decision: SanitizedMigration["decision"] }>;
  omittedTables: string[];
  retainedCapability: string;
};

function sha256(contents: Uint8Array): string {
  const canonicalSql = Buffer.from(contents).toString("utf8").replace(/\r\n/g, "\n");
  return createHash("sha256").update(canonicalSql, "utf8").digest("hex");
}

/**
 * Pure transformation used by tests and by the local artifact preparer.
 * The caller must pin each source digest; source text is never returned in errors.
 */
export function sanitizePinnedMigration(
  name: string,
  source: Uint8Array,
  expectedSha256: string,
): SanitizedMigration {
  const accepted = [PINNED_SOURCE_SHA256[name], NEUTRALIZED_SOURCE_SHA256[name]].filter(Boolean);
  if (accepted.length === 0 || !accepted.includes(expectedSha256) || sha256(source) !== expectedSha256) {
    throw new Error(`Sanitização recusada: fonte não reconhecida para ${name}.`);
  }

  return sanitizeKnownMigrationContent(name, source);
}

/** Pure allowlisted content transform. Artifact preparation uses the pinned wrapper above. */
export function sanitizeKnownMigrationContent(name: string, source: Uint8Array): SanitizedMigration {
  if (!Object.hasOwn(PINNED_SOURCE_SHA256, name)) throw new Error(`Sanitização recusada: migration fora do escopo (${name}).`);
  const sql = Buffer.from(source).toString("utf8");
  let sanitizedSql: string;
  let decision: SanitizedMigration["decision"];

  const neutralized = NEUTRALIZED_SOURCE_SHA256[name];
  if (neutralized && sha256(source) === neutralized) {
    decision = name === HISTORICAL_BOOTSTRAP_MIGRATIONS.identity ? "identity-rows-omitted" : "invite-profile-rows-omitted";
    return { name, contents: Buffer.from(source), decision };
  }

  if (name === HISTORICAL_BOOTSTRAP_MIGRATIONS.identity) {
    for (const required of [
      /INSERT\s+INTO\s+auth\.users/i,
      /INSERT\s+INTO\s+auth\.identities/i,
      /INSERT\s+INTO\s+public\.profiles/i,
      /INSERT\s+INTO\s+public\.user_roles/i,
    ]) {
      if (!required.test(sql)) throw new Error(`Sanitização recusada: estrutura inesperada em ${name}.`);
    }
    sanitizedSql = NO_OP_MIGRATION;
    decision = "identity-rows-omitted";
  } else if (name === HISTORICAL_BOOTSTRAP_MIGRATIONS.inviteSeed) {
    const marker = /INSERT\s+INTO\s+public\.profiles\s*\(\s*user_id\s*,\s*name\s*,\s*email\s*,\s*school_id\s*,\s*has_completed_onboarding\s*\)/i;
    const match = marker.exec(sql);
    const prefix = match?.index === undefined ? "" : sql.slice(0, match.index);
    const discardedTail = match?.index === undefined ? "" : sql.slice(match.index);
    if (
      !match ||
      !/CREATE\s+OR\s+REPLACE\s+FUNCTION\s+public\.consume_invite_token/i.test(prefix) ||
      !/INSERT\s+INTO\s+public\.user_roles/i.test(discardedTail) ||
      !/INSERT\s+INTO\s+public\.gamification_stats/i.test(discardedTail) ||
      !/UPDATE\s+public\.invite_tokens/i.test(discardedTail)
    ) {
      throw new Error(`Sanitização recusada: limite de seed inesperado em ${name}.`);
    }
    sanitizedSql = `${prefix.trimEnd()}\n\n-- Cópia local sanitizada: perfil, papel, estatística e convite históricos omitidos.\nSELECT 1;\n`;
    decision = "invite-profile-rows-omitted";
  } else if (name === HISTORICAL_BOOTSTRAP_MIGRATIONS.identityCleanup) {
    const target = /'([A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,})'/gi;
    const matches = [...sql.matchAll(target)];
    if (matches.length < 1) {
      throw new Error(`Sanitização recusada: referência de identidade inesperada em ${name}.`);
    }
    sanitizedSql = sql.replace(target, `'${RESERVED_SYNTHETIC_EMAIL}'`);
    decision = "email-reference-sanitized";
  } else if (name === HISTORICAL_BOOTSTRAP_MIGRATIONS.verificationExample) {
    const target = /'([A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,})'/gi;
    const matches = [...sql.matchAll(target)];
    if (matches.length !== 1) {
      throw new Error(`Sanitização recusada: exemplo de verificação inesperado em ${name}.`);
    }
    sanitizedSql = sql.replace(target, `'${RESERVED_SYNTHETIC_EMAIL}'`);
    decision = "example-email-sanitized";
  } else throw new Error(`Sanitização recusada: migration fora do escopo (${name}).`);

  return { name, contents: Buffer.from(sanitizedSql, "utf8"), decision };
}

export function sanitizeMigrationHistory(sourceMigrations: SourceMigration[]): {
  migrations: SanitizedMigration[];
  report: SanitizationReport;
} {
  const names = sourceMigrations.map(({ name }) => name);
  if (new Set(names).size !== names.length) throw new Error("Sanitização recusada: nomes de migrations duplicados.");

  const targets = Object.keys(PINNED_SOURCE_SHA256);
  for (const target of targets) {
    if (names.filter((name) => name === target).length !== 1) {
      throw new Error(`Sanitização recusada: migration obrigatória ausente (${target}).`);
    }
  }

  const decisions = new Map<string, SanitizedMigration>();
  for (const source of sourceMigrations) {
    const neutralized = NEUTRALIZED_SOURCE_SHA256[source.name];
    const expected = neutralized && sha256(source.contents) === neutralized ? neutralized : PINNED_SOURCE_SHA256[source.name];
    if (expected) decisions.set(source.name, sanitizePinnedMigration(source.name, source.contents, expected));
  }

  const migrations = sourceMigrations.map((source) => {
    const transformed = decisions.get(source.name);
    return transformed ?? { name: source.name, contents: Buffer.from(source.contents), decision: "preserved" as const };
  });

  const transformations = migrations
    .filter(({ decision }) => decision !== "preserved")
    .map(({ name, decision }) => ({ migration: name, decision }));
  return {
    migrations,
    report: {
      status: "PREPARED_ONLY_NOT_APPLIED",
      sourceMigrationCount: sourceMigrations.length,
      preservedUnmodifiedCount: sourceMigrations.length - transformations.length,
      transformedMigrationCount: transformations.length,
      syntheticFixtureRowCount: 0,
      transformations,
      omittedTables: [
        "auth.users",
        "auth.identities",
        "public.profiles",
        "public.user_roles",
        "public.gamification_stats",
        "public.invite_tokens (seed embutido)",
      ],
      retainedCapability: "public.consume_invite_token permanece; migrations fora dos alvos são preservadas byte a byte; nada é aplicado ao banco.",
    },
  };
}
