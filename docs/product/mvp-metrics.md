# Métricas de MVP — Onda 8 (preparação)

> Não é instrumentação nova. Tudo abaixo já existe (Onda 6/7) — isto só
> reorganiza os mesmos números pela pergunta que o founder faz, não pela
> pergunta que a engenharia faz. Ver `docs/operations/observability.md`
> para o catálogo técnico completo (SQL, SLIs, logs).
>
> **Nenhum número aqui foi medido ainda** — não há tráfego real, só
> instrumentação pronta. Marcados como "não disponível", nunca estimados.

## As perguntas que decidem se o MVP está funcionando

| Pergunta do founder | Métrica | Fonte | Medido? |
|---|---|---|---|
| Quantas instituições já entraram? | `count(*)` de `school_nodes` | `observability.md` §Onboarding | ❌ |
| Elas terminam o onboarding ou travam? | `onboarding_events` por etapa — onde a maioria para | idem | ❌ |
| Chegam ao primeiro resultado? | `get_onboarding_progress().first_result_eligible` (k-anon N≥5) | idem | ❌ |
| Quanto tempo do cadastro até o primeiro valor? | `school_nodes.created_at` → `onboarding_state` com todas etapas `true` | precisa query nova (trivial, ver abaixo) | ❌ |
| A importação de membros funciona na prática? | `csv_import_batches` — taxa de commit sem `failed_count>0` | `observability.md` §Onboarding | ❌ |
| Os assentos comprados são usados? | `get_school_seat_usage` — `active_members/seat_limit` por escola | Onda 7 (`useSeatUsage`) | ❌ |
| O Plano de Ação NR-1 gera ação real, não só recomendação ignorada? | `nr1_action_plans` — % com pelo menos 1 evidência (`summarizeActionPlan().evidenceCoverage`) | Onda 7C | ❌ |
| O billing está saudável (sem só overclaim de "ativo")? | `subscriptions` por status + `payment_webhook_events` não fechados | `observability.md` §Billing | ❌ |
| Estamos gastando mais com IA do que o plano cobre? | `ai_usage_log.cost_usd` por `school_id` vs. preço do plano | `observability.md` §Custos + §IA | ❌ |

## Query nova sugerida (tempo até primeiro valor)

Não existia — as peças já existem, só falta juntar:

```sql
SELECT
  s.school_id,
  s.created_at AS instituicao_criada_em,
  os.identity_configured_at, os.first_unit_created_at,
  os.members_added_at, os.first_campaign_published_at,
  EXTRACT(EPOCH FROM (os.first_campaign_published_at - s.created_at)) / 3600 AS horas_ate_ativacao
FROM school_nodes s
JOIN onboarding_state os ON os.school_id = s.school_id
WHERE os.first_campaign_published_at IS NOT NULL
ORDER BY s.created_at DESC;
```

## Regra

Antes de mostrar qualquer um destes números a alguém fora da engenharia:
confirmar que veio de execução real (staging ou produção), nunca de dado
sintético/demo — mesma disciplina do Claim Registry (Onda 1) e do
`ProductModeBadge` (nunca apresentar dado de demonstração como resultado real).
