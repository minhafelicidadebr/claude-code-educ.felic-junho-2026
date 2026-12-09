/**
 * Bloco D — Fase 7: emissão de credenciais verificáveis (~140 no total).
 * Elegibilidade derivada de dados reais gerados nas fases anteriores
 * (streak real, papel real) — nenhuma credencial "solta".
 */
import type { AdminClient } from './supabase-admin';
import { makeRng } from './rng';
import type { OrgPeopleResult, SeededPerson } from './01-org-people';
import type { CheckInSummary } from './02-checkins-perma';
import { computeStreaks } from './04-gamification';
import type { Database, Json } from '../../src/integrations/supabase/types';

type CredentialInsert = Database['public']['Tables']['verifiable_credentials']['Insert'];

const ISSUER_ID = 'issuer-game-da-felicidade';
const ISSUER_NAME = 'Game da Felicidade · Instituto Felicidade para Todos';

function fakeProofJwt(rng: ReturnType<typeof makeRng>, subjectId: string): string {
  // Placeholder determinístico, NUNCA um JWT assinado de verdade — dado
  // sintético de demo, não uma credencial criptograficamente válida.
  const header = Buffer.from(JSON.stringify({ alg: 'none', typ: 'DEMO' })).toString('base64url');
  const payload = Buffer.from(JSON.stringify({ sub: subjectId, seed: true })).toString('base64url');
  return `${header}.${payload}.seed-${rng.int(100000, 999999)}`;
}

function issueRow(
  rng: ReturnType<typeof makeRng>,
  person: SeededPerson,
  achievementId: string,
  achievementName: string,
  description: string,
  credentialType: string,
  schoolId: string,
  issuedAt: string,
): CredentialInsert {
  const publicShareId = `${achievementId}-${person.userId.slice(0, 8)}`;
  return {
    subject_user_id: person.userId,
    achievement_id: achievementId,
    achievement_name: achievementName,
    achievement_description: description,
    achievement_criteria: `Critério computado automaticamente a partir dos dados de uso da plataforma.`,
    credential_type: credentialType,
    credential_subject: { name: person.name, achievement: achievementName } as NonNullable<Json>,
    vc_json: { '@context': ['https://www.w3.org/ns/credentials/v2'], type: ['VerifiableCredential'], issuer: ISSUER_NAME } as NonNullable<Json>,
    open_badge_v3_json: null,
    evidence_refs: [] as unknown as Json,
    issuer_id: ISSUER_ID,
    issuer_name: ISSUER_NAME,
    proof_jwt: fakeProofJwt(rng, person.userId),
    proof_type: 'DemoSeedProof',
    public_share_id: publicShareId,
    school_id: schoolId,
    status: 'active',
    issued_at: issuedAt,
    expires_at: null,
  };
}

export async function seedCredentials(
  admin: AdminClient,
  org: OrgPeopleResult,
  checkIns: CheckInSummary,
): Promise<{ total: number }> {
  const rng = makeRng('credentials');
  const rows: CredentialInsert[] = [];

  for (const student of org.students) {
    const dates = [...new Set(checkIns.datesByUser.get(student.userId) ?? [])].sort();
    const { longest } = computeStreaks(dates);

    if (longest >= 30) {
      rows.push(
        issueRow(
          rng,
          student,
          'sequencia-30-dias',
          'Sequência de 30 Dias',
          '30 dias consecutivos de check-in de bem-estar.',
          'student_achievement',
          org.schoolId,
          '2026-04-15T12:00:00.000Z',
        ),
      );
    }
    if (student.isLeader) {
      rows.push(
        issueRow(
          rng,
          student,
          'lideranca-de-turma',
          'Liderança de Turma',
          'Reconhecimento por atuação como líder estudantil ao longo do ano letivo.',
          'student_achievement',
          org.schoolId,
          '2026-06-20T12:00:00.000Z',
        ),
      );
    }
  }

  // Formação docente 40h — subconjunto de professores (não todos
  // concluem no mesmo ano; ~60% é uma taxa de conclusão plausível).
  const teachers = org.staff.filter((s) => s.role === 'PROFESSOR_MENTOR');
  const graduated = rng.shuffle(teachers).slice(0, Math.round(teachers.length * 0.6));
  for (const teacher of graduated) {
    rows.push(
      issueRow(
        rng,
        teacher,
        'formacao-docente-40h',
        'Formação Docente Certificada — 40h',
        'Trilha de formação em ciência do bem-estar e psicologia positiva aplicada à sala de aula, 40 horas.',
        'teacher_training',
        org.schoolId,
        '2026-05-30T12:00:00.000Z',
      ),
    );
  }

  for (let i = 0; i < rows.length; i += 1000) {
    await admin.from('verifiable_credentials').insert(rows.slice(i, i + 1000));
  }

  return { total: rows.length };
}
