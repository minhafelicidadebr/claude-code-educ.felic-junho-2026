import type { Database } from "../../src/integrations/supabase/types";
import { Role } from "../../src/lib/types";

type PublicTables = Database["public"]["Tables"];
type TableInsert<T extends keyof PublicTables> = PublicTables[T]["Insert"];
type DbRole = Database["public"]["Enums"]["app_role"];

const syntheticId = (ordinal: number): string =>
  "00000000-0000-4000-8000-" + ordinal.toString(16).padStart(12, "0");

const roleDefinitions: ReadonlyArray<{
  key: string;
  appRole: Role;
  dbRole: DbRole;
  organizationIndex: 0 | 1;
  schoolId?: string;
  classId?: string;
}> = [
  { key: "admin-rede", appRole: Role.ADMIN_REDE, dbRole: "admin_rede", organizationIndex: 0 },
  { key: "gestor-escolar", appRole: Role.GESTOR_ESCOLAR, dbRole: "gestor_escolar", organizationIndex: 0, schoolId: "synthetic-school-a1" },
  {
    key: "professor-mentor",
    appRole: Role.PROFESSOR_MENTOR,
    dbRole: "professor_mentor",
    organizationIndex: 0,
    schoolId: "synthetic-school-a1",
    classId: "synthetic-class-a1-1",
  },
  {
    key: "lider-estudantil",
    appRole: Role.LIDER_ESTUDANTIL,
    dbRole: "lider_estudantil",
    organizationIndex: 0,
    schoolId: "synthetic-school-a2",
    classId: "synthetic-class-a2-1",
  },
  {
    key: "estudante",
    appRole: Role.ESTUDANTE,
    dbRole: "estudante",
    organizationIndex: 1,
    schoolId: "synthetic-school-b1",
    classId: "synthetic-class-b1-1",
  },
  { key: "familia", appRole: Role.FAMILIA, dbRole: "familia", organizationIndex: 1 },
  { key: "parceiro", appRole: Role.PARCEIRO, dbRole: "parceiro", organizationIndex: 1, schoolId: "synthetic-school-b2" },
  { key: "funcionario", appRole: Role.FUNCIONARIO, dbRole: "funcionario", organizationIndex: 1, schoolId: "synthetic-school-b2" },
];

/**
 * Creates deterministic, in-memory scenario inputs for mocked acceptance tests.
 * These are typed row shapes, not an executable seed: profiles/user_roles refer
 * to auth.users records that are deliberately absent from this fixture.
 */
export function createSyntheticBootstrapFixture() {
  const organizations: TableInsert<"organizations">[] = [
    { id: syntheticId(1), slug: "synthetic-org-a", name: "Organização sintética A", type: "network" },
    { id: syntheticId(2), slug: "synthetic-org-b", name: "Organização sintética B", type: "network" },
  ];

  const schoolNodes: TableInsert<"school_nodes">[] = [
    { id: syntheticId(3), org_id: syntheticId(1), school_id: "synthetic-school-a1", node_name: "Escola sintética A1" },
    { id: syntheticId(4), org_id: syntheticId(1), school_id: "synthetic-school-a2", node_name: "Escola sintética A2" },
    { id: syntheticId(5), org_id: syntheticId(2), school_id: "synthetic-school-b1", node_name: "Escola sintética B1" },
    { id: syntheticId(6), org_id: syntheticId(2), school_id: "synthetic-school-b2", node_name: "Escola sintética B2" },
  ];

  const classTeams: TableInsert<"class_teams">[] = [
    { id: syntheticId(7), class_id: "synthetic-class-a1-1", school_id: "synthetic-school-a1", name: "Turma sintética A1-1" },
    { id: syntheticId(8), class_id: "synthetic-class-a1-2", school_id: "synthetic-school-a1", name: "Turma sintética A1-2" },
    { id: syntheticId(9), class_id: "synthetic-class-a2-1", school_id: "synthetic-school-a2", name: "Turma sintética A2-1" },
    { id: syntheticId(10), class_id: "synthetic-class-a2-2", school_id: "synthetic-school-a2", name: "Turma sintética A2-2" },
    { id: syntheticId(11), class_id: "synthetic-class-b1-1", school_id: "synthetic-school-b1", name: "Turma sintética B1-1" },
    { id: syntheticId(12), class_id: "synthetic-class-b1-2", school_id: "synthetic-school-b1", name: "Turma sintética B1-2" },
    { id: syntheticId(13), class_id: "synthetic-class-b2-1", school_id: "synthetic-school-b2", name: "Turma sintética B2-1" },
    { id: syntheticId(14), class_id: "synthetic-class-b2-2", school_id: "synthetic-school-b2", name: "Turma sintética B2-2" },
  ];

  const classTeamMembers: TableInsert<"class_team_members">[] = [
    { id: syntheticId(31), team_id: syntheticId(7), user_id: syntheticId(17), role: "member" },
    { id: syntheticId(32), team_id: syntheticId(11), user_id: syntheticId(19), role: "member" },
  ];

  const collectiveMissions: TableInsert<"collective_missions">[] = [
    { id: syntheticId(41), team_id: syntheticId(7), mission_id: "synthetic-mission-a1", status: "active" },
    { id: syntheticId(42), team_id: syntheticId(11), mission_id: "synthetic-mission-b1", status: "active" },
  ];

  const familyParticipations: TableInsert<"family_mission_participations">[] = [
    {
      id: syntheticId(43),
      student_user_id: syntheticId(19),
      family_member_name: "Responsável sintético sem identidade Auth vinculada",
      status: "in_progress",
    },
  ];

  const territoryPartners: TableInsert<"territory_partners">[] = [
    {
      id: syntheticId(44),
      school_id: "synthetic-school-a1",
      created_by: syntheticId(16),
      name: "Parceiro sintético A1",
      partner_type: "other",
      contact_name: "Contato sintético",
      contact_email: "contato-parceiro@example.invalid",
      contact_phone: "+5500000000000",
      address: "Endereço fictício",
      status: "pending",
    },
  ];

  const personas = roleDefinitions.map((definition, index) => {
    const userId = syntheticId(15 + index);
    const email = definition.key + "@example.invalid";
    return {
      key: definition.key,
      appRole: definition.appRole,
      dbRole: definition.dbRole,
      scope: {
        organizationId: organizations[definition.organizationIndex].id as string,
        schoolId: definition.schoolId,
        classId: definition.classId,
        linkageStatus: "fixture-scope-only-org-members-role-contract-unresolved" as const,
      },
      identityDescriptor: { userId, email, kind: "synthetic-no-auth-user" as const },
      profile: {
        id: syntheticId(23 + index),
        user_id: userId,
        name: "Pessoa sintética " + definition.key,
        email,
        school_id: definition.schoolId,
        class_id: definition.classId,
        has_completed_onboarding: true,
      } satisfies TableInsert<"profiles">,
      userRole: { user_id: userId, role: definition.dbRole } satisfies TableInsert<"user_roles">,
    };
  });

  const teacher = personas.find(({ appRole }) => appRole === Role.PROFESSOR_MENTOR);
  const student = personas.find(({ appRole }) => appRole === Role.ESTUDANTE);
  const family = personas.find(({ appRole }) => appRole === Role.FAMILIA);
  const partner = personas.find(({ appRole }) => appRole === Role.PARCEIRO);

  return {
    status: "SYNTHETIC_IN_MEMORY_ONLY" as const,
    organizations,
    schoolNodes,
    classTeams,
    classTeamMembers,
    collectiveMissions,
    familyParticipations,
    territoryPartners,
    personas,
    relationships: {
      teacherAssignments: [
        {
          teacherUserId: teacher?.identityDescriptor.userId,
          assignedClassId: "synthetic-class-a1-1",
          assignedTeamId: syntheticId(7),
          unassignedClassId: "synthetic-class-a1-2",
          unassignedTeamId: syntheticId(8),
          membershipTable: "class_team_members" as const,
          membershipRole: "member" as const,
          contractStatus: "generic-membership-only-no-teacher-role-or-rls-proof" as const,
        },
      ],
      familyLinks: [
        {
          familyUserId: family?.identityDescriptor.userId,
          studentUserId: student?.identityDescriptor.userId,
          contractStatus: "family_mission_participations-has-student-id-not-family-auth-id" as const,
        },
      ],
      partnerLinks: [
        {
          partnerUserId: partner?.identityDescriptor.userId,
          organizationId: syntheticId(2),
          schoolId: "synthetic-school-b2",
          contractStatus: "territory-partner-row-has-no-partner-auth-id" as const,
        },
      ],
    },
    safety: {
      executableSeed: false,
      authUsersCreated: false,
      passwordsOrTokensIncluded: false,
      intendedUse: "Mocked UI/API contract tests only; not database replay or RLS proof.",
    },
  };
}

export interface CreatedAuthIdentity {
  id: string;
  email: string;
}

/** Rebind confirmed row relationships to IDs actually created by Supabase Auth. */
export function materializeAuthBootstrapRows(
  fixture: ReturnType<typeof createSyntheticBootstrapFixture>,
  authIdentities: readonly CreatedAuthIdentity[],
) {
  const fixtureEmails = new Set(fixture.personas.map(({ identityDescriptor }) => identityDescriptor.email));
  const identityByEmail = new Map<string, CreatedAuthIdentity>();
  const templateIdToAuthId = new Map<string, string>();
  const usedAuthIds = new Set<string>();

  for (const identity of authIdentities) {
    if (!fixtureEmails.has(identity.email) || identityByEmail.has(identity.email)) {
      throw new Error("Auth identities must uniquely match the synthetic fixture emails.");
    }
    identityByEmail.set(identity.email, identity);
  }
  if (identityByEmail.size !== fixtureEmails.size) {
    throw new Error("Every synthetic persona must have exactly one created Auth identity.");
  }

  for (const persona of fixture.personas) {
    const identity = identityByEmail.get(persona.identityDescriptor.email);
    if (!identity || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(identity.id)) {
      throw new Error("Created Auth identity is missing a valid UUID.");
    }
    if (usedAuthIds.has(identity.id.toLowerCase())) throw new Error("Auth UUIDs must be unique across personas.");
    usedAuthIds.add(identity.id.toLowerCase());
    templateIdToAuthId.set(persona.identityDescriptor.userId, identity.id);
  }

  const authIdFor = (templateId: string): string => {
    const id = templateIdToAuthId.get(templateId);
    if (!id) throw new Error("Fixture relationship references an unknown Auth persona.");
    return id;
  };

  return {
    profiles: fixture.personas.map(({ profile }) => ({ ...profile, user_id: authIdFor(profile.user_id) })),
    userRoles: fixture.personas.map(({ userRole }) => ({ ...userRole, user_id: authIdFor(userRole.user_id) })),
    classTeamMembers: fixture.classTeamMembers.map((member) => ({ ...member, user_id: authIdFor(member.user_id) })),
    collectiveMissions: fixture.collectiveMissions,
    familyParticipations: fixture.familyParticipations.map((row) => ({
      ...row,
      student_user_id: authIdFor(row.student_user_id),
    })),
    territoryPartners: fixture.territoryPartners.map((row) => ({
      ...row,
      created_by: authIdFor(row.created_by),
    })),
  };
}
