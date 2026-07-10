import { describe, it, expect } from "vitest";
import {
  signJWS, verifyJWS, importPrivateKey, importPublicKey,
  derivePublicJwk, jwsAlg, loadPrivateJwk, type Ed25519Jwk,
} from "./vc-crypto.ts";

// Gera um par Ed25519 e exporta o JWK privado (como o founder faria uma vez).
async function freshPrivateJwk(kid = "test-key-1"): Promise<Ed25519Jwk> {
  const kp = await crypto.subtle.generateKey({ name: "Ed25519" }, true, ["sign", "verify"]);
  const jwk = (await crypto.subtle.exportKey("jwk", kp.privateKey)) as Ed25519Jwk;
  jwk.kid = kid;
  return jwk;
}

describe("vc-crypto · assinatura assimétrica Ed25519 de credenciais", () => {
  it("loadPrivateJwk aceita válido e rejeita ausente/sem-d", async () => {
    const priv = await freshPrivateJwk();
    expect(loadPrivateJwk(JSON.stringify(priv)).x).toBe(priv.x);
    expect(() => loadPrivateJwk(undefined)).toThrow("signing_key_not_configured");
    expect(() => loadPrivateJwk(JSON.stringify(derivePublicJwk(priv)))).toThrow("signing_key_invalid");
  });

  it("terceiro com só a chave pública derivada verifica a assinatura", async () => {
    const privJwk = await freshPrivateJwk();
    const priv = await importPrivateKey(privJwk);
    const jws = await signJWS(
      { alg: "EdDSA", typ: "JWT", kid: privJwk.kid },
      { iss: "did:web:x", jti: "cred-123", vc: { achievement: "Escola que Floresce" } },
      priv,
    );
    expect(jws.split(".")).toHaveLength(3);
    expect(jwsAlg(jws)).toBe("EdDSA");

    const pubJwk = derivePublicJwk(privJwk);
    expect(pubJwk.d).toBeUndefined();
    const pub = await importPublicKey(pubJwk);
    const v = await verifyJWS(jws, pub);
    expect(v.valid).toBe(true);
    expect(v.payload?.jti).toBe("cred-123");
    expect(v.header?.kid).toBe("test-key-1");
  });

  it("rejeita payload adulterado e chave pública errada", async () => {
    const privJwk = await freshPrivateJwk();
    const priv = await importPrivateKey(privJwk);
    const jws = await signJWS({ alg: "EdDSA", typ: "JWT" }, { sub: "urn:uuid:aluno" }, priv);
    const pub = await importPublicKey(derivePublicJwk(privJwk));

    const [h, , s] = jws.split(".");
    const tamperedP = btoa(JSON.stringify({ sub: "urn:uuid:OUTRO" }))
      .replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    expect((await verifyJWS(`${h}.${tamperedP}.${s}`, pub)).valid).toBe(false);

    const other = await freshPrivateJwk("k2");
    const otherPub = await importPublicKey(derivePublicJwk(other));
    expect((await verifyJWS(jws, otherPub)).valid).toBe(false);
  });

  it("distingue credencial legada HS256 (HMAC) de EdDSA", () => {
    const legacyHeader = btoa(JSON.stringify({ alg: "HS256", typ: "JWT" }))
      .replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    expect(jwsAlg(`${legacyHeader}.x.y`)).toBe("HS256");
    expect(jwsAlg("notajws")).toBeNull();
  });
});
