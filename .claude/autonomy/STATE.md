# STATE — estado de continuidade

> Máximo 120 linhas. Ler isto + `DECISIONS.md` + `QUALITY_LEDGER.md` no início de
> qualquer nova sessão — não refazer diagnóstico geral.

## Posição atual

- **Branch**: `feat/mvp-saas-masterplus`
- **Onda**: 4 **COMPLETA** — R2-PREPARED (nenhum PROVEN — ver
  `EXTERNAL_ACTIONS.md` "Passos exatos — R2-PREPARED → R2-PROVEN")
- **Subfase**: encerrada. Próxima: Onda 5 — só se gates locais verdes e
  nenhum P0 sem contenção, ambos verdadeiros agora

## Tarefas concluídas — Onda 4

- [x] Máquina de estado de onboarding server-side, tenant-scoped, idempotente
  e auditável (`onboarding_state`/`onboarding_events`,
  `advance_onboarding_step`/`get_onboarding_progress` — migration `20260725150000`)
- [x] Pipeline real de importação CSV — edge function `import-members-csv`,
  dry-run/commit, idempotência por `UNIQUE(school_id,correlation_id,mode)`
  + re-checagem de `profiles` vivo (retry seguro mesmo após crash parcial),
  lógica pura extraída e testada (`csv-import-validation.ts`, 14 testes)
- [x] `SetupEscola.tsx` reescrito ponta-a-ponta: escola → turma → convites
  (via `bulk_create_invites`) → importação real, sem `catch{}` vazio nem
  "Concluir Setup" decorativo
- [x] Launchpad institucional (`/setup/lancamento`) — reflete
  `get_onboarding_progress` real, mapa de next_action testado
  (`next-action-copy.ts`, 4 testes)
- [x] **P1 corrigido**: convite podia escalar papel pra `admin_rede` vindo
  de um `gestor_escolar` — policy de `invite_tokens` + `bulk_create_invites`
  agora recusam
- [x] **P1 corrigido (achado no caminho, não no escopo original)**:
  `class_teams`/`class_team_members` tinham policy `FOR ALL` role-only sem
  escopo de `school_id` — qualquer gestor podia escrever turma de outra
  escola via API direta (DEC-009, migration `20260725170000`)
- [x] **Bug funcional corrigido (achado no caminho)**: passo "temporada" do
  wizard nunca funcionou pra um gestor real — `seasons` é tabela
  global/admin-only por RLS, sempre barrado em silêncio; wizard agora cria
  a primeira turma em vez disso (DEC-008)
- [x] Proteção de menores — faixa etária opcional no `ConsentStep` (nunca
  data de nascimento), `REVIEW_REQUIRED` sinalizado via `audit_log` sem
  inventar regra jurídica (DEC-010, `isMinorAgeBand`, 4 testes)
- [x] Gates finais: typecheck ✓ 276 testes ✓ check-any 277=277 ✓ check-rls ✓
  check-hex 154 ✓ check-claims 0/17 ✓ check-migration-parity 81 ✓

## Achados laterais, registrados, não corrigidos (fora de escopo desta onda)

- `subscriptions.plan` update client-side morto em `SetupEscola.tsx`
  (código antigo, já RLS-blocked, removido nesta onda junto com o
  `pending_plan_upgrade` órfão em `Auth.tsx` — não era mais alcançável)
- CSV-importados recebem senha aleatória sem nenhum envio de credencial
  (correto para esta onda — "não enviar e-mails reais" — mas significa que
  a conta só fica utilizável via fluxo de "esqueci minha senha" pelo
  e-mail importado; não construído nem testado aqui)
- Deep-link direto pro passo 3/4 do wizard a partir do Launchpad não existe
  — o CTA "convidar ou importar" sempre reabre o wizard do passo 2

## Ressalvas herdadas (ainda não fechadas)

- R0: "dados mockados claramente rotulados" — só fecha com staging real.
- R1: staging real depende do founder criar o projeto Supabase (`EXTERNAL_ACTIONS.md` #1-3).
- Onda 3: migration de segurança e suíte adversarial nunca rodaram contra Postgres real.
- `surveyId` interno `copsoq-iii` continua dívida de compatibilidade (DEC-006).
- 5 gaps de LGPD documentados em `docs/security/lgpd-operational-audit.md` (Onda 3).

## Próxima tarefa exata (Onda 5)

Ver `MASTER_PLAN.md` para o escopo formal da Onda 5 (billing/state machine
de assinatura) — não iniciar sem reler o plano original e sem autorização
explícita do founder para essa frente específica, já que mexe em
pagamento/seats.

## Testes já executados

Ver seção "Tarefas concluídas" acima e `QUALITY_LEDGER.md` (addendum Onda 4).

## Bloqueios externos

Nenhum bloqueou trabalho local. Matriz completa em `EXTERNAL_ACTIONS.md` (8
itens conhecidos + 3 seções de "passos exatos" pra sair de PREPARED→PROVEN,
incluindo a nova R2-PREPARED→R2-PROVEN desta onda).

## Riscos em aberto

1. As 3 migrations da Onda 4 e a edge function `import-members-csv` nunca
   rodaram contra Postgres real — todo o raciocínio de correção é análise
   estática + 276 testes de lógica pura, não prova empírica contra RLS de
   verdade. Prioridade #1 assim que staging existir.
2. Os 2 gaps cross-tenant fechados nesta onda (invite role, class_teams)
   não foram achados por auditoria dedicada — foram descobertos ao religar
   UI a dados reais. Não há garantia de que não existam outros gaps do
   mesmo padrão (policy `FOR ALL` role-only sem escopo de tenant) em
   tabelas ainda não tocadas por este plano.
3. Riscos herdados da Onda 3 (ver acima) continuam abertos.

## Regra de retomada

Nova sessão: ler este arquivo + `DECISIONS.md` + `QUALITY_LEDGER.md` primeiro.
Não reler o documento original do Plano Master Plus a cada retomada —
`MASTER_PLAN.md` já é a versão condensada suficiente.
