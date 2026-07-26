# Resposta a incidentes — severidade e runbooks

> Plano Master Plus, Onda 6F + 6G. Documento **operacional**: para ser
> executado sob pressão, não lido para aprender. Se um trecho não ajuda
> alguém aos 3 minutos de um incidente, ele não deveria estar aqui.
>
> Nenhum canal externo (PagerDuty/Slack/Sentry) está integrado — exigiria
> credencial, que esta onda não pode criar. O que existe: severidade,
> critérios e passos. A integração é `EXTERNAL_ACTIONS.md` #7.

## Matriz de severidade

| Sev | Definição | Exemplos deste produto | Resposta |
|---|---|---|---|
| **SEV-0** | Dado de um tenant exposto a outro, dado individual exposto, pagamento alterado sem autorização, perda de dados, ou secret comprometido | `TENANT_SCOPE_ERROR` bem-sucedido; gestor lendo `diagnostic_results` de outra escola; `is_admin` retornando true indevidamente; `SUPABASE_SERVICE_ROLE_KEY` vazado | Contenção imediata, antes de diagnóstico completo |
| **SEV-1** | Fluxo crítico de negócio indisponível para todos | billing fora; onboarding institucional travado; migrations inconsistentes; webhook acumulando falhas; auth amplamente fora | Ação no mesmo dia |
| **SEV-2** | Degradação parcial ou recurso não crítico fora | provedor de IA instável; relatório falhando; latência alta sem erro | Próximo ciclo de trabalho |
| **SEV-3** | Cosmético ou dívida sem impacto material | erro de layout; log ruidoso | Backlog |

**Regra de classificação:** na dúvida entre dois níveis, escolha o mais
grave. Rebaixar depois com evidência é barato; descobrir tarde que era
SEV-0 não é.

## Ciclo de um incidente

1. **Detecção** — de onde veio o sinal (log estruturado, health check,
   reconciliação, relato de usuário). Anote o `correlation_id`.
2. **Contenção** — parar o sangramento. Em SEV-0, contenção vem ANTES de
   entender a causa (desabilitar a flag, revogar a chave, bloquear a rota).
3. **Comunicação** — quem precisa saber. SEV-0/SEV-1 → founder imediatamente.
4. **Recuperação** — restaurar o serviço.
5. **Evidência** — o que provou que acabou. Sem evidência, o incidente
   **não** se encerra.
6. **Fechamento** — registro em `QUALITY_LEDGER.md` e, se virou decisão
   estrutural, `DECISIONS.md`.

**Alerta duplicado**: o mesmo `correlation_id` + mesmo `error_code` dentro
da mesma janela é **um** incidente, não vários. Agrupe antes de escalar.

---

## Runbooks

Cada um: sinal → impacto → verificação → contenção → recuperação →
validação → registro → escalonamento → encerramento.

### 1. Vazamento ou tentativa cross-tenant — SEV-0

- **Sinal**: log com `error_code=TENANT_SCOPE_ERROR` e `severity=critical`; ou relato.
- **Impacto**: dado de escola A visível para escola B. Potencialmente dado de menores.
- **Verificação**: `bun run security-test:cross-tenant` contra staging. Confirme se a tentativa **teve sucesso** (vazou) ou foi **bloqueada** (o guard funcionou — isso é SEV-2, não SEV-0).
- **Contenção**: se vazou, revogue o acesso do papel envolvido e desabilite a rota/RPC afetada. Não espere o diagnóstico.
- **Recuperação**: migration forward-only corrigindo a policy/RPC. Nunca editar migration já aplicada.
- **Validação**: `bun run security-test:cross-tenant` + `bun run check-rls` verdes.
- **Registro**: `QUALITY_LEDGER.md` + `DECISIONS.md` (é decisão estrutural).
- **Escalonamento**: founder imediatamente. Avaliar dever de notificação LGPD (decisão jurídica — `EXTERNAL_ACTIONS.md` #6).
- **Encerra quando**: teste adversarial verde em staging **e** causa raiz corrigida por migration, não por workaround.

### 2. Webhook parado ou duplicado — SEV-1

- **Sinal**: `bun run billing:reconcile` acusa `webhook_preso`; ou linhas `result='processing'`/`'error'` com `attempt_count` alto.
- **Impacto**: pagamento aprovado sem assinatura ativada. Cliente pagou e não tem acesso.
- **Verificação**: `SELECT event_ref, event_status, result, attempt_count, error FROM payment_webhook_events WHERE result <> 'processed' ORDER BY received_at DESC;`
- **Contenção**: nenhuma ação destrutiva. O ledger já impede duplicação — reenviar é seguro.
- **Recuperação**: reenviar a notificação pelo painel do Mercado Pago. A dedup por `(provider, event_ref, event_status)` garante que reprocessar não duplica.
- **Validação**: `result='processed'` + `bun run billing:reconcile` sem divergência crítica.
- **Registro**: `QUALITY_LEDGER.md`.
- **Escalonamento**: founder se afetar cliente pagante.
- **Encerra quando**: reconciliação limpa.

### 3. Purchase intent sem assinatura — SEV-1

- **Sinal**: `billing:reconcile` → `pagamento_sem_assinatura`.
- **Impacto**: cliente pagou, escola não existe/não foi ativada.
- **Verificação**: `SELECT * FROM purchase_intents WHERE status='paid' AND school_id IS NULL;`
- **Contenção**: não recriar a escola à mão — isso mascara a causa e cria divergência nova.
- **Recuperação**: identifique o `external_reference` e reenvie o webhook (runbook 2). Se o webhook nunca chegou, verifique `notification_url` da preferência.
- **Validação**: assinatura ativa + `subscription_transitions` com a transição registrada.
- **Registro**: `QUALITY_LEDGER.md`.
- **Escalonamento**: founder (cliente pagante sem serviço).
- **Encerra quando**: reconciliação limpa e cliente com acesso.

### 4. Assinatura ativa sem pagamento — SEV-1

- **Sinal**: `billing:reconcile` → `assinatura_ativa_sem_pagamento`.
- **Impacto**: serviço entregue sem receita — ou provisionamento assistido não marcado.
- **Verificação**: confira `contract_type`. Se for `assisted_manual`, é **esperado** (piloto assistido) e o alerta é falso-positivo. Se for `subscription` sem `mp_payment_id`, é divergência real.
- **Contenção**: nenhuma — não suspenda cliente sem confirmar. Suspender por engano é pior que a divergência.
- **Recuperação**: se foi provisionamento manual não marcado, corrija `contract_type` via `admin_provision_pilot`. Se foi ativação indevida, investigue a origem em `subscription_transitions`.
- **Validação**: reconciliação limpa.
- **Registro/Escalonamento/Encerra**: como acima.

### 5. Importação CSV parcialmente concluída — SEV-2

- **Sinal**: `csv_import_batches` com `failed_count > 0`, ou usuário relata alunos faltando.
- **Impacto**: parte da turma sem acesso.
- **Verificação**: `SELECT row_results FROM csv_import_batches WHERE correlation_id='<id>';` — cada linha traz o `outcome`.
- **Contenção**: nenhuma. A importação é idempotente.
- **Recuperação**: corrija as linhas com problema no CSV e reenvie **com o mesmo `correlation_id`** se for retry do mesmo lote, ou um novo se for um lote diferente. Linhas já criadas não duplicam.
- **Validação**: `outcome` esperado para cada linha; `get_school_seat_usage` coerente.
- **Registro**: só se recorrente.
- **Encerra quando**: contagem bate com o esperado.
- **Atenção**: `seat_limit_reached` não é erro de sistema — é o plano cheio. Isso é conversa comercial, não incidente.

### 6. Migration com falha — SEV-1

- **Sinal**: `supabase db push` falhou, ou health check com `migrations=down`.
- **Impacto**: schema inconsistente; funções críticas podem estar ausentes.
- **Verificação**: `bun run check-migration-parity` local + `GET /health` no ambiente.
- **Contenção**: **não** aplicar mais migrations por cima. Congele o deploy.
- **Recuperação**: forward-fix — **nova** migration corrigindo. Nunca editar uma já aplicada (regra permanente do repo). Em staging, `supabase db reset` é aceitável; em produção, jamais sem autorização explícita.
- **Validação**: `/health` com `migrations=ok` e `critical_functions=ok`.
- **Registro**: `QUALITY_LEDGER.md`.
- **Encerra quando**: health verde e smoke test passa.

### 7. Rollback de release — SEV-1

- **Sinal**: release promovida quebrou fluxo crítico.
- **Impacto**: variável.
- **Verificação**: `bun run check-release-gate` no commit suspeito; `/health`.
- **Contenção**: reverter o **frontend** (rápido e seguro). Migrations **não** são revertidas — são forward-only.
- **Recuperação**: se o problema é de schema, forward-fix (runbook 6). Se é de código, deploy do commit anterior.
- **Validação**: smoke test de staging verde.
- **Registro**: `QUALITY_LEDGER.md`.
- **Encerra quando**: smoke verde + causa raiz com correção planejada.
- **Ver**: `docs/operations/release-policy.md`.

### 8. Provedor de IA indisponível — SEV-2

- **Sinal**: log `PROVIDER_ERROR` em funções de IA; `/health` com `ai_provider=down`.
- **Impacto**: funcionalidades de IA fora. Núcleo (check-in, missões, diagnóstico) **não** depende disso.
- **Verificação**: `/health`; logs das funções de IA.
- **Contenção**: nenhuma — `PROVIDER_ERROR` já é retryable e a UI degrada.
- **Recuperação**: aguardar o provedor. Se prolongado, comunicar degradação.
- **Validação**: `/health` com `ai_provider=ok`.
- **Encerra quando**: chamadas voltam a responder.

### 9. Supabase indisponível — SEV-1

- **Sinal**: `/health` com `database=down`; erros generalizados.
- **Impacto**: aplicação inteira fora.
- **Verificação**: `GET /health?probe=live` (deve responder mesmo com banco fora) + status page do Supabase.
- **Contenção**: nada a fazer no código — é infraestrutura do provedor.
- **Recuperação**: acompanhar o provedor. Não tentar failover improvisado.
- **Validação**: `/health` healthy + smoke test.
- **Escalonamento**: founder (impacto total).
- **Encerra quando**: health verde de forma estável.

### 10. Solicitação LGPD pendente — SEV-2

- **Sinal**: `lgpd_data_requests` com `status='pending'` há mais de ~10 dias (prazo legal é 15).
- **Impacto**: descumprimento de prazo legal.
- **Verificação**: `SELECT id, request_type, requested_at FROM lgpd_data_requests WHERE status='pending' ORDER BY requested_at;`
- **Contenção**: priorizar as mais antigas.
- **Recuperação**: exportação tem fluxo automatizado (`lgpd-export-data`). **Eliminação/anonimização não tem processador** — é gap conhecido (Onda 3), exige ação manual e decisão jurídica.
- **Validação**: `status` atualizado e titular notificado.
- **Registro**: obrigatório — trilha de conformidade.
- **Escalonamento**: founder + jurídico.
- **Encerra quando**: solicitação atendida dentro do prazo.

### 11. Secret potencialmente comprometido — SEV-0

- **Sinal**: chave em log/commit/print; acesso anômalo.
- **Impacto**: depende da chave. `SUPABASE_SERVICE_ROLE_KEY` contorna toda a RLS — comprometimento = acesso total.
- **Verificação**: `bun run check-env` (garante que service_role não vai ao bundle); `git log -S '<prefixo>'`.
- **Contenção**: **rotacionar imediatamente**, antes de investigar o alcance.
- **Recuperação**: nova chave nos secrets do ambiente; redeploy das funções.
- **Validação**: chave antiga rejeitada; `/health` verde com a nova.
- **Registro**: obrigatório.
- **Escalonamento**: founder imediatamente.
- **Encerra quando**: chave rotacionada **e** confirmado que a antiga não funciona mais.
- **Nunca**: remover o commit e considerar resolvido — o histórico do git é público para quem já clonou.

### 12. Crescimento anormal de custo de IA — SEV-2

- **Sinal**: `ai_usage_log` com volume/custo fora do padrão.
- **Impacto**: custo. Pode indicar abuso ou loop.
- **Verificação**: `SELECT school_id, COUNT(*), SUM(cost_usd) FROM ai_usage_log WHERE created_at > now() - interval '24 hours' GROUP BY 1 ORDER BY 3 DESC;`
- **Contenção**: `check_ai_rate_limit` já limita por usuário/plano. Se um tenant destoa, avaliar limite específico.
- **Recuperação**: identificar se é uso legítimo (turma grande) ou loop/abuso.
- **Validação**: custo/hora volta ao padrão.
- **Registro**: se recorrente, vira decisão de produto (quota por tenant).
- **Encerra quando**: causa identificada e contida.
