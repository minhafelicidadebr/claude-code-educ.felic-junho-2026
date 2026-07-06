# Política de Ambientes — dev / staging / prod

Bloco A Fase 5. Complementa `docs/security/environment-policy.md` (classificação
de variáveis e procedimento de rotação) com a matriz de ambientes e a
convenção de arquivos `.env.*`.

## Estado atual (2026-07-06) — leia antes de assumir que staging existe

Hoje existe **um único projeto Supabase**, usado tanto em desenvolvimento
local quanto no que a Lovable publica como produção. Não há separação
dev/staging/prod. Isso significa:

- Qualquer teste que escreva dados (E2E do Bloco A Fase 3, seeds do Bloco D)
  escreve no projeto de produção real se apontado para o `.env` atual.
- Os specs E2E ficam com skip explícito (`E2E_ALLOW_WRITES`) até este
  documento deixar de ser aspiracional.
- `scripts/check-env.ts` (Fase 5) já roda hoje mesmo sem staging — ele
  valida presença de variáveis e ausência de vazamento de `service_role`,
  o que vale para qualquer ambiente.

A tabela abaixo é o **estado-alvo**: o que precisa existir para o Bloco A
ser considerado fechado e para os fluxos E2E rodarem de verdade em CI.

## Matriz de ambientes (estado-alvo)

| Ambiente | Projeto Supabase | Quem aponta para ele | Dados |
|---|---|---|---|
| **Development** | Projeto Supabase próprio de dev (criar) | Desenvolvedores rodando `bun run dev` localmente | Sintéticos, descartáveis a qualquer momento |
| **Staging** | Projeto Supabase próprio de staging (criar) | CI (job `e2e` do `.github/workflows/ci.yml`, `environment: staging`), QA manual, demos comerciais | Tenant "Colégio Aurora" (Bloco D) + usuário seed E2E |
| **Production** | Projeto Supabase atual (`kyiovirzsjhltxyhwakf`) | App publicado (fluxo Lovable) | Dados reais de escolas clientes |

Princípio: **nunca** os três ambientes compartilham o mesmo projeto Supabase.
Migrations de banco (as 65 existentes em `supabase/migrations/`) rodam nos
três projetos de forma idêntica — é isso que torna staging um substituto
fiel de produção para testar contra.

## Convenção de arquivos de ambiente

O Vite carrega automaticamente `.env.<mode>` conforme o `--mode` do comando
(comportamento nativo do Vite, sem tooling extra):

| Arquivo | Carregado por | Contém |
|---|---|---|
| `.env` | Sempre (todos os modos) — hoje é o único que existe | `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `VITE_SUPABASE_PROJECT_ID` |
| `.env.development` | `bun run dev` / `vite build --mode development` | Mesmas chaves, apontando para o projeto de **dev** |
| `.env.staging` | `vite build --mode staging` (script a criar quando staging existir) | Mesmas chaves, apontando para o projeto de **staging** |
| `.env.production` | `vite build` (mode padrão é `production`) | Mesmas chaves, apontando para o projeto de **produção** |
| `.env.example` | Nunca (é só referência versionada) | Placeholders, nenhum segredo real |

**Regra de ouro:** todo arquivo `.env*` (exceto `.env.example`) contém
**somente** variáveis com prefixo `VITE_` — as únicas que o Vite expõe ao
bundle do cliente. `SUPABASE_SERVICE_ROLE_KEY` e qualquer outra chave
privada **nunca** têm prefixo `VITE_` e vivem exclusivamente em:

- Secrets do Lovable Cloud (produção/preview), ou
- Secrets do ambiente GitHub `staging` (CI), consumidos via `Deno.env.get()`
  dentro das edge functions em `supabase/functions/`.

## Verificação feita nesta fase (2026-07-06)

Antes de escrever este documento, confirmei via busca no código-fonte e no
bundle de build (`dist/`) que **nenhuma chave `service_role` está exposta
ao frontend hoje**:

```
grep -rln "service_role\|SERVICE_ROLE" src/        → nenhum resultado
grep -rl "service_role" dist/assets/*.js           → nenhum resultado
grep -rhoE "import\.meta\.env\.[A-Z_]+" src/        → só VITE_SUPABASE_URL
                                                       e VITE_SUPABASE_PUBLISHABLE_KEY
```

`scripts/check-env.ts` automatiza essa verificação a cada build (ver seção
abaixo) — este documento registra que ela também foi feita manualmente na
criação da política.

## `scripts/check-env.ts` — o que ele garante automaticamente

Roda via hooks `prebuild`/`postbuild` do `bun run build` (`package.json`):

1. **Prebuild** — falha se `VITE_SUPABASE_URL` ou `VITE_SUPABASE_PUBLISHABLE_KEY`
   estiverem ausentes; decodifica todo valor de variável `VITE_*` como JWT e
   falha se encontrar `role: "service_role"` na claim (isso pegaria, por
   exemplo, alguém prefixar `SUPABASE_SERVICE_ROLE_KEY` com `VITE_` por engano).
2. **Postbuild** — se `dist/` existir, varre todos os `.js` gerados procurando
   o valor literal de qualquer variável de ambiente cujo nome contenha
   `SERVICE_ROLE` presente no ambiente de build.

Rodar manualmente: `bun run check-env`.

## Como criar os projetos de staging/dev quando for a hora

1. Criar 2 novos projetos no [dashboard Supabase](https://supabase.com/dashboard).
2. Rodar as 65 migrations existentes (`supabase/migrations/`) nos dois via
   `supabase db push` ou o fluxo de CI/CD do Supabase.
3. Copiar `.env.example` para `.env.development` e `.env.staging`, preenchendo
   com as chaves `anon`/`URL` de cada projeto (painel → Settings → API).
4. No GitHub, criar o environment `staging` (Settings → Environments) com os
   secrets `E2E_BASE_URL`, `E2E_EMAIL`, `E2E_PASSWORD`, `E2E_ALLOW_WRITES=true`
   e os `VITE_SUPABASE_*` de staging — o job `e2e` do CI já está preparado
   para consumi-los (Bloco A Fase 3/4).
5. Rodar o seed do Bloco D ("Colégio Aurora") contra staging.
6. Ativar `.github/workflows/deploy-staging.yml` (hoje um esqueleto
   desativado) apontando para o deploy real do ambiente de staging.

## LGPD

Reforça `docs/security/environment-policy.md`: nenhum dado pessoal real deve
existir no projeto de dev ou staging. Staging usa exclusivamente o tenant
sintético do Bloco D.
