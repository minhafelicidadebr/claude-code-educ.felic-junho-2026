// ============================================================
// SPRINT 18: VERIFIABLE CREDENTIALS ISSUER (W3C VC Data Model 2.0)
// Issues JWT-VC and Open Badges 3.0 compliant credentials
// References: https://www.w3.org/TR/vc-data-model-2.0/
//             https://www.imsglobal.org/spec/ob/v3p0
// ============================================================
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.4";
import { create as createJWT, getNumericDate } from "https://deno.land/x/djwt@v3.0.2/mod.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const ISSUER_DID = "did:web:rededobemestar.org";
const ISSUER_NAME = "Rede do Bem-Estar";
const PUBLIC_BASE_URL = "https://game-da-felicidade.lovable.app";

interface IssueRequest {
  subject_user_id: string;
  achievement_id: string;
  achievement_name: string;
  achievement_description?: string;
  achievement_criteria?: string;
  credential_type?: string;
  school_id?: string;
  evidence_refs?: string[];
  expires_in_days?: number;
}

async function getOrCreateSigningKey(): Promise<CryptoKey> {
  // In production, this should be loaded from a secure secret (HSM/KMS)
  // For demo, derive from a server-side secret
  const secret = Deno.env.get("VC_SIGNING_SECRET") || Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const keyData = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(secret));
  return await crypto.subtle.importKey(
    "raw",
    keyData,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const admin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) return new Response(JSON.stringify({ error: "unauthorized" }), { status: 401, headers: corsHeaders });

    const { data: { user } } = await admin.auth.getUser(authHeader.replace("Bearer ", ""));
    if (!user) return new Response(JSON.stringify({ error: "unauthorized" }), { status: 401, headers: corsHeaders });

    // Authorization: only admin_rede or gestor_escolar can issue
    const { data: roles } = await admin.from("user_roles").select("role").eq("user_id", user.id);
    const canIssue = roles?.some((r: any) => r.role === "admin_rede" || r.role === "gestor_escolar");
    if (!canIssue) return new Response(JSON.stringify({ error: "forbidden" }), { status: 403, headers: corsHeaders });

    const body: IssueRequest = await req.json();
    if (!body.subject_user_id || !body.achievement_id || !body.achievement_name) {
      return new Response(JSON.stringify({ error: "missing_required_fields" }), { status: 400, headers: corsHeaders });
    }

    // Fetch subject profile
    const { data: subject } = await admin
      .from("profiles")
      .select("name, email, school_id")
      .eq("user_id", body.subject_user_id)
      .single();

    const issuedAt = new Date();
    const expiresAt = body.expires_in_days
      ? new Date(issuedAt.getTime() + body.expires_in_days * 86400000)
      : null;

    const credentialId = crypto.randomUUID();

    // === W3C VC Data Model 2.0 ===
    const vc = {
      "@context": [
        "https://www.w3.org/ns/credentials/v2",
        "https://purl.imsglobal.org/spec/ob/v3p0/context-3.0.3.json",
      ],
      id: `${PUBLIC_BASE_URL}/credentials/${credentialId}`,
      type: ["VerifiableCredential", "OpenBadgeCredential", body.credential_type || "AchievementCredential"],
      issuer: {
        id: ISSUER_DID,
        type: ["Profile"],
        name: ISSUER_NAME,
        url: PUBLIC_BASE_URL,
      },
      validFrom: issuedAt.toISOString(),
      ...(expiresAt && { validUntil: expiresAt.toISOString() }),
      credentialSubject: {
        id: `urn:uuid:${body.subject_user_id}`,
        type: ["AchievementSubject"],
        name: subject?.name || "Estudante",
        achievement: {
          id: body.achievement_id,
          type: ["Achievement"],
          name: body.achievement_name,
          description: body.achievement_description || "",
          criteria: { narrative: body.achievement_criteria || "" },
        },
      },
    };

    // === Open Badges v3.0 representation ===
    const ob3 = {
      ...vc,
      type: ["VerifiableCredential", "OpenBadgeCredential"],
    };

    // Sign as JWT-VC
    const key = await getOrCreateSigningKey();
    const proofJWT = await createJWT(
      { alg: "HS256", typ: "JWT" },
      {
        iss: ISSUER_DID,
        sub: `urn:uuid:${body.subject_user_id}`,
        jti: credentialId,
        iat: getNumericDate(issuedAt),
        ...(expiresAt && { exp: getNumericDate(expiresAt) }),
        vc,
      },
      key,
    );

    // Persist
    const { data: persisted, error } = await admin.from("verifiable_credentials").insert({
      id: credentialId,
      credential_type: body.credential_type || "AchievementCredential",
      subject_user_id: body.subject_user_id,
      issuer_id: ISSUER_DID,
      issuer_name: ISSUER_NAME,
      school_id: body.school_id || subject?.school_id,
      credential_subject: vc.credentialSubject,
      achievement_id: body.achievement_id,
      achievement_name: body.achievement_name,
      achievement_description: body.achievement_description,
      achievement_criteria: body.achievement_criteria,
      evidence_refs: body.evidence_refs || [],
      issued_at: issuedAt.toISOString(),
      expires_at: expiresAt?.toISOString(),
      proof_jwt: proofJWT,
      proof_type: "JsonWebSignature2020",
      vc_json: vc,
      open_badge_v3_json: ob3,
    }).select("id, public_share_id").single();

    if (error) throw error;

    // Notify subject
    await admin.from("notifications").insert({
      user_id: body.subject_user_id,
      type: "SUCCESS",
      title: "🏅 Nova credencial verificável!",
      message: `Você recebeu: ${body.achievement_name}. Compartilhe no LinkedIn!`,
      link_to: `/perfil/credenciais/${persisted!.id}`,
    });

    await admin.from("audit_log").insert({
      user_id: user.id,
      action: "credential_issued",
      resource: persisted!.id,
      metadata: { subject_user_id: body.subject_user_id, achievement: body.achievement_name },
    });

    return new Response(
      JSON.stringify({
        success: true,
        credential_id: persisted!.id,
        public_share_id: persisted!.public_share_id,
        verify_url: `${PUBLIC_BASE_URL}/credenciais/verificar/${persisted!.public_share_id}`,
        proof_jwt: proofJWT,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (e) {
    console.error("issue-credential error", e);
    return new Response(JSON.stringify({ error: String(e) }), { status: 500, headers: corsHeaders });
  }
});
