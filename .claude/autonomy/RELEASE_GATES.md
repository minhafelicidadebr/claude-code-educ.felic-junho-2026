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

## R2 — Piloto pago operacional
**Status: NÃO INICIADO** (pré-condição: R1 + Onda 3 + Onda 4)

- [ ] Testes cross-tenant reais verdes (integração contra Supabase local/staging)
- [x] RPCs críticas (`get_subscription_summary`, `check_feature_access`) — fix PREPARED, ver acima
- [x] `purchase_intents` não aceita mais escrita pública irrestrita
- [x] LGPD operacional mínima — auditada e parcialmente corrigida, gaps documentados (ver Onda 3 acima)
- [ ] Jornada canônica de onboarding testada em staging (E2E)
- [ ] SetupEscola real (CSV dry-run, idempotente, auditável)
- [ ] Launchpad institucional com progresso real
- [ ] Modo piloto (feature set congelado por contrato, seats, datas, owner, suporte)

## R3 — SaaS produção limitada
**Status: NÃO INICIADO** (pré-condição: R2 + Onda 5 + Onda 6)

- [ ] Catálogo de planos único, server-side
- [ ] Seats comprados = seats provisionados
- [ ] State machine de assinatura implementada e testada
- [ ] Ledger de eventos de pagamento (idempotente, replay-safe)
- [ ] Entitlements server-side nas operações críticas (não só `FeatureGate` de UX)
- [ ] Quotas/metering testados
- [ ] Cancelamento, reativação, reconciliação testados
- [ ] Observabilidade mínima (logs correlacionáveis, health/readiness, alertas)
- [ ] Backup/restore testado, runbooks disponíveis
- [ ] E2E de billing em staging/sandbox verde

**Checkout self-service só liga após TODOS os itens de R3 relacionados a billing.**

## R4 — SaaS premium self-service
**Status: NÃO INICIADO**

- [ ] Mission Control institucional
- [ ] Evidence-to-Action Loop unificado
- [ ] IA governada (custo/tenant, logging, fallback determinístico)
- [ ] Relatório de impacto defensável (distingue dado/interpretação/recomendação)
- [ ] Acessibilidade AA nas jornadas críticas
- [ ] Aquisição→ativação→renovação→offboarding automatizados
