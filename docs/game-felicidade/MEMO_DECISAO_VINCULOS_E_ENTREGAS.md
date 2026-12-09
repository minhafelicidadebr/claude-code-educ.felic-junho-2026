# Memo de decisão: vínculo de escola, atribuição docente e abertura de entregas

**Data:** 21/11/2026 · **Status:** para decisão. Nada foi implementado, aplicado ou executado.
**Contexto:** gates T5/T4 da fatia "Sua semana" ([parecer](DASHBOARD_TEMPORADA_ONDAS.md#parecer-revisável--t4-e-isolamento-da-fatia-21112026), [proposta SQL](../security/season-delivery-gate-proposal.sql), [casos](../security/season-delivery-gate-cases.md)).
**Base das evidências:** leitura estática de migrations e código desta worktree. Nenhum comportamento foi observado em banco ou em produção.

## Resumo para decisão

| # | Pergunta | Recomendação | Quem decide | Urgência |
|---|---|---|---|---|
| **C0** | O cadastro deve aceitar o papel escolhido pela própria pessoa? | **Não.** Cadastro aberto vira sempre `estudante` sem escola; outros papéis só por convite | Produto + segurança | **Imediata**: verificar produção antes de qualquer outra decisão |
| C1 | Como alguém passa a pertencer a uma escola? | **Por convite ou importação da gestão** para todos os papéis; o autodeclarado fica "pendente de confirmação", sem escopo | Instituição (rede/escola) + produto | Antes da homologação |
| C3 | Como o professor fica atribuído a turmas? | **Tabela própria de atribuição**, mantida pela gestão da mesma escola; várias turmas por professor | Instituição + engenharia | Antes da homologação |
| C4 | Quem abre a etapa e cria as entregas obrigatórias? | **A gestão abre a etapa por turma** (ação explícita, repetível sem duplicar); o roster vem dos membros estudantes da turma | Coordenação pedagógica + produto | Antes da homologação |

**Ordem:** C0 → C1 → C3 → C4. Cada decisão usa a anterior: atribuição só faz sentido com vínculo confiável, e o roster só faz sentido com turma e atribuição confiáveis.

---

## C0 — Papel autodeclarado no cadastro (achado novo, crítico)

**Evidência**
- A última definição de `public.handle_new_user()` ([20260320160028](../../supabase/migrations/20260320160028_d3f221ae-7e1f-4f05-8062-0fee4038931e.sql)) grava em `user_roles` o papel lido de `raw_user_meta_data->>'role'`, sem lista de papéis permitidos. Também lê `school_id`/`class_id` e cria uma escola nova a partir de `new_school_name`.
- Não há migration posterior que redefina essa função nem trigger ou policy que restrinja `user_roles` (busca nas 92 migrations). A [20260612184146](../../supabase/migrations/20260612184146_1d3926af-459e-4ebf-8385-12527a71902a.sql) só recria o trigger.
- A tela de cadastro (`src/pages/Auth.tsx:37-38`) oferece "Administrador" (`admin_rede`) e "Gestor Escolar" e envia `role` nos metadados (`Auth.tsx:146-148`).
- Para convites, a gestão já não pode conceder `admin_rede` (correção em 20260725150000 §2), mas o cadastro direto não passa por essa regra.

**Consequência, se o estado de produção for o do repositório:** quem se cadastrar escolhendo "Administrador" recebe acesso de administrador da rede. Quem escolher "Gestor Escolar" e uma escola existente recebe gestão dessa escola. Nesse cenário, T5/T4 deixam de importar, porque o escopo inteiro pode ser obtido no cadastro.

**Resultados parciais (21/11):** [C0_RESULTADOS_2026-11-21.md](../security/C0_RESULTADOS_2026-11-21.md). A função lê o papel e o gatilho está ativo em produção; o cadastro público não foi verificado.

**22/11: C0 CONFIRMADO em produção.** Cadastro público ligado e sem confirmação de e-mail ([resultados](../security/C0_RESULTADOS_2026-11-21.md#classificação-atualizada-22112026)).

**Análise e proposta de correção (22/11):** [C0_ANALISE_E_PROPOSTA.md](../security/C0_ANALISE_E_PROPOSTA.md).

**Roteiro de verificação somente leitura:** [C0_ROTEIRO_VERIFICACAO_PRODUCAO.md](../security/C0_ROTEIRO_VERIFICACAO_PRODUCAO.md).

**Não confirmado:** se o cadastro público está habilitado em produção, se há confirmação de e-mail ou aprovação manual, e se o banco de produção tem a mesma função. **Isso precisa ser verificado antes de qualquer outra decisão**, sem criar conta de teste em produção: leitura da definição da função no painel, configurações de Auth e contagem de `admin_rede` e `gestor_escolar` com data de concessão recente.

| Opção | Segurança | Impacto na escola | Esforço | Reversível |
|---|---|---|---|---|
| A. Manter | Crítica | Nenhum | — | — |
| **B. Cadastro aberto sempre `estudante` sem escola; demais papéis só por convite ou importação** | Alta | Professores e gestores precisam de convite (o fluxo existe) | Baixo: lista de permitidos na função + UI sem opção de papel | Sim |
| C. Cadastro aceita papel, mas fica "pendente" até aprovação de admin | Média-alta | Fila de aprovação | Médio | Sim |
| D. Desligar cadastro público | Alta | Todo acesso por convite | Baixo | Sim |

**Recomendação: B.** Usa o fluxo de convite que já existe (`invite_tokens`, `redeem_invite_token`, `consume_invite_token`).
- **Alternativa mais próxima:** D, mais simples, mas fecha o acesso do estudante que chega sem convite.
- **O que mudaria a escolha:** se a operação real só entra por convite ou importação, D é suficiente.
- **Ações mínimas propostas (não executadas):**
  - lista de papéis permitidos no cadastro (`estudante`, talvez `familia`);
  - remover a opção de escolher papel na UI;
  - auditar as contas com `admin_rede` e `gestor_escolar` existentes.
- **Gate:** a homologação dos casos só é válida com C0 resolvido. Novo caso proposto: V9 (cadastro com `role=admin_rede` precisa resultar em `estudante` ou em recusa).

## C1 — Vínculo de escola (e turma do estudante)

**Evidência**
- O escopo por escola de todas as policies vem de `get_user_school_id()` → `profiles.school_id`.
- O onboarding grava `school_id`/`class_id` escolhidos pela pessoa em listas públicas (`src/pages/Onboarding.tsx:269-270`).
- O cadastro também aceita `school_id`/`class_id` nos metadados (C0).
- Caminhos controlados pela gestão já existem:
  - convite por token (`invite_tokens`), que define escola e papel ao ser aceito;
  - importação em lote (`csv_import_jobs`, comportamento não lido em detalhe).
- A proposta A1 trava só a **troca** do vínculo, não o primeiro.

| Opção | Segurança | Impacto na escola | Esforço | Observação |
|---|---|---|---|---|
| A. Autodeclarado (atual) + trava de troca | Baixa | Nenhum | Feito (proposta A1) | Quem escolhe a escola na entrada herda o escopo |
| **B. Convite ou importação para todos; autodeclarado vira "pendente", sem escopo até a gestão confirmar** | Alta | A gestão convida ou importa a turma, ou confirma pendentes | Médio | Reaproveita convite e importação; exige um estado "vínculo confirmado" |
| C. Só convite ou importação; sem autodeclarado | Alta | Toda entrada depende da gestão | Baixo-médio | Bloqueia quem chega sem convite |
| D. Autodeclarado + confirmação pelo professor da turma | Média | Professores confirmam | Médio | Depende de C3 e transfere a responsabilidade ao docente |

**Recomendação: B.**
- **Dado a criar (proposta):** um marcador de vínculo confirmado (quem confirmou e quando). Enquanto não confirmado, `get_user_school_id` não deve conceder escopo, o que exige ajustar a função ou criar uma nova.
- **Alternativa mais próxima:** C, mais simples e mais rígida.
- **O que mudaria a escolha:** se toda escola entra por importação da secretaria, C basta.
- **Perguntas para a instituição:**
  1. Quem confirma o estudante: gestão, secretaria ou professor?
  2. Família e parceiro têm vínculo com escola ou só com um estudante ou projeto (DM08)?
  3. Como tratar transferência de escola: novo convite ou ação da rede?
- **Destrava:** V4 deixa de ser risco aberto. E14 e o escopo de todos os outros casos passam a confiar no vínculo.

## C3 — Atribuição docente (professor ↔ turma)

**Evidência**
- `class_team_members.role` tem `CHECK IN ('member','leader','ambassador','connector')`.
- `sync_user_team_membership` mapeia `professor_mentor` para `'mentor'`. Isso violaria o `CHECK`, então o vínculo do professor provavelmente não é gravado (**não confirmado em banco**).
- O sync deriva de `profiles.class_id`: uma turma por perfil, e remove o vínculo quando o perfil fica sem turma.
- A gestão já gerencia `class_teams`/`class_team_members` da própria escola (20260725170000).
- Convites definem escola e papel, **não** turma.

| Opção | Segurança | Várias turmas | Esforço | Observação |
|---|---|---|---|---|
| A. Ampliar o `CHECK` para `mentor`/`manager` e manter o sync | Média | Não (um `class_id`) | Baixo | O sync sobrescreve atribuições manuais; mistura papel de aluno e de docente |
| **B. Tabela `class_team_staff` (turma, professor, atribuído por, quando, encerrado em), mantida pela gestão da mesma escola, fora do sync** | Alta | Sim | Médio | Histórico de atribuição; `season_delivery_is_class_mentor` passa a consultar só ela |
| C. Professor vê a escola inteira | Baixa | — | Nenhum | Contraria o requisito "turmas atribuídas" e DM08 |

**Recomendação: B.**
- **Alternativa mais próxima:** A, mais barata, mas não comporta várias turmas e fica sujeita ao sync.
- **O que mudaria a escolha:** se a rede garantir uma turma por professor e nenhum fluxo usar `profiles.class_id` para docentes, A fica aceitável.
- **Perguntas para a instituição:**
  1. Pode haver mais de um mentor por turma? (Afeta o caso R11.)
  2. Substituto temporário: atribuição com data de término?
  3. Ao sair a atribuição, o professor perde o acesso às revisões que fez? Recomendação: perde a leitura e o histórico permanece.
- **Destrava:** todos os ALLOW de professor (L3, R1, R5, R9, R11, H1, H2), hoje falhando fechado.

## C4 — Abertura da etapa e provisionamento das entregas

**Evidência**
- O desenho proposto cria uma linha `available` por entrega obrigatória: o ID nasce estável e o denominador "aceitas/obrigatórias" inclui quem não começou.
- Não há calendário por escola persistido (C6): `seasons` é global.
- O índice único proposto (estudante, temporada, etapa:marco) impede duplicar.
- O Caderno trata a alternativa educativa como **outra forma da mesma entrega**, com o mesmo critério, e não como dispensa.

| Opção | Controle | Depende de calendário | Esforço | Observação |
|---|---|---|---|---|
| A. Criar a linha na primeira ação do estudante | Baixo | Não | Baixo | Não há denominador real (quem não começou some) |
| **B. A gestão "abre a etapa" por turma: a função cria as linhas para os estudantes da turma; repetir completa quem faltou (entrada tardia) sem duplicar** | Alto, auditável | Não | Médio | Funciona antes de existir calendário por escola |
| C. Job automático na data de início | Médio | **Sim (C6)** | Alto | Só depois do calendário por escola |

**Recomendação: B agora, C depois do calendário por escola.**
- **Roster proposto:** membros com `role IN ('member','leader')` da `class_teams` e papel `estudante`/`lider_estudantil`, na mesma escola. Depende de C1 confirmar o vínculo.
- **Alternativa mais próxima:** A, sem provisionamento, mas perde o denominador e a visão de quem não começou.
- **O que mudaria a escolha:** se a escola preferir medir só quem participou. Isso conflitaria com a meta de identificar quem precisa de apoio.
- **Perguntas para a coordenação pedagógica:**
  1. Quem pode abrir: gestão ou também o professor da turma?
  2. Existe dispensa justificada (`required=false`) e quem a registra, sem expor o motivo (02 §2)?
  3. Fechar ou reabrir etapa é necessário? (Proposta: não apagar linhas; só bloquear novas ações.)
- **Destrava:** os casos E1–E16 em ambiente real, o denominador da execução e a fixture deixa de precisar inserir as linhas como `postgres`.

---

## Correção feita nesta revisão

Ao levantar C1, verifiquei que `redeem_invite_token` (SECURITY DEFINER) grava `profiles.school_id` ao aceitar convite. A primeira versão do guard A1 da proposta (`auth.uid() IS NOT NULL`) bloquearia esse fluxo.

A proposta foi corrigida para bloquear só a escrita direta pela API (`current_user = 'authenticated'`), e o caso **V8** foi acrescentado. Agora são 63 casos; com V9, serão 64 quando C0 for decidido.

## Registro da decisão

| Item | Decisão tomada | Responsável | Data | Observações |
|---|---|---|---|---|
| C0 | | | | |
| C1 | | | | |
| C3 | | | | |
| C4 | | | | |

Depois das decisões: atualizar a proposta SQL (C0 e C1 entram como novas seções, C3 substitui o `SELECT false`, C4 ganha a função de abertura), acrescentar os casos e só então seguir para o ambiente isolado.
