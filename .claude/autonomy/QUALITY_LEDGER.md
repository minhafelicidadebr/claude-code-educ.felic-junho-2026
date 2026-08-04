# QUALITY_LEDGER — baseline técnico

> Auditoria ampla feita **uma única vez** no início da execução do Plano Master Plus.
> Não repetir integralmente depois — só reabrir domínios tocados por cada mudança
> (regra §5.2 do plano). Anéis de verificação subsequentes (0-3) descritos no plano
> original, seção 5.3.

## Baseline — 2026-07-25, branch `feat/mvp-saas-masterplus`, HEAD `fbfcfa8`

| Comando | Resultado |
|---|---|
| `git status --short` | limpo |
| `bun install --frozen-lockfile` | ok (+1 pacote, `jspdf@4.2.1`) |
| `bun run typecheck` | ✅ `tsc --build --force` sem erros |
| `bun run test` | ✅ 19 arquivos / 219 testes passando |
| `bun run build` | ✅ build de produção completo, PWA gerado. Chunk principal `index-*.js` 282.24 KB (gzip 88.06 KB). Chunk `lucide-react-*.js` isolado em 704.23 KB (gzip 125.87 KB) — pendência conhecida de 14 arquivos com `import * as Lucide[Icons]` ainda não corrigidos (ver Onda 23/25 no histórico do repo). |
| `bun run check-any` | ✅ 278 = teto 278 (ratchet, não pode crescer) |
| `bun run check-rls` | ✅ 3 tabelas de tenant escopadas, `diagnostic_results` só titular, k-anon N≥5 presente (análise estática — RLS real contra banco é objeto da Onda 2/3 deste plano) |
| `bun run check-hex` | ✅ 154 < teto 170 |
| `bun run coverage` | não rodado no baseline (rodar no Anel 3, fim de onda crítica) — piso conhecido: 11% linhas em `src/hooks`+`src/lib` |

## Contexto herdado (sessão anterior, mesmo repo)

Antes desta execução, o repo já passou por 25 "Ondas" numeradas em `git log`
(numeração de commit histórica do projeto — **não confundir** com as "Ondas" deste
Plano Master Plus, que são um plano diferente e mais amplo). Principais fundações já
existentes que este plano deve **reusar, não recriar**:
- 5 skills de guardrail em `.claude/skills/` (`surgical-implementation-guard`,
  `supabase-rls-security-definer-auditor`, `nr1-copsoq-defensibility-guard`,
  `ai-governance-edge-wrapper`, `ux-ix-premium-accessibility-guard`).
- Gates estáticos de CI já maduros: `check-any` (ratchet), `check-hex` (ratchet),
  `check-rls` (estático), `check-env` (sem `SERVICE_ROLE` no bundle).
- Funil de aquisição instrumentado (`/admin/analytics`), `EmptyState` reutilizável,
  guarda de crise de IA testada (`ai-guard.ts`), bundle da landing otimizado.
- `docs/product/testimonials-provenance.md` — registro de proveniência de claims
  (relevante para a Frente A da Onda 1 deste plano — já existe um precedente de
  Claim Registry parcial, mas focado só em testemunhos; este plano pede um registry
  mais amplo cobrindo landing/pricing/NR-1/COPSOQ/IA).

## Quando reabrir este ledger

Só ao final de cada onda crítica (Anel 3) ou antes de merge para `main`. Não a cada
commit.
