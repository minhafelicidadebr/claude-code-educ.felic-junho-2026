import { describe, expect, it } from "vitest";
import { Role } from "../../src/lib/types";
import { createSyntheticBootstrapFixture, materializeAuthBootstrapRows } from "./synthetic-fixtures";

const generatedAuthIdentities = () => {
  const fixture = createSyntheticBootstrapFixture();
  return fixture.personas.map(({ identityDescriptor, key }, index) => ({
    id: `10000000-0000-4000-8000-${(index + 1).toString(16).padStart(12, "0")}`,
    email: identityDescriptor.email,
    key,
  }));
};

describe("fixtures sintéticas de homologação (somente memória)", () => {
  it("cobre o cenário H01: duas organizações, quatro escolas, oito turmas e oito perfis", () => {
    const fixture = createSyntheticBootstrapFixture();
    const first = createSyntheticBootstrapFixture();

    expect(fixture).toEqual(first);
    expect(fixture.status).toBe("SYNTHETIC_IN_MEMORY_ONLY");
    expect(fixture.organizations).toHaveLength(2);
    expect(fixture.schoolNodes).toHaveLength(4);
    expect(fixture.classTeams).toHaveLength(8);
    expect(fixture.classTeamMembers).toHaveLength(2);
    expect(fixture.collectiveMissions).toHaveLength(2);
    expect(fixture.familyParticipations).toHaveLength(1);
    expect(fixture.territoryPartners).toHaveLength(1);
    expect(fixture.personas).toHaveLength(8);
    expect(new Set(fixture.personas.map(({ appRole }) => appRole))).toEqual(new Set(Object.values(Role)));
    expect(new Set(fixture.organizations.map(({ id }) => id)).size).toBe(2);

    for (const school of fixture.schoolNodes) {
      expect(fixture.organizations.some(({ id }) => id === school.org_id)).toBe(true);
      expect(fixture.classTeams.filter(({ school_id }) => school_id === school.school_id)).toHaveLength(2);
    }
    for (const team of fixture.classTeams) {
      expect(fixture.schoolNodes.some(({ school_id }) => school_id === team.school_id)).toBe(true);
    }
  });

  it("alinha papéis das aplicações ao enum do banco e mantém identidades sem credenciais", () => {
    const fixture = createSyntheticBootstrapFixture();
    const knownDbRoles = ["admin_rede", "gestor_escolar", "professor_mentor", "lider_estudantil", "estudante", "familia", "parceiro", "funcionario"];

    expect(fixture.personas.map(({ dbRole }) => dbRole)).toEqual(knownDbRoles);
    for (const persona of fixture.personas) {
      expect(persona.profile.user_id).toBe(persona.identityDescriptor.userId);
      expect(persona.userRole.user_id).toBe(persona.identityDescriptor.userId);
      expect(persona.userRole.role).toBe(persona.dbRole);
      expect(persona.identityDescriptor.email.endsWith("@example.invalid")).toBe(true);
      expect(persona.scope.linkageStatus).toBe("fixture-scope-only-org-members-role-contract-unresolved");
      expect(Object.keys(persona.identityDescriptor).sort()).toEqual(["email", "kind", "userId"]);
    }
    expect(fixture.safety).toMatchObject({
      executableSeed: false,
      authUsersCreated: false,
      passwordsOrTokensIncluded: false,
    });
  });

  it("explicita atribuições e relações H03/H07/H08 sem fingir mapeamento no banco", () => {
    const fixture = createSyntheticBootstrapFixture();
    const teacher = fixture.relationships.teacherAssignments[0];
    const family = fixture.relationships.familyLinks[0];
    const partner = fixture.relationships.partnerLinks[0];

    const assignedTeam = fixture.classTeams.find(({ class_id }) => class_id === teacher.assignedClassId);
    const unassignedTeam = fixture.classTeams.find(({ class_id }) => class_id === teacher.unassignedClassId);
    expect(assignedTeam?.id).toBe(teacher.assignedTeamId);
    expect(unassignedTeam?.id).toBe(teacher.unassignedTeamId);
    expect(
      fixture.classTeamMembers.some(({ user_id, team_id, role }) =>
        user_id === teacher.teacherUserId && team_id === teacher.assignedTeamId && role === "member",
      ),
    ).toBe(true);
    expect(
      fixture.classTeamMembers.some(({ user_id, team_id }) =>
        user_id === teacher.teacherUserId && team_id === teacher.unassignedTeamId,
      ),
    ).toBe(false);
    expect(fixture.personas.some(({ identityDescriptor }) => identityDescriptor.userId === family.familyUserId)).toBe(true);
    expect(fixture.personas.some(({ identityDescriptor }) => identityDescriptor.userId === family.studentUserId)).toBe(true);
    expect(fixture.schoolNodes.some(({ school_id, org_id }) => school_id === partner.schoolId && org_id === partner.organizationId)).toBe(true);
    expect(teacher.contractStatus).toBe("generic-membership-only-no-teacher-role-or-rls-proof");
    expect(family.contractStatus).toBe("family_mission_participations-has-student-id-not-family-auth-id");
    expect(partner.contractStatus).toBe("territory-partner-row-has-no-partner-auth-id");
  });

  it("binds profile, role and confirmed relationship rows to real Auth IDs without changing scope", () => {
    const fixture = createSyntheticBootstrapFixture();
    const identities = generatedAuthIdentities();
    const rows = materializeAuthBootstrapRows(fixture, identities);
    const authIdByEmail = new Map(identities.map(({ email, id }) => [email, id]));

    expect(rows.profiles).toHaveLength(8);
    expect(rows.userRoles).toHaveLength(8);
    expect(rows.profiles.map(({ user_id }) => user_id)).toEqual(
      fixture.personas.map(({ identityDescriptor }) => authIdByEmail.get(identityDescriptor.email)),
    );
    expect(rows.userRoles.map(({ user_id, role }) => [user_id, role])).toEqual(
      fixture.personas.map(({ identityDescriptor, dbRole }) => [authIdByEmail.get(identityDescriptor.email), dbRole]),
    );

    const teacherId = authIdByEmail.get("professor-mentor@example.invalid");
    const studentId = authIdByEmail.get("estudante@example.invalid");
    expect(rows.classTeamMembers).toEqual([
      { ...fixture.classTeamMembers[0], user_id: teacherId },
      { ...fixture.classTeamMembers[1], user_id: studentId },
    ]);
    expect(rows.familyParticipations[0]?.student_user_id).toBe(studentId);
    expect(rows.territoryPartners[0]?.created_by).toBe(authIdByEmail.get("gestor-escolar@example.invalid"));
    expect(rows.collectiveMissions.map(({ team_id }) => team_id)).toEqual(
      fixture.collectiveMissions.map(({ team_id }) => team_id),
    );
  });

  it("fails closed for missing, duplicate or unknown Auth identities", () => {
    const fixture = createSyntheticBootstrapFixture();
    const identities = generatedAuthIdentities();

    expect(() => materializeAuthBootstrapRows(fixture, identities.slice(1))).toThrow(/exactly one/);
    expect(() => materializeAuthBootstrapRows(fixture, [...identities, identities[0]!])).toThrow(/uniquely match/);
    const unknownIdentity = identities.map((identity, index) => ({
      ...identity,
      email: index === 0 ? "unknown@example.invalid" : identity.email,
    }));
    expect(() => materializeAuthBootstrapRows(fixture, unknownIdentity)).toThrow(/uniquely match/);
    const reusedUuid = identities.map((identity) => ({ ...identity, id: identities[0]!.id }));
    expect(() => materializeAuthBootstrapRows(fixture, reusedUuid)).toThrow(/UUIDs must be unique/);
  });
});
