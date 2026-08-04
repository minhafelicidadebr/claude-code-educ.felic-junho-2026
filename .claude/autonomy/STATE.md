# STATE — estado de continuidade

> Máximo 120 linhas. Ler isto + `DECISIONS.md` + `QUALITY_LEDGER.md` no início de
> qualquer nova sessão — não refazer diagnóstico geral.

## Posição atual

- **Branch**: `feat/mvp-saas-masterplus`
- **Onda**: 5 **COMPLETA** — BILLING-PREPARED (nenhum PROVEN — ver
  `EXTERNAL_ACTIONS.md` "Passos exatos — BILLING-PREPARED → BILLING-SANDBOX-PROVEN")
- **Subfase**: encerrada. Próxima: Onda 6 (confiabilidade/observabilidade,
  pré-R4) — só se gates locais verdes e nenhum P0 sem contenção, ambos
  verdadeiros agora

## Tarefas concluídas — Onda 5 (5A-5E)

- [x] **5A** Catálogo canônico — `plan_catalog_versions` (imutável,
  versionado) + `compute_purchase_quote` RPC. `purchase_intents` ganha
  snapshot completo (`catalog_version`, `students`, `staff`,
  `seats_quantity`, `idempotency_key`). `mp-create-preference` religado.
- [x] **5B** State machine — `subscription_transitions` (append-only) +
  `transition_subscription_status` (matriz de transições válidas, guard
  fora-de-ordem, SEM `GRANT` pra `authenticated`/`anon` — só chamável de
  dentro de outra `SECURITY DEFINER`, DEC-012). Vocabulário de status
  mantém grafia já em uso (`trial`/`cancelled`), 5 estados novos aditivos.
- [x] **5C** Ledger de webhooks — `payment_webhook_events`, dedup por
  (provider, event_ref, event_status), `mp-webhook` grava antes/depois.
- [x] **5D** Seats/entitlements — **bug real corrigido**:
  `get_school_seat_usage` nunca lia `subscriptions.seats_included`,
  recalculava de um CASE hardcoded com números DIFERENTES do que a
  compra provisionava (starter 100 vs 150, pro 500 vs 600, rede 2000 vs
  5000). Importação CSV (Onda 4) nunca teve limite de assentos — agora
  tem, com bug de integração pego na própria implementação (contexto
  reconstruído por linha nunca decrementava) e coberto por teste.
  Removido `src/lib/billing/entitlementEngine.ts` (catálogo paralelo morto).
- [x] **5E** Cancelamento — `request_subscription_cancellation`
  (self-service, só AGENDA) + `admin_cancel_subscription_now`. Operação
  assistida — `admin_provision_pilot` (nunca simula pagamento,
  `contract_type='assisted_manual'`, DEC-014). Reconciliação —
  `scripts/billing/reconcile-billing.ts` (read-only, 5 checagens).
- [x] Suíte adversarial de billing — `scripts/security-tests/
  billing-adversarial.ts`, 10 cenários, escrita/versionada/typecheck
  limpo, **não executada** (sem staging).
- [x] Gates finais: `bun run typecheck` ✓ 282 testes ✓ check-any
  277=277 ✓ check-rls ✓ check-hex 154 ✓ check-claims 0/17 ✓
  check-migration-parity 86 ✓

## Achado de processo crítico desta onda

`bunx tsc --noEmit` (usado em TODAS as verificações de typecheck desde
a Onda 4) não checava nada — `tsconfig.json` raiz só tem `references`,
que exigem `--build`. Comando correto: `bun run typecheck`. Rodá-lo
revelou um bug real em `SetupEscola.tsx` (acesso a propriedade de `Json`
sem narrow) já quebrado desde o fechamento da Onda 4 — corrigido aqui.
Detalhe em `QUALITY_LEDGER.md` addendum Onda 5. **A partir de agora,
sempre `bun run typecheck`.**

## Achados laterais, registrados, não corrigidos (fora de escopo desta onda)

- `check_ai_rate_limit` tem seu próprio CASE hardcoded de limites por
  plano, independente do catálogo novo — não tocado (quota de IA, não
  seats/billing central; já funcionava antes desta onda).
- Colunas `asaas_customer_id`/`asaas_subscription_id` em `subscriptions`
  são vestigiais (provedor real é Mercado Pago) — não removidas
  (não-destrutivo é regra da onda; limpeza de coluna morta é onda futura).
- `plan_features` não tem NENHUMA linha para o plano `enterprise` —
  qualquer escola nesse plano teria todas as features desabilitadas
  (`COALESCE(enabled, false)`). Não corrigido: atribuir entitlements de
  enterprise é decisão comercial do founder, não algo pra inventar.
- `Contratar.tsx` oferece "Trial 30 dias" pros planos pagos, mas não
  existe NENHUM mecanismo real de trial-de-plano-pago — o checkout vai
  direto pra cobrança. Não é um problema ativo hoje (checkout
  self-service está `false`, rota efetivamente inatingível), mas
  **precisa ser resolvido antes de ligar `VITE_PUBLIC_SELF_SERVICE_CHECKOUT`**
  — ou implementar trial de verdade, ou tirar o texto "30 dias grátis".

## Ressalvas herdadas (ainda não fechadas)

- R0: "dados mockados claramente rotulados" — só fecha com staging real.
- R1: staging real depende do founder criar o projeto Supabase (`EXTERNAL_ACTIONS.md` #1-3).
- Onda 3: migration de segurança e suíte adversarial nunca rodaram contra Postgres real.
- Onda 4: 3 migrations de onboarding nunca rodaram contra Postgres real.
- `surveyId` interno `copsoq-iii` continua dívida de compatibilidade (DEC-006).
- 5 gaps de LGPD documentados em `docs/security/lgpd-operational-audit.md` (Onda 3).

## Próxima tarefa exata (Onda 6)

Ver `MASTER_PLAN.md` — confiabilidade/observabilidade/release eng.
(logs correlacionáveis, health/readiness, alertas, backup/restore, CI
orientado a risco). Não iniciar sem reler o plano original e sem
autorização explícita do founder.

## Testes já executados

Ver seção "Tarefas concluídas" acima e `QUALITY_LEDGER.md` (addendum Onda 5).

## Bloqueios externos

Nenhum bloqueou trabalho local. Matriz completa em `EXTERNAL_ACTIONS.md`
(8 itens conhecidos + 4 seções de "passos exatos" pra sair de
PREPARED→PROVEN, incluindo a nova BILLING-PREPARED→BILLING-SANDBOX-PROVEN).

## Riscos em aberto

1. As 5 migrations de billing e a suíte adversarial nunca rodaram contra
   Postgres real nem contra o Mercado Pago sandbox — análise estática +
   282 testes de lógica pura, não prova empírica. Prioridade #1 quando
   staging + credenciais sandbox existirem.
2. `admin_provision_pilot`/`admin_cancel_subscription_now` dependem só de
   `is_admin(auth.uid())` — nenhum teste automatizado confirma que a
   função `is_admin` em si está correta nesta versão do schema (herdada,
   não escrita nesta onda); o script adversarial testa a REJEIÇÃO de
   não-admin, não a aceitação correta de um admin real.
3. Riscos herdados das Ondas 3/4 (ver acima) continuam abertos.

## Regra de retomada

Nova sessão: ler este arquivo + `DECISIONS.md` + `QUALITY_LEDGER.md` primeiro.
Não reler o documento original do Plano Master Plus a cada retomada —
`MASTER_PLAN.md` já é a versão condensada suficiente.
