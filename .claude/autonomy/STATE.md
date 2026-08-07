# STATE — estado de continuidade

> Máximo 120 linhas. Ler isto + `DECISIONS.md` + `QUALITY_LEDGER.md` no início de
> qualquer nova sessão — não refazer diagnóstico geral.

## Posição atual

- **Branch**: `main` — leia `HANDOFF.md` (raiz do repo) primeiro se
  você é uma sessão nova. `feat/mvp-saas-masterplus` (39 commits,
  Ondas 0-8A) foi **mergeada em `main`** em 2026-08-04 via 7+1 PRs em
  cadeia (#32, #33, #35-#40) e depois deletada. HEAD de `main` nesta
  escrita: `60a0f68`. Diff `main` vs. ponta da branch de trabalho
  original: vazio — nada foi perdido no merge.
- **Onda**: 0-8A completas e mergeadas em `main`. Cohort fundadora
  continua decisão comercial do founder, ninguém foi selecionado.
- **Credencial local**: `PUBLIC_ONLY` (ver Onda 8A abaixo). `.env` e
  `supabase/config.toml` apontam pra produção — registrado em
  `EXTERNAL_ACTIONS.md` #11/#12, **não alterado** por ser wiring do founder.
- **Release indicator em `main`**: **GREEN** (`bun run check-release-gate`,
  confirmado pós-merge em 2026-08-04)
- **Pergunta respondida nesta sessão**: founder perguntou se já dá pra
  promover o app de forma completa — resposta: não, nada passou de
  PREPARED pra PROVEN (ver `RELEASE_GATES.md` seção GA). Bloqueador
  raiz é `EXTERNAL_ACTIONS.md` #1 (staging Supabase + GitHub
  Environments não existem ainda).
- **Próxima**: aguardando o founder decidir cohort real e/ou destravar
  staging (fora do meu escopo autônomo) — ver `HANDOFF.md` seção 5.

## Comando canônico de verificação (regra permanente, desde Onda 6)

`bun run typecheck` — **nunca** `tsc --noEmit` solto. Ver DEC-015.

## Tarefas concluídas — Onda 7

- [x] **7B Mission Control** — seats reais, temporada, ações
  abertas/atrasadas, riscos. **Bug real**: `subscriptions.seats_used`
  nunca era escrito (sempre 0) — billing mostrava "0 usados" desde
  sempre; agora usa `get_school_seat_usage` (`useSeatUsage`).
  `get_subscription_summary` expõe `cancel_at_period_end`.
- [x] **7C Evidence-to-Action** — reusa `nr1_action_plans`, não duplica.
  Trigger bloqueia concluir sem evidência + grava histórico em
  `nr1_action_transitions`. Estados `blocked`/`cancelled` (DEC-016).
- [x] **7F/7G** — labels/htmlFor, `<h1>`, `aria-current`, `aria-label`,
  `prefers-reduced-motion` (4 arquivos), reusando infra existente.
- [x] **7A/7D/7H/7L** verificados sem mudança de código.
- [x] **7K** `docs/product/glossario-canonico.md`.
- [x] `action-plan-adversarial.ts` — 6 cenários, não executado.
- [x] Gates: release-gate GREEN, 363 testes, 88 migrations.

## Onda 8 — preparação (2026-07-27, sem código, só docs)

- [x] Gate de GA em `RELEASE_GATES.md` (10 critérios, nenhum satisfeito).
- [x] `docs/product/mvp-metrics.md` — métricas já existentes
  reorganizadas pela pergunta do founder; nenhuma nova instrumentada.
- [x] `docs/product/founding-cohort-template.md` — estrutura de registro,
  zero instituição real. `EXTERNAL_ACTIONS.md` #8 atualizado.

## Onda 8A — fechamento de segurança de ambientes (2026-07-27)

Motivada por um achado real: o `.env` local aponta pra **produção**.

- **Classificação da credencial local: `PUBLIC_ONLY`** — só URL +
  publishable/anon key. **Nenhum** `service_role`, senha de banco,
  access token ou token de pagamento, nem no `.env` nem no shell.
  Isso **corrige** minha afirmação anterior de que o guard era "a única
  coisa" separando script destrutivo de dado real: a ausência de
  credencial privilegiada é uma segunda barreira independente (sem
  `service_role`, RLS se aplica e o purge sequer roda).
  **Nada a rotacionar** — a chave publishable é pública por design.
- **Guard canônico estendido** (`scripts/lib/assert-non-production.ts`):
  `classifyEnvironment` (production/staging-allowlisted/**unknown**, e
  unknown NUNCA é seguro), `classifyCredentials` (por NOME, nunca lê
  valor), `assertDestructiveOperationAllowed` com 4 barreiras
  simultâneas — allowlist + guard multi-sinal + `--commit` +
  `CONFIRM_PROJECT_REF` batendo com o ref carregado. Produção é
  recusada **por código**, não por confirmação extra.
- **Purga LGPD endurecida**: batch limit, processamento pedido-a-pedido,
  `purge_failed` para estado intermediário (nunca declara purgado se o
  arquivo não saiu), idempotente (objeto ausente não é erro), log
  mascara o `storage_path` (que embute o user_id do titular).
- **`check-env-hygiene`** (novo gate, no CI): nenhum `.env` real
  rastreado, `.gitignore` correto, script destrutivo obrigado a ter
  guard+dry-run+commit, ref de produção só no guard. Não lê secret.
- **2 achados do próprio gate**: `check-did-key-parity.ts` hardcodava o
  ref de produção (corrigido — agora deriva de `VITE_SUPABASE_URL`); e
  `supabase/config.toml` aponta `project_id` pra **produção**, fazendo
  `db push`/`deploy` mirarem produção por padrão — **não alterado por
  mim** (é wiring da CLI do founder), registrado em
  `EXTERNAL_ACTIONS.md` #11.
- **Scheduler revisado**: não roda em fork, `permissions: contents:read`,
  `NOT_RUN` explícito quando faltam secrets (nunca confundido com
  sucesso), evidência retida com correlation ID.
- 27 testes do guard (produção bloqueada, unknown bloqueado, commit
  ausente, ref confirmado errado, `NODE_ENV=test` sem exceção).

## Achado de processo (Onda 7)

Preview embutido não anexou a este repositório (erro de `cwd`, igual
Onda 4) — responsividade/acessibilidade foram corrigidas por revisão de
código, **nunca verificadas visualmente**. Ver `EXTERNAL_ACTIONS.md`
"Passos exatos — PREPARED → PROVEN da Onda 7".

## Achados laterais, registrados, não corrigidos

- `plan_features` sem linha pro plano `enterprise` (Onda 6).
- Trial de plano pago contido atrás de flag (Onda 6).
- `check_ai_rate_limit` com CASE hardcoded próprio (não é billing central).
- Acessibilidade verificada só em 3 rotas; resto do app não auditado.

## Ressalvas herdadas (ainda abertas)

- R0: dados demo rotulados — depende de staging.
- R1: staging real depende do founder (`EXTERNAL_ACTIONS.md` #1-3).
- Ondas 3/4/5: migrations e suítes adversariais nunca rodaram contra Postgres real.
- Onda 6: health/smoke/restore/logs nunca rodaram contra ambiente real.
- `surveyId` interno `copsoq-iii` (DEC-006).
- 5 gaps LGPD (`docs/security/lgpd-operational-audit.md`).

## Riscos em aberto

1. **Tudo da Onda 7 é PREPARED, nada PROVEN** — nenhuma verificação
   visual/dispositivo real aconteceu. Prioridade #1 quando houver
   acesso a staging + browser real.
2. O trigger de guarda de evidência (`guard_nr1_action_completion`)
   nunca rodou contra Postgres real — só análise estática + leitura do
   próprio SQL. Mesma ressalva de toda migration deste plano.
3. Riscos das Ondas 3/4/5/6 seguem abertos (ver acima).
4. **`supabase/config.toml` aponta pra produção** — `db push`/`deploy`
   miram produção por padrão (`EXTERNAL_ACTIONS.md` #11). Mitigado só
   por atenção humana até staging existir; nenhum guard do repo
   intercepta a CLI do Supabase.

## Regra de retomada

Nova sessão: ler este arquivo + `DECISIONS.md` + `QUALITY_LEDGER.md`.
Não reler o documento original do Plano Master Plus — `MASTER_PLAN.md`
é a versão condensada suficiente. Docs operacionais em `docs/operations/`.
