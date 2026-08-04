# Continuidade — backup, restore e recuperação

> Plano Master Plus, Onda 6H. Estado: **RESTORE-TEST-PREPARED** — o
> procedimento existe e o script está escrito, mas **nunca foi executado**
> (não há staging). Nada aqui pode ser tratado como capacidade provada.

## O que precisa de backup

| Dado | Onde | Criticidade | Perder significa |
|---|---|---|---|
| `profiles`, `user_roles`, `school_nodes`, `class_teams` | Postgres | **Crítico** | Perder a identidade e o vínculo institucional — irrecuperável sem re-onboarding manual |
| `subscriptions`, `purchase_intents`, `payment_webhook_events`, `subscription_transitions`, `invoices` | Postgres | **Crítico** | Perder a verdade financeira; divergência com o provedor de pagamento |
| `check_ins`, `diagnostic_results`, `copsoq_*` | Postgres | **Crítico** | Perder o dado de bem-estar — é o produto, e é irreprodutível |
| `onboarding_state`, `csv_import_batches`, `invite_tokens` | Postgres | Alto | Onboarding precisa recomeçar; convites reemitidos |
| `audit_log`, `lgpd_data_requests` | Postgres | **Crítico (legal)** | Perder trilha de conformidade LGPD |
| `ai_usage_log` | Postgres | Médio | Perder base de custo/quota |
| Secrets (chaves de API/JWK) | Secret manager do ambiente | **Crítico** | Serviço para; VC_ED25519_PRIVATE_JWK perdida invalida credenciais emitidas |
| Código e migrations | Git (GitHub) | Crítico | Já replicado por clones |

**Não precisa de backup**: `ai_public_rate_limits`, `radar_rate_limits`
(efêmeros, TTL curto), artefatos de build.

## RPO / RTO — objetivos INICIAIS

> Objetivos de trabalho, **não SLA contratual**. Prometer SLA exige
> decisão comercial do founder (`EXTERNAL_ACTIONS.md`).

| Métrica | Objetivo inicial | Base |
|---|---|---|
| **RPO** (perda máxima aceitável) | 24h | Backup diário automático do Supabase no plano atual |
| **RTO** (tempo até restaurar) | 4h | Estimativa não medida — **exige teste real para virar número confiável** |

O RTO é **estimativa**, não medição. Só vira número real depois de um
restore cronometrado em staging.

## O backup do provedor não é backup até ser restaurado

O Supabase faz backup automático. Isso **não** é o mesmo que ter
capacidade de recuperação comprovada. Um backup nunca restaurado é uma
hipótese, não uma garantia — o modo de falha clássico é descobrir no
incidente que o backup existia mas estava incompleto, ou que ninguém
sabia o procedimento.

Por isso `RESTORE-TEST-PREPARED` ≠ `RESTORE-TEST-PROVEN`.

## Responsável

Founder (não há equipe de operação). Enquanto for uma pessoa só, o
procedimento precisa ser executável por quem não o escreveu e não o
memorizou — daí o script.

## Teste de restore (staging, dados sintéticos)

`bun run restore:verify` — valida um ambiente restaurado sem tocar em
produção. Verifica:

1. tabelas críticas existem;
2. contagens são plausíveis (não-vazias onde deveria haver dado);
3. constraints e índices presentes (UNIQUE de idempotência inclusive);
4. funções críticas instaladas (`CRITICAL_DB_FUNCTIONS`);
5. RLS habilitada nas tabelas de tenant;
6. isolamento entre tenants ainda vale (dois tenants sintéticos);
7. onboarding e billing respondem.

Guard `assert-non-production` fail-closed no topo — recusa rodar se o
ambiente não for inequivocamente não-produtivo.

### Procedimento

1. Restaurar o backup num projeto Supabase **novo e isolado** (nunca por
   cima de staging em uso).
2. Apontar as env vars para esse projeto.
3. `bun run restore:verify`.
4. `bun run smoke:staging` (fluxo de negócio ponta a ponta).
5. **Cronometrar** — o tempo medido substitui o RTO estimado.
6. Registrar em `QUALITY_LEDGER.md` com data e commit.
7. Destruir o projeto de teste.

### Restauração parcial

Restaurar uma tabela isolada é **mais perigoso** que restaurar tudo:
`subscriptions` sem `subscription_transitions` correspondente cria uma
assinatura sem história; `profiles` sem `user_roles` cria usuário sem
permissão. Se for inevitável, rode `bun run billing:reconcile` depois e
trate toda divergência como real.

## Nunca

- Restaurar sobre produção sem autorização explícita do founder.
- Usar dado real em teste de restore.
- Considerar o teste válido sem cronometrar (o RTO é metade do ponto).
