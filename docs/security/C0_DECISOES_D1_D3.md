# C0: pendências D1–D3 preparadas para decisão (23/11/2026)

## Decisões registradas da proprietária (23/11/2026)

Registro documental: nada foi executado. **H1 e DM08 continuam NÃO decididos.**

| # | Decisão | Consequência registrada |
|---|---|---|
| **D1-C** | Nenhum papel por autocadastro; o cadastro público **continua fechado**. O gatilho usa `estudante` como padrão seguro se algum cadastro ocorrer. `familia` fica fora do autocadastro até a DM08 | A lista de autocadastro da etapa 1 fica só com `estudante` (já é o caso em `c0-signup-role-fix-proposal.sql`). Entrada de pessoas novas só por convite, painel ou importação. Remover a seleção de papel em `Auth.tsx` continua no passo 1 (UI) |
| **D2-B** | Fechar a criação de escola por autoatendimento. Escola nova é provisionada pela administração da rede ou por convite de gestor | **Antes de propor** a mudança em `create_school_with_admin`: levantar só **contagens agregadas** de escolas criadas por autoatendimento (sem nomes, e-mails ou IDs). **Feito em 23/11** (ver "Contagem agregada para D2-B") |
| **D3** | Ordem ajustada aceita: passos 1 → 2 → 3 → 4 da tabela de D3. O cadastro fica fechado até a correção estar **provada em banco isolado (H2), aplicada e verificada** | Qualquer reabertura futura (passo 5) exige **confirmação de e-mail ligada** e **envio de e-mail verificado**. Com D1-C, a reabertura não está prevista; se um dia for considerada, é nova decisão |

**Pendências que estas decisões criam**
- ~~**Contagem agregada de D2-B:** ainda não feita.~~ **Feita em 23/11** (seção ao final). Os subitens abaixo são históricos.
  - Precisa de uma leitura em produção, que esta execução não faz (AGENTS.md: sem acesso a bancos remotos).
  - Pode ser feita pela proprietária, ou pelo agente com autorização explícita, por exemplo:
    - total de `audit_log` com `action = 'school_created'`, separando quem criou por ser `admin_rede` ou não;
    - `school_nodes` sem turmas e sem perfis vinculados.
  - Resultado só em números.
- **Envio de e-mail (D3):** verificar remetente/SMTP e entrega de confirmação **em ambiente não produtivo** antes de qualquer reabertura. Não verificado.
- **Origem da divergência F4:** continua a confirmar e é condição do passo 2.
- **H2:** continua BLOCKED. Nenhuma migration de C0 entra em `supabase/migrations/` antes da prova.
- **H1 (instituição) e DM08 (instituição):** não decididos.

## Estado de partida
- **C0 contido, não corrigido.** O cadastro público está desligado: `disable_signup = true` no projeto `kyiovirzsjhltxyhwakf`, verificado em 23/11 ([resultados](C0_RESULTADOS_2026-11-21.md)).
- `handle_new_user` continua gravando o papel de `raw_user_meta_data->>'role'`.
- **O cadastro deve continuar desligado** até a etapa 1 ser provada e aplicada.

**Escopo deste documento:** preparação documental. Nada foi alterado: código, migrations, configuração de Auth, contas e dados ficaram como estavam. Não foi executado SQL, seed, deploy, commit nem push.

Legenda:
- **[R]** confirmado no repositório (leitura estática);
- **[A]** verificado pelo agente em produção, somente leitura, em 22–23/11;
- **[I]** inferência;
- **[?]** a confirmar.

Nenhuma decisão institucional foi presumida. As recomendações abaixo são de engenharia e segurança; quem decide está indicado em cada item.

## Fatos novos desta preparação

Eles alteram partes da [análise](C0_ANALISE_E_PROPOSTA.md):

**F1. A tela `/setup/escola` só abre para `gestor_escolar`** [R]
- A rota é `AppRoutes.tsx:136`, `G roles={[Role.GESTOR_ESCOLAR]}`.
- A tabela de impacto da análise dizia: "a pessoa usa SetupEscola depois de entrar". **Isso não vale pela interface**: depois da etapa 1, quem se cadastrar sem convite recebe `estudante` e não chega a essa tela.
- O autoatendimento de escola nova deixa de existir **pela UI**. A RPC continua aberta a chamadas diretas (F2).

**F2. `create_school_with_admin` não verifica papel** [R] (`20260709180000`, §3)
- Qualquer usuário autenticado **sem escola** cria uma escola e recebe `gestor_escolar`, chamando a RPC direto.
- O papel anterior (`estudante`) **não é removido**. A pessoa fica com dois papéis, e o cliente, que lê o papel com `.single()`, falha fechado. É o mesmo efeito de A4.
- A etapa 1 tampa o C0, mas **este caminho continua concedendo `gestor_escolar` por autoatendimento**. Isso é exatamente a pergunta de D2.

**F3. `familia` está no enum, na tela de cadastro e na tela de convites da gestão** [R]
- Enum `app_role`: `20260120190543:9`. Cadastro: `Auth.tsx:43`, `requiresSchool: false`. Convites: `GestorConvites.tsx:50`.
- O papel dá acesso, entre outras, a `/diagnosticos`, `/ia-mentora` (IA), `/familia`, `/missoes` e ao questionário `familia-bem-estar` (`routePermissions.ts`, `diagnostic-access.ts`).
- **Não existe tabela de vínculo família↔estudante confirmada** (DM08 pendente; [painel de ondas](../game-felicidade/DASHBOARD_TEMPORADA_ONDAS.md)).

**F4. Divergência entre produção e repositório em `consume_invite_token`**
- Em produção, `anon` **não** tem EXECUTE [A]. O repositório **não tem** `REVOKE` correspondente [R].
- A revogação foi feita fora das migrations, ou o privilégio padrão é diferente. [?] origem.
- **Consequência:** um banco recriado a partir do repositório (homologação, novo ambiente) volta a expor o item 9 da análise.

**F5. Com `mailer_autoconfirm = true`, o e-mail não comprova identidade** [A]/[I]
- A etapa 1 compara o e-mail do convite com `NEW.email`. Sem confirmação de e-mail, qualquer pessoa pode se cadastrar **com o e-mail da pessoa convidada** e, se tiver o link, receber o papel do convite.
- O mesmo vale hoje para a rota `AcceptInvite` (A3).
- **Esse ponto afeta a reabertura do cadastro** (ver D3).

---

## D1. Papéis atribuíveis a quem se cadastra sem convite

**Pergunta:** ao reabrir o cadastro público, que papel recebe quem entra sem convite válido?

| Opção | O que acontece | Segurança | Impacto |
|---|---|---|---|
| **D1-A. Só `estudante`** (proposta atual da etapa 1) | Qualquer cadastro sem convite vira `estudante`; a seleção de papel da tela deixa de ter efeito | Fecha a escalada (C0) | Família, professor, gestor, funcionário e líder só entram por convite. **Não resolve C1**: o estudante ainda declara a própria escola (validada só quanto à existência) |
| D1-B. `estudante` + `familia` | Como A, aceitando `familia` declarada | Sem escalada administrativa, mas concede um papel com acesso à IA e a conteúdo familiar a quem só **declarou** ser família, sem vínculo com estudante | Depende de DM08. Exige lista permitida no gatilho e na UI |
| D1-C. Nenhum papel por autocadastro (cadastro público fica fechado; todos por convite ou importação) | Cadastro só por convite, pelo painel ou por importação | Mais alta: fecha C0 e o primeiro vínculo de C1 ao mesmo tempo | Toda entrada depende da gestão. Coerente com a opção C de C1 no [memo](../game-felicidade/MEMO_DECISAO_VINCULOS_E_ENTREGAS.md#c1--vínculo-de-escola-e-turma-do-estudante) |

**Recomendação de engenharia:** **D1-A como padrão técnico da etapa 1**, com `familia` **fora** do autocadastro até DM08.
- O gatilho fica seguro **mesmo que** a instituição escolha D1-C depois. D1-C é decisão de reabertura, não de código: basta manter o cadastro desligado.
- `familia` por autocadastro só faz sentido depois de existir vínculo verificável com um estudante (DM08) e de definir o que a família pode ver. A tela de convites da gestão já permite convidar `familia` [R].

**Impacto nos fluxos existentes**
- **Tela de cadastro:** 7 papéis selecionáveis (`Auth.tsx:37-45`). Com D1-A, escolher outro papel resulta em `estudante` sem aviso. **A UI precisa mudar:** remover a seleção ou mostrar "outros perfis entram por convite". É mudança de código separada, a autorizar.
- **Família, funcionário, líder e professor que hoje chegariam pelo site:** passam a depender de convite (`GestorConvites` já cobre `familia`, `funcionario`, `lider_estudantil`, `estudante` e `professor_mentor`).
- **Contas existentes:** nenhuma muda. A etapa 1 só atua em novos cadastros (caso K13).

**A confirmar**
- [?] **Instituição/produto:** deve existir autocadastro de estudante? Envolve menores e LGPD: consentimento do responsável e verificação de idade. Se a resposta for não, D1-C.
- [?] DM08: escopo da família e vínculo família↔estudante.
- [?] O app vai passar a ter `lider_estudantil` concedido só por professor ou gestor? Recomendado: sim, nunca por autocadastro.

---

## D2. Autoatendimento de escola nova (`create_school_with_admin`)

**Pergunta:** um usuário sem escola pode criar uma escola e virar `gestor_escolar` dela sozinho?

**Fatos**
- **Hoje:** pela UI, só quem já é `gestor_escolar` chega a `/setup/escola` (F1). O caminho real era o **cadastro com `new_school_name`** (C0), que a etapa 1 elimina.
- **Pela RPC direta:** qualquer autenticado sem escola consegue (F2) [R].
- Isolamento: a escola criada é nova e vazia, sem acesso a dados de outras escolas [R]. O risco é de **governança e operação**: escolas falsas, gestores não verificados, poluição de listas públicas de escolas (usadas no cadastro e no onboarding) e uso de recursos de IA.

| Opção | O que acontece | Impacto |
|---|---|---|
| D2-A. Manter aberto | Qualquer autenticado sem escola cria escola e vira gestor | Funil comercial self-service. Escolas fantasmas; F2 (duplo papel) continua |
| **D2-B. Fechar para autoatendimento; escola nova só por `admin_rede` (provisionamento) ou por convite de gestor emitido pela rede** | A RPC exige `is_admin(caller)` ou um convite/token de provisionamento | Onboarding de escola nova passa por quem administra a rede. Sem mudança visível na UI atual (F1) |
| D2-C. Aberto, mas "pendente de aprovação" | Cria a escola marcada como pendente; papel `gestor_escolar` só após aprovação | Preserva o funil com controle. Exige estado novo e fila de aprovação (esforço médio) |

**Recomendação de engenharia:** **D2-B agora**; D2-C só se a estratégia comercial pedir autoatendimento. Também, em qualquer opção, a concessão de `gestor_escolar` deve **substituir** `estudante` em vez de somar papéis (resolve F2/A4).

**Impacto nos fluxos existentes**
- **`SetupEscola`:** continua funcionando para `gestor_escolar` e para `admin_rede` provisionando (`p_admin_user_id`). Só quem já é gestor ou admin chega lá [R].
- **Cadastro com "criar escola":** já some com a etapa 1 (`new_school_name` ignorado).
- **Comercial:** se havia expectativa de "a escola se cadastra sozinha", ela deixa de existir até D2-C.

**A confirmar**
- [?] **Produto/comercial:** existe estratégia de aquisição por autoatendimento de escolas?
- [?] **Dados (leitura, a fazer pela proprietária):** quantas escolas foram criadas por autoatendimento e se alguma parece fantasma. Por exemplo, contagem de `audit_log.action = 'school_created'` e de `school_nodes` sem turmas ou usuários. Contagens agregadas, sem dados pessoais.
- [?] D2 é **independente** da etapa 1 e pode virar a etapa 3 (migration separada).

---

## D3. Ordem da correção

**Ordem proposta na análise:** etapa 1 (nova `handle_new_user`) → remover a chamada de `consume_invite_token` em `Auth.tsx` → etapa 2 (restringir `consume_invite_token`).

**Ajustes recomendados**

1. **O desligamento do cadastro muda a premissa de risco da ordem.**
   - A ordem original evitava quebrar o cadastro por convite.
   - Com `disable_signup = true`, `signUp` já falha para todos, então nenhuma das etapas quebra um fluxo que esteja funcionando.
   - **A ordem passa a ser de dependência técnica, não de disponibilidade.** Isso permite agrupar a etapa 1 e a remoção da chamada no mesmo ciclo de revisão.
2. **A etapa 2 em produção é, em parte, regularização (F4).**
   - O `REVOKE` de `anon` já vale em produção.
   - A migration da etapa 2 continua necessária para o **repositório** refletir a produção e para trocar a guarda por "exige sessão e `p_user_id = auth.uid()`".
   - Antes de escrever, confirmar a origem da divergência [?].
3. **Incluir a confirmação de e-mail na reabertura (F5).**
   - Reabrir com `mailer_autoconfirm = true` deixa a checagem de e-mail do convite sem valor.
   - Recomendado: ligar a confirmação de e-mail **antes ou junto** da reabertura. É configuração de Auth, decisão da proprietária.
   - Com a confirmação ligada, quem usar o e-mail de outra pessoa não consegue entrar; o resíduo é só "queimar" o convite (caso para o banco isolado).
   - **Efeito colateral:** com confirmação, o `signUp` não devolve sessão; a chamada atual de `consume_invite_token` em `Auth.tsx` falharia de qualquer forma. Mais um motivo para removê-la junto da etapa 1.

**Ordem ajustada (proposta para confirmação)**

| # | Passo | Tipo | Depende de |
|---|---|---|---|
| 0 | Cadastro **desligado** (feito, 23/11) | Config | — |
| 1 | Etapa 1: nova `handle_new_user` (papel da lista D1; convite consumido no gatilho) **e** remoção da chamada de `consume_invite_token` e da seleção de papel em `Auth.tsx` | Migration + UI, mesmo PR | D1; prova H2 (K1–K15) |
| 2 | Etapa 2: migration que formaliza `REVOKE` de `anon`/`PUBLIC` e troca a guarda de `consume_invite_token` | Migration | Passo 1 em produção; origem de F4 confirmada; caso K16 |
| 3 | D2: restringir `create_school_with_admin` e substituir em vez de somar papéis | Migration | Decisão D2; H2 |
| 4 | Ligar a confirmação de e-mail | Config Auth | Decisão da proprietária; e-mail transacional funcionando |
| 5 | **Reabrir o cadastro** (só se D1 ≠ D1-C) | Config Auth | Passos 1, 2 e 4 em produção e verificados; endpoint `/auth/v1/settings` |
| — | T7/A3 (`redeem_invite_token` comparar e-mail) | Migration | Pode entrar no passo 2 |

**Impacto nos fluxos existentes durante a janela (até o passo 5)**
- Contas existentes entram normalmente.
- **Convidados sem conta não conseguem criar conta**, nem por `?invite=` nem por `AcceptInvite`, porque ambos usam `signUp`.
  - Alternativa: o painel do Lovable (Users → Add user) cria a conta. O gatilho atribui `estudante` (sem metadados de papel). Depois, a pessoa entra e resgata o convite do app em `AcceptInvite` (`redeem_invite_token`), que define escola e papel.
  - Atenção ao A4 (dois papéis) nesse caminho; vale testar antes de usar com escola real.
- Convidados com conta resgatam normalmente.

**A confirmar**
- [?] Origem da divergência F4 (quem ou o que revogou EXECUTE de `anon`).
- [?] Se a proprietária aceita agrupar a etapa 1 e a mudança de UI num mesmo PR.
- [?] E-mail transacional (SMTP/remetente) pronto para ligar a confirmação.

---

## Quem decide e o que fica liberado

**Decisões da proprietária ou da instituição**

| # | Decisão | Quem | Observação |
|---|---|---|---|
| D1 | **Decidido 23/11: D1-C.** Autocadastro: só `estudante` (A), com `familia` (B) ou nenhum (C) | Produto + instituição (menores/LGPD) | Engenharia recomenda A no gatilho, com `familia` fora até DM08 |
| DM08 | Escopo da família e vínculo família↔estudante | Instituição | Condição para qualquer `familia` por autocadastro |
| D2 | **Decidido 23/11: D2-B.** Autoatendimento de escola: aberto (A), fechado (B) ou com aprovação (C) | Produto/comercial | Engenharia recomenda B |
| D3 | **Decidido 23/11: aceita.** Aceitar a ordem ajustada, o agrupamento etapa 1 + UI e a confirmação de e-mail antes da reabertura | Proprietária | Confirmação de e-mail é configuração de Auth |
| H1 | Revisão individual da conta `admin_rede` sinalizada; manter, rebaixar ou remover papel | **Instituição** | Escrita em produção; registrar quem decidiu. Não depende do restante e pode ocorrer já |
| Reabertura | Religar o cadastro e quando | Proprietária | Só depois dos passos 1, 2 e 4 |

**Tarefas de engenharia liberadas por cada decisão** (todas ainda **sem execução**; cada uma com autorização própria)

| Liberada por | Tarefa |
|---|---|
| D1 | Fixar a lista de autocadastro em `c0-signup-role-fix-proposal.sql` (hoje `estudante`). Mudança de UI em `Auth.tsx`: remover seleção de papel e chamada de `consume_invite_token`, com testes Vitest |
| D2 | Proposta SQL da etapa 3 para `create_school_with_admin` (restrição + substituição de papel) e casos de teste |
| D3 | Proposta SQL da etapa 2 (guarda + `REVOKE` formalizado); plano de reabertura com verificação pelo endpoint |
| Origem de F4 confirmada | Ajuste da etapa 2 para regularizar o repositório |
| **H2 desbloqueado** (homologação executável com segurança) | Executar K1–K16 e os casos de D2 em banco isolado. **Nenhuma migration de C0 vai para `supabase/migrations/` antes disso**. Depois: revisão com `supabase-rls-security-definer-auditor`, migration canônica e PR |
| H1 | Nenhuma tarefa de engenharia; só registro da decisão nos resultados C0 |

**Pode começar agora, sem nenhuma decisão:** nada que altere código ou banco. As propostas SQL de D2 e da etapa 2 podem ser **rascunhadas** como documentos não aplicados, se autorizado.

**H2 continua BLOCKED** pelo procedimento de homologação ([HANDOFF](../game-felicidade/HANDOFF_CODEX.md#homologação-local-e-comercial--blocked)). Sem ele, nenhuma etapa vai para produção.

## Contagem agregada para D2-B (23/11/2026)

**Autorização:** proprietária, em 23/11: uma única consulta de leitura em produção, devolvendo só números.

**Projeto confirmado:** conector Lovable, projeto `c3ac2e22…`, com banco Supabase. Os indícios de que é `kyiovirzsjhltxyhwakf`:
- o "Disable sign-up" deste projeto alterou `disable_signup` nesse ref (endpoint, 23/11);
- o commit coincide com o `main`.

**Execução:** um único `SELECT` agregado. Nenhuma linha individual, nome, e-mail ou ID foi lido ou registrado. Nada foi alterado.

**Critérios** (definidos pelo repositório):
- **Autor:** primeiro registro `audit_log.action = 'school_created'` com `resource` = escola.
  - Só `create_school_with_admin` grava esse registro.
  - O cadastro antigo (`new_school_name` em `handle_new_user`), o checkout (`20260522011411`/`20260726110000`) e as migrations/seeds **não** registram autor.
- **`admin_rede` no momento:** papel presente hoje em `user_roles` com `granted_at` ≤ data do registro. Um papel removido depois não aparece, porque não há histórico.
- **Sem vínculos:** nenhuma `class_teams` e nenhum `profiles` com o `school_id` da escola.

| # | Pergunta | Resultado |
|---|---|---|
| 1 | Total de escolas | **1** |
| 2 | Criadas por quem não tinha `admin_rede` no momento | **Indeterminável.** A única escola não tem registro de autor (0 com autor, 1 sem). Não estimado |
| 3 | Sem turmas e sem pessoas vinculadas | **0** |

**Leitura para D2-B** (inferência, não decisão):
- Não há sinal de escolas fantasmas.
- Não há registro `school_created` associado à única escola atual; portanto, **não há evidência de que ela tenha sido criada** por `create_school_with_admin`. Isso não prova que a função nunca foi usada em produção: escolas removidas, registros de auditoria ausentes ou incompletos não podem ser descartados por esta consulta.
- Fechar o autoatendimento não afeta nenhuma escola existente.
- A origem da única escola (cadastro antigo, checkout ou carga inicial) não pode ser determinada pelo banco.

## Proposta D2-B (23/11/2026)

Proposta documental **não aplicada** e **não pronta para aplicar** (H2 BLOCKED; Q1–Q6 abertas):
- análise: [D2B_PROPOSTA_CRIACAO_ESCOLA.md](D2B_PROPOSTA_CRIACAO_ESCOLA.md);
- SQL: [d2b-create-school-restriction-proposal.sql](d2b-create-school-restriction-proposal.sql).

Conteúdo:
- `create_school_with_admin` restrita a `admin_rede`;
- a concessão de `gestor_escolar` substitui o papel anterior (auxiliar interna `replace_user_role`);
- correção do efeito atual em que o admin sem alvo era movido para a escola nova e acumulava `gestor_escolar`;
- 20 casos e 3 invariantes.
- 23/11: Q1–Q6 da proposta D2-B preparadas para decisão em [D2B_DECISOES_Q1_Q6.md](D2B_DECISOES_Q1_Q6.md). Pauta H1 ampliada (H1-b) em [C0_RESULTADOS](C0_RESULTADOS_2026-11-21.md#pauta-h1-revisão-individual-instituição-atualizada-em-23112026).
- 23/11: **Q1–Q6 de D2-B decididas** pela proprietária: Q1-B, Q2-A, Q3-B (lista permitida; `granted_at` renovado), Q4 = Q1-B + Q4-C agora e Q4-B depois, Q5-B (também no servidor), Q6-A. Registro e pendências em [D2B_DECISOES_Q1_Q6.md](D2B_DECISOES_Q1_Q6.md). Proposta SQL ainda na versão anterior, não aplicada.
