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
| 8 | Escolha e priorização da **cohort fundadora** (quais instituições, quantas, quando) | Onda 8 | **Estrutura preparada** (`docs/product/founding-cohort-template.md`) — decisão de quais instituições continua do founder, não iniciada | Template de registro (segmento, champion, contrato, seats, data-alvo, modo de ativação); métricas de MVP prontas (`docs/product/mvp-metrics.md`); gate de GA formal (`RELEASE_GATES.md`) |
| 11 | **P1 de ambiente (Onda 8A)**: `supabase/config.toml` tem `project_id = <ref de PRODUÇÃO>`. Isso faz `supabase db push`, `supabase functions deploy` e `supabase link` mirarem **produção por padrão** — exatamente o "produção como ambiente local default" que a Onda 8A queria eliminar. **Não alterado por mim**: é a wiring da CLI do founder e mudar quebraria o fluxo atual | Onda 8A | **Registrado, não resolvido** — allowlistado explicitamente no `check-env-hygiene` com comentário apontando pra cá | Quando staging existir: apontar `config.toml` pra **staging** e passar a exigir `--project-ref` explícito para qualquer operação em produção. Até lá, conferir o alvo manualmente antes de todo `db push` |
| 12 | **Higiene do `.env` local (Onda 8A)**: o `.env` da máquina do founder aponta pro projeto de **produção**. Classificação da credencial: **PUBLIC_ONLY** (só URL + publishable/anon key; **nenhum** `service_role`, senha de banco, access token ou token de pagamento). Risco real: `bun run dev`, Vitest e E2E locais falam com produção sob RLS de anon | Onda 8A | **Registrado, não resolvido** — nenhuma credencial privilegiada exposta, então não há comprometimento a declarar | Recomendado: apontar `.env` local pra staging assim que existir. **Não é necessário rotacionar nada** — a chave publishable é pública por design (ela já vai no bundle do frontend). Rotacionar só se houver suspeita de exposição de credencial privilegiada, que não é o caso aqui |
| 9 | **Decisão comercial: existe trial em plano pago?** Se sim, definir quem pode iniciar, duração, o que acontece no vencimento (converte? bloqueia? vira free?), se pode repetir, e como prevenir abuso | Onda 6 | **Contido, não resolvido** — promessa removida da UI pública atrás de `VITE_PUBLIC_PAID_PLAN_TRIAL=false` | Flag + testes de invariante prontos (`src/lib/commercial-invariants.test.ts`); ligar a flag exige implementar o ciclo real ANTES, não só inverter o valor |
| 10 | **Decisão comercial: entitlements do plano `enterprise`.** Hoje `plan_features` não tem NENHUMA linha para ele — uma escola nesse plano teria todas as features desabilitadas (`COALESCE(enabled,false)`) | Onda 6 | **Contido, não resolvido** — enterprise não é contratável self-service (fora de `PRICING_PLANS`, fora de `PAID_PLANS` em `mp-create-preference`, sem linha em `plan_catalog_versions`) | Invariantes travadas por teste; atribuir features a enterprise é decisão do founder, não pode ser inventada |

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

## Passos exatos — SECURITY-PREPARED → SECURITY-PROVEN (Onda 3)

A migration `20260725120000_masterplus_onda3_close_subscription_rpc_leak.sql`
fecha o P0 cross-tenant em `get_subscription_summary`/`check_feature_access`
(ver DEC-007, STATE.md). Está **SECURITY-PREPARED**: escrita, versionada,
aprovada pelos gates estáticos locais (`check-migration-parity`, `check-rls`,
`typecheck`). Só vira **SECURITY-PROVEN** depois destes passos, em ordem,
contra o projeto de staging (nunca produção):

1. **Aplicar a migration em staging**:
   ```sh
   supabase link --project-ref <ref-do-staging>
   supabase db push
   ```
   Confirma que aplicou (não só que não deu erro):
   ```sql
   SELECT has_function_privilege('authenticated', 'public.get_subscription_summary(text)', 'EXECUTE'); -- true
   SELECT count(*) FROM pg_policies WHERE tablename='purchase_intents' AND policyname='Qualquer um cria intent'; -- 0
   ```

2. **Rodar a suíte adversarial executável** (cria e limpa os próprios
   usuários/tenants sintéticos de 2 escolas distintas — não precisa criar
   nada manualmente antes):
   ```sh
   SEED_TARGET=staging VITE_PRODUCT_MODE=demo \
   NON_PRODUCTION_PROJECT_REFS=<ref-do-staging> \
   SUPABASE_SERVICE_ROLE_KEY=<secret-do-staging> \
   VITE_SUPABASE_URL=<url-do-staging> \
   VITE_SUPABASE_PUBLISHABLE_KEY=<anon-key-do-staging> \
   bun run security-test:cross-tenant
   ```
   Cobre os 9 cenários adversariais pedidos (cross-tenant, sem escola,
   auto-elevação de papel, assinatura inexistente, RPC direto,
   `purchase_intent` anônimo, exportação por outro usuário, alteração de
   `lgpd_data_requests` fora do escopo, gestor lendo `diagnostic_results`
   individual). Sai com exit code 0 só se os 9 passarem.

3. **Registrar o resultado** — copiar a saída do comando acima
   (9/9 PASS ou lista de falhas) para `QUALITY_LEDGER.md`, seção "Onda 3
   — validação em staging", com data e commit hash (`git rev-parse --short HEAD`).

4. **Se qualquer cenário falhar**: **não promover a migration**. Reverter
   o staging para o estado anterior:
   ```sh
   supabase db reset --db-url <url-do-staging>   # reaplica migrations do zero
   ```
   Depois investigar a falha, corrigir com uma NOVA migration (nunca editar
   a `20260725120000` depois de aplicada — a partir do momento em que
   `supabase db push` rodou contra staging, ela conta como "aplicada" pela
   regra de imutabilidade deste repo), reaplicar, re-rodar a suíte.

5. **Só depois de 9/9 PASS registrado**: marcar `SECURITY-PROVEN` em
   `RELEASE_GATES.md` e `STATE.md`. Isto NÃO autoriza aplicar em produção
   automaticamente — aplicar em produção é uma decisão própria, separada,
   que exige autorização explícita do founder mesmo depois de PROVEN em
   staging (nunca `push`/`merge`/`deploy` autônomo).

## Passos exatos — R2-PREPARED → R2-PROVEN (Onda 4)

Três migrations novas (`20260725150000` onboarding_state + invite role
guard, `20260725160000` csv_import_batches, `20260725170000` class_teams
tenant scope) e a edge function `import-members-csv` estão **R2-PREPARED**:
escritas, versionadas, aprovadas pelos gates estáticos locais
(`check-migration-parity`, `check-rls`, `typecheck`, 276 testes). Só vira
**R2-PROVEN** depois destes passos, em ordem, contra staging (nunca produção):

1. **Aplicar as 3 migrations em staging** (mesmo fluxo de
   `supabase link && supabase db push` já documentado na seção Onda 3
   acima) e **fazer deploy da edge function**:
   ```sh
   supabase functions deploy import-members-csv --project-ref <ref-do-staging>
   ```
2. **Criar uma escola sintética de teste** (via UI real, conta de teste
   — não a `SUPABASE_SERVICE_ROLE_KEY`) e percorrer o wizard completo:
   identidade → turma → convites → importação CSV com um arquivo de
   exemplo pequeno (3-5 linhas, incluindo 1 duplicada e 1 e-mail inválido
   de propósito, pra confirmar que o dry-run reporta certo antes do commit).
3. **Confirmar idempotência de verdade**: repetir a chamada de commit
   com o MESMO `correlation_id` (ex.: reenviar a mesma requisição via
   `curl`/Postman) e confirmar que `idempotent: true` volta, sem novas
   linhas em `profiles`/`auth.users`.
4. **Confirmar o fechamento dos 2 gaps cross-tenant** (P1 de convite e o
   de `class_teams`) com 2 contas de gestor de escolas DIFERENTES:
   gestor da escola A tentando `bulk_create_invites` com `p_role=
   'admin_rede'` deve falhar; gestor da escola A tentando
   `INSERT/UPDATE` em `class_teams` com `school_id` da escola B deve
   ser bloqueado pelo RLS (não só pela UI).
5. **Registrar o resultado** em `QUALITY_LEDGER.md`, seção "Onda 4 —
   validação em staging", com data e `git rev-parse --short HEAD`.
6. **Só depois de tudo verde**: marcar `R2-PROVEN` em `RELEASE_GATES.md`
   e `STATE.md`.

## Passos exatos — BILLING-PREPARED → BILLING-SANDBOX-PROVEN (Onda 5)

4 migrations novas (`20260726100000` catálogo, `20260726110000` state
machine, `20260726120000` webhook ledger, `20260726130000` seats/status
efetivo, `20260726140000` cancelamento/operação assistida) e as edge
functions `mp-create-preference`/`mp-webhook` (religadas ao catálogo)
estão **BILLING-PREPARED**. Só vira **BILLING-SANDBOX-PROVEN** com:

1. **Credenciais sandbox do Mercado Pago** — `MERCADO_PAGO_ACCESS_TOKEN`
   (Testing > Test credentials, começa com `TEST-`) e
   `MERCADO_PAGO_WEBHOOK_SECRET` como secrets do projeto de staging.
   Nunca usar credencial de produção (`APP_USR-`) nesta etapa.
2. **Aplicar as 5 migrations em staging** (`supabase db push`) e fazer
   deploy de `mp-create-preference`/`mp-webhook`.
3. **Rodar a suíte adversarial de billing**:
   ```sh
   SEED_TARGET=staging VITE_PRODUCT_MODE=demo \
   NON_PRODUCTION_PROJECT_REFS=<ref-do-staging> \
   SUPABASE_SERVICE_ROLE_KEY=<secret> VITE_SUPABASE_URL=<url> \
   VITE_SUPABASE_PUBLISHABLE_KEY=<anon-key> \
   bun run security-test:billing
   ```
   Cobre os 10 cenários (catálogo, idempotency key, transição inválida,
   webhook fora de ordem, RLS de subscription_transitions/
   payment_webhook_events, escalação de privilégio via RPC direto).
4. **Fazer 1 checkout real em sandbox** (cartão de teste do Mercado
   Pago): `Contratar.tsx` → `mp-create-preference` → pagar com cartão
   de teste → confirmar que `mp-webhook` recebe a notificação, ativa a
   escola, cria o convite. Confirmar em `payment_webhook_events` que o
   evento foi registrado com `result='processed'`.
5. **Testar idempotência de webhook de verdade**: reenviar a mesma
   notificação (Mercado Pago tem um botão "reenviar" no painel de
   desenvolvedor, ou repetir a chamada HTTP manualmente) e confirmar
   que NÃO duplica escola/assinatura — `payment_webhook_events` deve
   mostrar `idempotent: true` na segunda chamada.
6. **Rodar a reconciliação** (`bun run billing:reconcile`) contra os
   dados criados no passo 4 — deve reportar zero divergências.
7. **Registrar o resultado** em `QUALITY_LEDGER.md`, seção "Onda 5 —
   validação em staging", com data e commit hash.
8. **Só depois disso**: marcar `BILLING-SANDBOX-PROVEN`. Isto NUNCA
   autoriza ativar `VITE_PUBLIC_SELF_SERVICE_CHECKOUT=true` sozinho —
   ligar checkout self-service é decisão separada do founder, e só
   depois de TODOS os itens de R3 relacionados a billing (ver
   `RELEASE_GATES.md`), incluindo observabilidade e backup/restore que
   ainda não existem.

## Passos exatos — PREPARED → PROVEN da Onda 6

Tudo da Onda 6 é local e verificável, EXCETO o que precisa de um
ambiente real. Quando staging existir:

1. **OBSERVABILITY-PROVEN**: deployar `health` + as 3 funções
   instrumentadas; confirmar que `GET /health` responde e que
   `?probe=live` responde mesmo com o banco fora; confirmar que as
   linhas de log chegam ao coletor **e** que nenhuma contém e-mail
   completo, nome de pessoa, token ou conteúdo de CSV (grep na saída).
2. **RELIABILITY-PROVEN**: `bun run smoke:staging` verde (13 passos).
   Depois `bun run security-test:is-admin` e `security-test:billing`.
3. **CONTINUITY-PROVEN**: restaurar um backup num projeto **novo e
   isolado**, rodar `bun run restore:verify`, **cronometrar** — o tempo
   medido substitui o RTO estimado de 4h em
   `docs/operations/continuity.md`. Destruir o projeto depois.
4. **RELEASE-PROVEN**: executar o checklist de 16 itens de
   `docs/operations/release-policy.md` numa promoção real de staging,
   incluindo um rollback de frontend ensaiado.
5. Registrar cada resultado em `QUALITY_LEDGER.md` com data e commit.

## Passos exatos — PREPARED → PROVEN da Onda 7

Diferente das ondas anteriores, o principal bloqueio aqui não é banco
real — é **browser/dispositivo real**. O preview embutido nesta sessão
não conseguiu anexar a este repositório (erro de resolução de `cwd`,
mesma limitação já registrada na Onda 4). Quando houver acesso a
staging + browser:

1. **PREMIUM-UX-PROVEN / RESPONSIVENESS-PROVEN**: abrir Mission
   Control, SetupEscola e importação CSV em 320/375/768/1024/1440px;
   confirmar ausência de conteúdo cortado, tabelas tratadas, ações
   acessíveis. Screenshot por largura, registrado como evidência.
2. **ACCESSIBILITY-PROVEN**: rodar um scanner automatizado (axe-core
   ou equivalente) contra as mesmas 3 rotas; navegar cada uma só de
   teclado (Tab/Shift+Tab/Enter/Esc) confirmando ordem de foco e foco
   visível; testar com leitor de tela (NVDA/VoiceOver) que o indicador
   de passo e o resumo de importação são anunciados corretamente.
   **Nunca declarar WCAG AA "alcançado"** — só "sem regressão
   conhecida nas rotas testadas".
3. **EVIDENCE-TO-ACTION-PROVEN**: aplicar a migration
   `20260727100000` em staging e rodar
   `bun run security-test:action-plan` (6 cenários).
4. **PERFORMANCE-PROVEN**: medir bundle real (`bun run build` já
   reporta tamanho por chunk) e Core Web Vitals da rota de ativação
   (Mission Control) num Lighthouse real, não estimado.
5. Registrar cada resultado em `QUALITY_LEDGER.md` com data e commit.

## Itens resolvidos

_(nenhum ainda)_

## Regra de uso

Ao atingir um blocker real durante a execução: (1) registrar aqui com data e
contexto específico, (2) implementar tudo que for possível localmente (mock,
adapter, guard, flag), (3) seguir para a próxima tarefa não dependente, nunca parar
a onda inteira por um item bloqueado.
