# STATE — estado de continuidade

> Máximo 120 linhas. Ler isto + `DECISIONS.md` + `QUALITY_LEDGER.md` no início de
> qualquer nova sessão — não refazer diagnóstico geral.

## Posição atual

- **Branch**: `feat/mvp-saas-masterplus`
- **Onda**: 6 **COMPLETA** — OBSERVABILITY / RELIABILITY / CONTINUITY /
  RELEASE todos **PREPARED**, nenhum PROVEN (nada rodou contra staging)
- **Release indicator**: **GREEN** (`bun run check-release-gate`, 9/9 gates)
- **Próxima**: Onda 7 (experiência premium, R4) — só com autorização explícita

## Comando canônico de verificação (regra permanente)

`bun run typecheck` — **nunca** `tsc --noEmit` solto. O tsconfig raiz só
tem `references`, que exigem `--build`; sem isso o tsc checa ZERO
arquivos e sai 0 sempre. `bun run check-typecheck-gate` prova, a cada
execução, que o gate realmente rejeita erro real. Detalhe: DEC-015.

## Tarefas concluídas — Onda 6

- [x] **Checkpoint**: gate de typecheck corrigido em 4 frentes (teste do
  próprio gate + CI + `tsconfig.edge.json` para a área cega de
  `supabase/functions/_shared/**` + trava contra reference nova sem probe)
- [x] **Pendências comerciais contidas**: trial de plano pago atrás de
  `VITE_PUBLIC_PAID_PLAN_TRIAL=false` (CTAs também corrigidos, pois o
  rótulo vem do dado); enterprise confirmado inalcançável por construção
  e travado por teste
- [x] **`is_admin`**: invariante estático no `check-rls` (EXISTS →
  fail-closed; privilégio de `user_roles`, nunca de `profiles`, que o
  usuário edita) + 6 cenários de runtime (NOT_PROVEN)
- [x] **6A/6B** `_shared/observability.ts` — padrão único de log e 11
  códigos de erro (30 testes)
- [x] **6C/6D** `health` com liveness/readiness/dependency (16 testes) +
  catálogo de métricas derivado do log/SQL, sem sistema paralelo
- [x] **6E/6F** release indicator GREEN/YELLOW/RED derivado dos gates
  (14 testes) + matriz SEV-0..3
- [x] **6G/6H** 12 runbooks + mapa de backup + `restore:verify`
- [x] **6I/6J/6K** política de release + CI com 3 níveis de gate +
  `check-test-floor` + `smoke:staging`
- [x] **6L** custos: instrumentado só o de IA; o resto marcado como **não
  disponível**, nunca estimado sem base

## Achados reais desta onda (não eram hipóteses)

1. **`supabase/functions/_shared/**` não era typecheckado por nenhum
   projeto** — erro de tipo passava em silêncio na lógica de billing
   (Onda 5) e de importação CSV (Onda 4).
2. **`mp-webhook` logava `invite_token`** — credencial portadora que
   concede `gestor_escolar` na escola criada.
3. **`mp-webhook` e `mp-create-preference` devolviam a mensagem de erro
   interna ao cliente.**
4. **`vitest` só falha sozinho com ZERO arquivos** — perder metade das
   suítes ficava verde. Fechado por `check-test-floor`.

Nenhum apareceu em auditoria dedicada: todos surgiram ao aplicar uma
disciplina nova sobre código existente. Mesmo padrão das Ondas 3/4/5.

## Erro meu, pego antes do commit

Ao introduzir o correlation ID em `import-members-csv`, quase troquei o
`correlation_id` do corpo (chave de idempotência do LOTE) pelo id da
requisição no lookup — o que faria todo retry reprocessar o CSV inteiro.
Os dois ids agora convivem com nomes distintos; `audit_log` guarda ambos.

## Pendências registradas, não resolvidas

- 20 das 24 edge functions ainda usam `console.*` livre (migração
  mecânica, deixada para onda futura — 24 arquivos numa onda só daria um
  diff irrevisável).
- `lint` segue informativo (~337 erros herdados), agora com **condição de
  promoção explícita** no `ci.yml` em vez de "algum dia".
- Trial de plano pago e entitlements de enterprise: decisões comerciais
  do founder (`EXTERNAL_ACTIONS.md` #9 e #10).
- Provedor de observabilidade externo não conectado (#7).

## Ressalvas herdadas (ainda abertas)

- R0: dados demo rotulados — depende de staging.
- R1: staging real depende do founder (#1-3).
- Ondas 3/4/5: migrations e suítes adversariais nunca rodaram contra Postgres real.
- `surveyId` interno `copsoq-iii` (DEC-006).
- 5 gaps LGPD (`docs/security/lgpd-operational-audit.md`), incluindo
  eliminação/anonimização sem processador.

## Riscos em aberto

1. **Tudo da Onda 6 é PREPARED, nada PROVEN.** Health, smoke, restore e
   logs nunca rodaram contra ambiente real. Prioridade #1 quando houver staging.
2. RTO de 4h é **estimativa não medida** — só vira número real com um
   restore cronometrado.
3. Nenhum SLI tem histórico; os SLOs são objetivos iniciais, **não SLA**.
4. Riscos das Ondas 3/4/5 seguem abertos.

## Regra de retomada

Nova sessão: ler este arquivo + `DECISIONS.md` + `QUALITY_LEDGER.md`.
Não reler o documento original do Plano Master Plus — `MASTER_PLAN.md` é
a versão condensada suficiente. Docs operacionais em `docs/operations/`.
