// ═══════════════════════════════════════════════════════════════════
// Onda 5 · JWKS público das credenciais verificáveis
//
// Publica APENAS a chave pública (Ed25519) derivada do secret privado
// VC_ED25519_PRIVATE_JWK. Qualquer verificador externo (OB3/VC) busca
// esta URL, pega a chave pelo `kid`, e valida a assinatura EdDSA das
// credenciais emitidas pelo issue-credential — é isto que torna
// "verificável publicamente" verdadeiro (antes era HMAC simétrico).
//
// Público por design (verify_jwt=false). Nunca expõe `d` (parte privada).
// ═══════════════════════════════════════════════════════════════════
import { loadPrivateJwk, derivePublicJwk } from "../_shared/vc-crypto.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
};

Deno.serve((req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const priv = loadPrivateJwk(Deno.env.get("VC_ED25519_PRIVATE_JWK"));
    const pub = derivePublicJwk(priv);
    // JWKS padrão: use=sig, alg=EdDSA. Cache de 1h (a chave é estável).
    const body = JSON.stringify({
      keys: [{ ...pub, use: "sig", alg: "EdDSA" }],
    });
    return new Response(body, {
      headers: {
        ...corsHeaders,
        "Content-Type": "application/json",
        "Cache-Control": "public, max-age=3600",
      },
    });
  } catch (e) {
    console.error("credential-jwks error", e);
    // Sem a chave configurada, o JWKS fica vazio (não inventa chave).
    return new Response(JSON.stringify({ keys: [], error: "signing_key_not_configured" }), {
      status: 503,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
