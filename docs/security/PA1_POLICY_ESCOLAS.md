# PA1: escrita ampla em `school_nodes` (23/11/2026; revisado em 23/11/2026)

**Status: PROPOSTA NÃO APLICADA. NÃO está pronta para aplicar.**

Pendências e bloqueios:
- **H2** (banco isolado): BLOCKED.
- **PB1–PB4**: decisões abertas (§5).
- **T5**: o perfil ainda pode trocar o próprio `school_id`; precisa ser corrigido antes ou junto.
- **Origem desconhecida** da policy de leitura de produção (§2).
- Revisão final com o auditor Supabase.

SQL: [pa1-school-nodes-policy-proposal.sql](pa1-school-nodes-policy-proposal.sql). Origem do achado: [Q4C_PROCEDIMENTO_CRIACAO_CONTA.md](Q4C_PROCEDIMENTO_CRIACAO_CONTA.md).

Legenda:
- **[P]** confirmado em produção (consulta somente de leitura, autorizada pela proprietária em 23/11; §2);
- **[R]** confirmado no repositório;
- **[I]** inferência;
- **[?]** não confirmado.

## 1. O problema

A policy `"Admins can manage school nodes"` (`20260308230301:100`) [R] [P]:

```sql
FOR ALL TO authenticated USING (is_admin(auth.uid()) OR has_role(auth.uid(), 'gestor_escolar'))
```

- Não tem `WITH CHECK`, então o `USING` vale também para INSERT e UPDATE.
- Não há restrição por coluna: em produção, `authenticated` tem UPDATE nas 16 colunas [P].
- Nenhuma migration posterior a substitui [R].

Consequências para **qualquer** `gestor_escolar`, pela API REST com a própria sessão:

| # | O que pode fazer | Efeito |
|---|---|---|
| E1 | **Apagar qualquer escola, inclusive a própria** | Ver §1.1 |
| E2 | Alterar qualquer escola: nome, `certification_level` (selo), `total_xp`, `school_id` | Adulteração cross-tenant; selo e XP falsos; troca de chave que desalinha o escopo |
| E3 | **Criar escola** direto | Contorna D2-B; o gatilho cria trial de 30 dias |

**Severidade: P1, com efeito destrutivo (E1).** Hoje há 1 escola em produção [P]:
- o alcance **entre escolas** é nulo na prática [I];
- **E1 sobre a própria escola já é possível hoje** [P]+[R]+[I].

### 1.1 Risco de exclusão da escola e dos dados relacionados

Um `DELETE` em `school_nodes`, possível hoje para qualquer gestor, causa:

| Efeito | Tabelas | Classe |
|---|---|---|
| **Apaga em cascata** (`ON DELETE CASCADE`) | `subscriptions` (estado de cobrança e trial), `onboarding_state`, `onboarding_events`, `csv_import_batches` | [R] |
| Desvincula (`ON DELETE SET NULL`) | `purchase_intents` (compra perde a escola) | [R] |
| **Fica órfão** (coluna `school_id` em texto, sem FK) | `profiles`, `class_teams`, `invite_tokens` e outras tabelas por escola: as linhas ficam, mas apontam para uma escola inexistente | [R] (`class_teams`), [I] (demais) |

**Consequências:**
- Com a policy de leitura de produção, todas as pessoas da escola deixam de ver a própria escola [I].
- A recuperação exigiria backup. Não foi verificado se há backup ou PITR no plano [?].
- Não há registro em `audit_log` para essa exclusão [R].

## 2. Estado confirmado em produção (23/11)

**Consulta somente de leitura, autorizada pela proprietária na sessão ("Sim, só leitura"):**
- conector Lovable, projeto do site oficial `kyiovirzsjhltxyhwakf`;
- um único `SELECT` em catálogos (`pg_policies`, `pg_class`, `information_schema`) e duas contagens;
- nenhuma linha individual nem dado pessoal; nada alterado.

| Item | Produção [P] | Repositório [R] |
|---|---|---|
| RLS em `school_nodes` | ligado | ligado |
| Policy de escrita | `"Admins can manage school nodes"`, `ALL`, sem `WITH CHECK` | igual |
| Policies de leitura | **só** `"Members view own school node"` (PERMISSIVE, `authenticated`): `school_id = get_user_school_id(auth.uid()) OR is_admin(auth.uid())` | `"Anyone can view school nodes"` (`authenticated`, `true`) e `"Anon can view school nodes for signup"` (`anon`, `true`); **sem** a policy de produção |
| Privilégios de tabela (`anon`, `authenticated`) | todos: SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER | sem `GRANT`/`REVOKE` no repositório (padrão da plataforma [I]) |
| UPDATE por coluna (`authenticated`) | 16 colunas (todas) | — |
| Escolas / com selo diferente de `none` | 1 / **0** | — |

**Divergência de leitura:** a origem de `"Members view own school node"` é **desconhecida** [?]: pode ser migration fora do repositório, mudança manual ou edição pelo Lovable. É a segunda divergência produção × repositório, depois de F4.

**Consequência:** um banco recriado pelo repositório **abriria a leitura de todas as escolas para visitantes**. Por isso a proposta recria a policy de produção e remove as públicas (§3).

**Efeitos da leitura restrita que já valem hoje em produção** (não causados pela proposta):
- Não-admin vê só a própria escola. Conta sem escola não vê nenhuma (invalida o caminho Q4-C pelo onboarding) [I].
- Telas que listam escolas para não-admin mostram no máximo a própria [I]: `Onboarding.tsx:206`, `Auth.tsx:87` (cadastro, fechado), `MapaTerritorial.tsx:210`, `useTeamLeaderboard.tsx:73`, `useMultiLevelDashboard.tsx:121`, `useClassTeam.tsx:133`. Efeito no produto a confirmar [?].

## 3. Proposta (variante padrão = recomendações)

**Leitura (§0 do SQL):**
- Remove as duas policies públicas do repositório e recria `"Members view own school node"` exatamente como em produção, com nomes de função qualificados.
- `REVOKE SELECT` de `anon` (PB4-A).
- Em produção, a leitura não muda. Em banco recriado, fica igual à de produção.

**Escrita (§1–§4 do SQL):**

| Operação | `admin_rede` | `gestor_escolar` | demais `authenticated` | `anon` |
|---|---|---|---|---|
| SELECT | todas | própria | própria | nenhuma |
| UPDATE | todas, só colunas descritivas | **só a própria**, só colunas descritivas | nenhuma (0 linhas) | negado |
| INSERT | negado (PB1-A) | negado | negado | negado |
| DELETE | negado (PB1-A) | negado | negado | negado |
| TRUNCATE / REFERENCES / TRIGGER | negado | negado | negado | negado |

- **Colunas descritivas (PB3-A):** `node_name`, `node_motto`, `city`, `state`, `logo_url`, `primary_color`.
- **Fora:** `school_id`, `total_xp`, `certification_level` (PB2-A), `inep_code`, `ra_code`, `ra_name`, `org_id`, `created_at`, `updated_at`.
- **Funções `SECURITY DEFINER`** (gatilho de XP, RPC D2-B, checkout) não são afetadas.
- **Idempotência:** todos os `CREATE POLICY` vêm precedidos de `DROP POLICY IF EXISTS`. A migration chega ao mesmo estado partindo do repositório ou de produção.

**Dependência obrigatória: T5.** Enquanto a pessoa puder trocar o próprio `profiles.school_id` ([gate T5](season-delivery-gate-proposal.sql), parte A), o gestor muda de escola no perfil e passa a ler e editar outra.
- A proposta fecha E1 e E3 mesmo sem T5.
- **E2 entre escolas só fecha com T5.**

## 4. Revisão estática (23/11/2026)

Só leitura do repositório e do SQL proposto, com o checklist do auditor Supabase. Nada executado.

| # | Verificação | Resultado |
|---|---|---|
| RA1 | Autorização vem do banco (`is_admin`, `has_role`, `get_user_school_id`, todos `SECURITY DEFINER`), não do cliente | OK [R] |
| RA2 | `USING` e `WITH CHECK` presentes e iguais nas duas policies de UPDATE | OK |
| RA3 | UPDATE pela API também exige visibilidade por SELECT; leitura e escrita têm o mesmo escopo (admin todas, gestor própria) | OK |
| RA4 | `REVOKE` de UPDATE na tabela seguido de `GRANT` por coluna: ordem correta; o admin também fica limitado às colunas (decisão PB3) | OK, ver PB3 |
| RA5 | TRUNCATE (não filtrado por RLS), REFERENCES e TRIGGER revogados de `anon`/`authenticated`; nenhum uso pelo cliente encontrado | OK [R] |
| RA6 | `REVOKE SELECT` de `anon`: nenhum fluxo anônimo ativo depende dele (o cadastro está fechado; `Auth.tsx:87` já recebe lista vazia em produção) | OK [R]/[I]; funções `SECURITY INVOKER` chamadas por `anon` que leiam a tabela não foram encontradas [?] |
| RA7 | Idempotência entre repositório e produção (`DROP … IF EXISTS`) | OK |
| RA8 | Exclusão (E1) só deixa de ser possível pelo cliente; não há proteção contra exclusão por `service_role` ou por funções | Aceitável; exclusão vira procedimento administrativo (PB1) |
| RA9 | T5 contorna o escopo "própria escola" | **Bloqueio** (§3) |
| RA10 | O padrão de privilégios totais de `anon`/`authenticated` provavelmente vale para **outras tabelas** [I] | Fora do escopo; registrar para auditoria ampla |

## 5. Decisões abertas

| # | Pergunta | Recomendação | Impacto |
|---|---|---|---|
| **PB1** | O admin pode criar ou apagar escola direto pela API? | **A. Não**: só RPC `SECURITY DEFINER`; exclusão por procedimento administrativo com decisão registrada | O botão "criar escola" do `AdminUsers` passa a dar erro (já exibido); trocar pela RPC D2-B |
| **PB2** | Quem grava o selo? | **A. RPC** que recalcula os critérios no servidor | `Certificacao` deixa de atualizar o nível até existir a RPC. Produção tem 0 selos, então não há urgência |
| **PB3** | Que colunas o cliente altera? | **A. Só descritivas** | INEP, região e organização por RPC administrativa auditada (a propor) |
| **PB4** | Leitura anônima de escolas | **A. Nenhuma** (igual à produção), também no privilégio | Se o cadastro reabrir com lista de escolas, decidir de novo. Hoje D1-C mantém o cadastro fechado |

## 6. Casos de teste (para H2; escritos, não executados)

**Fixture sintética:**
- escolas X e Y;
- admin A1; gestor G1 (X); professor P1 e estudante E1 (X); conta sem escola S1; `anon`;
- uma linha de Y em cada tabela com FK, mais um perfil e uma turma de Y.

**Permitidos**

| # | Chamada | Esperado |
|---|---|---|
| PS1 | A1 altera `node_name` de Y | 1 linha |
| PS2 | G1 altera `node_motto` de X | 1 linha; `updated_at` pelo gatilho |
| PS3 | E1 ganha XP | `total_xp` de X aumenta (gatilho `DEFINER`) |
| PS4 | RPC D2-B (quando aplicada) e checkout criam escola | Criadas; trial pelo gatilho |
| PS5 | A1 lista escolas | X e Y |
| PS6 | G1, P1 e E1 listam escolas | Só X |

**Negados**

| # | Chamada | Esperado |
|---|---|---|
| PN1 | G1 altera `node_name` de Y | 0 linhas |
| PN2 | G1 **apaga** Y | Erro de permissão; Y, dependentes em cascata, `purchase_intents` e órfãos potenciais intactos |
| PN3 | G1 **apaga X (própria)** | Erro de permissão; `subscriptions`/`onboarding_*`/`csv_import_batches` de X intactos |
| PN4 | G1 insere escola | Erro de permissão |
| PN5 | G1 altera `certification_level`, `total_xp` ou `school_id` de X | Erro de permissão (coluna) |
| PN6 | P1/E1 alteram X | 0 linhas |
| PN7 | `anon` lê, insere, altera ou apaga | Leitura: erro de permissão (PB4-A); escrita: erro de permissão |
| PN8 | A1 insere ou apaga direto (PB1-A) | Erro de permissão |
| PN9 | A1 altera `inep_code`/`org_id` (PB3-A) | Erro de permissão |
| PN10 | **Com T5 aberto:** G1 troca o próprio `school_id` para Y e altera Y | **Sucesso hoje**: documenta a dependência. Com T5: troca negada e PN1 vale |
| PN11 | Regressão: `Certificacao` emite selo | Selo inserido; nível negado (PB2-A); a tela não mostra o erro (registrar) |
| PN12 | S1 (sem escola) lista escolas | 0 linhas (igual à produção) |
| PN13 | `authenticated` executa TRUNCATE em `school_nodes` | Erro de permissão |

**Invariantes:**
- nenhuma escola criada ou apagada por cliente;
- `total_xp` só muda pelo gatilho;
- contagens dependentes de X e Y iguais antes e depois de PN2 e PN3;
- **paridade:** aplicada sobre um banco recriado pelo repositório, `pg_policies` de `school_nodes` contém exatamente `"Members view own school node"`, `"school_nodes_admin_update"` e `"school_nodes_gestor_update_own"`.

## 7. Fora desta proposta

- `class_teams` já foi corrigida em `20260725170000` [R]; serve de referência de estilo.
- `Certificacao.tsx` e `AdminUsers.tsx` não conferem erros (PA2); mudança de UI em PR próprio no mesmo ciclo.
- RPC de selo (PB2-A) e RPC administrativa de identificadores (PB3-A): propostas próprias.
- Auditoria ampla de privilégios de tabela de `anon`/`authenticated` (RA10).
- Backup/PITR para recuperar exclusões (§1.1) [?].

## 8. Ordem sugerida

1. Decisões PB1–PB4.
2. Esclarecer a origem da policy de leitura de produção. Se foi mudança manual, a migration canônica passa a registrá-la.
3. Prova em H2 junto de T5 (parte A do gate) e da D2-B.
4. Migration canônica separada, depois da revisão final com o auditor.

A UI vai em PR próprio no mesmo ciclo.

## 9. Decisões e contenção (23/11/2026)

PB1–PB4, T5 e as opções de contenção da exclusão (K1–K5) estão preparadas para decisão em [PA1_T5_DECISOES.md](PA1_T5_DECISOES.md). **Nada foi decidido nem executado.**

Achados da preparação:
- não existe staging;
- a trava T5 do gate (A1) deixa passar o primeiro vínculo, por isso foi proposta a variante T5-A2;
- o onboarding envia `school_id: null` para papéis sem escola oficial, o que quebraria com qualquer trava T5 sem uma correção de código.
