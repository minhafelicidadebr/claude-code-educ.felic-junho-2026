# EXTERNAL_ACTIONS — dependências externas registradas

Cada item: o que precisa, por quê, o que já foi preparado localmente, e o que o
founder precisa fazer. Não ficar parado esperando — todo preparo possível continua
em paralelo em outras frentes.

## Matriz de blockers conhecidos (mapeados na Onda 0, antes de serem atingidos)

| # | Ação externa | Onda que depende | Status | Preparo local possível |
|---|---|---|---|---|
| 1 | Criar projeto Supabase exclusivo de **staging** (idealmente + projeto **dev** separado) | Onda 2 | **Onda 2 R1-PREPARED** — todo o preparo local pronto, falta só o projeto existir | Guard `assert-non-production` (multi-sinal), scripts de seed/deploy, `check-migration-parity` — tudo pronto e testado contra placeholders de env |
| 2 | Cadastrar secrets do staging no GitHub **environment** `staging` — incluindo os **novos** `NON_PRODUCTION_PROJECT_REFS=<ref-do-projeto-staging>` e `VITE_PRODUCT_MODE=demo` (Onda 2), além dos já documentados `E2E_BASE_URL`/`E2E_EMAIL`/`E2E_PASSWORD`/`E2E_ALLOW_WRITES=true`/`VITE_SUPABASE_*` | Onda 2 | Não iniciado | Workflow YAML e guard já referenciam os nomes de secret esperados, sem os valores |
| 3 | Definir host/deploy de staging (Lovable? Vercel? outro?) | Onda 2 | Não iniciado | `.github/workflows/deploy-staging.yml` pronto no nível de build+artifact; falta só o passo de publish |
| 4 | Confirmar decisão de provedor de pagamento para recorrência real (manter Mercado Pago com preapproval, ou trocar) | Onda 5 | Não iniciado | Modo `assisted_contract` não depende disso; state machine e catálogo podem ser desenhados provider-agnostic |
| 5 | Credenciais de pagamento **reais** (produção) | Onda 5/8 | Bloqueado por design — não ativar sem pedido explícito | — |
| 6 | Decisão jurídica/contratual sobre textos de LGPD definitivos (política de privacidade, DPA, retenção) | Onda 3 | Não iniciado | Implementar os fluxos técnicos (exportar/excluir/corrigir); marcar texto legal como `REVIEW_REQUIRED`, nunca inventar |
| 7 | Provedor de observabilidade externo (Sentry, OpenTelemetry ou equivalente) | Onda 6 | Não iniciado | Criar adapters/eventos locais prontos para conectar; arquitetura não trava nisso |
| 8 | Escolha e priorização da **cohort fundadora** (quais instituições, quantas, quando) | Onda 8 | Não iniciado — decisão comercial do founder | Preparar a estrutura de registro (segmento, champion, contrato, seats etc.) |

## Passos exatos — R1-PREPARED → R1-PROVEN (Onda 2)

Tudo que é local está pronto e testado (guard multi-sinal, seed idempotente,
`check-migration-parity`, workflow de deploy). Falta só o founder executar,
em ordem:

1. Criar o projeto Supabase de staging no [dashboard](https://supabase.com/dashboard).
   Anotar o **project ref** (subdomínio antes de `.supabase.co`).
2. Aplicar as 77 migrations nesse projeto (`supabase db push` ou CI/CD do
   Supabase) — `bun run check-migration-parity` já confirma que a
   convenção local está íntegra antes disso.
3. No GitHub, criar o environment `staging` (Settings → Environments) com
   os secrets: `E2E_BASE_URL`, `E2E_EMAIL`, `E2E_PASSWORD`,
   `E2E_ALLOW_WRITES=true`, `NON_PRODUCTION_PROJECT_REFS=<ref do passo 1>`,
   `VITE_PRODUCT_MODE=demo`, `VITE_SUPABASE_URL`/`VITE_SUPABASE_PUBLISHABLE_KEY`/
   `VITE_SUPABASE_PROJECT_ID` de staging, `SUPABASE_SERVICE_ROLE_KEY` de staging
   (só como secret de execução do seed — nunca em `.env` versionado).
4. Rodar o seed: `SEED_TARGET=staging VITE_PRODUCT_MODE=demo
   NON_PRODUCTION_PROJECT_REFS=<ref> SUPABASE_SERVICE_ROLE_KEY=<secret>
   bun run seed:aurora` (runbook completo em
   `docs/engineering/environments.md`).
5. Rodar os 8 specs E2E contra staging (`E2E_BASE_URL=<url-staging> bun
   run e2e`) — devem passar de verdade agora, não mais `skip`.
6. Ativar `.github/workflows/deploy-staging.yml` (trocar o step
   "Deploy (placeholder)" pelo deploy real).
7. Só então marcar R1 como `PROVEN` em `RELEASE_GATES.md`.

## Itens resolvidos

_(nenhum ainda)_

## Regra de uso

Ao atingir um blocker real durante a execução: (1) registrar aqui com data e
contexto específico, (2) implementar tudo que for possível localmente (mock,
adapter, guard, flag), (3) seguir para a próxima tarefa não dependente, nunca parar
a onda inteira por um item bloqueado.
