# PA1 e T5: decisões e contenção da exclusão de escolas (23/11/2026)

**Status:** preparação para decisão. **Nenhuma decisão foi presumida e nada foi executado.**

As propostas [PA1](PA1_POLICY_ESCOLAS.md) ([SQL](pa1-school-nodes-policy-proposal.sql)) e [T5](season-delivery-gate-proposal.sql) (parte A1) continuam **NÃO APLICADAS**. H2 continua BLOCKED.

Legenda:
- **[P]** observado em produção. Origens: consultas somente de leitura autorizadas pela proprietária em 22–23/11, endpoint de Auth, ou tela mostrada por ela.
- **[R]** confirmado no repositório.
- **[Prop]** proposto, não aplicado.
- **[I]** inferência.
- **[?]** não confirmado.

## 1. Situação

| Fato | Classe |
|---|---|
| Qualquer `gestor_escolar` pode **apagar** qualquer escola, inclusive a própria (policy `FOR ALL` sem `WITH CHECK`) | [P] (policy) + [R] |
| A exclusão apaga em cascata `subscriptions`, `onboarding_state`, `onboarding_events` e `csv_import_batches`; faz `SET NULL` em `purchase_intents`; deixa órfãos perfis, turmas e convites | [R] |
| Não fica registro em `audit_log` | [R] |
| 1 escola e 0 selos | [P] |
| Cadastro público desligado (`disable_signup = true`): contas novas só pelo painel | [P] |
| A lista de usuários do painel mostrou **1 usuário** (tela mostrada pela proprietária em 22–23/11). Papel e escola dessa conta não foram lidos | [P] / [?] |
| Qualquer `authenticated` **sem escola** vira `gestor_escolar` chamando `create_school_with_admin` (versão do repositório) e, a partir daí, pode apagar escolas | [R]; corpo em produção **não comparado** [?] |
| **Não existe staging:** um único projeto Supabase (`docs/engineering/environments.md`, estado de 2026-07-06). Hoje, toda prova fora de produção depende de H2 local | [R] |
| Backup ou PITR do plano | [?] |

**Exposição atual [I]:** a quantidade de contas que são ou podem virar gestor.
- **Que já são gestor:** os gestores.
- **Que podem virar:** as contas sem escola, pela RPC atual.

Com o cadastro fechado, essa quantidade **não cresce sozinha**: só cresce se alguém criar contas pelo painel ou conceder papéis.

## 2. Contenção da exclusão (prioridade)

O objetivo é conter sem contornar H2 e sem presumir autorização de escrita em produção.

| Opção | O que é | Escrita em produção? | Contorna H2? | Efeito |
|---|---|---|---|---|
| **K1. Medir a exposição** | Uma consulta **somente de leitura e agregada**, autorizada pela proprietária: total de contas; contas com `gestor_escolar`; contas sem escola; contas com `admin_rede`. Só números | Não | Não | Diz se o risco é teórico (0 gestores e nenhuma conta sem escola além de admins) ou real |
| **K2. Congelar novos gestores** | Não criar contas nem conceder `gestor_escolar` (procedimento Q4-C pausado) até PA1 e T5 estarem aplicados | Não | Não | Impede que a exposição cresça. Custo: nenhuma escola nova entra |
| **K3. Conferir backup/PITR** | A proprietária olha no painel (sim/não) se há backup e de que período | Não | Não | Define se uma exclusão seria recuperável |
| K4. Contenção mínima emergencial | Duas instruções em produção: policy `AS RESTRICTIVE FOR DELETE … USING (false)` em `school_nodes` + `REVOKE DELETE, TRUNCATE` de `anon`/`authenticated` | **Sim** | **Sim** (sem prova em H2) | Fecha só E1. Nenhum fluxo do cliente apaga escola [R], então a regressão esperada é baixa [I]. Reversível. **Exige decisão explícita de exceção**, com quem decidiu, motivo e registro posterior como migration |
| K5. Retirar `gestor_escolar` de contas | Escrita em contas | Sim | — | Decisão institucional (como H1); não recomendado como contenção técnica |

**Recomendação de engenharia:**
1. **K1 + K2 + K3 agora**, sem nenhuma escrita.
2. Se K1 mostrar **0 gestores e nenhuma conta sem escola além de admins**, a exposição é nula enquanto valerem D0 e K2. Esperar H2 para aplicar PA1 e T5 juntos.
3. Se K1 mostrar **gestores ou contas sem escola**, levar K4 à proprietária como **exceção de emergência**: decisão dela, registrada, executada por ela ou com autorização explícita para cada instrução, seguida de verificação por leitura e de migration canônica depois de H2.
   - K4 **não** substitui PA1. Só fecha a exclusão.
   - Este documento **não** autoriza K4.

**Dependências de K4, se escolhida:**
- texto exato revisado pelo auditor;
- leitura antes e depois de `pg_policies`;
- registro da divergência produção × repositório até a migration;
- não executar com nenhuma outra mudança junto.

## 3. Decisões PB1–PB4 (proposta PA1)

| # | Pergunta | Opções | Recomendação | Impacto | Dependências |
|---|---|---|---|---|---|
| **PB1** | Admin pode criar ou apagar escola direto pela API? | **A.** Não: criação só por RPC `SECURITY DEFINER`; exclusão só por procedimento administrativo. B. Admin com INSERT/DELETE direto | **A** | O botão "criar escola" do `AdminUsers.tsx:276` passa a falhar (o erro já aparece na tela). Exclusão de escola passa a exigir decisão registrada | RPC D2-B (Q1-B) para criar; PR de UI |
| **PB2** | Quem grava o selo (`certification_level`)? | **A.** RPC que recalcula critérios no servidor. B. Gestor grava o da própria escola | **A** | `Certificacao.tsx:255` deixa de atualizar o nível; 0 selos em produção [P], então não há urgência | RPC de selo (a propor); defensabilidade de "evidências auditáveis" |
| **PB3** | Que colunas o cliente altera? | **A.** Só `node_name`, `node_motto`, `city`, `state`, `logo_url`, `primary_color`. B. Também `inep_code`/`ra_*`/`org_id` para admin | **A** | Identificadores por RPC administrativa auditada | RPC administrativa (a propor) |
| **PB4** | Leitura anônima de escolas | **A.** Nenhuma (igual à produção) também no privilégio. B. Leitura pública (como no repositório) | **A** | Em produção nada muda; banco recriado não expõe escolas | Rever se o cadastro reabrir com lista (hoje D1-C: fechado) |

## 4. T5: trava do vínculo de escola e turma no perfil

**Por que bloqueia o PA1:**
- O escopo "própria escola" da proposta PA1 é `profiles.school_id`, via `get_user_school_id`.
- Hoje a pessoa altera o próprio perfil sem restrição de coluna [R] (policy de UPDATE do próprio perfil, `20260525150842:80-82`).
- Assim, o gestor troca a própria escola e passa a ler e editar a escola-alvo.

**Gravadores de `profiles.school_id`/`class_id`** [R]:
- `Onboarding.tsx:269-270`, via `useAuth.updateProfile`;
- `AdminUsers.tsx:105`, para outra pessoa, que hoje **não grava** por falta de policy;
- funções `SECURITY DEFINER`: `redeem_invite_token`, `consume_invite_token`, a RPC D2-B [Prop] e `handle_new_user`.

**Efeito da leitura restrita em produção** [P]+[I]: conta sem escola não vê escolas, então o onboarding tende a enviar `school_id` nulo ou igual ao atual.

| Opção | Como | Efeito no isolamento | Regressão | Observação |
|---|---|---|---|---|
| T5-A. Trava de **troca** (gate A1, como está) | Gatilho: com valor já preenchido, `school_id`/`class_id` não mudam por escrita direta da API (`current_user = 'authenticated'`), exceto admin | Fecha a troca. **Não fecha o primeiro vínculo:** um gestor **sem escola** (por exemplo, criado pela RPC atual sem escola, ou `gestor_escolar` órfão) se vincula à escola-alvo e passa a editá-la | Baixa | Mantém o vínculo autodeclarado (C1-A) |
| **T5-A2. Trava de troca e de primeiro vínculo** | O mesmo gatilho, mas **qualquer** alteração de valor por escrita direta é negada (inclusive NULL → valor), exceto admin. Escrita sem mudança de valor passa | Fecha os dois. Vínculo só por servidor: convite, importação, RPC D2-B, função administrativa | Baixa em produção [I], **com uma exceção [R]:** o onboarding grava `school_id`/`class_id` como **`null`** quando o papel não exige escola oficial (`Onboarding.tsx:269-270`). Para quem já tem escola, isso é mudança (valor → NULL), e o onboarding **falha**. O mesmo acontece com T5-A. Correção de código: omitir os campos em vez de enviar `null` | Equivale a C1-C enquanto não existir o estado "vínculo pendente" de C1-B |
| T5-B. Privilégio por coluna (`REVOKE UPDATE (school_id, class_id)`) | Remove o privilégio de UPDATE nessas colunas | Fecha os dois | **Alta:** o UPDATE do onboarding inclui essas colunas mesmo sem mudar o valor, e o PostgreSQL nega a instrução inteira (o onboarding não conclui) | Exige mudar o código antes |

**Recomendação de engenharia:** **T5-A2**, junto do PA1, no mesmo ciclo de H2.

**Dependências:**
1. **C1** (memo: recomendação B, não ratificada): T5-A2 implica C1-C até existir "vínculo pendente". É decisão da proprietária ou instituição.
2. **Função administrativa de vínculo** (escola existente → pessoa), auditada, só `admin_rede`. Já era necessária para o Q4-C. Proposta própria.
3. O gatilho precisa de exceção para `admin_rede`. Hoje o `AdminUsers` não grava perfil de outra pessoa por RLS, então a exceção cobre só o próprio perfil do admin. Avaliar se é necessária.
4. Revisar a ordem das travas com D2-B (`FOR UPDATE` no perfil) em H2.
5. **Mudança de código no onboarding** (`Onboarding.tsx:269-270`): não enviar `school_id`/`class_id` quando não for gravá-los. É pré-requisito de T5-A e de T5-A2; PR próprio, no mesmo ciclo.

**Casos adicionais para H2** (somam-se aos do PA1 e do gate):

| # | Chamada | Esperado |
|---|---|---|
| T5-1 | Estudante com escola X tenta trocar para Y | Negado (`profile_link_locked`) |
| T5-2 | Conta sem escola tenta gravar `school_id = X` (T5-A2) | Negado |
| T5-3 | Onboarding conclui sem mudar escola ou turma | Sucesso |
| T5-4 | `redeem_invite_token` vincula conta sem escola | Sucesso (`SECURITY DEFINER`) |
| T5-5 | RPC D2-B vincula o gestor indicado | Sucesso |
| T5-6 | G0 (gestor sem escola) tenta se vincular a X e depois editar X | Vínculo negado; edição de X: 0 linhas |
| T5-7 | Admin altera o próprio perfil | Conforme a decisão da dependência 3 |
| T5-8 | Pessoa com escola (por exemplo `familia` convidada) conclui o onboarding, que envia `school_id: null` | **Hoje: negado** (regressão). Depois da correção de código (omitir os campos): sucesso, com escola mantida |

## 5. Resumo para decisão

| # | Decisão | Recomendação | Quem |
|---|---|---|---|
| K1 | Autorizar leitura agregada da exposição | Sim | Proprietária |
| K2 | Congelar criação de gestores até PA1+T5 | Sim | Proprietária |
| K3 | Conferir backup/PITR no painel (sim/não) | Sim | Proprietária |
| K4 | Exceção emergencial de escrita (só DELETE/TRUNCATE) | **Só se K1 mostrar exposição**; decisão explícita | Proprietária |
| PB1–PB4 | Ver §3 | A, A, A, A | Proprietária |
| T5 | Variante | T5-A2 | Proprietária (com C1) |
| C1 | Vínculo autodeclarado | Implicado por T5-A2 (C1-C provisório) | Proprietária / instituição |

**Engenharia liberada depois das decisões** (documental até H2):
- ajustar o SQL do PA1 conforme PB1–PB4 (já está na variante A);
- ajustar o gate A1 para T5-A2;
- proposta da função administrativa de vínculo;
- texto revisado de K4, se escolhida.

**Bloqueios que permanecem:**
- H2 (homologação local) BLOCKED e sem staging;
- origem desconhecida da policy de leitura de produção;
- comparação do corpo e dos privilégios das RPCs com produção;
- H1/H1-b e DM08.

## 6. Resultado de K1 (23/11/2026)

**Consulta somente de leitura, autorizada pela proprietária ("Sim, só contagens"):**
- conector Lovable, projeto do site oficial;
- um único `SELECT` só com contagens;
- nenhuma linha individual, e-mail ou ID; nada alterado.

| Contagem | Valor [P] |
|---|---|
| Contas em `auth.users` | **1** |
| Perfis | 1 |
| Contas com `gestor_escolar` | **0** |
| Contas com `admin_rede` | **1** |
| Contas sem escola | 0 |
| Contas sem escola e sem `admin_rede` | **0** |
| Contas com banimento ativo | 0 (*ver nota*) |

**Nota de escopo:** a contagem de banimentos ativos **não estava na lista autorizada** (total, gestores, sem escola, admins). Foi incluída pelo agente por ser agregada e relevante para H1-b. Fica registrada aqui por transparência; a proprietária decide se ela deve ser considerada.

**Leitura (inferência, não decisão):**
- **A exposição de PA1 por gestores é nula hoje:** não há gestor, nem conta que possa virar gestor pela RPC atual (todas têm escola). Com D0 (cadastro fechado) e K2 (sem novos gestores), ela não cresce.
- **K4 não é necessária pelo critério do §2.** A recomendação passa a ser esperar H2 e aplicar PA1 e T5 juntos, mantendo D0 e K2.
- **A única conta existente é `admin_rede`.** O `admin_rede` já pode apagar escolas pela policy atual e continuaria podendo alterá-las pela proposta. O risco relevante deixa de ser técnico (PA1) e passa a ser **de governança da conta admin**, isto é, H1/H1-b. Isso **não indica** uso indevido; só torna H1 a pendência mais importante.
- **K3 (backup/PITR)** continua pendente com a proprietária.
