# Decisão · Trigger GRO no Postgres + snapshots longitudinais (P0-B entregue)

**Data:** 2026-06-11 · **Status:** Implementado (migration aguarda deploy) · **Origem:** ciclo v7.1 — últimos rails executáveis sem piloto

## 1 · Defesa em profundidade do ciclo GRO (hardening da dim. 8)

A máquina de estados (`actionPlanLifecycle.ts`) protegia o caminho do app, mas
SQL direto (painel Supabase, script, integração futura) podia pular etapas.
A migration `20260611120000` espelha as MESMAS guardas no Postgres:

- **GRO-SEQUENCE**: grafo legal de transições (sem salto de etapa)
- **NR1-002**: estado vivo exige `owner_role`
- **GRO-EVIDENCE**: evidenciar exige evidência anexada
- **NR1-003**: concluir ação clínica exige evidência com `validated_by_role`

App e banco aplicam a mesma regra — divergência entre os dois é impossível por
construção. (Os 25 testes de `actionPlanLifecycle` continuam sendo a especificação.)

## 2 · Snapshots longitudinais do compliance score (P0-B)

O gate da dim. 6 ("snapshots de 90 dias") nunca começaria a contar sem a tabela.
Agora: `compliance_score_snapshots` com **1 linha por escola/dia**
(UNIQUE school_id+captured_on), RLS por escola, **sem UPDATE/DELETE — histórico
imutável** (trilha NR1-008). O hook grava fire-and-forget após cada cálculo
(falha de snapshot nunca quebra o dashboard).

**Anti-inflação do histórico** (8 testes): escola vazia NÃO grava snapshot —
zeros não poluem o baseline; `raw_metrics` completo torna cada snapshot
recalculável/auditável; scores clampados 0-100.

## Dependência externa registrada (BLOCO 6)

A migration precisa ser aplicada no Supabase (deploy/painel) para o trigger e a
tabela existirem em produção. Os tipos já estão no `types.ts` (fiéis à migration)
e o código é tolerante: snapshot falha em silêncio logado até a tabela existir.

## Verificação

| Comando | Exit | Resultado |
|---|---|---|
| `npm run test:coverage` | 0 | **301 testes** (era 293, +8) |
| `npm run typecheck` | 0 | limpo |

## Efeito estratégico

Com isto, **o dia 1 do piloto já acumula história**: cada visita ao dashboard
de compliance grava o baseline do dia. Os 90 dias da dim. 6 começam a contar
no primeiro acesso real — não três meses depois de alguém lembrar de criar a tabela.
