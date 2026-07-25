# STATE — estado de continuidade

> Máximo 120 linhas. Ler isto + `DECISIONS.md` + `QUALITY_LEDGER.md` no início de
> qualquer nova sessão — não refazer diagnóstico geral.

## Posição atual

- **Branch**: `feat/mvp-saas-masterplus`
- **Último commit**: (Onda 0 ainda não commitada — ver "Próxima tarefa exata")
- **Onda**: 0 (espinha de execução) → concluindo, entrando na Onda 1
- **Subfase**: Onda 1, Frente A (Claim Registry)

## Tarefas concluídas

- [x] Confirmado repo/remote/branch/HEAD/working tree (Onda 0 §7.1.1)
- [x] Branch `feat/mvp-saas-masterplus` criada a partir de `main` (`fbfcfa8`)
- [x] `bun install --frozen-lockfile` + baseline completo rodado e salvo em `QUALITY_LEDGER.md`
- [x] 6 arquivos de `.claude/autonomy/` criados (`MASTER_PLAN.md`, `STATE.md`,
      `DECISIONS.md`, `EXTERNAL_ACTIONS.md`, `QUALITY_LEDGER.md`, `RELEASE_GATES.md`)
- [x] Matriz de dependências externas mapeada preventivamente (`EXTERNAL_ACTIONS.md`)
- [x] `RELEASE_GATES.md` inicializado com checklist de R0-R4

## Próxima tarefa exata

1. Commitar a Onda 0 (arquivos de `.claude/autonomy/`).
2. Iniciar Onda 1 Frente A: criar `src/lib/claims/claimRegistry.ts` +
   `claimRegistry.test.ts` + `docs/product/claim-registry.md`.
3. Auditar landing/pricing/contratar/NR-1/COPSOQ/testemunhos por claims proibidos
   conhecidos (lista no plano original §8.1) e migrar pro registry.
4. Seguir para Frente B (`ProductModeProvider`: demo/pilot/production).
5. Seguir para Frente C (CTAs seguros + `VITE_PUBLIC_SELF_SERVICE_CHECKOUT=false`).
6. Seguir para Frente D (2 pacotes comercializáveis — validar contra runtime real).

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
