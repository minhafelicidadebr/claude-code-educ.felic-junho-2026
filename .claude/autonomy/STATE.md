# STATE — estado de continuidade

> Máximo 120 linhas. Ler isto + `DECISIONS.md` + `QUALITY_LEDGER.md` no início de
> qualquer nova sessão — não refazer diagnóstico geral.

## Posição atual

- **Branch**: `feat/mvp-saas-masterplus`
- **Onda**: 3 **COMPLETA** — SECURITY-PREPARED + LGPD-PREPARED (nenhum PROVEN —
  ver `EXTERNAL_ACTIONS.md` para os passos exatos contra staging)
- **Subfase**: encerrada. Próxima: Onda 4 (onboarding institucional) — só se
  gates locais verdes e nenhum P0 sem contenção, ambos verdadeiros agora

## Tarefas concluídas

- [x] Ondas 0-2 completas — R0 PASS COM RESSALVAS, R1-PREPARED
- [x] **P0 corrigido**: `get_subscription_summary`/`check_feature_access`
  vazavam assinatura de qualquer escola pra qualquer authenticated (RPC
  `SECURITY DEFINER` sem validar posse do `school_id`). Fix reusa
  `is_admin() OR school_id = get_user_school_id()`, padrão já testado no
  repo. **Bug de nulidade encontrado e corrigido na própria revisão**:
  PL/pgSQL trata `IF NULL` como falso (diferente de RLS `USING`, onde NULL
  nega a linha) — usuário sem escola quase passava pelo guard por acidente;
  corrigido com `IS NOT NULL AND ...` explícito. DEC-007.
- [x] `purchase_intents`: policy de INSERT público removida — confirmado
  que o fluxo real (edge function `service_role`) nunca dependeu dela, e
  campos sensíveis (`amount_brl`, `external_reference`) já eram
  server-computed, nunca vindos do payload do cliente.
- [x] Suíte executável dos 9 cenários adversariais pedidos —
  `scripts/security-tests/cross-tenant-adversarial.ts` (`bun run
  security-test:cross-tenant`) — cria/limpa 2 tenants sintéticos + usuários
  reais, `typecheck` limpo. **Não executada** (sem staging).
- [x] Auditoria LGPD dos 10 fluxos — `docs/security/lgpd-operational-audit.md`.
  2 achados corrigidos em `Privacidade.tsx` (botão "excluir conta" era
  **100% falso**, só um toast, zero escrita no banco; export duplicava o
  fluxo real sem audit trail) — ambos agora roteiam para `/meus-dados`
  (fluxo formal já auditado como seguro). 5 gaps confirmados e documentados,
  não corrigidos (exigem mapear dependências ou decisão de produto/jurídica):
  exclusão/anonimização sem processador, revogação de consentimento sem UI,
  retenção sem automação, dados de menores sem age-gating, offboarding de
  tenant inexistente.
- [x] Confirmado (não é achado novo): acesso de gestor a `diagnostic_results`
  individual já foi fechado numa onda anterior do próprio repo
  (`20260710120000`, antes deste Plano Master Plus) — só `admin_rede` vê
  linha individual hoje.
- [x] DEC-005/006/007 em DECISIONS.md; `EXTERNAL_ACTIONS.md` com os passos
  exatos SECURITY-PREPARED→PROVEN e R1-PREPARED→PROVEN.
- [x] Gates finais (Anel 3): typecheck ✓ 254 testes ✓ coverage 11.61%≥11% ✓
  build ✓ check-any 278=278 ✓ check-rls ✓ check-hex ✓ check-claims 0/17 ✓
  check-migration-parity 78 ✓

## Achado lateral, registrado, não corrigido (é Onda 5)

`activate_subscription_from_mp` usa seats HARDCODED por plano em vez da
quantidade comprada em `Contratar.tsx` — gap que o plano já previa
(§12.3). Não tocado — fora de escopo desta onda (billing).

## Ressalva de R0 (herdada, ainda não fechada)

"Dados mockados claramente rotulados" — só fecha quando staging existir
de fato (R1-PROVEN) e a UI mostrar dado sintético identificável.

## Próxima tarefa exata (Onda 4 — onboarding institucional, release-alvo R2)

1. Jornada canônica de onboarding (proposta→tenant→admin→ativação→...).
2. `SetupEscola.tsx` — hoje só mostra prévia de CSV; implementar
   dry-run/validação/importação idempotente de verdade.
3. Launchpad institucional com progresso real (eventos do banco, não checklist decorativo).

## Testes já executados

Ver seção "Tarefas concluídas" acima e `QUALITY_LEDGER.md` (addendum Onda 3).

## Bloqueios externos

Nenhum bloqueou trabalho local. Matriz completa em `EXTERNAL_ACTIONS.md` (8
itens conhecidos + 2 seções de "passos exatos" pra sair de PREPARED→PROVEN).

## Riscos em aberto

1. Migration de segurança da Onda 3 (`20260725120000`) e a suíte adversarial
   estão prontas mas **nunca rodaram contra Postgres real** — todo o
   raciocínio de correção é análise estática + leitura de código, não prova
   empírica. Prioridade #1 assim que staging existir.
2. `surveyId` interno `copsoq-iii` continua como dívida de compatibilidade
   formal (DEC-006) — alias canônico fica para onda futura.
3. 5 gaps de LGPD documentados em `docs/security/lgpd-operational-audit.md`
   não são bloqueio pra Onda 4, mas são risco real de conformidade se o
   founder já estiver operando com usuários reais em paralelo a esta execução.

## Regra de retomada

Nova sessão: ler este arquivo + `DECISIONS.md` + `QUALITY_LEDGER.md` primeiro.
Não reler o documento original do Plano Master Plus a cada retomada —
`MASTER_PLAN.md` já é a versão condensada suficiente.
