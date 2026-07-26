# Observabilidade — logs, métricas, SLIs e custo

> Plano Master Plus, Onda 6A/6D/6E/6L. Estado:
> **OBSERVABILITY-PREPARED** — instrumentação e catálogo existem; nenhum
> coletor externo está conectado (`EXTERNAL_ACTIONS.md` #7), e nenhum
> número histórico foi medido.

## Log estruturado

Fonte única: `supabase/functions/_shared/observability.ts`. Uma linha JSON
por evento. **Não criar outro padrão** — o brief proíbe explicitamente
padrões concorrentes de correlation ID.

Campos: `timestamp`, `severity`, `service`, `operation`, `correlation_id`,
e quando aplicável `environment`, `request_id`, `tenant`, `user`,
`result`, `duration_ms`, `error_code`, `retryable`, `provider`,
`event_ref`, `extra`.

### Nunca vai para o log

CSV íntegro · respostas psicossociais · texto enviado à IA · tokens ·
cookies · secrets · dados de cartão · payload íntegro de webhook ·
e-mails completos · nomes de pessoas.

Garantido por construção (`redact()`), não por disciplina: chaves de
segredo viram `[REDACTED]`; e-mail vira `m***@dominio` **mesmo em chave
não listada** (detecção por forma); conteúdo (`rows`, `prompt`,
`answers`) vira resumo de tipo+tamanho; `tenant`/`user` sempre
pseudonimizados. Coberto por 30 testes.

### Correlação ponta a ponta

`frontend → edge function → RPC → ledger → audit_log`, via header
`x-correlation-id`. Ausente → gerado. Hostil (quebra de linha, >128
chars) → descartado e gerado (anti log forging).

**Cuidado documentado**: em `import-members-csv` existem *dois* ids —
`correlation_id` do **corpo** é a chave de idempotência do lote (contrato
da Onda 4); o do **header** é a correlação da requisição. Confundir os
dois faz todo retry reprocessar o CSV. `audit_log` guarda ambos.

### Cobertura atual

| Função | Status |
|---|---|
| `import-members-csv`, `mp-webhook`, `mp-create-preference`, `health` | ✅ log estruturado |
| Outras 20 edge functions | ⏳ `console.*` livre — pendência registrada |

Migrar as 20 restantes é trabalho mecânico deixado para uma onda futura:
fazer 24 arquivos numa onda só produziria um diff impossível de revisar.

## Taxonomia de erros

11 códigos, cada um com status HTTP, retryability, severidade, mensagem
segura, e se gera log/alerta. Ver `ERROR_CATALOG`.

Decisões que os testes travam:
- erro de cliente (`VALIDATION_ERROR`, `AUTHORIZATION_ERROR`, `CONFLICT`) **não** é retryable;
- instabilidade (`TRANSIENT_ERROR`, `PROVIDER_ERROR`, `RATE_LIMITED`) **é**;
- `DATA_INTEGRITY_ERROR` **nunca** é retryable — repetir piora; exige reconciliação;
- `TENANT_SCOPE_ERROR` é `critical` + alerta, mas a mensagem ao usuário é
  **idêntica** à de um 403 comum — não confirma que o tenant alvo existe.

Ao cliente vai só: código, mensagem segura, `retryable`, `correlation_id`.
Nunca stack, SQL ou detalhe interno.

## Métricas

Todas derivam do log estruturado e das tabelas — **não há sistema de
métricas paralelo**. O brief é explícito: nada de analytics decorativo.

### Aplicação
`count(result='failure')/count(*)` por `service` · p50/p95 de `duration_ms`
· volume por `service`+`operation` · `retryable=true` (proxy de retry) ·
`error_code='TRANSIENT_ERROR'` (timeouts).

### Segurança
`error_code='TENANT_SCOPE_ERROR'` (rejeição cross-tenant — **qualquer
ocorrência merece olhar**) · `AUTHORIZATION_ERROR` · `RATE_LIMITED` ·
`mp-webhook` + `verify_signature` + `failure` (assinatura inválida) ·
`operation='dedupe'` com `replay_blocked` · admin RPC com `not_allowed`.

### Billing (SQL direto)
```sql
-- intents por status
SELECT status, count(*) FROM purchase_intents GROUP BY 1;
-- webhooks não fechados
SELECT result, count(*) FROM payment_webhook_events WHERE result <> 'processed' GROUP BY 1;
-- eventos com retry
SELECT count(*) FROM payment_webhook_events WHERE attempt_count > 1;
-- assinaturas em past_due / cancelamento pendente
SELECT status, count(*) FROM subscriptions GROUP BY 1;
SELECT count(*) FROM subscriptions WHERE cancel_at_period_end AND status <> 'cancelled';
```
Divergências de reconciliação: `bun run billing:reconcile`.

### Onboarding
```sql
SELECT count(*) FROM school_nodes;                                  -- instituições
SELECT count(*) FROM onboarding_state;                              -- onboarding iniciado
SELECT step, count(*) FROM onboarding_events GROUP BY 1;            -- etapa atual
SELECT mode, count(*), sum(failed_count) FROM csv_import_batches GROUP BY 1;
```
Primeiro valor alcançado: `get_onboarding_progress().first_result_eligible`
(k-anon N≥5).

### IA
`ai_usage_log`: chamadas, `sum(cost_usd)`, tokens, por `school_id`/`plan_id`.
Bloqueios de safety e rate limit saem do log das funções de IA.

## SLIs e SLOs

> **Objetivos iniciais de trabalho, não SLA contratual.** Nenhum foi
> medido — não há tráfego nem histórico. Prometer SLA a cliente é decisão
> comercial do founder.

| SLI | SLO inicial | Medido? |
|---|---|---|
| Disponibilidade das rotas críticas | 99% mensal | ❌ |
| Sucesso de autenticação | ≥99% | ❌ |
| Sucesso de onboarding (setup→primeira turma) | ≥90% | ❌ |
| Sucesso de importação CSV (commit sem `error`) | ≥95% | ❌ |
| Webhook processado na 1ª tentativa | ≥95% | ❌ |
| p95 de funções críticas | <2s | ❌ |
| Taxa de erro de billing | <1% | ❌ |
| Falha de IA (`PROVIDER_ERROR`) | <5% | ❌ |
| Integridade de migrations | 100% | ✅ `check-migration-parity` |

Só o último tem verificação automatizada hoje. Os demais viram números
reais depois de staging + tráfego.

## Custos

> Visibilidade mínima. **Nenhum número abaixo é real** — não há operação
> em produção. Marcados como não disponível de propósito, em vez de
> estimados sem base.

| Fonte | Como medir | Hoje |
|---|---|---|
| IA | `sum(cost_usd)` em `ai_usage_log` | única com instrumentação real |
| Supabase | painel do provedor | não disponível |
| Storage | painel | não disponível |
| E-mail | não há envio real | N/A |
| Pagamentos | taxa do Mercado Pago por transação | não disponível |
| Observabilidade | sem provedor externo | R$ 0 |
| Suporte humano | não medido | não disponível |

Derivadas (calculáveis quando houver dado): custo por tenant · por
usuário ativo · por campanha · por chamada de IA · suporte por
instituição.

**Regra**: qualquer número de custo apresentado a terceiro precisa dizer
se é medido ou estimado. Estimativa sem base é overclaim — mesma
disciplina do Claim Registry (Onda 1).
