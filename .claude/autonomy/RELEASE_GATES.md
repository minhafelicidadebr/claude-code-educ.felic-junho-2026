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
**Status: NÃO INICIADO**

- [ ] Configuração de ambientes tipada + guard `assert-non-production`
- [ ] Staging usa projeto Supabase distinto de produção (**depende de ação externa do founder**)
- [ ] Seed sintético idempotente ("Colégio Aurora") sem dado real
- [ ] Workflow de deploy staging funcional (build+artifact; host é variável externa)
- [ ] Fluxos críticos (login, setup, dashboard) rodam em staging

## R2 — Piloto pago operacional
**Status: NÃO INICIADO** (pré-condição: R1 + Onda 3 + Onda 4)

- [ ] Testes cross-tenant reais verdes (integração contra Supabase local/staging)
- [ ] RPCs críticas (`get_subscription_summary`, `check_feature_access`, etc.) autorizam pelo caller
- [ ] `purchase_intents` não aceita escrita pública irrestrita
- [ ] LGPD operacional mínima (exportação, exclusão, trilha de titular, incidente)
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
