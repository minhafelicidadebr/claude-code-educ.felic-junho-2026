# STATE — estado de continuidade

> Máximo 120 linhas. Ler isto + `DECISIONS.md` + `QUALITY_LEDGER.md` no início de
> qualquer nova sessão — não refazer diagnóstico geral.

## Posição atual

- **Branch**: `feat/mvp-saas-masterplus`
- **Onda**: 2 **COMPLETA** — R1 = **R1-PREPARED** (não PROVEN — ver `EXTERNAL_ACTIONS.md`
  para os passos exatos que faltam, todos dependentes do founder)
- **Subfase**: encerrada. Próxima: itens da Onda 3 independentes de staging real

## Tarefas concluídas

- [x] Onda 0 (`ded1be1`) e Onda 1 completas (Frentes A-D, `fb96db1`..`b58b5ad`) —
  R0 = PASS COM RESSALVAS
- [x] Testes de regressão do checkout (leftover pedido antes de fechar Onda 2):
  `src/lib/contratar-checkout.ts` (lógica extraída, testável) + 4 testes
  provando os dois comportamentos (flag off → WhatsApp, sem tocar MP; flag
  on → shape do checkout preservado)
- [x] `scripts/lib/assert-non-production.ts` — guard fail-closed com 3 sinais
  independentes (project ref, allowlist explícita, modo de produto) + 10 testes
- [x] Guard conectado por composição em `scripts/seed-aurora/00-guard.ts` e
  `e2e/support/env.ts` (E2E_ALLOW_WRITES agora exige TAMBÉM o guard passar,
  não só a flag auto-declarada) — 23 testes pré-existentes do seed continuam
  passando, nada quebrado
- [x] `scripts/check-migration-parity.ts` (novo gate no CI) — 77 migrations,
  convenção íntegra, read-only, sem depender de DB live
- [x] `docs/engineering/environments.md` estendido com runbook de
  execução/limpeza seletiva (`--wipe`, já existia)/rollback do seed
- [x] DEC-005 (arquitetura do guard) e DEC-006 (reforço de DEC-002 — copsoq-iii
  vira dívida de compatibilidade formal, plano de alias futuro) em DECISIONS.md
- [x] Gates finais (Anel 3): typecheck ✓ 254 testes ✓ coverage 11.61%≥11% ✓
  build ✓ check-any 278=278 ✓ check-rls ✓ check-hex ✓ check-claims 0/17 ✓
  check-migration-parity ✓

## Achado importante desta onda

Grande parte da infraestrutura de staging (seed "Colégio Aurora" completo e
idempotente, `deploy-staging.yml` esqueleto, `docs/engineering/environments.md`)
**já existia**, de um esforço anterior do próprio repo não relacionado a este
plano. O trabalho real foi fechar o gap que o founder apontou: os guards
existentes confiavam em UMA flag auto-declarada cada (`SEED_TARGET=staging`,
`E2E_ALLOW_WRITES=true`) sem checagem cruzada contra a URL/ref real — resolvido.

## Ressalva de R0 (herdada, ainda não fechada)

"Dados mockados claramente rotulados" — ainda pendente. Só fecha quando o
seed rodar de verdade contra staging (R1-PROVEN) e a UI mostrar esse dado
sintético identificável.

## Onda 3 — em andamento (iniciada, itens independentes de staging)

Auditoria via skill `supabase-rls-security-definer-auditor` das 4 RPCs
pedidas encontrou **P0 confirmado** (2 achados): `get_subscription_summary`
e `check_feature_access` são `SECURITY DEFINER`, `GRANT TO authenticated`,
sem validar que o caller pertence ao `p_school_id` recebido — qualquer
usuário autenticado de qualquer escola lia plano/seats/trial de qualquer
outra escola. `consume_invite_token` **já estava corrigido** por uma
hardening anterior do próprio repo (Onda 0 do histórico de commits).
`get_invite_for_intent` é aceitável (gated por token de 144 bits, não
sequencial). Detalhes completos e evidência em `DEC-007`.

**Fix escrito** (não aplicado — sem staging pra testar):
`supabase/migrations/20260725120000_masterplus_onda3_close_subscription_rpc_leak.sql`
— guard `is_admin() OR school_id = get_user_school_id()` reusando padrão já
testado no repo; bônus: removida policy de INSERT público redundante em
`purchase_intents`. `check-migration-parity` e `check-rls` confirmam a
migration é sintaticamente íntegra (78 migrations agora), mas isto é
**PREPARED, não PROVEN** — só validado contra banco real quando staging existir.

**Achado lateral, não corrigido nesta onda** (é Onda 5, billing):
`activate_subscription_from_mp` usa contagem de seats HARDCODED por plano
(`CASE plan WHEN 'starter' THEN 100...`) em vez da quantidade realmente
comprada em `Contratar.tsx` — exatamente o gap que o plano já previa em
"Onda 5 §12.3 Corrigir seat provisioning". Registrado, não implementado.

## Próxima tarefa exata

1. LGPD operacional mínima — inventariar o que já existe (`lgpd-export-data`
   citado no histórico do repo) vs. checklist do plano (exportação, correção,
   exclusão/anonimização, trilha de solicitação, incidente).
2. Se sobrar escopo: mais RPCs `SECURITY DEFINER` que aceitam id de tenant do
   payload sem validar (grep `SECURITY DEFINER` + `p_school_id\|p_org_id` nas
   migrations não cobertas ainda).

## Arquivos em foco

- `.claude/autonomy/*` (Onda 0, concluindo)
- `src/lib/claims/` (novo, Onda 1 Frente A)
- `src/pages/Landing.tsx`, `src/pages/Contratar.tsx`, `src/pages/NR1Compliance.tsx`,
  `src/pages/BemEstarTrabalho.tsx` (candidatos a claim de risco — a confirmar)

## Testes já executados

Baseline completo (Onda 0) — ver `QUALITY_LEDGER.md`. Todos verdes: typecheck, 219
testes, build, check-any (278=278), check-rls, check-hex.

## Bloqueios externos

Nenhum atingido ainda. Matriz preventiva em `EXTERNAL_ACTIONS.md` (8 itens
conhecidos, nenhum bloqueia a Onda 1).

## Riscos em aberto

1. O repo já tem um precedente parcial de "claim registry" (`docs/product/
   testimonials-provenance.md`, da Onda 20 do histórico do repo) — decidir se o
   novo Claim Registry absorve/referencia esse arquivo ou convive em paralelo,
   pra não duplicar fonte de verdade.
2. Superfícies de claim de maior risco (NR-1/COPSOQ) exigem cuidado redobrado —
   este repo já tem skill dedicada (`nr1-copsoq-defensibility-guard`) que deve ser
   consultada antes de reescrever qualquer copy dessas páginas.
3. Nenhuma migration, RLS ou billing tocados ainda nesta execução — quando a Onda 3
   e 5 chegarem, invocar `supabase-rls-security-definer-auditor` antes de editar.

## Regra de retomada

Nova sessão: ler este arquivo + `DECISIONS.md` + `QUALITY_LEDGER.md` primeiro.
Não reler o documento original do Plano Master Plus a cada retomada —
`MASTER_PLAN.md` já é a versão condensada suficiente.
