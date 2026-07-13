/**
 * Factories tipadas derivadas de Database (src/integrations/supabase/types.ts).
 * Regra do Bloco A: nunca duplicar tipos à mão — se o schema mudar,
 * o typecheck quebra aqui, não em produção.
 *
 * Todas aceitam overrides parciais e geram IDs determinísticos por contador,
 * garantindo testes reproduzíveis sem aleatoriedade.
 */
import type { Database } from "@/integrations/supabase/types";

type Tables = Database["public"]["Tables"];

export type OrganizationRow = Tables["organizations"]["Row"];
export type ProfileRow = Tables["profiles"]["Row"];
export type CheckInRow = Tables["check_ins"]["Row"];
export type DiagnosticResultRow = Tables["diagnostic_results"]["Row"];
export type VerifiableCredentialRow = Tables["verifiable_credentials"]["Row"];
export type SeasonRow = Tables["seasons"]["Row"];

let seq = 0;
/** ID determinístico legível: "org-1", "checkin-42"... Reset via resetFactorySeq(). */
const nextId = (prefix: string) => `${prefix}-${++seq}`;
export const resetFactorySeq = () => {
  seq = 0;
};

const NOW = "2026-07-06T12:00:00.000Z";

export function makeOrganization(
  overrides: Partial<OrganizationRow> = {},
): OrganizationRow {
  const id = overrides.id ?? nextId("org");
  return {
    id,
    name: "Colégio Teste",
    slug: `colegio-teste-${id}`,
    type: "school",
    subdomain: null,
    logo_url: null,
    primary_color: null,
    accent_color: null,
    billing_cnpj: null,
    billing_email: null,
    contract_type: null,
    max_schools: null,
    created_by: null,
    created_at: NOW,
    updated_at: NOW,
    ...overrides,
  };
}

export function makeProfile(overrides: Partial<ProfileRow> = {}): ProfileRow {
  const id = overrides.id ?? nextId("profile");
  return {
    id,
    user_id: overrides.user_id ?? nextId("user"),
    name: "Aluna Teste",
    email: null,
    avatar_id: null,
    bio: null,
    class_id: null,
    school_id: null,
    league: "A",
    consents: null,
    has_completed_onboarding: true,
    created_at: NOW,
    updated_at: NOW,
    ...overrides,
  };
}

export function makeCheckIn(overrides: Partial<CheckInRow> = {}): CheckInRow {
  return {
    id: overrides.id ?? nextId("checkin"),
    user_id: overrides.user_id ?? nextId("user"),
    check_in_date: "2026-07-06",
    mood: 7,
    energy: 6,
    emotion_primary: null,
    daily_word: null,
    note: null,
    pulse_p: null,
    pulse_e: null,
    pulse_r: null,
    pulse_v: null,
    sentiment_score: null,
    sentiment_analyzed_at: null,
    created_at: NOW,
    ...overrides,
  };
}

export function makeDiagnosticResult(
  overrides: Partial<DiagnosticResultRow> = {},
): DiagnosticResultRow {
  return {
    id: overrides.id ?? nextId("diag"),
    user_id: overrides.user_id ?? nextId("user"),
    // ID canônico de src/lib/copsoq-constants.ts (REGRA #3: nunca inventar survey_id)
    survey_id: "copsoq-ii-short",
    answers: {},
    scores: {},
    overall_score: 3.2,
    time_spent: 480,
    completed_at: NOW,
    created_at: NOW,
    ...overrides,
  };
}

export function makeCredential(
  overrides: Partial<VerifiableCredentialRow> = {},
): VerifiableCredentialRow {
  const id = overrides.id ?? nextId("cred");
  return {
    id,
    subject_user_id: overrides.subject_user_id ?? nextId("user"),
    achievement_id: "formacao-40h",
    achievement_name: "Formação Docente 40h",
    achievement_description: null,
    achievement_criteria: null,
    credential_type: "teacher_training",
    credential_subject: {},
    vc_json: {},
    open_badge_v3_json: null,
    evidence_refs: null,
    issuer_id: "issuer-florescer-os",
    issuer_name: "Game da Felicidade",
    proof_jwt: `jwt-${id}`,
    proof_type: "JsonWebSignature2020",
    public_share_id: null,
    public_consent: false,
    school_id: null,
    status: "valid",
    issued_at: NOW,
    expires_at: null,
    created_at: NOW,
    ...overrides,
  };
}

export function makeSeason(overrides: Partial<SeasonRow> = {}): SeasonRow {
  return {
    id: overrides.id ?? nextId("season"),
    name: "Expedição Ikigai",
    description: null,
    chapter_number: 1,
    chapter_title: null,
    antagonist: null,
    phase: "mensurar",
    is_active: true,
    start_date: "2026-02-01",
    end_date: "2026-04-01",
    created_at: NOW,
    updated_at: NOW,
    ...overrides,
  };
}
