# RELEASE_GATES — status por release

Critérios completos no `MASTER_PLAN.md` §Releases e no documento original §18.
Atualizar só quando um critério muda de estado — não reescrever tudo a cada onda.

## R0 — Promoção segura
**Status: PASS COM RESSALVAS (Onda 1 completa — ver ressalva única abaixo)**

- [x] Claim Registry criado (`src/lib/claims/claimRegistry.ts`) cobrindo
      landing/pricing/contratação/NR-1/COPSOQ/IA — testemunhos continuam em
      `testimonials-provenance.md` (não duplicado)
- [x] Nenhum claim proibido conhecido nas rotas públicas prioritárias auditadas
      (landing, pricing, contratar, NR-1) — `bun run check-claims` verde, 0/17
- [x] Modos `demo | pilot | production` implementados e centralizados
      (`ProductModeContext.tsx`, `ProductModeBadge.tsx`, `assertActionAllowed`)
- [ ] **RESSALVA**: dados mockados/demo claramente rotulados na UI — infraestrutura
      pronta (badge + hook), mas **não há dado sintético concreto pra rotular
      ainda** (a Onda 2 ainda não criou o tenant "Colégio Aurora"). Reabrir este
      item quando a Onda 2 rodar.
- [x] Checkout self-service atrás de `VITE_PUBLIC_SELF_SERVICE_CHECKOUT=false`
      (`src/lib/feature-flags.ts`, default fail-safe false)
- [x] CTAs comerciais levam a captação assistida (Contratar.tsx → WhatsApp
      pré-preenchido quando flag off; landing "Contratar agora" → "Ver planos")
- [x] Pacote Escola Florescer e Pacote Gestão Psicossocial com escopo defensável
      (`docs/product/commercial-packages.md`, zero GAP encontrado)
- [x] `typecheck`, testes de claims e `build` verdes
- [x] Busca automatizada não encontra variantes proibidas conhecidas
      (`bun run check-claims`, wired no CI)

## R1 — Demo/staging confiáveis
**Status: R1-PREPARED** (não PROVEN — distinção deliberada, ver `EXTERNAL_ACTIONS.md`)

- [x] Guard `assert-non-production` multi-sinal (project ref + allowlist +
      modo de produto), fail-closed, conectado em seed e E2E
- [x] Seed sintético idempotente ("Colégio Aurora") sem dado real — já existia,
      verificado e documentado nesta onda (nomes RNG, domínio `.exemplo.br`,
      `--wipe` para limpeza seletiva)
- [x] `check-migration-parity` — convenção estática das 77 migrations íntegra
- [x] Workflow de deploy staging funcional a nível build+artifact
      (`deploy-staging.yml`, esqueleto pré-existente, host é variável externa)
- [ ] **Staging usa projeto Supabase distinto de produção** — depende de ação
      externa do founder (`EXTERNAL_ACTIONS.md`, passos exatos listados)
- [ ] Fluxos críticos (login, setup, dashboard) rodam em staging **de verdade**
      — só vira PROVEN depois do projeto existir e os 8 specs E2E rodarem contra ele

## Onda 3 — Isolamento multi-tenant / RLS / LGPD
**Status: SECURITY-PREPARED + LGPD-PREPARED** (não PROVEN — nenhum dos dois
testado contra banco real; distinção deliberada, ver `EXTERNAL_ACTIONS.md`
"Passos exatos — SECURITY-PREPARED → SECURITY-PROVEN")

- [x] P0 cross-tenant em `get_subscription_summary`/`check_feature_access`
      corrigido (migration `20260725120000`, DEC-007) — incl. correção de
      um bug de nulidade encontrado na própria revisão (usuário sem escola)
- [x] `purchase_intents`: policy de INSERT público redundante removida,
      confirmado que o fluxo real (edge function, `service_role`) não depende dela
- [x] Suíte executável de 9 cenários adversariais
      (`scripts/security-tests/cross-tenant-adversarial.ts`) — escrita,
      versionada, `typecheck` limpo; **não executada** (sem staging)
- [x] Auditoria LGPD dos 10 fluxos pedidos —
      `docs/security/lgpd-operational-audit.md`. 2 achados corrigidos
      (export duplicado, botão de exclusão 100% falso em `Privacidade.tsx`).
      5 gaps confirmados e documentados, não corrigidos por exigirem mapeamento
      de dependências ou decisão de produto/jurídica (exclusão/anonimização
      sem processador, revogação de consentimento sem UI, retenção sem
      automação, dados de menores sem age-gating, offboarding de tenant)
- [x] Acesso de gestor a `diagnostic_results` individual — confirmado já
      fechado por onda anterior do próprio repo (não uma novidade desta sessão)
- [ ] Migration aplicada e suíte adversarial rodada contra staging real —
      depende do founder (`EXTERNAL_ACTIONS.md`)

## Onda 4 — Onboarding institucional e primeiro valor
**Status: R2-PREPARED** (não PROVEN — nenhuma migration desta onda foi
aplicada em banco real; ver `EXTERNAL_ACTIONS.md` "Passos exatos — R2-PREPARED → R2-PROVEN")

- [x] Máquina de estado server-side (`onboarding_state`/`onboarding_events`,
      `advance_onboarding_step`/`get_onboarding_progress`) — tenant-scoped,
      idempotente por coluna (`IF NOT already_done`), auditável por design
- [x] Pipeline real de importação CSV — edge function `import-members-csv`
      com dry-run/commit, `school_id`/papel sempre resolvidos server-side
      (nunca do payload), papel sempre `estudante` fixo, idempotência por
      `UNIQUE(school_id,correlation_id,mode)` + re-checagem de `profiles`
      vivo a cada tentativa (retry seguro mesmo em crash parcial)
- [x] Lógica pura de validação por linha extraída e testada
      (`supabase/functions/_shared/csv-import-validation.ts`, 14 testes)
- [x] `SetupEscola.tsx` religado a RPCs/tabelas reais — sem mais
      `catch{}` vazio nem "Concluir Setup" decorativo
- [x] Launchpad institucional (`/setup/lancamento`) — reflete
      `get_onboarding_progress` real, não checklist calculado no cliente
- [x] Convites: `bulk_create_invites`/policy de `invite_tokens` agora
      recusam `role='admin_rede'` vindo de um `gestor_escolar` (P1 fechado)
- [x] **P1 cross-tenant fechado**: `class_teams`/`class_team_members`
      tinham policy `FOR ALL` role-only sem escopo de escola (DEC-009)
- [x] Passo "temporada" do wizard corrigido — `seasons` é global/admin-only
      por RLS; o gestor agora cria a primeira turma (DEC-008)
- [x] Proteção de menores — faixa etária opcional (nunca data de
      nascimento), `REVIEW_REQUIRED` sinalizado sem regra jurídica
      inventada (DEC-010)
- [x] Gates locais: typecheck, 276 testes, check-any 277=277, check-rls,
      check-hex, check-claims 0/17, check-migration-parity 81 migrations
- [ ] RPCs/migrations aplicadas e exercitadas contra staging real —
      depende do founder (`EXTERNAL_ACTIONS.md`)

## Onda 5 — Billing, entitlements, ciclo de vida
**Status: BILLING-PREPARED** (não SANDBOX-PROVEN — nenhuma migration
aplicada, nenhum teste rodado contra provedor sandbox; ver
`EXTERNAL_ACTIONS.md` "Passos exatos — BILLING-PREPARED → BILLING-SANDBOX-PROVEN")

- [x] Catálogo canônico único — `plan_catalog_versions` (imutável,
      versionado) + `compute_purchase_quote` RPC. Fecha divergência real
      medida entre `mp-create-preference`, `pricing-data.ts` e os CASE
      hardcoded de seats em `activate_subscription_from_mp`/
      `get_school_seat_usage` (números diferentes entre si — DEC-011)
- [x] Purchase intent imutável — snapshot completo (`catalog_version`,
      `students`, `staff`, `seats_quantity`, `idempotency_key`),
      preço sempre recalculado server-side, nunca aceito do cliente
- [x] State machine de assinatura — `subscription_transitions`
      (append-only) + `transition_subscription_status` com matriz de
      transições válidas + guard contra evento de webhook fora de ordem.
      Sem `GRANT` pra `authenticated`/`anon` de propósito (DEC-012)
- [x] Ledger de webhooks — `payment_webhook_events`, dedup por
      (provider, event_ref, event_status), `mp-webhook` grava
      antes/depois de processar, rastro de tentativas/erros
- [x] **Bug real corrigido**: `get_school_seat_usage` nunca lia
      `subscriptions.seats_included` — recalculava de um CASE hardcoded
      com números diferentes do que a compra provisionava (starter 100
      vs 150, pro 500 vs 600, rede 2000 vs 5000)
- [x] Importação CSV agora respeita o limite real de assentos (antes
      criava contas sem limite nenhum) — bug de integração pego na
      própria implementação (contexto reconstruído por linha nunca
      decrementava de verdade) e coberto por teste de regressão
- [x] Cancelamento — `request_subscription_cancellation` (self-service,
      só AGENDA) + `admin_cancel_subscription_now` (imediato, admin)
- [x] Operação assistida — `admin_provision_pilot`, nunca simula
      pagamento, `contract_type='assisted_manual'` (DEC-014)
- [x] `scripts/billing/reconcile-billing.ts` — read-only, 5 checagens,
      idempotente, nenhuma correção automática
- [x] `scripts/security-tests/billing-adversarial.ts` — 10 cenários
      executáveis; escrito, `typecheck` limpo, **não executado** (sem staging)
- [x] Removido `src/lib/billing/entitlementEngine.ts` — catálogo de
      features paralelo, hardcoded, zero consumidores
- [x] Gates locais: `bun run typecheck` (comando real — ver nota
      abaixo), 282 testes, check-any 277=277, check-rls, check-hex,
      check-claims 0/17, check-migration-parity 86 migrations
- [ ] Migrations aplicadas e adversarial suite rodada contra staging com
      credenciais sandbox do Mercado Pago — depende do founder
      (`EXTERNAL_ACTIONS.md`)

**Nota de processo**: durante o fechamento desta onda descobri que
`bunx tsc --noEmit` (comando usado em TODAS as verificações de
typecheck desde a Onda 4) não checa nada de verdade no tsconfig raiz
deste repo — ele só tem `"files": []` + `references`, que exigem
`--build` pra serem seguidos. O comando real do repo é `bun run
typecheck` (`tsc --build --force`). Rodá-lo revelou 2 erros reais que
já estavam quebrados desde o fechamento da Onda 4 (`SetupEscola.tsx`
acessando propriedades de retorno `Json` sem narrow) — corrigidos nesta
onda. Todo "typecheck ✓" relatado nas Ondas 4 e anteriores usando o
comando errado deve ser lido como não verificado de fato; a partir
desta onda, sempre `bun run typecheck`.

## Onda 6 — Confiabilidade, observabilidade, continuidade, release
**Status: OBSERVABILITY-PREPARED + RELIABILITY-PREPARED +
CONTINUITY-PREPARED + RELEASE-PREPARED** (nenhum PROVEN — nada foi
executado contra staging; ver `EXTERNAL_ACTIONS.md`)

### Gate de typecheck — corrigido definitivamente (DEC-015)
- [x] Causa raiz confirmada empiricamente: `tsconfig.json` raiz só tem
      `references`, e `tsc --noEmit` não as segue — checava ZERO arquivos
      e saía 0 sempre. O CI **nunca** teve o bug (sempre usou
      `bun run typecheck`); o erro foi meu, nas verificações manuais
- [x] `scripts/check-typecheck-gate.ts` — injeta erro real em CADA
      projeto e exige rejeição; verificado ao vivo que detecta a
      regressão exata; roda no CI
- [x] `tsconfig.edge.json` — `supabase/functions/_shared/**` não era
      coberto por NENHUM projeto (área cega real, incluindo billing e CSV)
- [x] Gate falha se `tsconfig.json` ganhar reference sem probe
- [x] Todas as referências operacionais ao comando ineficaz corrigidas

### Pendências comerciais (contidas, não resolvidas)
- [x] Trial de plano pago atrás de `VITE_PUBLIC_PAID_PLAN_TRIAL=false`;
      CTAs deixaram de dizer "Trial 30 dias" (rótulo vem do dado, flag
      não protegeria). Plano free não depende da flag — é gratuito de fato
- [x] Enterprise: verificado que já era inalcançável por construção;
      travado por teste de invariante. Decisões registradas em
      `EXTERNAL_ACTIONS.md` #9 e #10

### 6A/6B — Logging e taxonomia
- [x] `_shared/observability.ts` — padrão único; redação por chave e por
      forma; tenant/user pseudonimizados; anti log forging; 11 códigos de
      erro com retryability/severidade/mensagem segura (30 testes)
- [x] Wired no caminho crítico (import-members-csv, mp-webhook,
      mp-create-preference). Outras 20 funções: pendência registrada
- [x] **2 vazamentos reais corrigidos**: `mp-webhook` logava
      `invite_token` (credencial portadora); 2 funções devolviam
      `(e as Error).message` cru ao cliente

### 6C/6D — Health e métricas
- [x] `health` com liveness/readiness/dependency separados; resposta
      pública sem versão/tabela/SQL/host/latência (16 testes)
- [x] Provedores externos checados por presença de credencial, nunca
      chamando — health check não cria cobrança nem envia PII
- [x] Catálogo de métricas derivado do log e de SQL, sem sistema paralelo

### 6E/6F — Release indicator e severidade
- [x] GREEN/YELLOW/RED derivado dos gates (14 testes); RED sai com exit 1
- [x] Gate crítico **pulado** também é RED; gate desconhecido → crítico
- [x] Matriz SEV-0..3 com exemplos deste produto

### 6G/6H — Runbooks e continuidade
- [x] 12 runbooks executáveis (`docs/operations/incident-response.md`)
- [x] Mapa de backup, RPO 24h real, RTO 4h marcado como ESTIMATIVA
- [x] `restore:verify` — **RESTORE-TEST-PREPARED**, nunca executado

### 6I/6J/6K — Release, CI e smoke
- [x] Política forward-only + expand-and-contract + checklist de 16 itens
- [x] CI: classificação crítico/regressão/informativo documentada;
      `lint` informativo agora com CONDIÇÃO DE PROMOÇÃO explícita
- [x] `check-test-floor` — vitest só falha com ZERO arquivos; perder
      metade das suítes passava em silêncio. Piso 349/146, só sobe
- [x] `smoke:staging` — 13 passos, NOT_PROVEN

### Gates locais finais
- [x] `bun run check-release-gate` → **GREEN**, 9/9 gates realmente
      executados (typecheck, check-typecheck-gate, check-rls,
      check-claims, check-migration-parity, check-any, check-hex, test, build)
- [x] 349 testes / 146 suítes
- [ ] Qualquer verificação contra staging real — BLOCKED_EXTERNAL

## Onda 7 — Experiência premium, Evidence-to-Action, acessibilidade
**Status: PREMIUM-UX-PREPARED + EVIDENCE-TO-ACTION-PREPARED +
ACCESSIBILITY-PREPARED + PERFORMANCE-PREPARED** (nenhum PROVEN — sem
staging/browser real/dispositivos; ver `EXTERNAL_ACTIONS.md`)

- [x] **7B Mission Control** — `LancamentoEscola.tsx` evoluído: seats
      reais (`get_school_seat_usage`), temporada ativa, ações
      abertas/atrasadas (reusa 7C), riscos e pendências (só aparece
      quando há algo real — progressive disclosure), onboarding recua
      depois de concluído. **Bug real corrigido**: `subscriptions.
      seats_used` nunca era escrito (sempre 0) — `AdminBilling.tsx`
      mostrava "0 usados" desde sempre; ambas as telas agora usam
      `get_school_seat_usage` (mesma fonte que a cota real aplica)
- [x] **7C Evidence-to-Action** — reusa `nr1_action_plans`/
      `nr1_action_evidences` (já tenant-scoped), não duplica domínio.
      Trigger bloqueia concluir sem evidência; trigger grava histórico
      automático em `nr1_action_transitions` (append-only, RLS
      tenant-scoped). Estados `blocked`/`cancelled` aditivos (DEC-016)
- [x] **7F/7G Responsividade/acessibilidade** — auditoria dirigida
      (SetupEscola, Mission Control, AdminBilling — não ampliada).
      Achados reais: nenhum `<Label>` tinha `htmlFor`/`id` (7 campos em
      SetupEscola), sem `<h1>` de página, indicador de passo sem
      semântica e com label escondido em mobile sem alternativa,
      botão ícone-só sem `aria-label`, transições ignoravam
      `prefers-reduced-motion` (3 arquivos) — todos corrigidos
      reusando `useReducedMotion`/`safeTransition` já existente
- [x] **7A/7D/7H/7L verificados sem necessidade de mudança**:
      navegação por perfil já existe (RouteWrappers/Role); motor de
      recomendação NR-1 já é determinístico-primeiro por desenho
      (`nr1PlaybookRecommendationEngine.ts`, IA reservada pra
      narrativa em versão futura); dashboards/modos já cobertos por
      infra de ondas anteriores + Mission Control
- [x] **7K** — `docs/product/glossario-canonico.md`, curto, grounded
      no código real
- [x] `scripts/security-tests/action-plan-adversarial.ts` — 6 cenários
      (guarda de evidência, histórico automático, RLS de
      transitions) — escrito, `typecheck` limpo, **não executado**
- [x] Gates locais: `bun run check-release-gate` GREEN, 88 migrations,
      6 testes novos de lógica pura (`actionPlanMock.test.ts`,
      `mission-control-risks.test.ts`)
- [ ] Verificação real em navegador/dispositivo/staging —
      BLOCKED_EXTERNAL (sem acesso a preview para este repo nesta sessão)

## R2 — Piloto pago operacional
**Status: NÃO INICIADO** (pré-condição: R1 + Onda 3 + Onda 4 — as três já
localmente PREPARED, nenhuma PROVEN)

- [ ] Testes cross-tenant reais verdes (integração contra Supabase local/staging)
- [x] RPCs críticas (`get_subscription_summary`, `check_feature_access`) — fix PREPARED, ver acima
- [x] `purchase_intents` não aceita mais escrita pública irrestrita
- [x] LGPD operacional mínima — auditada e parcialmente corrigida, gaps documentados (ver Onda 3 acima)
- [ ] Jornada canônica de onboarding testada em staging (E2E)
- [x] SetupEscola real (CSV dry-run, idempotente, auditável) — PREPARED, ver Onda 4 acima
- [x] Launchpad institucional com progresso real — PREPARED, ver Onda 4 acima
- [ ] Modo piloto (feature set congelado por contrato, seats, datas, owner, suporte)

## R3 — SaaS produção limitada
**Status: NÃO INICIADO** (pré-condição: R2 + Onda 5 + Onda 6 — Onda 5 já
localmente PREPARED, ver acima; falta Onda 6 e prova em staging)

- [x] Catálogo de planos único, server-side — PREPARED, ver Onda 5 acima
- [x] Seats comprados = seats provisionados — PREPARED (fix de
      `get_school_seat_usage` + `seats_quantity` persistido), ver Onda 5
- [x] State machine de assinatura implementada e testada — PREPARED,
      testada só via script adversarial (não rodado, sem staging)
- [x] Ledger de eventos de pagamento (idempotente, replay-safe) — PREPARED, ver Onda 5
- [x] Entitlements server-side nas operações críticas — `check_feature_access`
      é a fonte real (não só `FeatureGate` de UX); CSV import agora
      também enforce seats server-side
- [ ] Quotas/metering — só seats coberto; `check_ai_rate_limit` já existe
      mas fora do escopo desta onda (hardcoded próprio, não tocado)
- [x] Cancelamento, reativação — RPCs prontas, PREPARED. Reconciliação —
      script pronto, nunca executado (sem staging)
- [ ] Observabilidade mínima (logs correlacionáveis, health/readiness, alertas)
- [ ] Backup/restore testado, runbooks disponíveis
- [ ] E2E de billing em staging/sandbox verde

**Checkout self-service só liga após TODOS os itens de R3 relacionados a billing.**

## R4 — SaaS premium self-service
**Status: NÃO INICIADO** (pré-condição: Onda 7 já localmente PREPARED,
ver acima; falta prova em staging/browser real e Onda 8)

- [x] Mission Control institucional — PREPARED, ver Onda 7 acima
- [x] Evidence-to-Action Loop unificado — PREPARED, ver Onda 7 acima
- [ ] IA governada (custo/tenant, logging, fallback determinístico) —
      parcial (custo de IA instrumentado na Onda 6; recomendação NR-1
      já é determinística-primeiro); não ampliado nesta onda
- [ ] Relatório de impacto defensável (distingue dado/interpretação/recomendação)
- [ ] Acessibilidade AA nas jornadas críticas — PREPARED só nas rotas
      prioritárias auditadas nesta onda, não no app inteiro
- [ ] Aquisição→ativação→renovação→offboarding automatizados

## GA — Disponibilidade Geral
**Status: NÃO INICIADO** (pré-condição: R0-R4 todos PROVEN, não só
PREPARED — nada neste repo chegou a PROVEN ainda, ver ressalva em todo
gate acima). Onda 8 (preparação, 2026-07-27): esta seção é a checklist
formal do que precisa ser verdade antes de abrir o produto ao público
sem gate de piloto assistido. Nenhum item aqui pode ser marcado sem
evidência registrada em `QUALITY_LEDGER.md` com data e commit.

- [ ] R0-R4 todos **PROVEN** (não PREPARED) — staging real, security
      real, billing sandbox real, observability real, premium UX real
- [ ] Pelo menos 1 ciclo completo da cohort fundadora rodado do início
      ao fim (contratação assistida → onboarding → primeiro resultado →
      relatório) sem intervenção manual de engenharia pra contornar um bug
- [ ] `VITE_PUBLIC_SELF_SERVICE_CHECKOUT=true` ligado deliberadamente,
      só depois de TODOS os itens de billing do R3 provados (não antes)
- [ ] Reconciliação de billing (`billing:reconcile`) rodando via
      scheduler real — `.github/workflows/billing-reconciliation.yml`
      preparado (cron diário + disparo manual, pula com aviso claro
      sem secrets de staging), mas só passa a rodar de verdade depois
      do merge para `main` e dos secrets configurados
      (`EXTERNAL_ACTIONS.md` #1-3) — ainda não é uma execução real
- [ ] Runbooks (Onda 6) exercitados em pelo menos 1 incidente real ou
      simulação cronometrada — nenhum foi usado de verdade ainda
- [ ] RTO/RPO medidos (não estimados) — ver `docs/operations/continuity.md`
- [ ] 5 gaps de LGPD documentados (`docs/security/lgpd-operational-audit.md`)
      fechados ou formalmente aceitos como risco pelo founder
- [ ] Decisão comercial de enterprise entitlements e trial de plano
      pago resolvidas (`EXTERNAL_ACTIONS.md` #9, #10) — hoje contidas,
      não resolvidas
- [ ] Suporte humano dimensionado pro volume real esperado da cohort
- [ ] `surveyId` `copsoq-iii` — alias canônico implementado (DEC-006) ou
      aceito como dívida permanente por decisão explícita

**Este gate nunca é auto-declarado.** Só o founder decide quando abrir
para o público — a lista acima é o que a engenharia consegue provar
tecnicamente, não uma autorização de negócio.
