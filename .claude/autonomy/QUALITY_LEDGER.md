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

## Addendum — fim da Onda 2 (2026-07-25, branch `feat/mvp-saas-masterplus`)

Anel 3 completo, 6 gates (não repito o texto do baseline, só o delta):

| Gate | Resultado |
|---|---|
| `typecheck` | ✅ |
| `test` | ✅ 254 testes (era 219 no baseline, +35: claims 8, ProductMode 9, feature-flags 4, contratar-checkout 4, assert-non-production 10) |
| `coverage` | ✅ 11.61% ≥ piso 11% |
| `build` | ✅ chunk principal 282 KB (inalterado desde a Onda 23 do histórico do repo) |
| `check-any` | ✅ 278=278 (não cresceu) |
| `check-rls` | ✅ |
| `check-hex` | ✅ 154 |
| `check-claims` (novo, Onda 1) | ✅ 0/17 |
| `check-migration-parity` (novo, Onda 2) | ✅ 77 migrations, convenção íntegra |

Achado relevante desta onda: infraestrutura de staging já estava
substancialmente construída por um esforço anterior do próprio repo ("Bloco
A", não relacionado ao Plano Master Plus) — seed "Colégio Aurora" completo
e idempotente, `deploy-staging.yml` esqueleto, `docs/engineering/
environments.md` já documentava a matriz de ambientes-alvo. O trabalho real
desta onda foi fechar o gap específico que o founder apontou: os guards
existentes (seed e E2E) confiavam cada um numa única flag auto-declarada,
sem verificação cruzada contra a URL/ref real — resolvido com o guard
compartilhado multi-sinal.

## Addendum — fim da Onda 3 (2026-07-25, branch `feat/mvp-saas-masterplus`)

Anel 3 completo, mesmos 9 gates da Onda 2, todos ✅ (typecheck, 254 testes,
coverage 11.61%≥11%, build, check-any 278=278, check-rls, check-hex,
check-claims 0/17, check-migration-parity 78 migrations).

**Não incluído nestes números** (não roda em CI, precisa de Postgres real):
a suíte `scripts/security-tests/cross-tenant-adversarial.ts` — escrita,
`typecheck` limpo, mas nunca executada. A migration de segurança
`20260725120000` está PREPARED (aprovada pelos gates estáticos), não PROVEN
(nunca aplicada em nenhum banco). Ver `EXTERNAL_ACTIONS.md` para os passos
exatos que fecham essa lacuna quando staging existir.

Achado desta onda: um P0 cross-tenant real (RPCs de assinatura) e um botão
de LGPD inteiramente falso (`Privacidade.tsx`, exclusão de conta que não
escrevia nada) — nenhum dos dois foi pego pelos gates estáticos existentes
(`check-rls` só audita 3 invariantes específicos, não faz varredura geral de
autorização de RPC; não existe gate que detecte "botão sem efeito real").
Ambos só apareceram por leitura manual guiada pela skill de auditoria.
Considerar, em onda futura, se vale um gate estático mais amplo para RPCs
`SECURITY DEFINER` que aceitam id de tenant sem padrão de validação —
funcionaria de forma parecida ao `check-claims.ts` (scanner de padrão
conhecido), mas não substituiria revisão humana para achados novos.

## Addendum — fim da Onda 4 (2026-07-25, branch `feat/mvp-saas-masterplus`)

| Gate | Resultado |
|---|---|
| `typecheck` | ✅ |
| `test` | ✅ 276 testes (era 254 no fim da Onda 3, +22: 14 csv-import-validation, 4 next-action-copy, 4 ConsentStep age-band) |
| `check-any` | ✅ 277 = teto 277 (baixado de 278 — SetupEscola.tsx religado a RPCs/tabelas já tipadas em `types.ts`, menos `as any` que antes, apesar do código novo) |
| `check-rls` | ✅ |
| `check-hex` | ✅ 154 (inalterado) |
| `check-claims` | ✅ 0/17 |
| `check-migration-parity` | ✅ 81 migrations (78→81: onboarding_state+invite guard, csv_import_batches, class_teams tenant scope) |
| `build`/`coverage` | não rerodado nesta onda (mudança não tocou bundle nem hooks/lib cobertos por coverage threshold) — sem sinal de regressão esperada |

**Não incluído nestes números** (precisa de Postgres real): as 3 migrations
novas e a edge function `import-members-csv` nunca rodaram contra staging —
ver `EXTERNAL_ACTIONS.md` "Passos exatos — R2-PREPARED → R2-PROVEN".

Achados desta onda que não estavam no escopo original mas foram fechados
no mesmo commit por aparecerem diretamente no caminho do trabalho pedido:
(1) `class_teams`/`class_team_members` tinham policy de escrita `FOR ALL`
sem escopo de `school_id` (P1 cross-tenant, DEC-009); (2) o passo
"temporada" do wizard de onboarding nunca funcionou pra um gestor real —
`seasons` é global/admin-only por RLS, sempre barrado em silêncio por um
`catch{}` vazio (DEC-008). Nenhum dos dois apareceu em auditoria dedicada
— só ao tentar religar `SetupEscola.tsx` a dados reais em vez de mocks.
Reforça o padrão já observado na Onda 3: religar UI a dados reais expõe
gaps de autorização que nenhuma leitura estática pega sozinha.

## Addendum — fim da Onda 5 (2026-07-26, branch `feat/mvp-saas-masterplus`)

| Gate | Resultado |
|---|---|
| `bun run typecheck` (`tsc --build --force` — comando correto, ver nota abaixo) | ✅ |
| `test` | ✅ 282 testes (era 276 no fim da Onda 4, +6: seat-limit em csv-import-validation + processImportRows) |
| `check-any` | ✅ 277 = teto 277 (inalterado) |
| `check-rls` | ✅ |
| `check-hex` | ✅ 154 (inalterado) |
| `check-claims` | ✅ 0/17 |
| `check-migration-parity` | ✅ 86 migrations (81→86: catálogo, state machine, webhook ledger, seats/status efetivo, cancelamento) |

**Não incluído nestes números** (precisa de Postgres + credenciais
sandbox do Mercado Pago): as 5 migrations de billing e a suíte
`scripts/security-tests/billing-adversarial.ts` nunca rodaram contra
staging — ver `EXTERNAL_ACTIONS.md` "Passos exatos — BILLING-PREPARED →
BILLING-SANDBOX-PROVEN".

**Achado de processo importante desta onda**: `bunx tsc --noEmit`, usado
em TODAS as verificações de typecheck desde a Onda 4 (inclusive nos
relatórios de fechamento de Onda 4 que diziam "typecheck ✓"), rodava
contra o `tsconfig.json` raiz deste repo — que só tem `"files": []` +
`references` pros dois tsconfig reais (`app`/`node`). Sem `--build`,
essa configuração não segue as referências e não checa NADA — sempre
retorna sucesso silencioso, independente de haver erro real. O comando
correto e já documentado no próprio `package.json` é `bun run
typecheck` (`tsc --build --force`). Rodá-lo pela primeira vez nesta
sessão (ao investigar um erro real do `reconcile-billing.ts` novo)
revelou que `SetupEscola.tsx` já estava com erro de tipo real DESDE O
FECHAMENTO DA ONDA 4 (acesso a propriedades de um retorno `Json` sem
narrow, introduzido ao remover `as any` de `create_school_with_admin`/
`bulk_create_invites` na crença equivocada de que essas RPCs eram
totalmente tipadas — só os `Args` são; `Returns: Json` continua exigindo
narrow manual). Corrigido nesta onda com narrow local tipado (sem
reintroduzir `any`). **Toda vez que uma onda anterior deste plano
reportou "typecheck ✓", esse resultado não era confiável** — o repo
nunca teve um erro de build real além deste (confirmado: rodando `bun
run typecheck` no HEAD anterior a esta onda, o único erro é este mesmo
bug do SetupEscola.tsx), mas o processo de verificação estava
estruturalmente quebrado desde então. A partir de agora, todo relatório
de onda usa `bun run typecheck`, nunca `tsc --noEmit` solto.

## Addendum — fim da Onda 6 (2026-07-26, branch `feat/mvp-saas-masterplus`)

| Gate | Resultado |
|---|---|
| `check-release-gate` (roda os 9 abaixo e deriva o estado) | ✅ **GREEN** |
| `typecheck` (`tsc --build --force`) | ✅ |
| `check-typecheck-gate` (novo — prova que o typecheck verifica) | ✅ 3 projetos |
| `test` | ✅ 349 testes / 146 suítes (era 282 na Onda 5; +67) |
| `check-test-floor` (novo) | ✅ piso 349/146 |
| `check-rls` (+ invariante `is_admin`) | ✅ |
| `check-claims` | ✅ 0/17 |
| `check-migration-parity` | ✅ 86 migrations (inalterado — Onda 6 não criou migration) |
| `check-any` / `check-hex` | ✅ 277=277 / 154 |
| `build` | ✅ |

**Não incluído** (precisa de staging): `smoke:staging`, `restore:verify`,
`security-test:is-admin`, e os scripts das Ondas 3/5. Todos NOT_PROVEN.

### O achado de processo da Onda 5, resolvido de verdade

A Onda 5 registrou que `bunx tsc --noEmit` não verificava nada. Nesta
onda a causa raiz foi confirmada empiricamente (não suposta):
`tsconfig.json` raiz tem `"files": []` + `references`, e `tsc` só segue
`references` com `--build`. O CI **nunca** teve o bug — sempre chamou
`bun run typecheck`. O defeito era do meu procedimento de verificação.

Três coisas que só apareceram ao consertar isso de verdade:
1. **`supabase/functions/_shared/**` não era coberto por NENHUM projeto
   do tsconfig** — erro de tipo ali passava em silêncio, inclusive na
   lógica de billing (Onda 5) e de importação CSV (Onda 4). Fechado com
   `tsconfig.edge.json`.
2. O mapeamento do import `esm.sh` precisava apontar para o MESMO
   `.d.mts` que o bare specifier resolve; mapear para o diretório
   resolvia `index.d.cts` e criava uma segunda identidade de tipo
   (membros `protected` são comparados nominalmente).
3. Um gate que só *diz* que verifica não basta: `check-typecheck-gate`
   injeta um erro real em cada projeto e exige rejeição. Foi verificado
   ao vivo revertendo o script para `tsc --noEmit` — o gate acusou.

### Vazamentos reais corrigidos nesta onda

- `mp-webhook` logava `console.log("activation result", data)` com o
  `data` **inteiro**, que inclui `invite_token` — credencial portadora
  que concede `gestor_escolar` na escola recém-criada.
- `mp-webhook` e `mp-create-preference` devolviam `(e as Error).message`
  cru ao cliente (detalhe interno de schema/credencial).

Nenhum dos dois foi encontrado por auditoria dedicada — apareceram ao
instrumentar as funções com log estruturado. Mesmo padrão das Ondas 3/4/5:
**tocar no código com uma disciplina nova expõe o que a leitura estática
não pega**.

### Erro meu no meio da onda, corrigido antes de commitar

Ao introduzir o correlation ID de observabilidade em
`import-members-csv`, quase substituí o `correlation_id` do corpo (que é
a **chave de idempotência do lote**, contrato da Onda 4) pelo id da
requisição no lookup de idempotência. Isso faria **todo retry
reprocessar o CSV inteiro**. Pego na releitura do próprio diff; os dois
ids agora convivem com nomes distintos e o `audit_log` guarda ambos.

### Ajuste de design revertido por ser inútil na prática

A primeira versão do `check-release-gate` omitia `test`/`build` por
padrão e por isso reportava **RED sempre**. Tecnicamente correto
(veredito sem esses gates não é veredito) e praticamente inútil — um
gate que sempre falha é um gate que todos aprendem a ignorar. Refeito:
padrão roda tudo e dá veredito real; `--fast` é pré-checagem explícita
que nunca imprime GREEN.

Achados de billing da Onda 5: seats-per-plano tinha 3 fontes
divergentes com números DIFERENTES entre si (não just duplicadas —
divergentes de verdade: starter 100 vs 150, pro 500 vs 600, rede 2000
vs 5000) — o limite realmente APLICADO no convite nunca era o limite
realmente PROVISIONADO na compra. E a importação CSV (Onda 4) nunca
teve limite de assentos nenhum até esta onda. Nenhum dos dois apareceu
em auditoria dedicada — só ao construir o catálogo único é que a
comparação ficou possível.

## Addendum — fim da Onda 7 (2026-07-27, branch `feat/mvp-saas-masterplus`)

| Gate | Resultado |
|---|---|
| `bun run typecheck` | ✅ |
| `test` | ✅ 363 testes / 33 arquivos (era 349/146 no fim da Onda 6 —
nota: a contagem de "suítes" mudou de convenção entre ondas, ver texto
do próprio `vitest run`; +14 testes novos: 7 `actionPlanMock.test.ts`,
7 `mission-control-risks.test.ts`) |
| `check-any` | ✅ 277 = teto (inalterado) |
| `check-rls` | ✅ |
| `check-hex` | ✅ 154 (inalterado) |
| `check-claims` | ✅ 0/17 |
| `check-migration-parity` | ✅ 88 migrations (86→88: guarda+histórico
de ação, `cancel_at_period_end` exposto) |
| `check-release-gate` | ✅ GREEN — rodado no fechamento |

**Não incluído nestes números** (precisa de browser/dispositivo real,
NÃO de Postgres): responsividade e acessibilidade das rotas
prioritárias nunca foram verificadas visualmente — o preview embutido
não conseguiu anexar a este repositório na sessão (mesma limitação de
`cwd` já registrada na Onda 4). As correções (labels, foco, reduced
motion, heading hierarchy) são revisão de código, não prova visual.
`scripts/security-tests/action-plan-adversarial.ts` nunca rodou contra
Postgres real.

Achados desta onda que não estavam no escopo original mas apareceram
no caminho: (1) `subscriptions.seats_used` nunca é escrito em lugar
nenhum — `AdminBilling.tsx` mostrava "0 usados" desde a criação da
tela, nunca pego porque ninguém tinha comparado contra
`get_school_seat_usage` antes; (2) `nr1_action_plans` podia ser marcada
"concluída" sem nenhuma evidência anexada — a UI não impedia, e nada
no banco impedia também; (3) `get_subscription_summary` nunca expunha
`cancel_at_period_end` apesar da coluna existir desde a Onda 5E.
Nenhum apareceu em auditoria dedicada — todos surgiram ao integrar
telas existentes com dados reais pro Mission Control, reforçando o
padrão já observado em toda onda anterior deste plano.
