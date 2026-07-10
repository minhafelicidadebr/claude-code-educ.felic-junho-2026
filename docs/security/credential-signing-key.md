# Chave de assinatura das credenciais verificáveis (Ed25519) — Onda 5

## O que mudou e por quê

Antes, `issue-credential` assinava as credenciais com **HMAC-SHA256** — uma
chave **simétrica** derivada do service role. Isso significa que só o próprio
servidor emissor conseguia "verificar" a assinatura. A landing dizia
"credencial verificável publicamente (Open Badges)", mas nenhum terceiro
(família, LinkedIn, outra escola, um verificador OB3/VC) conseguia validar de
fato — o `proof_type` até se dizia `JsonWebSignature2020` (que implica
assimétrico), o que era enganoso.

Agora as credenciais são assinadas com **Ed25519 (EdDSA)** — uma chave
**assimétrica**. A parte **privada** fica só num secret do backend; a parte
**pública** é publicada num JWKS (`/functions/v1/credential-jwks`), então
qualquer verificador externo pega a chave pela URL e valida a assinatura
sozinho. É isto que torna "verificável publicamente" verdadeiro.

## Passo obrigatório (uma vez): gerar a chave e configurar o secret

Enquanto o secret **`VC_ED25519_PRIVATE_JWK`** não existir, `issue-credential`
responde **503 `signing_key_not_configured`** e **não emite** — de propósito
(fail-closed: nunca voltar a assinar com HMAC inseguro sem querer).

### 1. Gerar o par de chaves

Rode isto **você mesmo** (a chave privada nunca deve passar por chat/e-mail).
Abra o Console do navegador (F12) em qualquer página e cole:

```js
const kp = await crypto.subtle.generateKey({ name: "Ed25519" }, true, ["sign","verify"]);
const jwk = await crypto.subtle.exportKey("jwk", kp.privateKey);
jwk.kid = "rede-bem-estar-" + new Date().getFullYear();   // identificador da chave
console.log(JSON.stringify(jwk));
```

Vai imprimir algo como:
`{"crv":"Ed25519","d":"...","x":"...","kty":"OKP","kid":"rede-bem-estar-2026"}`

O campo `d` é a **parte privada** — trate como senha. O `x` é a pública.

### 2. Salvar como secret no Lovable

No Lovable: **Project Settings → Secrets** (ou Nuvem → Segredos) →
adicione um secret com:

- **Nome:** `VC_ED25519_PRIVATE_JWK`
- **Valor:** o JSON inteiro que o console imprimiu (com `d`, `x`, `kty`, `crv`, `kid`).

Pronto. `issue-credential` volta a emitir (agora EdDSA), `credential-jwks`
passa a publicar a chave pública, e `verify-credential` valida a assinatura.

## Verificação (depois de configurar)

1. **JWKS publicado:** abra `https://<projeto>.supabase.co/functions/v1/credential-jwks`
   → deve retornar `{"keys":[{"kty":"OKP","crv":"Ed25519","x":"...","use":"sig","alg":"EdDSA","kid":"..."}]}`
   (nunca deve aparecer `d` — se aparecer, pare tudo e rotacione a chave).
2. **Emissão:** emita uma credencial de teste; o `proof_type` persistido deve
   ser `Ed25519Signature2020`.
3. **Verificação:** chame `verify-credential` com o id dela → resposta traz
   `signature.verified: true`.

## Credenciais legadas (emitidas antes desta mudança)

As que já existiam foram assinadas com HMAC. O `verify-credential` as reporta
honestamente como `signature.verified: null, note: "legacy_hmac_reissue_required"`
— não como válidas nem inválidas. Para torná-las verificáveis por terceiros,
**reemita-as** (o motor de certificação pode reprocessar). Não há migração de
banco nesta onda — só edge functions + o secret acima.

## Rotação de chave (futuro)

Para rotacionar: gere um novo par, atualize o secret, e mantenha o `kid` antigo
publicável se precisar verificar credenciais antigas (o JWKS pode listar mais de
uma chave). Reemissão das credenciais ativas é o caminho mais limpo.
