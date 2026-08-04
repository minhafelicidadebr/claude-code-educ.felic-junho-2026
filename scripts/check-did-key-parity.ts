// Onda 17: paridade entre o DID document estático (public/.well-known/did.json)
// e a chave pública REAL servida pelo JWKS de produção. O did.json é um
// snapshot commitado — se o secret VC_ED25519_PRIVATE_JWK rotacionar, ele fica
// obsoleto em silêncio e a resolução did:web passa a validar com chave errada.
// Rode manualmente (bun run check-did) após qualquer rotação de chave.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// Onda 8A: derivado de VITE_SUPABASE_URL em vez de hardcodar o project
// ref. O endpoint JWKS é público por natureza (é como um verificador
// externo obtém a chave pública), então apontar pra produção aqui nunca
// foi risco de dado — mas embutir o ref de produção num script de
// manutenção faz o comando checar produção mesmo quando o operador acha
// que está em staging. Agora segue o ambiente carregado.
const SUPABASE_URL = process.env.VITE_SUPABASE_URL;
if (!SUPABASE_URL) {
  console.error("VITE_SUPABASE_URL ausente — defina o ambiente que você quer verificar.");
  process.exit(1);
}
const JWKS_URL = `${SUPABASE_URL.replace(/\/$/, "")}/functions/v1/credential-jwks`;

interface Jwk {
  kty: string;
  crv: string;
  x: string;
  kid?: string;
}

async function main(): Promise<void> {
  const scriptDir = dirname(fileURLToPath(import.meta.url));
  const didPath = join(scriptDir, "..", "public", ".well-known", "did.json");
  const didDoc = JSON.parse(readFileSync(didPath, "utf-8")) as {
    verificationMethod?: { publicKeyJwk?: Jwk }[];
  };
  const localJwk = didDoc.verificationMethod?.[0]?.publicKeyJwk;
  if (!localJwk?.x) {
    console.error("❌ did.json sem publicKeyJwk.x — documento malformado.");
    process.exit(1);
  }

  const res = await fetch(JWKS_URL);
  if (!res.ok) {
    console.error(`❌ JWKS indisponível (HTTP ${res.status}) — sem como verificar paridade.`);
    process.exit(1);
  }
  const jwks = (await res.json()) as { keys: Jwk[] };
  const liveKey = jwks.keys.find((k) => k.kty === "OKP" && k.crv === "Ed25519");
  if (!liveKey) {
    console.error("❌ JWKS de produção sem chave Ed25519 (signing key não configurada?).");
    process.exit(1);
  }

  if (liveKey.x !== localJwk.x || (liveKey.kid ?? null) !== (localJwk.kid ?? null)) {
    console.error("❌ DRIFT: did.json difere da chave live do JWKS.");
    console.error(`   did.json → x=${localJwk.x} kid=${localJwk.kid ?? "(sem kid)"}`);
    console.error(`   JWKS     → x=${liveKey.x} kid=${liveKey.kid ?? "(sem kid)"}`);
    console.error("   Atualize public/.well-known/did.json com a chave do JWKS.");
    process.exit(1);
  }

  console.log(`✅ did.json em paridade com o JWKS de produção (kid=${liveKey.kid}).`);
}

main();
