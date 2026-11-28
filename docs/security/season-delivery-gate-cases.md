# Casos allow/deny — entregas da temporada (gates T5 e T4b–d)

**Status: ESCRITO, NÃO EXECUTADO.** Nenhum caso foi rodado. Nada aqui prova isolamento.
Referem-se a [season-delivery-gate-proposal.sql](season-delivery-gate-proposal.sql) (PROPOSTA NÃO APLICADA).
A execução só pode ocorrer em banco **isolado** e descartável, pelo
[procedimento de homologação](../engineering/local-homologation-procedure.md), hoje **BLOCKED**.
Preparado em 21/11/2026 (Incremento 4).

## Como executar quando desbloqueado

- **Canal A — API direta:** PostgREST/RPC com o JWT de cada persona, sem usar a UI nem o adaptador em memória.
- **Canal B — pgTAP:** dentro do banco, com `SET LOCAL ROLE authenticated` e `request.jwt.claims` da persona, para policies, funções e triggers.
- **Resultado:** cada caso registra o HTTP/SQLSTATE e o número de linhas afetadas antes e depois.
- **Regra de leitura dos resultados:**
  - um DENY só passa se **nada mudou** no banco;
  - um ALLOW só passa se a mudança é **exatamente** a esperada.

## Pré-condições a confirmar antes de interpretar resultados

| # | Pré-condição | Por quê |
|---|---|---|
| P1 | As funções SECURITY DEFINER pertencem ao dono das tabelas e as tabelas **não** usam `FORCE ROW LEVEL SECURITY` | As funções precisam ignorar as RESTRICTIVE de escrita (A3/A4) |
| P2 | Grants efetivos de `authenticated` em `evidence_items`, `evidence_reviews` e `profiles` (inspeção com `scripts/lib/effective-rls-policy.ts`) | Policies sem grant ou grant sem policy mudam o resultado |
| P3 | Contagem de linhas existentes por `scope_type` em `evidence_items` | `evidence_items_season_delivery_shape` é `NOT VALID` |
| P4 | Decisões C1–C7 da PARTE C, ou uma variante de teste marcada como provisória | C3 faz todo ALLOW de professor falhar fechado |

**Consequência de C3:** enquanto a atribuição docente não tiver contrato, os casos marcados *(depende de C3)* devem **falhar** (DENY). Isso é o comportamento seguro proposto, não um defeito. Para exercitar os ALLOW de professor, a homologação precisa de uma variante de `season_delivery_is_class_mentor` aprovada.

## Fixture sintética (duas escolas)

Todos os e-mails são `.invalid`. Nenhum dado real.

| Persona | Papel (`user_roles`) | `profiles.school_id` / `class_id` | Vínculo de turma |
|---|---|---|---|
| `estA1` | estudante | `escola-a` / `7A` | membro de `turma-A-7A` |
| `estA2` | estudante | `escola-a` / `7A` | membro de `turma-A-7A` |
| `estA3` | estudante | `escola-a` / `8A` | membro de `turma-A-8A` |
| `estB1` | estudante | `escola-b` / `7B` | membro de `turma-B-7B` |
| `profA` | professor_mentor | `escola-a` | **mentor atribuído** de `turma-A-7A` (depende de C3) |
| `profA-sem` | professor_mentor | `escola-a` | **sem** atribuição |
| `profB` | professor_mentor | `escola-b` | mentor de `turma-B-7B` (depende de C3) |
| `gestA` | gestor_escolar | `escola-a` | — |
| `gestB` | gestor_escolar | `escola-b` | — |
| `semVinculo` | estudante | `NULL` / `NULL` | nenhum |
| `admin` | admin_rede | `NULL` | — |
| `anon` | (sem JWT) | — | — |

**Linhas `season_delivery`**, provisionadas pelo servidor (C4 pendente; na fixture, inseridas como `postgres`):

| ID | Linha |
|---|---|
| `D-A1-E01` | `estA1`, `turma-A-7A`, `S01:E01`, `required=true`, `available` |
| `D-A2-E01` | `estA2`, `turma-A-7A`, `S01:E01`, `submitted` |
| `D-A3-E01` | `estA3`, `turma-A-8A`, `S01:E01`, `submitted` |
| `D-B1-E01` | `estB1`, `turma-B-7B`, `S01:E01`, `submitted` |
| `D-A1-E02` | `estA1`, `S02:E02`, `depends_on=DEP-A`, `available` |
| `D-B1-E02` | `estB1`, `S02:E02`, `depends_on=DEP-B`, `available` |

**Demais objetos:**
- `DEP-A` (escola-a, `S02:E02`, não resolvida) e `DEP-B` (escola-b, idem).
- Rubrica `S01:E01` = {pacto, observacao}, `min_level=2`, versão `prop-0`, marcada como **provisória**.
- Uma temporada ativa.

## Casos

Legenda do mecanismo: **A1–A4, B1–B9** referem-se às seções da proposta SQL. **RLS** = policy; **FN** = verificação dentro da função; **GRANT** = privilégio.

### Leitura

| # | Preparação | Ação | Esperado | Mecanismo |
|---|---|---|---|---|
| L1 | fixture | `estA1` faz SELECT em `evidence_items` com `scope_type=season_delivery` | ALLOW: só `D-A1-E01` e `D-A1-E02` | RLS permissiva "own" + B5 |
| L2 | fixture | `estA1` faz SELECT de `D-A2-E01` por ID | DENY: 0 linhas | B5 (RESTRICTIVE) |
| L3 | fixture | `profA` faz SELECT da temporada | ALLOW (*depende de C3*): `D-A1-E01`, `D-A2-E01`; nunca `D-A3`/`D-B1`. **Até C3: 0 linhas** | B5 + `season_delivery_is_class_mentor` |
| L4 | fixture | `profA-sem` faz SELECT | DENY: 0 linhas | B5 (sem atribuição) |
| L5 | fixture | `profB` faz SELECT de `D-A2-E01` | DENY: 0 linhas | B5 (escola ≠) |
| L6 | fixture | `gestA` faz SELECT direto em `evidence_items` (season) | DENY de conteúdo: 0 linhas, mesmo existindo a permissiva "Mentors view school evidence" | B5 (RESTRICTIVE exclui gestão) |
| L7 | fixture | `gestA` faz SELECT em `evidence_reviews` de `D-A2-E01` | DENY: 0 linhas | B5 (reviews) |
| L8 | fixture | `gestA` chama `season_delivery_counts(season, 'S01:E01')` | ALLOW: só contagens por status da escola-a, sem `notes`/`user_id` | B9 (FN + forma do retorno) |
| L9 | fixture | `gestB` chama `season_delivery_counts` | ALLOW: só escola-b (1 `submitted`) | B9 |
| L10 | fixture | `profA` chama `season_delivery_counts` | DENY `not_found_or_out_of_scope` | B9 (papel) |
| L11 | fixture | `anon` faz SELECT ou chama qualquer função da fatia | DENY: 401/permission denied | GRANT (REVOKE de anon) |
| L12 | fixture | `admin` faz SELECT de linhas season | DENY de conteúdo: 0 linhas (agregado da rede pendente em C5) | B5 |

### Envio, rascunho e reenvio (estudante)

| # | Preparação | Ação | Esperado | Mecanismo |
|---|---|---|---|---|
| E1 | `D-A1-E01` available | `estA1` chama `student_action(start, expected='available')` | ALLOW: `draft`, `notes NULL` | B6 |
| E2 | após E1 | `save_draft(expected='draft', 'Pacto…')` | ALLOW: `draft` com texto | B6 |
| E3 | após E2 | `submit(expected='draft')` | ALLOW: `submitted`, `submitted_at` preenchido, **mesmo ID** | B6 |
| E4 | após E3 | `submit` de novo (`expected='submitted'`) | DENY `invalid_transition`; nada muda | B6 (repetição) |
| E5 | `draft` sem texto | `submit` | DENY `invalid_transition` | B6 |
| E6 | E1 feito | duas sessões de `estA1` fazem `save_draft(expected='draft')` e `submit(expected='draft')` ao mesmo tempo | Uma vence; a outra recebe `stale_state` ou é aplicada **depois**, sem estado intermediário inválido | B6 (`FOR UPDATE` + estado esperado) |
| E7 | fixture | `estA1` chama `student_action` em `D-A2-E01` | DENY `not_found_or_out_of_scope` | B6 (dono) |
| E8 | fixture | `estB1` chama a ação em `D-A1-E01` | DENY, mesma mensagem | B6 (dono + escola) |
| E9 | fixture | `estA1` faz UPDATE direto `status='approved'` em `D-A1-E01` | DENY: 0 linhas | A3 (RESTRICTIVE update) |
| E10 | fixture | `estA1` faz INSERT direto de linha `season_delivery` | DENY: violação de RLS | A3 (RESTRICTIVE insert) |
| E11 | fixture | `estA1` faz DELETE direto da própria linha | DENY: 0 linhas | A3 (e ausência de permissiva) |
| E12 | `D-A1-E02` + `DEP-A` não resolvida | `start` | DENY `dependency_pending` | B6 (dependência) |
| E13 | após R5 (ajuste) | `save_draft(expected='needs_revision')` e depois `submit(expected='draft')` | ALLOW: reenvio com o mesmo ID; revisões anteriores intactas | B6 + histórico append-only |
| E14 | `semVinculo` com uma linha forjada pelo admin para ele, `school_id='escola-a'` | `semVinculo` chama `start` | DENY `not_found_or_out_of_scope` (`get_user_school_id` é NULL) | B6 (vínculo ausente) |
| E15 | temporada `is_active=false` | qualquer ação do estudante | DENY `season_inactive` | B6 |
| E16 | fixture | INSERT direto de `evidence_items` com `scope_type='practice'` pelo próprio usuário | ALLOW (comportamento atual preservado) | A3 não afeta outros escopos |

### Revisão, pedido de ajuste e aceite (professor)

| # | Preparação | Ação | Esperado | Mecanismo |
|---|---|---|---|---|
| R1 | `D-A2-E01` submitted | `profA` chama `review(in_review, expected='submitted')` | ALLOW (*C3*): `in_review` + 1 linha de revisão. **Até C3: DENY** | B7 |
| R2 | fixture | `profA-sem` chama `review` em `D-A2-E01` | DENY `not_found_or_out_of_scope` | B7 (atribuição) |
| R3 | fixture | `profA` chama `review` em `D-A3-E01` (outra turma) | DENY | B7 (atribuição) |
| R4 | fixture | `profB` chama `review` em `D-A2-E01` (outra escola) | DENY | B7 (escola) |
| R5 | após R1 | `review(needs_revision, notes='Inclua exemplo')` | ALLOW (*C3*): `needs_revision`, revisão com `notes` | B7 |
| R6 | após R1 | `needs_revision` sem `notes` | DENY `invalid_input` | B7 |
| R7 | após R1 | `approved` com rubrica `{pacto:2}` (incompleta) | DENY `rubric_incomplete_or_below_min` | B7 + B4 |
| R8 | após R1 | `approved` com `{pacto:1, observacao:3}` | DENY (abaixo do mínimo) | B7 + B4 |
| R9 | após R1 | `approved` com `{pacto:2, observacao:2}` | ALLOW (*C3*): `approved`; `rubric_snapshot` com `_rubric_version` | B7 |
| R10 | `D-A2-E01` submitted | `approved` direto, sem passar por `in_review` | DENY `invalid_transition` | B7 |
| R11 | dois professores atribuídos à mesma turma (*C3*) | ajuste e aceite simultâneos com `expected='in_review'` | Uma decisão vence; a outra recebe `stale_state`. Nunca duas revisões finais | B7 (`FOR UPDATE` + estado esperado) |
| R12 | fixture | `profA` faz INSERT direto em `evidence_reviews` para `D-A2-E01` | DENY | A4 (RESTRICTIVE) |
| R13 | fixture | `profA` faz UPDATE/DELETE em `evidence_reviews` | DENY: 0 linhas | Ausência de permissiva (confirmar em P2) |
| R14 | `profA` também tem uma linha própria (papel duplo) | `profA` revisa a própria entrega | DENY | B7 (`user_id <> reviewer`) |
| R15 | rubrica de `S02:E02` não configurada | `approved` em uma entrega E02 | DENY `rubric_not_configured` | B7 (falha fechado) |
| R16 | `gestA` | chama `review` | DENY (papel) | B7 |

### Dependência (gestão)

| # | Preparação | Ação | Esperado | Mecanismo |
|---|---|---|---|---|
| G1 | `DEP-A` aberta | `gestA` chama `authorize_season_dependency(DEP-A)` | ALLOW: `resolved_at`/`resolved_by` preenchidos | B8 |
| G2 | após G1 | `gestA` repete | DENY `already_resolved`; autor e horário inalterados | B8 (repetição) |
| G3 | `DEP-A` aberta | `gestB` autoriza `DEP-A` | DENY `not_found_or_out_of_scope` | B8 (escola) |
| G4 | `DEP-A` aberta | `profA` ou `estA1` autoriza | DENY | B8 (`owner_role`) |
| G5 | fixture | `gestA` faz UPDATE direto em `season_delivery_dependencies` | DENY | GRANT (sem UPDATE) + sem policy |
| G6 | fixture | `gestA` faz SELECT de dependências | ALLOW: só escola-a | B3 (policy de leitura) |
| G7 | após G1 | `estA1` faz `start` em `D-A1-E02` | ALLOW: `draft` | B6 |
| G8 | após G1 | `estB1` faz `start` em `D-B1-E02` | DENY `dependency_pending` (`DEP-B` continua aberta) | B6 (dependência por escola) |

### Vínculo de escola e turma (T5)

| # | Preparação | Ação | Esperado | Mecanismo |
|---|---|---|---|---|
| V1 | fixture | `profA` faz UPDATE direto `profiles.school_id='escola-b'` | DENY `profile_link_locked` | A1 (trigger) |
| V2 | fixture | `estA1` altera o próprio `class_id` | DENY `profile_link_locked` | A1 |
| V3 | fixture | `estA1` altera o próprio `name`/`bio` | ALLOW (sem regressão) | A1 só cobre `school_id`/`class_id` |
| V4 | `semVinculo` com `school_id` NULL | define o primeiro vínculo | ALLOW **hoje** (onboarding). Registrar como risco aberto até C1 | — (PENDENTE C1) |
| V5 | fixture | `admin` altera o vínculo de `estA1` | ALLOW | A1 (exceção admin) |
| V6 | fixture | `gestA` altera o `class_id` de `estA1` | DENY: 0 linhas, sem policy de UPDATE para gestor (estado atual, pré-existente). Decisão em C1 | RLS atual de `profiles` |
| V7 | `anon` | chama `sync_user_team_membership(estA1)` | DENY | A2 |
| V8 | `profA` com escola-a e um convite válido de escola-b | `profA` chama `redeem_invite_token(token)` | ALLOW: `school_id` = escola-b (fluxo de convite existente preservado) | A1 (só bloqueia `current_user='authenticated'`) |

### Persistência e histórico

| # | Preparação | Ação | Esperado | Mecanismo |
|---|---|---|---|---|
| H1 | ciclo E1→E3→R1→R5→E13→R1→R9 (*C3*) | nova sessão de `estA1` lê `D-A1-E01` e suas revisões | Mesmo ID; status `approved`; 4 revisões em ordem (`in_review`, `needs_revision`, `in_review`, `approved`) | Linha única + revisões append-only |
| H2 | após H1 | `profA` lê as revisões | ALLOW (*C3*): as mesmas 4 | B5 (reviews) |
| H3 | fixture | um segundo provisionamento de `(estA1, temporada, S01:E01)` | DENY: violação de unicidade | B2 (índice único parcial) |

## O que estes casos **não** cobrem

- Comportamento das funções do app que ainda não existem: provisionamento (C4) e calendário por escola (C6).
- Escalabilidade, desempenho e índices sob carga.
- Revisões de outros `scope_type` (C8).
- UI e adaptador Supabase, que só serão escritos depois do aceite.
- O fato de o **primeiro** vínculo de escola ser autodeclarado (C1): V4 apenas documenta o risco.
