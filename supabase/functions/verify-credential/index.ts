/**
 * verify-credential — Bloco E §3. Endpoint público para /verificar.
 *
 * - Sem auth (verify_jwt=false, padrão Lovable; espelha `radar-submit`)
 * - Rate limit: 30 requisições / IP / minuto, reaproveitando a tabela
 *   `radar_rate_limits` (coluna `action` já é genérica) em vez de criar
 *   uma tabela de rate-limit quase idêntica só para isto.
 * - A RPC get_public_credential já filtra por public_consent e nunca
 *   vaza campo fora da whitelist — esta function adiciona rate limit
 *   (RPCs Postgres não veem IP do chamador sem um wrapper HTTP),
 *   registra o evento `verify` em credential_public_views, e (Onda 5)
 *   VERIFICA CRIPTOGRAFICAMENTE a assinatura EdDSA usando a chave
 *   pública — a mesma que qualquer verificador externo obtém do JWKS.
 */
import { createClient } from "npm:@supabase/supabase-js@2";
import { importPublicKey, derivePublicJwk, loadPrivateJwk, verifyJWS, jwsAlg } from "../_shared/vc-crypto.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

async function sha256(input: string): Promise<string> {
  const buf = new TextEncoder().encode(input);
  const hash = await crypto.subtle.digest("SHA-256", buf);
  return Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    let credentialId: string | null = null;
    if (req.method === "POST") {
      const body = await req.json().catch(() => null);
      credentialId = body?.credential_id ?? null;
    } else {
      const url = new URL(req.url);
      credentialId = url.searchParams.get("id");
    }
    if (!credentialId || typeof credentialId !== "string") {
      return json({ error: "credential_id obrigatório" }, 400);
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
      req.headers.get("cf-connecting-ip") ||
      "unknown";
    const ipHash = await sha256(`verify:${ip}`);

    // Rate limit: 30 / minuto (mais apertado que radar-submit de propósito
    // — verificação é uma ação mais barata e mais tentadora de automatizar).
    const oneMinuteAgo = new Date(Date.now() - 60 * 1000).toISOString();
    const { count } = await supabase
      .from("radar_rate_limits")
      .select("id", { count: "exact", head: true })
      .eq("ip_hash", ipHash)
      .eq("action", "credential_verify")
      .gte("created_at", oneMinuteAgo);
    if ((count ?? 0) >= 30) return json({ error: "rate_limited" }, 429);

    await supabase.from("radar_rate_limits").insert({ ip_hash: ipHash, action: "credential_verify" });

    const { data, error } = await supabase.rpc("get_public_credential", {
      p_credential_id: credentialId,
    });
    if (error) return json({ error: "internal_error" }, 500);

    const result = data as { found: boolean };
    if (!result.found) return json(result, 404);

    // ── Onda 5: verificação criptográfica da assinatura ────────────────
    // Busca o proof_jwt e valida a assinatura EdDSA com a chave pública
    // (derivada do secret; idêntica à que o /credential-jwks publica).
    // Credenciais legadas (HMAC/HS256) são reportadas honestamente como
    // não verificáveis por este método, em vez de "válidas" por omissão.
    let signature: { verified: boolean | null; proof_type: string; note?: string } = {
      verified: null, proof_type: "unknown", note: "proof_unavailable",
    };
    try {
      const { data: cred } = await supabase
        .from("verifiable_credentials")
        .select("proof_jwt, proof_type")
        .eq("id", credentialId)
        .maybeSingle();
      if (cred?.proof_jwt) {
        const alg = jwsAlg(cred.proof_jwt);
        if (alg === "EdDSA") {
          const priv = loadPrivateJwk(Deno.env.get("VC_ED25519_PRIVATE_JWK"));
          const pub = await importPublicKey(derivePublicJwk(priv));
          const v = await verifyJWS(cred.proof_jwt, pub);
          signature = { verified: v.valid, proof_type: cred.proof_type ?? "Ed25519Signature2020" };
        } else {
          signature = {
            verified: null, proof_type: cred.proof_type ?? "legacy",
            note: "legacy_hmac_reissue_required",
          };
        }
      }
    } catch (e) {
      console.error("verify-credential signature check failed", e);
      signature = { verified: null, proof_type: "unknown", note: "verification_unavailable" };
    }

    await supabase.from("credential_public_views").insert({
      credential_id: credentialId,
      event_type: "verify",
    });

    return json({ ...result, signature }, 200);
  } catch {
    return json({ error: "internal_error" }, 500);
  }
});
