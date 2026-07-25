# STATE — estado de continuidade

> Máximo 120 linhas. Ler isto + `DECISIONS.md` + `QUALITY_LEDGER.md` no início de
> qualquer nova sessão — não refazer diagnóstico geral.

## Posição atual

- **Branch**: `feat/mvp-saas-masterplus`
- **Último commit**: `b58b5ad` — "docs(commercial): Onda 1 Frente D — 2 pacotes comercializáveis grounded no runtime"
- **Onda**: 1 **COMPLETA** — R0 = PASS COM RESSALVAS (ver RELEASE_GATES.md)
- **Subfase**: encerrada. Próxima: Onda 2 (staging real, dados sintéticos, release-alvo R1)

## Tarefas concluídas

- [x] Onda 0 completa (`ded1be1`) — branch, `.claude/autonomy/`, baseline
- [x] Onda 1 Frente A (`fb96db1`) — Claim Registry, `check-claims` no CI,
      15 violações corrigidas (incl. achado factual COPSOQ III→II)
- [x] Onda 1 Frente B (`363dc06`) — `ProductModeContext` (demo/pilot/production),
      badge, `assertActionAllowed` guard
- [x] Onda 1 Frente C (`77a3fa3`) — checkout self-service atrás de
      `VITE_PUBLIC_SELF_SERVICE_CHECKOUT` (default false), fallback WhatsApp em
      `Contratar.tsx`, CTA da landing corrigido
- [x] Onda 1 Frente D (`b58b5ad`) — `docs/product/commercial-packages.md`,
      2 pacotes grounded no runtime real, zero GAP
- [x] Gates finais (Anel 3): typecheck ✓ coverage 11.48%≥11% ✓ build ✓
      check-any 278=278 ✓ check-rls ✓ check-hex ✓ check-claims 0/17 ✓

## Ressalva única de R0 (não bloqueia, registrada)

"Dados mockados claramente rotulados" — infraestrutura pronta (badge +
`useProductMode`), mas não há dado sintético concreto pra rotular ainda.
Resolve naturalmente quando a Onda 2 criar o tenant "Colégio Aurora".

## Próxima tarefa exata (Onda 2 — staging real, release-alvo R1)

1. Config de ambientes tipada (`VITE_SUPABASE_URL`/`PROJECT_ID` validados).
2. `scripts/assert-non-production.ts` — guard antes de seed/E2E-escrita/reset.
3. Seed idempotente do tenant sintético "Colégio Aurora" (zero dado real).
4. Script de paridade de migrations + smoke test de health check.
5. Workflow `deploy-staging.yml` funcional a nível build+artifact (host fica
   como variável externa — ver `EXTERNAL_ACTIONS.md` #1/#2/#3).
6. Tudo isso é preparo LOCAL, sem depender do projeto Supabase de staging
   existir ainda — só a validação final (§9.3 do plano) depende da ação
   externa do founder.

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
