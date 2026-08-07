# CLAUDE.md — Game da Felicidade · NR-1 (claude-code-educ.felic-junho-2026)

Registro de setup para `/run` e `/verify` não redescobrirem o ambiente a cada sessão.
Projeto Vite + React + TypeScript + shadcn-ui + Tailwind + Supabase, sincronizado com **Lovable**.

## Package manager: **bun** (não misturar)

O CI (`.github/workflows/ci.yml`) usa `oven-sh/setup-bun` + `bun install --frozen-lockfile`.
Os scripts em `package.json` chamam `bun run`. **Use `bun` para tudo.**
Não rodar `npm install` / `yarn` / `pnpm` — geraria lockfile divergente.

> `bun.lock` é o único lockfile do repo (ativo — o CI faz hash dele). Os órfãos `bun.lockb`
> (binário legado) e `package-lock.json` (npm) foram removidos na Onda 6 (PR #12) e agora
> estão no `.gitignore` — não devem voltar.

Node: `.nvmrc` = 20 (ambiente local atual usa 24 — o bun tolera, mas o alvo declarado é 20).

## Instalar

```sh
bun install --frozen-lockfile   # reproduz o lockfile ativo (bun.lock)
cp .env.example .env            # preencher só chaves públicas VITE_* (ver .env.example)
```

Chaves privadas (SERVICE_ROLE, OPENAI, GEMINI, MP, STRIPE) **nunca** no `.env`/frontend —
só em Lovable Secrets / `Deno.env` das edge functions.

## Rodar (dev)

```sh
bun run dev        # Vite em http://localhost:8080  (PORT=xxxx para alternar)
```

Para preview automatizado: `preview_start` com o nome **`felic-dev`** (ver `.claude/launch.json`).
NÃO usar `vita-dev`/`vitalos-dev` — esses lançam projetos irmãos diferentes.

## Testar / verificar

```sh
bun run typecheck   # tsc --build --force  ── GATE obrigatório do CI
bun run test        # Vitest (hooks/lib puros)
bun run coverage    # Vitest + cobertura (piso em vitest.config.ts) ── GATE do CI
bun run lint        # ESLint — informativo (há ~337 erros legados de no-explicit-any); não piorar
bun run e2e         # Playwright — 8 fluxos; a maioria exige E2E_ALLOW_WRITES=true +
                    # E2E_EMAIL/E2E_PASSWORD contra STAGING (nunca produção)
bun run check-env   # valida env obrigatória e ausência de service_role no bundle do cliente
```

## Buildar

```sh
bun run build       # prebuild+postbuild rodam scripts/check-env.ts (bun) automaticamente → dist/
bun run preview     # servir o build
```

## Quality gate do CI

`typecheck` + `test` + `build` bloqueiam merge. `lint` é informativo. `e2e` só em PR com label `e2e`.
Referência completa: `docs/engineering/environments.md`, `docs/security/environment-policy.md`.

## Regras de trabalho

> Handoff completo (fase atual, o que foi feito, próximos passos,
> armadilhas já mapeadas): leia `HANDOFF.md` na raiz do repo antes de
> qualquer coisa. `.claude/autonomy/STATE.md` é o ponteiro curto de
> continuidade pra sessões já familiarizadas.

- **Nunca push/merge direto na `main` sem confirmação explícita do
  founder, a cada vez.** Trabalho novo entra em branch (`chore/*`/
  `feat/*`/`fix/*`).
- Não alterar `package.json`, rotas, migrations ou edge functions sem justificar.
- Não tocar em `.env`, secrets ou dados de produção; não rodar seed/migration destrutiva.
- Migrations são forward-only e imutáveis (nova migration com timestamp maior; nunca editar aplicada).

## Skills de projeto (`.claude/skills/`)

| Skill | Quando |
|-------|--------|
| `surgical-implementation-guard` | qualquer edição de código — diffs mínimos, plano+validação |
| `supabase-rls-security-definer-auditor` | migrations, policies, RPC, SECURITY DEFINER, leak cross-tenant |
| `nr1-copsoq-defensibility-guard` | diagnósticos, claims, k-anon N<5, LGPD, copy com números |
| `ai-governance-edge-wrapper` | edge functions de IA — cumprir `docs/ai/ai-governance-contract.md` |
| `ux-ix-premium-accessibility-guard` | telas, copy, empty states, acessibilidade WCAG AA, tom |

## Mapa rápido do repo

- `src/pages/*` — 40+ telas (rotas em `src/App.tsx`). `src/components`, `src/hooks`, `src/lib`, `src/integrations`.
- `supabase/migrations/*` — 70 migrations (forward-only). `supabase/functions/*` — 22 edge functions (várias de IA).
- `docs/{ai,architecture,engineering,product,rag,security}` — contratos e RAG (fonte da verdade dos prompts).
- `e2e/` Playwright, `scripts/` (check-env, seed-aurora), `openapi/` contrato da api-v1.
