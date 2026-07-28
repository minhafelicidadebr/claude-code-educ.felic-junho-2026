# STATE — estado de continuidade

> Máximo 120 linhas. Ler isto + `DECISIONS.md` + `QUALITY_LEDGER.md` no início de
> qualquer nova sessão — não refazer diagnóstico geral.

## Posição atual

- **Branch**: `feat/mvp-saas-masterplus`
- **Onda**: 7 completa; **Onda 8 em PREPARAÇÃO** (não execução — cohort
  fundadora continua decisão comercial do founder, ninguém foi
  selecionado). Autorizada via cláusula de auto-continuação do próprio
  brief da Onda 7 ("prossiga automaticamente para a preparação da Onda
  8" — condições confirmadas satisfeitas), confirmado pelo founder.
- **Release indicator**: **GREEN** (`bun run check-release-gate`)
- **Próxima**: aguardando o founder decidir cohort real (fora do meu
  escopo) ou autorizar Onda 8 completa / outra frente

## Comando canônico de verificação (regra permanente, desde Onda 6)

`bun run typecheck` — **nunca** `tsc --noEmit` solto. Ver DEC-015.

## Tarefas concluídas — Onda 7

- [x] **7B Mission Control** — `LancamentoEscola.tsx` evoluído: seats
  reais, temporada ativa, ações abertas/atrasadas, riscos/pendências
  (só aparece quando há algo real). **Bug real corrigido**:
  `subscriptions.seats_used` nunca era escrito (sempre 0) —
  `AdminBilling.tsx` mostrava "0 usados" desde sempre; ambas as telas
  agora usam `get_school_seat_usage` (`useSeatUsage` hook novo,
  compartilhado). `get_subscription_summary` ganha
  `cancel_at_period_end` no retorno (existia, nunca era exposto).
- [x] **7C Evidence-to-Action** — reusa `nr1_action_plans`/
  `nr1_action_evidences` (já tenant-scoped desde antes deste plano),
  não duplica domínio. Trigger bloqueia concluir sem evidência; trigger
  grava histórico automático em `nr1_action_transitions`. Estados
  `blocked`/`cancelled` aditivos (DEC-016 explica por que trigger em
  vez de RPC-com-origin-fixo como na Onda 5 — aqui não há vetor de
  escalação de privilégio a fechar).
- [x] **7F/7G** — labels/htmlFor, `<h1>`, indicador de passo semântico
  (`aria-current`, `sr-only` em vez de `hidden`), botão ícone-só com
  `aria-label`, `prefers-reduced-motion` respeitado (4 arquivos) —
  reusa `useReducedMotion`/`safeTransition` já existente, não cria padrão novo.
- [x] **7A/7D/7H/7L verificados sem mudança**: navegação por perfil já
  existe; motor de recomendação NR-1 já é determinístico-primeiro por
  desenho; dashboards/modos já cobertos por infra anterior.
- [x] **7K** — `docs/product/glossario-canonico.md`.
- [x] `scripts/security-tests/action-plan-adversarial.ts` — 6 cenários,
  escrito/typecheck limpo, não executado.
- [x] Gates finais: `bun run check-release-gate` GREEN, 363 testes
  (+14 desta onda), check-any 277=277, 88 migrations.

## Onda 8 — preparação (2026-07-27, sem código, só docs)

- [x] Gate de GA formal em `RELEASE_GATES.md` (10 critérios, nenhum
  satisfeito ainda — todos exigem PROVEN real, não PREPARED)
- [x] `docs/product/mvp-metrics.md` — reorganiza métricas já existentes
  (Onda 6/7) pela pergunta do founder, não da engenharia; 1 query nova
  sugerida (tempo até primeiro valor), nenhuma métrica nova instrumentada
- [x] `docs/product/founding-cohort-template.md` — estrutura de
  registro (documento, não tabela — é artefato de planejamento
  comercial); zero instituição real listada
- [x] `EXTERNAL_ACTIONS.md` #8 atualizado: preparo local pronto, escolha
  real continua do founder

## Achado de processo desta onda

Preview embutido não conseguiu anexar a este repositório (erro de
`cwd`) — mesma limitação já registrada na Onda 4. Responsividade/
acessibilidade das rotas prioritárias foram corrigidas por revisão de
código (achados reais, listados acima), **nunca verificadas
visualmente**. Ver `EXTERNAL_ACTIONS.md` "Passos exatos — PREPARED →
PROVEN da Onda 7" para o que fazer quando houver acesso a browser real.

## Achados laterais, registrados, não corrigidos (fora de escopo desta onda)

- `plan_features` continua sem nenhuma linha pro plano `enterprise`
  (achado na Onda 6, ainda não é decisão comercial do founder).
- Trial de plano pago segue contido atrás de
  `VITE_PUBLIC_PAID_PLAN_TRIAL=false` (Onda 6).
- `check_ai_rate_limit` continua com CASE hardcoded próprio, fora do
  catálogo único (não é billing central, não tocado).
- Acessibilidade AA foi verificada só nas 3 rotas prioritárias
  (Mission Control, SetupEscola, AdminBilling) — resto do app não auditado.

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

## Regra de retomada

Nova sessão: ler este arquivo + `DECISIONS.md` + `QUALITY_LEDGER.md`.
Não reler o documento original do Plano Master Plus — `MASTER_PLAN.md`
é a versão condensada suficiente. Docs operacionais em `docs/operations/`.
