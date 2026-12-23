// ============================================================
// SPRINT 18: VERIFIABLE CREDENTIALS ISSUER (W3C VC Data Model 2.0)
// Issues JWT-VC and Open Badges 3.0 compliant credentials
// References: https://www.w3.org/TR/vc-data-model-2.0/
//             https://www.imsglobal.org/spec/ob/v3p0
// ============================================================
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.4";
import { importPrivateKey, signJWS, loadPrivateJwk } from "../_shared/vc-crypto.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Onda 16: identidade do emissor alinhada à marca única (decisão do founder,
// 2026-07-20). Credenciais já emitidas preservam o emissor antigo no vc_json —
// imutáveis por design. A verificação criptográfica resolve via JWKS (`kid`),
// não via resolução did:web; publicar /.well-known/did.json é follow-up.
const ISSUER_DID = "did:web:gamedafelicidade.com.br";
const ISSUER_NAME = "Game da Felicidade · Instituto Felicidade para Todos";
const PUBLIC_BASE_URL = "https://gamedafelicidade.com.br";

const numericDate = (d: Date) => Math.floor(d.getTime() / 1000);

// URL pública do JWKS — vai no `kid` do JWS para que verificadores externos
// (OB3/VC) encontrem a chave pública e validem a assinatura EdDSA.
function jwksUrl(): string {
  const base = (Deno.env.get("SUPABASE_URL") ?? "").replace(/\/$/, "");
  return `${base}/functions/v1/credential-jwks`;
}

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
    const isAdminRede = roles?.some((r: { role: string }) => r.role === "admin_rede");
    const isGestor = roles?.some((r: { role: string }) => r.role === "gestor_escolar");
    if (!isAdminRede && !isGestor) return new Response(JSON.stringify({ error: "forbidden" }), { status: 403, headers: corsHeaders });

    // Fail-closed (Onda 5): sem a chave Ed25519, NÃO emitimos — nunca cair
    // para HMAC simétrico (que se dizia "verificável" mas só o emissor validava).
    let signingKey: CryptoKey;
    let signingKid: string;
    try {
      const privJwk = loadPrivateJwk(Deno.env.get("VC_ED25519_PRIVATE_JWK"));
      signingKey = await importPrivateKey(privJwk);
      signingKid = privJwk.kid ?? jwksUrl();
    } catch (e) {
      console.error("issue-credential signing key error", e);
      return new Response(
        JSON.stringify({ error: "signing_key_not_configured", detail: "Defina o secret VC_ED25519_PRIVATE_JWK (ver docs)." }),
        { status: 503, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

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

    // Onda 7: gestor_escolar só emite para aluno da PRÓPRIA escola —
    // antes o gate era só de papel, permitindo emissão cross-tenant
    // (gestor da escola A emitindo credencial para aluno da escola B).
    // admin_rede (operador da plataforma) segue emitindo para qualquer escola.
    if (!isAdminRede) {
      const { data: issuer } = await admin
        .from("profiles").select("school_id").eq("user_id", user.id).single();
      if (!subject?.school_id || !issuer?.school_id || issuer.school_id !== subject.school_id
          || (body.school_id && body.school_id !== subject.school_id)) {
        return new Response(
          JSON.stringify({ error: "forbidden_cross_school", detail: "Gestor só emite credencial para a própria escola." }),
          { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }
    }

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

    // Assina como JWT-VC com EdDSA (Ed25519) — verificável por qualquer
    // terceiro via a chave pública publicada em /credential-jwks (kid).
    const proofJWT = await signJWS(
      { alg: "EdDSA", typ: "JWT", kid: signingKid },
      {
        iss: ISSUER_DID,
        sub: `urn:uuid:${body.subject_user_id}`,
        jti: credentialId,
        iat: numericDate(issuedAt),
        ...(expiresAt && { exp: numericDate(expiresAt) }),
        vc,
      },
      signingKey,
    );

    // Persist
    const { data: persisted, error } = await admin.from("verifiable_credentials").insert({
      id: credentialId,
      credential_type: body.credential_type || "AchievementCredential",
      subject_user_id: body.subject_user_id,
      issuer_id: ISSUER_DID,
      issuer_name: ISSUER_NAME,
      school_id: isAdminRede ? (body.school_id || subject?.school_id) : subject?.school_id,
      credential_subject: vc.credentialSubject,
      achievement_id: body.achievement_id,
      achievement_name: body.achievement_name,
      achievement_description: body.achievement_description,
      achievement_criteria: body.achievement_criteria,
      evidence_refs: body.evidence_refs || [],
      issued_at: issuedAt.toISOString(),
      expires_at: expiresAt?.toISOString(),
      proof_jwt: proofJWT,
      proof_type: "Ed25519Signature2020",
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
