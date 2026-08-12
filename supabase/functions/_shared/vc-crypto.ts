// ═══════════════════════════════════════════════════════════════════
// Onda 5 · Assinatura assimétrica de credenciais verificáveis (Ed25519)
//
// Substitui o HMAC-SHA256 simétrico do issue-credential (que só o próprio
// emissor conseguia verificar — "verificável publicamente" era falso).
// Aqui: JWS compacto EdDSA construído com Web Crypto puro (não depende de
// suporte a EdDSA na djwt). A chave PRIVADA vive só em secret
// (VC_ED25519_PRIVATE_JWK); a PÚBLICA é publicada num JWKS para qualquer
// verificador externo (OB3/VC) validar a assinatura.
//
// Sem imports de runtime específico → testável em bun/Node (vc-crypto.test.ts)
// e executável no Deno das edge functions com o mesmo código.
// ═══════════════════════════════════════════════════════════════════

export interface Ed25519Jwk {
  kty: "OKP";
  crv: "Ed25519";
  x: string;
  d?: string;
  kid?: string;
}

// ── base64url (sem depender de Buffer; btoa/atob existem em Deno e bun) ──
function b64urlFromBytes(bytes: Uint8Array): string {
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function b64urlFromString(str: string): string {
  return b64urlFromBytes(new TextEncoder().encode(str));
}
function b64urlToBytes(b64u: string): Uint8Array {
  const b64 = b64u.replace(/-/g, "+").replace(/_/g, "/")
    .padEnd(Math.ceil(b64u.length / 4) * 4, "=");
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}
function stringFromB64url(b64u: string): string {
  return new TextDecoder().decode(b64urlToBytes(b64u));
}

// ── Import de chaves ─────────────────────────────────────────────────
export function importPrivateKey(jwk: Ed25519Jwk): Promise<CryptoKey> {
  return crypto.subtle.importKey("jwk", jwk as JsonWebKey, { name: "Ed25519" }, false, ["sign"]);
}
export function importPublicKey(jwk: Ed25519Jwk): Promise<CryptoKey> {
  const pub: Ed25519Jwk = { kty: "OKP", crv: "Ed25519", x: jwk.x, ...(jwk.kid ? { kid: jwk.kid } : {}) };
  return crypto.subtle.importKey("jwk", pub as JsonWebKey, { name: "Ed25519" }, true, ["verify"]);
}

/** Deriva o JWK público a partir do privado — só remove `d` (o segredo). */
export function derivePublicJwk(privateJwk: Ed25519Jwk): Ed25519Jwk {
  return { kty: "OKP", crv: "Ed25519", x: privateJwk.x, ...(privateJwk.kid ? { kid: privateJwk.kid } : {}) };
}

// ── JWS compacto (EdDSA) ─────────────────────────────────────────────
export async function signJWS(
  protectedHeader: Record<string, unknown>,
  payload: Record<string, unknown>,
  privateKey: CryptoKey,
): Promise<string> {
  const h = b64urlFromString(JSON.stringify(protectedHeader));
  const p = b64urlFromString(JSON.stringify(payload));
  const signingInput = `${h}.${p}`;
  const sig = await crypto.subtle.sign(
    { name: "Ed25519" }, privateKey, new TextEncoder().encode(signingInput),
  );
  return `${signingInput}.${b64urlFromBytes(new Uint8Array(sig))}`;
}

export interface VerifyResult {
  valid: boolean;
  header?: Record<string, unknown>;
  payload?: Record<string, unknown>;
}

export async function verifyJWS(jws: string, publicKey: CryptoKey): Promise<VerifyResult> {
  const parts = jws.split(".");
  if (parts.length !== 3) return { valid: false };
  const [h, p, s] = parts;
  let valid = false;
  try {
    valid = await crypto.subtle.verify(
      { name: "Ed25519" }, publicKey, b64urlToBytes(s) as unknown as BufferSource,
      new TextEncoder().encode(`${h}.${p}`),
    );
  } catch {
    return { valid: false };
  }
  let header: Record<string, unknown> | undefined;
  let payload: Record<string, unknown> | undefined;
  try {
    header = JSON.parse(stringFromB64url(h));
    payload = JSON.parse(stringFromB64url(p));
  } catch {
    return { valid: false };
  }
  return { valid, header, payload };
}

/** Lê o algoritmo do header de um JWS sem verificar — para distinguir
 *  credenciais novas (EdDSA) das legadas HMAC (HS256) na verificação. */
export function jwsAlg(jws: string): string | null {
  const h = jws.split(".")[0];
  if (!h) return null;
  try {
    return (JSON.parse(stringFromB64url(h)) as { alg?: string }).alg ?? null;
  } catch {
    return null;
  }
}

/** Lê o JWK privado do secret (string JSON). Lança se ausente/ inválido —
 *  o chamador decide o fail-closed (nunca cair para HMAC silenciosamente). */
export function loadPrivateJwk(raw: string | undefined): Ed25519Jwk {
  if (!raw) throw new Error("signing_key_not_configured");
  const jwk = JSON.parse(raw) as Ed25519Jwk;
  if (jwk.kty !== "OKP" || jwk.crv !== "Ed25519" || !jwk.x || !jwk.d) {
    throw new Error("signing_key_invalid");
  }
  return jwk;
}
