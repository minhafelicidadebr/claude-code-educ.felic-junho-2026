---
name: surgical-implementation-guard
description: >
  Enforce alterações cirúrgicas neste repositório (Vite+React+Supabase, Lovable-synced).
  Use SEMPRE que for editar, refatorar ou "corrigir" código: obriga leitura seletiva,
  plano curto antes de editar, diffs mínimos, validação após editar e resumo de riscos.
  Gatilhos: "implementar", "ajustar", "corrigir bug", "refatorar", "mudar tela/rota",
  "mexer no banco/edge function", "atualizar package.json".
---

# Surgical Implementation Guard

Objetivo: **mudança mínima defensável**. Este é um projeto grande (419+ arquivos TS/TSX,
40+ páginas, 22 edge functions, 70 migrations) sincronizado com **Lovable** — mudanças
amplas viram merge hell e quebram o espelho Lovable↔GitHub.

## Protocolo obrigatório (nesta ordem)

1. **Ler antes de escrever.** Abra só os arquivos que a tarefa toca. Não faça varredura
   ampla "por precaução". Se precisar de contexto, use Grep/Glob mirados, não leitura de pasta inteira.
2. **Plano curto (3–6 linhas)** antes de qualquer edição: o que muda, em quais arquivos,
   o que NÃO muda, e como validar. Se o plano tem >6 arquivos tocados, pare e questione o escopo.
3. **Diff mínimo.** Edite o menor trecho que resolve. Não reformate arquivos, não reordene
   imports, não "melhore de passagem" código vizinho, não troque aspas/estilo. Zero drive-by changes.
4. **Não misture concerns.** Uma tarefa = um propósito. Bugfix ≠ refactor ≠ estilo. Separe.
5. **Validar depois de editar** (ver seção abaixo). Nunca declare "pronto" sem rodar a checagem.
6. **Resumo de riscos** ao final: o que pode ter regredido, o que não foi testado, o que ficou pendente.

## Guard-rails específicos deste repo

- **Nunca `push` direto na `main`.** Trabalhe em branch (`feat/*`, `fix/*`, `chore/*`).
- **Package manager é `bun`** (ver CI `.github/workflows/ci.yml` + scripts `bun run`). NÃO rode
  `npm install`/`yarn`/`pnpm` — geraria lockfile conflitante (já há 3 lockfiles, ver CLAUDE.md).
- **Não alterar** `package.json`, rotas (`src/App.tsx`/`src/pages`), migrations
  (`supabase/migrations`) ou edge functions (`supabase/functions`) **sem justificar** o porquê no plano.
- **Nunca tocar** em `.env`, secrets, service-role keys ou dados de produção.
- **Migrations são imutáveis + forward-only.** Nunca edite uma migration já aplicada; crie uma nova
  com timestamp maior. Nunca rode migration destrutiva contra qualquer ambiente sem ordem explícita.
- **Sincronia Lovable.** `MASTER_PROMPT` de edge functions costuma estar "in sync" com `docs/rag/*`
  e `docs/ai/*` — se mudar um, aponte o outro no resumo.

## Validação (rodar o que for pertinente ao que mudou)

```sh
bun run typecheck   # SEMPRE que mexer em .ts/.tsx — é gate obrigatório no CI
bun run test        # se tocou hooks/lib/util com teste
bun run lint        # informativo (há ~337 erros legados de no-explicit-any); não piore o número
bun run build       # se mexeu em config de build, imports pesados ou edge de bundle
```

O quality-gate do CI = `typecheck` + `test` + `build`. Se sua mudança quebra qualquer um, não está pronta.

## Red flags — PARE e confirme com o usuário

- O "fix" exige tocar >6 arquivos ou uma migration nova.
- A mudança altera contrato de API (`supabase/functions/api-v1`, `openapi/`) ou schema.
- Precisaria rodar `npm/yarn/pnpm`, seed, ou qualquer comando contra Supabase remoto.
- Aparece necessidade de editar `.env`, adicionar secret, ou expor chave no bundle (prefixo `VITE_`).

## Entrega padrão de qualquer mudança

1. Plano (o que fiz / o que não toquei). 2. Diff. 3. Resultado da validação (colar saída real).
4. Riscos e não-testado. 5. Próximo passo sugerido.
