# STATE — estado de continuidade

> Máximo 120 linhas. Ler isto + `DECISIONS.md` + `QUALITY_LEDGER.md` no início de
> qualquer nova sessão — não refazer diagnóstico geral.

## Posição atual

- **Branch**: `feat/mvp-saas-masterplus`
- **Último commit**: `fb96db1` — "feat(claims): Onda 1 Frente A — Claim Registry + correção de 15 violações"
- **Onda**: 1 (MVP comercial defensável, release-alvo R0)
- **Subfase**: Frente B (ProductModeProvider) — iniciando

## Tarefas concluídas

- [x] Onda 0 completa e commitada (`ded1be1`) — branch, `.claude/autonomy/`, baseline
- [x] Onda 1 Frente A completa e commitada (`fb96db1`):
  - `src/lib/claims/claimRegistry.ts` + `claimRegistry.test.ts` (8 testes)
  - `scripts/check-claims.ts` (`bun run check-claims`, wired no CI job Typecheck)
  - `docs/product/claim-registry.md`
  - 15 violações reais corrigidas (landing/pricing/contratar) — ver DECISIONS.md
    DEC-001/002/003 para as decisões materiais (registry central, não renomear
    `surveyId copsoq-iii`, heurística de negação do scanner)
  - Achado factual: copy citava "COPSOQ III (NRCWE Dinamarca)" mas o item bank
    implementado é COPSOQ II (Rodrigues 2020) — corrigido em 5 locais

## Próxima tarefa exata

1. Frente B: criar `ProductModeProvider` (demo | pilot | production) —
   provider centralizado, badge discreto em demo, bloqueio de ações
   destrutivas/cobrança em demo, rotulagem de dados simulados.
2. Frente C: CTAs de captação assistida + `VITE_PUBLIC_SELF_SERVICE_CHECKOUT=false`.
3. Frente D: validar/documentar os 2 pacotes comercializáveis contra runtime real.
4. Gates finais da Onda 1 (Anel 3) + relatório de onda + marcar R0 em RELEASE_GATES.md.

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
