# Auditoria Operacional de LGPD — Plano Master Plus, Onda 3

Auditoria de **código real** (não telas/documentos) dos 10 fluxos pedidos. Para
cada um: interface existente · backend existente · autorização server-side ·
cobertura de tabelas · comportamento transacional · teste automatizado ·
processo operacional externo.

Não implementei exclusão física ampla nem construí pipelines de
exclusão/anonimização sem mapear dependências — onde a ação segura não estava
clara, documentei o gap em vez de inventar um fluxo novo, conforme instruído.

---

## 1. Exportação de dados do titular

**Status: majoritariamente sólido, um caminho duplicado corrigido nesta onda.**

- **Interface**: `/meus-dados` (`MeusDados.tsx`, via `useLGPDPortal`) — formal, com histórico de solicitações.
- **Backend**: RPC `request_lgpd_export('export'|'portability', reason)` → edge function `lgpd-export-data`.
- **Autorização server-side**: RPC usa só `auth.uid()` (nunca aceita user_id do payload). Edge function **valida ownership** do `request_id` (`eq('id', request_id).eq('user_id', user.id)`) antes de processar — usuário não consegue puxar export de outro. ✅ Confirmado seguro.
- **Cobertura de tabelas**: 16 tabelas em `USER_TABLES` (`lgpd-export-data/index.ts`) — profiles, check_ins, gamification_stats, missions_completed, diagnostic_results, ai_chat_sessions, alegria_memory, academy_progress, badges_earned, xp_history, weekly_xp, notifications, evidence_items, lgpd_consent_events, store_purchases, concept_mastery, agent_goals.
- **Comportamento transacional**: não é atômico (loop de SELECTs independentes por tabela), mas cada falha de tabela individual não aborta o export inteiro (`_error: table_unavailable`) — aceitável para leitura.
- **Teste automatizado**: nenhum hoje. Cenário 7 da suíte adversarial (`scripts/security-tests/cross-tenant-adversarial.ts`) cobre "exportação solicitada por outro usuário".
- **Processo operacional externo**: nenhum — é self-service.
- **Achado corrigido nesta onda**: `Privacidade.tsx` tinha uma SEGUNDA implementação de export ad-hoc (fetch direto de 5 tabelas, sem registro em `lgpd_data_requests`, sem hash, sem audit trail) — não era insegura (RLS aplicada normalmente), mas fragmentava o histórico do usuário. Removida; botão agora leva a `/meus-dados`.

## 2. Exclusão e anonimização

**Status: GAP REAL confirmado — request é aceita e registrada, mas nunca processada.**

- **Interface**: `/meus-dados` oferece "Eliminar dados" (`type: 'deletion'`, rotulado "Anonimização irreversível").
- **Backend**: `request_lgpd_export('deletion', ...)` cria a linha em `lgpd_data_requests` com `status='pending'` e grava `audit_log`. **Isso é tudo** — não existe edge function, cron ou trigger que processe `request_type='deletion'` e efetivamente delete/anonimize qualquer coisa.
- **Autorização server-side**: a criação da solicitação é segura (mesma RPC do item 1). O problema não é autorização, é ausência de processamento.
- **Cobertura de tabelas**: N/A — nada é executado.
- **Comportamento transacional**: N/A.
- **Teste automatizado**: nenhum (não há o que testar além da criação da solicitação).
- **Processo operacional externo**: **hoje, 100% manual** — se alguém pedir exclusão, só um humano olhando a tabela `lgpd_data_requests` (via `/meus-dados` do lado do usuário, sem visão admin dedicada) saberia que precisa agir.
- **Achado corrigido nesta onda**: `Privacidade.tsx` tinha um botão "Solicitar exclusão da conta" que **não fazia NADA no backend** — só um toast de confirmação falsa ("Solicitação de exclusão registrada"), zero linha gravada. Isto é mais grave que "não processado": era **desonesto** com o usuário sobre um direito legal sendo exercido. Corrigido: aponta para `/meus-dados`, que ao menos grava a solicitação de verdade.
- **Por que não implementei o processamento agora**: exclusão/anonimização toca ≥16 tabelas com FKs, dado agregado (scoreboard, gamification_stats de turma), possível retenção legal (contratos, faturas — `subscriptions`/`purchase_intents`), e integridade referencial com `auth.users`. Construir isso sem mapear cada dependência seria exatamente "exclusão física ampla sem análise" — a instrução explícita foi para não fazer isso. **Recomendação para uma onda futura dedicada**: (a) view/RPC que mapeia todas as tabelas com `user_id` de um titular específico, (b) decisão por tabela: anonimizar (zerar PII, manter linha por integridade agregada) vs. deletar (linhas sem valor agregado), (c) processamento assíncrono com confirmação e período de arrependimento (a doc já promete 15-30 dias em `Privacidade.tsx`/`useLGPD.ts` morto — nenhum mecanismo aplica isso hoje).

## 3. Revogação de consentimento

**Status: GAP REAL — não existe nenhuma interface funcional.**

- **Interface**: nenhuma. Consentimento é capturado UMA VEZ no onboarding (`Onboarding.tsx` → `ConsentStep`, salvo como JSON snapshot em `profiles.consents`) e nunca mais editável por nenhuma tela existente.
- **Backend**: a tabela dedicada `lgpd_consent_events` existe com schema correto (`consent_type`, `granted`, `ip_hash`, `terms_version`) e RLS própria — mas o único código que já escreveu nela (`useLGPD.ts`) está morto (zero import em `src/`). Nenhum caminho vivo grava ou lê essa tabela hoje.
- **Autorização server-side**: N/A — não há RPC/edge function para isso.
- **Cobertura de tabelas**: `profiles.consents` (snapshot único) e `lgpd_consent_events` (schema pronto, não usado).
- **Comportamento transacional**: N/A.
- **Teste automatizado**: nenhum.
- **Processo operacional externo**: nenhum — usuário não tem como revogar consentimento específico hoje, mesmo que `Privacidade.tsx` afirme esse direito no texto.
- **Não corrigido nesta onda**: construir uma tela de revogação de consentimento é escopo de produto (quais granularidades de consentimento existem? o que acontece com features já habilitadas ao revogar?) — não é uma correção "tecnicamente segura" pontual, é uma decisão de UX/produto que caberia à Onda 4 (onboarding) ou a uma frente própria.

## 4. Retenção e descarte

**Status: PARCIALMENTE FECHADO (Onda 8) — artefatos de export têm purga
preparada; retenção de dados de ORIGEM continua `REVIEW_REQUIRED`.**

### 4a. Artefatos de exportação — PREPARED (Onda 8)

`scripts/lgpd/purge-expired-exports.ts` (`bun run lgpd:purge-exports`).
**Não inventa prazo**: o 30 dias já era decisão tomada e publicada em dois
lugares independentes — o default do schema
(`lgpd_data_requests.expires_at`, migration `20260427004404`, que até criou
o índice `idx_lgpd_requests_expires` pra achar os vencidos) e o texto
mostrado ao titular em `MeusDados.tsx` ("Exportações ficam disponíveis por
30 dias"). O que faltava era só o código que age sobre isso.

- **Escopo**: só cópias DERIVADAS — o arquivo no bucket `lgpd-exports` e a
  linha de `lgpd_export_artifacts`, de pedidos cujo PRÓPRIO `expires_at` já
  passou. Nunca toca dado de origem.
- **Preserva trilha**: a linha de `lgpd_data_requests` não é apagada, só vai
  para `status='expired'` (valor que `MeusDados.tsx` já sabia renderizar) —
  o registro de que o titular exerceu o direito é auditoria, não pode sumir
  junto com o arquivo.
- **Dry-run por padrão**, igual `import-members-csv` (Onda 4). Só apaga com
  `--commit` explícito.
- **Nunca executado** contra banco nenhum — PREPARED, não PROVEN.

#### Endurecimento da Onda 8A

- **4 barreiras simultâneas** para apagar (`assertDestructiveOperationAllowed`):
  ambiente classificado como staging allowlistado + guard multi-sinal
  (inclui `VITE_PRODUCT_MODE`) + `--commit` + `CONFIRM_PROJECT_REF`
  batendo com o ref carregado. Produção é recusada **por código**
  (`DENY — PRODUCTION`), e ambiente ambíguo também
  (`DENY — UNKNOWN ENVIRONMENT`) — ausência de sinal nunca é permissão.
- **Consistência storage↔banco**: processa pedido a pedido; o status só
  vira `expired` DEPOIS que o arquivo saiu de fato. Falha em qualquer
  passo marca `purge_failed` (estado intermediário explícito para
  reconciliação humana) — nunca declara purgado o que não foi.
  Não há transação entre Postgres e Storage, e o script não finge que há.
- **Idempotente**: objeto já ausente não é erro (uma execução anterior
  pode ter removido o arquivo e falhado depois). `purge_failed` NÃO é
  reprocessado automaticamente — exige investigação, não retry cego.
- **Batch limit** (`PURGE_BATCH_LIMIT`, default 100).
- **Log sem PII**: `storage_path` começa com o `user_id` do titular
  (`${user.id}/${fileName}`), então é mascarado antes de ir pro log —
  mesma disciplina de `_shared/observability.ts`.
- **Verificado ao vivo**: `--commit` contra o `.env` real (que aponta pra
  produção) é abortado; ref fora da allowlist também. 27 testes cobrem
  produção bloqueada, unknown bloqueado, commit ausente, ref confirmado
  errado e `NODE_ENV=test` sem abrir exceção.

### 4b. Retenção de dados de origem — continua `REVIEW_REQUIRED`

Quanto tempo reter check-ins após encerramento de conta? Diagnósticos NR-1
têm retenção legal mínima diferente? Isso é decisão jurídica/de negócio —
não foi inventada aqui e continua aberta.

## 5. Dados de crianças e adolescentes

**Status: GAP — schema existe, zero fluxo funcional.**

- **Interface**: nenhuma tela de captura de consentimento parental encontrada.
- **Backend**: tabela `guardian_consents` existe com schema correto (`minor_user_id`, dados do responsável, RLS: menor vê o próprio, só admin gerencia) — mas **zero referência em `src/` fora do arquivo de tipos gerado**. Nenhum código de onboarding, cadastro ou fluxo de família escreve ou lê essa tabela.
- **Autorização server-side**: N/A (tabela não é tocada por nenhum código vivo).
- **Cobertura de tabelas**: `guardian_consents` (schema pronto, dormente).
- **Comportamento transacional**: N/A.
- **Teste automatizado**: nenhum.
- **Processo operacional externo**: hoje, não há age-gating nem verificação de responsável em lugar nenhum do cadastro — um estudante menor de idade se cadastra exatamente como um adulto.
- **Não corrigido nesta onda**: implementar age-gating + fluxo de consentimento parental real é uma frente de produto própria (onde no onboarding perguntar idade? qual UX pro responsável dar consentimento — e-mail? link?) — fora do escopo de "correção tecnicamente segura pontual" desta onda. Risco jurídico material — marcar `REVIEW_REQUIRED`.

## 6. Acesso de gestores a dados individuais

**Status: já corrigido em onda anterior do próprio repo — confirmado, não uma novidade desta sessão.**

- **Interface**: dashboards de gestor (`PsychosocialDashboard.tsx` etc.) consomem RPCs agregadas (`get_copsoq_aggregated_scores`, `get_copsoq_risk_by_class`), não SELECT direto.
- **Backend**: RLS em `diagnostic_results` — migration mais recente (`20260710120000_onda3_kanon_aggregate_rpcs.sql`, do histórico do próprio repo, **anterior a este Plano Master Plus**) **removeu completamente** o SELECT direto de `gestor_escolar` — só `admin_rede` tem acesso a linha individual hoje. Gestor só vê via RPCs agregadas com clamp k-anon N≥5 (já confirmado pelo `check-rls` estático deste repo).
- **Autorização server-side**: ✅ confirmado via leitura da policy atual.
- **Cobertura de tabelas**: `diagnostic_results` (a mais sensível — COPSOQ/psicossocial).
- **Comportamento transacional**: N/A (é policy de leitura).
- **Teste automatizado**: cenário 9 da suíte adversarial completado nesta onda (ver `cross-tenant-adversarial.ts`) — prova ao vivo que `gestor_escolar` recebe 0 linhas de `diagnostic_results` de outro usuário.
- **Processo operacional externo**: nenhum necessário.
- **Achado lateral**: a própria migration já documenta a lacuna remanescente — `admin_rede` tem acesso amplo (multi-escola) a `diagnostic_results` bruto, justificado para paineis operacionais (AdminHealth/Analytics), com nota própria "aperto adicional é candidato à Onda 3b". Não é um achado novo desta sessão — já era conhecido e aceito pelo time.

## 7. Logs contendo PII ou conteúdo sensível

**Status: risco baixo, uma observação.**

- `src/lib/observability/logger.ts` é **cliente-side only** — nunca envia dado a nenhum servidor, só `console.*` no navegador do próprio usuário, buffer em memória (máx. 100 entradas, nunca persistido). Risco real de exposição é baixo (visível só a quem já tem acesso ao devtools daquele navegador).
- Edge functions usam `console.error`/`console.warn` em vários pontos (ex.: `lgpd-export-data`, `ai_usage_log` insert falhas) — esses SIM ficam retidos nos logs de function do Supabase, potencialmente visíveis a quem tem acesso ao dashboard do projeto. Nenhum caso encontrado de log deliberado de conteúdo psicossocial bruto (mensagens de chat, respostas de diagnóstico) — os `console.error` observados logam objetos de erro/mensagens técnicas, não payload de usuário.
- **Não corrigido, sem achado acionável**: nenhuma exposição concreta de PII em log encontrada nesta varredura. Recomendação leve para o futuro: padronizar `console.error(e)` de edge functions para nunca incluir `e.message` bruto quando `e` vier de uma query que poderia ecoar dado de linha (baixo risco hoje, não confirmado como problema real).

## 8. Compartilhamento de dados com provedores de IA

**Status: desenho consciente de minimização, sem achado de vazamento.**

- `ai-mentor/index.ts`: o prompt de sistema inclui nome, papel, métricas de gamificação (XP/streak) e **rótulos categóricos** de pilar PERMA+V ("Pilar Mais Forte"/"a desenvolver") — nunca o score numérico bruto. Instrução explícita no próprio prompt: "NUNCA diga ao usuário qual fator está baixo". Contexto de turma é agregado, com instrução "NUNCA mencione scores numéricos".
- "Memórias" cross-sessão (`memories[].content`) são texto livre — conteúdo depende de quem escreve a memória (fora do escopo desta auditoria verificar todos os pontos de escrita).
- **Não corrigido, sem achado acionável nesta passada**: dentro do que foi lido, o padrão já é de minimização deliberada. Auditoria completa do que entra em `content` das memórias fica como recomendação de follow-up, não um P0/P1 confirmado.

## 9. Trilha de auditoria das ações administrativas

**Status: sólida, funcionando, múltiplos consumidores reais confirmados.**

- Tabela `audit_log`: SELECT só admin (`is_admin`), INSERT permitido a `authenticated` mas **restrito a `auth.uid() = user_id`** (cada um só audita a si mesmo — não é possível forjar entrada em nome de outro usuário).
- **Consumidores reais confirmados** (não é infra morta): `RouteWrappers.tsx` (acesso negado), `DiagnosticResultsDashboard.tsx`, `readinessExport.ts` ("Toda exportação é registrada"), `Relatorios.tsx`, mais o `request_lgpd_export` RPC. `AdminAuditLog.tsx` lê via `get_audit_log_filtered` RPC.
- **Correção que eu quase fiz e não fiz**: cheguei a considerar restringir o INSERT só a `SECURITY DEFINER`, mas confirmei 4 consumidores client-side legítimos antes — restringir teria QUEBRADO funcionalidade real. Registrado aqui para não repetir o erro numa auditoria futura.
- **Teste automatizado**: nenhum dedicado hoje; fora do escopo dos 9 cenários pedidos.

## 10. Encerramento de tenant e offboarding

**Status: GAP — não existe.**

- Nenhuma função, RPC ou fluxo de "encerrar escola"/"offboarding" encontrado em migrations ou edge functions.
- Mesma classe de gap do item 2 (exclusão) — offboarding de tenant inteiro tem as mesmas questões de dependências, integridade referencial e retenção, multiplicadas por todos os usuários daquela escola.
- **Não implementado nesta onda** — mesma justificativa do item 2. Recomendação: tratar como extensão natural de uma futura pipeline de exclusão/anonimização, não como fluxo separado do zero.

---

## Resumo de achados corrigidos nesta onda

1. `Privacidade.tsx`: botão de exclusão 100% falso (zero escrita) → agora rotea pro fluxo real.
2. `Privacidade.tsx`: export duplicado sem audit trail → consolidado no fluxo formal.

## Resumo de gaps confirmados, não corrigidos (fora de escopo de correção pontual segura)

| # | Gap | Por que não corrigido agora |
|---|---|---|
| 2 | Exclusão/anonimização sem processamento | Precisa mapear dependências de ≥16 tabelas antes — instrução explícita para não fazer exclusão ampla sem isso |
| 3 | Revogação de consentimento sem interface | Decisão de produto/UX, não correção pontual |
| 4 | Retenção/descarte sem automação | **Parcial (Onda 8)**: purga de artefatos de export PREPARED (prazo já era decisão publicada, só faltava o código); retenção de dado de ORIGEM continua `REVIEW_REQUIRED` |
| 5 | Dados de menores sem age-gating/consentimento parental | Decisão de produto + risco jurídico material — `REVIEW_REQUIRED` |
| 10 | Offboarding de tenant inexistente | Mesma classe do item 2, escala maior |
