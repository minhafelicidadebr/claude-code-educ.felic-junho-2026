# Política de release, rollback e migrations

> Plano Master Plus, Onda 6I. Estado: **RELEASE-PREPARED** — a política e
> o gate existem e rodam localmente; nunca foram exercitados contra
> staging real.

## Princípio: migrations são forward-only

Uma migration aplicada **nunca** é editada nem revertida. Consequência
prática: **o frontend pode voltar, o schema não**. Toda mudança de schema
precisa ser compatível com a versão anterior do frontend por pelo menos
uma release — senão um rollback de frontend quebra contra o schema novo.

## Expand-and-contract

Toda mudança que quebraria consumidor existente vira 3 releases:

1. **Expand** — adiciona o novo (coluna/tabela/função) sem remover o
   antigo. Ambos funcionam. Colunas novas são nullable ou têm default.
2. **Migrate** — backfill e troca dos consumidores para o novo.
3. **Contract** — remove o antigo, só depois que nenhum consumidor usa.

Nunca pular etapa em nome de velocidade: o `contract` prematuro é a
causa clássica de rollback impossível.

**Exemplo real deste repo (Onda 5)**: `purchase_intents` ganhou
`catalog_version`/`seats_quantity`/`idempotency_key` como colunas
*nullable* (expand). Linhas antigas continuam válidas;
`activate_subscription_from_mp` tem fallback para intents sem
`seats_quantity`. O `contract` (tornar NOT NULL) só quando não houver
mais linhas antigas.

## Ordem de deploy

| Tipo de mudança | Ordem |
|---|---|
| Aditiva (coluna nullable, tabela nova, função nova) | migration **antes** do frontend |
| Frontend puro | só frontend |
| Remoção (contract) | frontend **antes**, migration depois — e só quando nenhum consumidor referenciar |
| Alteração de assinatura de RPC | `CREATE OR REPLACE` preservando a assinatura antiga; se mudar parâmetro, criar RPC nova e depreciar |

## Rollback

- **Frontend**: deploy do commit anterior. Rápido, seguro, é o caminho padrão.
- **Schema**: **forward-fix**, nunca `DOWN`. Nova migration corrigindo.
  Em staging, `supabase db reset` é aceitável; em produção, jamais sem
  autorização explícita do founder.
- **Feature nova problemática**: desligar a flag (`VITE_PUBLIC_*`) é
  preferível a reverter código — é instantâneo e não exige deploy.

## Checklist de release

Rode `bun run check-release-gate` — ele executa e classifica os gates,
derivando GREEN/YELLOW/RED, e **sai com erro em RED**.

| # | Item | Como |
|---|---|---|
| 1 | Branch correta | `git branch --show-current` |
| 2 | Diff revisado | `git diff main...HEAD` |
| 3 | Typecheck **real** | `bun run typecheck` — nunca `tsc --noEmit` (DEC-015) |
| 4 | Gate do typecheck verifica mesmo | `bun run check-typecheck-gate` |
| 5 | Testes | `bun run test` |
| 6 | Suíte não encolheu | `bun run check-test-floor` |
| 7 | Coverage | `bun run coverage` |
| 8 | Build | `bun run build` |
| 9 | RLS | `bun run check-rls` |
| 10 | Claims | `bun run check-claims` |
| 11 | Migration parity | `bun run check-migration-parity` |
| 12 | Secrets fora do bundle | `bun run check-env` |
| 13 | Staging | migrations aplicadas + funções deployadas |
| 14 | Smoke test | `bun run smoke:staging` |
| 15 | Observabilidade | `/health` responde; logs chegam |
| 16 | Plano de reversão | qual commit voltar; qual flag desligar |

Itens 13–14 exigem staging real — hoje **BLOCKED_EXTERNAL**
(`EXTERNAL_ACTIONS.md` #1).

## Estados do release indicator

| Estado | Significado | Promove? |
|---|---|---|
| **GREEN** | Todos críticos e de regressão passaram | Sim |
| **YELLOW** | Regressão piorou a baseline (ratchet estourado), nada crítico | Sim, com ressalva registrada |
| **RED** | Crítico falhou **ou não foi executado** | **Não** |

Gate crítico **pulado** é RED: pular é indistinguível de não ter — foi
exatamente assim que o typecheck "passou" por duas ondas (DEC-015).

## Flags de produto

| Flag | Default | Só liga quando |
|---|---|---|
| `VITE_PUBLIC_SELF_SERVICE_CHECKOUT` | `false` | Todos os itens de billing de R3 fecharem (`RELEASE_GATES.md`) |
| `VITE_PUBLIC_PAID_PLAN_TRIAL` | `false` | Existir mecanismo real de trial + aprovação comercial (`EXTERNAL_ACTIONS.md` #9) |

Flags de produto são **fail-safe**: valor ausente ou inválido resolve
para `false`, nunca para o comportamento permissivo.

## Nunca

- Aplicar migration em produção sem autorização explícita.
- Editar migration já aplicada.
- Promover com RED.
- Baixar um piso/ratchet para "consertar" o CI.
- Ligar checkout self-service junto com outra mudança — é release própria.
