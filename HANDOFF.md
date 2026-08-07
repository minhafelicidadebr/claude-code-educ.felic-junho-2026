# HANDOFF — leia isto primeiro, nesta ordem

> Escrito em 2026-08-04 porque a conta/terminal atual está ficando sem
> créditos e o trabalho continua em outra conta. Se você é uma instância
> nova do Claude Code abrindo este repositório pela primeira vez: leia
> este arquivo inteiro antes de tocar em qualquer código. Ele te dá
> contexto suficiente pra não redescobrir nada do que já foi mapeado.

## 1. O que é este projeto

**Game da Felicidade** — SaaS educacional B2B (escolas), tema NR-1
(saúde psicossocial no trabalho/estudo), com gamificação. Stack: Vite +
React 19 + TypeScript strict + shadcn-ui + Tailwind + Supabase (Postgres
+ RLS + Edge Functions em Deno). Sincronizado com **Lovable** (front)
via GitHub. Package manager: **bun**, sempre — nunca `npm`/`yarn`/`pnpm`
(`bun.lock` é o único lockfile válido, o CI faz hash dele).

Leia `CLAUDE.md` (raiz) para comandos exatos de setup/dev/test/build —
não repito aqui o que já está lá e correto.

## 2. Onde o repositório está agora (verifique, não confie cegamente)

```bash
git branch --show-current   # deve ser "main"
git status --short          # deve estar limpo
git log -1 --oneline        # HEAD nesta escrita: 60a0f68
bun run check-release-gate  # deve imprimir "Release: GREEN (promovível)"
```

`main` está sincronizada com `origin/main` (branch de trabalho anterior,
`feat/mvp-saas-masterplus`, foi totalmente mergeada e já foi deletada
localmente e no remoto). **88 migrations**, **26 edge functions**, ~1130
testes (`bun test` + `vitest`). Se qualquer um dos comandos acima
divergir do que está escrito aqui, **confie no comando, não neste
documento** — código e histórico real são a fonte da verdade, isto é
só o mapa de como chegamos até aqui.

## 3. O que foi feito — "Plano Master Plus" (Ondas 0 a 8A)

Um plano de 8 ondas transformou o projeto num MVP SaaS defensável.
Cada onda tem relatório completo em `.claude/autonomy/DECISIONS.md` e
`.claude/autonomy/QUALITY_LEDGER.md` — **não releia o histórico
completo**, use a tabela abaixo só pra saber ONDE procurar se precisar
de detalhe:

| Onda | Tema | O que entrega | Arquivos-chave |
|---|---|---|---|
| 0 | Setup de segurança/autonomia | hardening inicial | `.claude/autonomy/*` |
| 1 | Fundação comercial | claim registry, product mode, checkout, pricing | `src/lib/claims/claimRegistry.ts` |
| 2 | Staging | guard multi-sinal fail-closed, parity check | `scripts/lib/assert-non-production.ts` |
| 3 | Segurança/LGPD | P0 cross-tenant fechado, auditoria de 10 fluxos | `docs/security/lgpd-operational-audit.md` |
| 4 | Onboarding | máquina de estado, CSV import idempotente, Launchpad | `src/pages/SetupEscola.tsx` |
| 5 | Billing | catálogo de planos, state machine, ledger de webhook, seats | `supabase/migrations/20260726*_masterplus_onda5_*` |
| 6 | Observabilidade | logging estruturado, release indicator, runbooks, CI gates | `scripts/lib/release-indicator.ts`, `.github/workflows/ci.yml` |
| 7 | UX Premium | Mission Control, Evidence-to-Action, a11y | `src/pages/LancamentoEscola.tsx` |
| 8/8A | Prep de lançamento + segurança de ambiente | gate de GA formal, guard de credenciais por classificação | `.claude/autonomy/RELEASE_GATES.md` (seção GA) |

**Todo esse trabalho foi feito numa branch (`feat/mvp-saas-masterplus`,
39 commits) e mergeado pra `main` nesta sessão via 7+1 PRs em cadeia**
(#32, #33, #35–#40 — a #34 foi fechada por acidente e recriada como
#40; #39 foi uma PR corretiva). Detalhe da mecânica de merge na seção 6.

## 4. A pergunta em aberto que motivou este handoff

O founder perguntou: **"já podemos promover os serviços do app de
forma completa?"** Resposta dada, e que continua válida: **não**.

O motivo, resumido — leia `.claude/autonomy/RELEASE_GATES.md` (seção
`## GA — Disponibilidade Geral`, linha ~321) pro texto completo e
sempre-atualizado:

- Release gate GREEN = código compila, testa e builda limpo. **Não
  significa que algo rodou contra ambiente real.**
- **Nada neste repo passou de PREPARED para PROVEN.** Zero staging
  Postgres existe, zero pagamento sandbox foi testado, zero verificação
  visual/dispositivo real da Onda 7 aconteceu (bug de `cwd` no preview
  bloqueou desde a Onda 4), zero cohort real passou pelo fluxo completo.
- `checkout self-service` está atrás de flag, deliberadamente, até
  todos os itens de billing do R3 serem provados.
- 5 gaps de LGPD documentados, nenhum fechado.

## 5. O bloqueador raiz — uma ação destrava quase tudo

Quase todo item "NÃO INICIADO" em `RELEASE_GATES.md` (R1 a R4, GA)
depende da mesma coisa: **o founder criar um projeto Supabase de
staging + os GitHub Environments (`staging`/`production`)**. É o item
#1 da tabela em `.claude/autonomy/EXTERNAL_ACTIONS.md` (linha ~11).

Enquanto isso não existe:
- `.env` local e `supabase/config.toml` apontam pra **produção**
  (classificado `PUBLIC_ONLY` — sem `service_role`, sem risco de dado
  real vazar via scripts destrutivos, mas ainda assim gambiarra de
  ambiente. Itens #11 e #12 de `EXTERNAL_ACTIONS.md`).
- Toda suíte adversarial (segurança, billing, RLS) está escrita e
  pronta, mas **nunca executou contra Postgres real**.
- `.github/workflows/billing-reconciliation.yml` existe mas sempre
  retorna `NOT_RUN` (secrets de staging ausentes por design).

`.claude/autonomy/EXTERNAL_ACTIONS.md` tem os **passos exatos**
("Passos exatos — X-PREPARED → X-PROVEN") pra cada onda, prontos pra
copiar/colar assim que staging existir. Não precisa reinventar.

## 6. Armadilhas técnicas já descobertas nesta sessão (não repita)

1. **`tsc --noEmit` não verifica nada neste repo.** O tsconfig raiz só
   tem `references`, sem `"files"`. Comando canônico: `bun run
   typecheck` (= `tsc --build --force`). Isso já causou 2 ondas de
   "typecheck verde" falso antes de ser descoberto (DEC-015 em
   `DECISIONS.md`).
2. **PRs empilhadas (stacked) no GitHub não reapontam a base
   sozinhas.** Se a PR N tem base = branch da PR N-1, e você apaga a
   branch da PR N-1 depois de mergeá-la SEM passar por "delete branch"
   no botão de merge do GitHub, a PR N fica travada na branch antiga —
   ou pior, fecha sozinha se a branch for apagada por fora. Nesta
   sessão isso quebrou a PR #33 (mergeou na branch errada) e fechou a
   #34 (precisou recriar como #40). **Lição**: ou apague a branch pelo
   botão "Delete branch" do GitHub logo após cada merge, ou reaponte a
   base de todas as PRs restantes pra `main` ANTES de mergear a
   primeira da cadeia.
3. **Conflito duplicado em `SetupEscola.tsx`**: o bug de typecheck
   (RPC retornando `Json` genérico tratado como tipado) foi corrigido
   de forma independente em duas branches diferentes do mesmo plano —
   uma vez a mão nesta sessão (onboarding), outra já existia mais à
   frente na história original (billing/Onda 5D, provavelmente efeito
   colateral do fix de CSV import). Ao mergear `main` pra frente nas
   branches seguintes, esse arquivo sempre conflitava — resolvido
   mantendo a versão mais à frente na história original (`git checkout
   --ours`). Se você ver esse arquivo em conflito de novo, é o mesmo
   padrão.
4. **Preview/browser embutido não abre neste repo** (`cwd must be a
   relative path within the project root`) — limitação confirmada
   repetidamente (Ondas 4 e 7). Toda verificação visual/responsividade/
   acessibilidade das telas foi feita só por revisão de código, nunca
   visualmente. Se seu ambiente não tem esse bug, essa é a prova real
   que falta pra destravar `PREMIUM-UX-PROVEN`.
5. **Merge/push pra `main` pode ser bloqueado pelo classificador de
   modo automático do Claude Code** ("Permission for this action was
   denied by the Claude Code auto mode classifier") mesmo com
   autorização do usuário no chat — é um bloqueio de ferramenta, não
   só de julgamento. Se acontecer, explique e peça confirmação
   explícita; geralmente uma segunda tentativa depois da confirmação
   passa.

## 7. Regras que valem a sessão inteira (não são deste handoff, são do projeto)

- **Nunca push/merge em `main` sem confirmação explícita do founder, a
  cada vez** — uma autorização não vale para a próxima.
- **Nunca tocar produção** (migration, seed, deploy, credenciais) sem
  pedido explícito.
- Migrations são **forward-only e imutáveis** — nunca editar uma já
  aplicada, sempre nova migration com timestamp maior.
- **bun sempre**, nunca outro package manager.
- Gate antes de qualquer commit: `bun run typecheck && bun run test &&
  bun run build` (ou `bun run check-release-gate`, que já roda tudo +
  os gates de segurança estática).
- Trabalho novo entra em branch (`chore/*`/`feat/*`/`fix/*`), não
  direto em `main`.

## 8. Como retomar agora mesmo

1. `git pull origin main` — confirmar que está tudo sincronizado.
2. Ler `.claude/autonomy/STATE.md` (curto, ponteiro pros ledgers).
3. Se a próxima ação for técnica (destravar staging, fechar um gap de
   LGPD, etc.): ler a seção correspondente em `EXTERNAL_ACTIONS.md` ou
   `RELEASE_GATES.md` primeiro — o passo a passo provavelmente já está
   escrito.
4. Se a próxima ação for uma decisão do founder (cohort, comercial,
   provedor de pagamento): não é trabalho de engenharia, é pergunta
   pra fazer, não código pra escrever.
5. **Não reabra o Plano Master Plus inteiro pra reler.** Os ledgers
   (`DECISIONS.md`, `QUALITY_LEDGER.md`, `RELEASE_GATES.md`,
   `EXTERNAL_ACTIONS.md`) são a versão condensada e são a fonte válida.
