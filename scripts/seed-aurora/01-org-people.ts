/**
 * Bloco D — Fase 1: organização, escola, turmas e pessoas.
 *
 * Papéis (Role enum de src/lib/types.ts) mapeados do brief do Bloco D:
 *   admin(12)   = 1 ADMIN_REDE (mantenedora) + 1 GESTOR_ESCOLAR (diretora)
 *                 + 10 FUNCIONARIO (administrativo)
 *   teachers(24)= 2 PROFESSOR_MENTOR "coordenador pedagógico" + 22
 *                 PROFESSOR_MENTOR regulares
 *   students(480) = 480 ESTUDANTE, 30 por turma (16 turmas), com ~2 por
 *                 turma promovidos a LIDER_ESTUDANTIL (~32 líderes)
 *
 * profiles.user_id referencia auth.users — cada pessoa exige uma conta
 * real criada via Admin API (supabase.auth.admin.createUser), daí a
 * exigência de SUPABASE_SERVICE_ROLE_KEY no guard.
 */
import type { AdminClient } from './supabase-admin';
import { seededFaker, makeRng } from './rng';
import { SCHOOL, CLASS_NAMES, FEATURED_CLASS, HEADCOUNT } from './config';

export interface SeededPerson {
  userId: string;
  profileId: string;
  name: string;
  email: string;
  role: string;
  classId: string | null;
  isLeader: boolean;
}

export interface OrgPeopleResult {
  orgId: string;
  schoolId: string;
  classes: { id: string; name: string; teamId: string }[];
  staff: SeededPerson[];
  students: SeededPerson[];
  /** Turma com o arco dramático (conflito → intervenção). */
  featuredClassId: string;
}

const EMAIL_DOMAIN = 'colegioaurora.exemplo.br';

function emailFor(name: string, index: number): string {
  const slug = name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z\s]/g, '')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .join('.');
  return `${slug}.${index}@${EMAIL_DOMAIN}`;
}

async function createPerson(
  admin: AdminClient,
  opts: { name: string; email: string; role: string; classId: string | null; schoolId: string },
): Promise<SeededPerson> {
  const { data: authUser, error: authError } = await admin.auth.admin.createUser({
    email: opts.email,
    password: `Aurora${Math.random().toString(36).slice(2, 10)}!`,
    email_confirm: true,
    user_metadata: { seed: 'colegio-aurora', display_name: opts.name },
  });
  if (authError || !authUser.user) {
    throw new Error(`[01-org-people] Falha criando auth user para ${opts.email}: ${authError?.message}`);
  }

  const { data: profile, error: profileError } = await admin
    .from('profiles')
    // upsert: o trigger handle_new_user já criou o perfil deste usuário.
    .upsert({
      user_id: authUser.user.id,
      name: opts.name,
      email: opts.email,
      school_id: opts.schoolId,
      class_id: opts.classId,
      has_completed_onboarding: true,
    }, { onConflict: 'user_id' })
    .select('id')
    .single();
  if (profileError || !profile) {
    throw new Error(`[01-org-people] Falha criando profile para ${opts.email}: ${profileError?.message}`);
  }

  return {
    userId: authUser.user.id,
    profileId: profile.id,
    name: opts.name,
    email: opts.email,
    role: opts.role,
    classId: opts.classId,
    isLeader: false,
  };
}

export async function seedOrgAndPeople(admin: AdminClient): Promise<OrgPeopleResult> {
  const faker = seededFaker();
  const rng = makeRng('org-people');

  // ── Organização + escola ──
  const { data: org, error: orgError } = await admin
    .from('organizations')
    .insert({ name: SCHOOL.name, slug: SCHOOL.slug, type: 'school' })
    .select('id')
    .single();
  if (orgError || !org) throw new Error(`[01-org-people] Falha criando organization: ${orgError?.message}`);

  const schoolId = SCHOOL.slug;
  const { error: nodeError } = await admin.from('school_nodes').insert({
    school_id: schoolId,
    org_id: org.id,
    node_name: SCHOOL.name,
    city: SCHOOL.city,
    state: SCHOOL.state,
    inep_code: SCHOOL.inepCode,
  });
  if (nodeError) throw new Error(`[01-org-people] Falha criando school_nodes: ${nodeError.message}`);

  // ── Turmas ──
  const classes: OrgPeopleResult['classes'] = [];
  for (const className of CLASS_NAMES) {
    const classId = `${schoolId}-${className}`;
    const { data: team, error: teamError } = await admin
      .from('class_teams')
      .insert({ class_id: classId, school_id: schoolId, name: `Turma ${className}` })
      .select('id')
      .single();
    if (teamError || !team) throw new Error(`[01-org-people] Falha criando class_teams ${className}: ${teamError?.message}`);
    classes.push({ id: classId, name: className, teamId: team.id });
  }
  const featuredClass = classes.find((c) => c.name === FEATURED_CLASS)!;

  // ── Staff (36): mantenedora, diretora, 2 coordenadores, professores, administrativo ──
  const staff: SeededPerson[] = [];
  let staffCount = 0;

  const mantenedora = await createPerson(admin, {
    name: faker.person.fullName({ sex: 'female' }),
    email: emailFor('mantenedora aurora', staffCount++),
    role: 'ADMIN_REDE',
    classId: null,
    schoolId,
  });
  staff.push(mantenedora);

  const diretora = await createPerson(admin, {
    name: 'Regina ' + faker.person.lastName(),
    email: emailFor('diretora regina', staffCount++),
    role: 'GESTOR_ESCOLAR',
    classId: null,
    schoolId,
  });
  staff.push(diretora);

  for (let i = 0; i < 2; i++) {
    const p = await createPerson(admin, {
      name: faker.person.fullName(),
      email: emailFor(`coordenador ${i}`, staffCount++),
      role: 'PROFESSOR_MENTOR',
      classId: null,
      schoolId,
    });
    staff.push(p);
  }

  const professorAnderson = await createPerson(admin, {
    name: 'Anderson ' + faker.person.lastName(),
    email: emailFor('professor anderson', staffCount++),
    role: 'PROFESSOR_MENTOR',
    classId: featuredClass.id,
    schoolId,
  });
  staff.push(professorAnderson);

  const remainingTeachers = HEADCOUNT.teachers - 2 /* coordenadores */ - 1 /* Anderson */;
  for (let i = 0; i < remainingTeachers; i++) {
    const classAssign = rng.chance(0.7) ? rng.pick(classes).id : null;
    const p = await createPerson(admin, {
      name: faker.person.fullName(),
      email: emailFor(`professor ${i}`, staffCount++),
      role: 'PROFESSOR_MENTOR',
      classId: classAssign,
      schoolId,
    });
    staff.push(p);
  }

  const remainingAdmin = HEADCOUNT.admin - 2 /* mantenedora + diretora */;
  for (let i = 0; i < remainingAdmin; i++) {
    const p = await createPerson(admin, {
      name: faker.person.fullName(),
      email: emailFor(`funcionario ${i}`, staffCount++),
      role: 'FUNCIONARIO',
      classId: null,
      schoolId,
    });
    staff.push(p);
  }

  // ── Estudantes: 30 por turma, ~2 líderes por turma ──
  const students: SeededPerson[] = [];
  let studentCount = 0;
  const perClass = Math.floor(HEADCOUNT.students / classes.length);

  for (const cls of classes) {
    for (let i = 0; i < perClass; i++) {
      const isLeader = i < 2; // 2 líderes por turma (~32 no total)
      const name = faker.person.fullName({
        sex: rng.chance(0.5) ? 'female' : 'male',
      });
      const p = await createPerson(admin, {
        name,
        email: emailFor(`${name} ${studentCount}`, studentCount),
        role: isLeader ? 'LIDER_ESTUDANTIL' : 'ESTUDANTE',
        classId: cls.id,
        schoolId,
      });
      p.isLeader = isLeader;
      students.push(p);
      studentCount++;
    }
  }

  // ── Vincula todos à organização e às turmas ──
  await admin.from('org_members').insert(
    [...staff, ...students].map((p) => ({
      org_id: org.id,
      user_id: p.userId,
      role: p.role,
      accepted_at: new Date().toISOString(),
    })),
  );

  const membersByClass = new Map<string, SeededPerson[]>();
  for (const p of [...staff, ...students]) {
    if (!p.classId) continue;
    if (!membersByClass.has(p.classId)) membersByClass.set(p.classId, []);
    membersByClass.get(p.classId)!.push(p);
  }
  for (const cls of classes) {
    const members = membersByClass.get(cls.id) ?? [];
    if (members.length === 0) continue;
    await admin.from('class_team_members').insert(
      members.map((p) => ({
        team_id: cls.teamId,
        user_id: p.userId,
        role: p.role === 'PROFESSOR_MENTOR' ? 'mentor' : p.isLeader ? 'leader' : 'member',
      })),
    );
  }

  return { orgId: org.id, schoolId, classes, staff, students, featuredClassId: featuredClass.id };
}
