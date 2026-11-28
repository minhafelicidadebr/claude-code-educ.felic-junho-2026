# H1: pauta de decisão institucional (23/11/2026)

**Status:** pauta para a proprietária e a instituição. **Nada decidido, nada executado.** Todas as ações listadas aqui são escrita em produção e exigem decisão explícita, com registro de quem decidiu. Este documento não contém e-mail, ID, senha nem outro dado pessoal.

Base: [C0_RESULTADOS_2026-11-21.md](C0_RESULTADOS_2026-11-21.md) (H1-a, H1-b, H1-c) e [PA1_T5_DECISOES.md](PA1_T5_DECISOES.md) §6.

Legenda:
- **[R]** confirmado no repositório;
- **[P]** confirmado em produção (leitura autorizada pela proprietária);
- **[I]** inferência;
- **[?]** a confirmar.

## 1. Fatos

| # | Fato | Classe |
|---|---|---|
| H1-F1 | A conta foi criada pela migration `20260529181632` como **"Demo Admin Rede"**, com `admin_rede` e **senha em texto puro no próprio arquivo SQL**. Se a conta já existisse, o mesmo bloco **redefinia a senha** para esse valor | [R] |
| H1-F2 | A migration `20260709180000` §1 a trata como **backdoor**: retira `admin_rede` e `gestor_escolar`, troca a senha por um valor aleatório e bane a conta | [R] |
| H1-F3 | O histórico de produção registra a `20260709180000` como aplicada | [P] |
| H1-F4 | Hoje a conta **não está banida** e **tem `admin_rede`**. É a **única conta** de produção | [P] |
| H1-F5 | O `admin_rede` atual foi gravado **depois** de 09/07/2026 | [P] |
| H1-F6 | O log do Auth **não** mostra `user_modified` sobre a conta depois de 09/07. Não é conclusivo: mudanças por SQL direto não passam por esse log, e a retenção não foi verificada | [P] / [I] |
| H1-F7 | A senha da F1 continua no histórico do Git e em cópias do repositório (há uma cópia em `.release-playbook-review/`). Migrations são imutáveis; o arquivo não pode ser editado | [R] |
| H1-F8 | O repositório no GitHub **não é visível anonimamente** (a API pública responde 404). Então quem tem a senha é quem tem acesso ao repositório, ao workspace Lovable ou a clones locais | [I] (forte) |
| H1-F9 | Se alguém executou de novo o bloco da F1 (por exemplo, colando o SQL no editor), o papel foi regravado **e a senha voltou ao valor do repositório**. O bloco não mexe em `banned_until`; o desbanimento teria outra origem | [I] |
| H1-F10 | O cadastro público desligado (D0) **não impede login** de conta existente | [R] |

## 2. Por que isto é a prioridade

Cenário de risco, **não provado**:
1. a senha atual da conta é a que está no repositório (H1-F9);
2. qualquer pessoa com acesso ao código entra como **`admin_rede`**, o papel máximo da rede.

Com esse papel é possível ler todas as escolas, alterar papéis e apagar escolas, com CASCADE em quatro tabelas (PA1).

Hoje não há dados de alunos ou gestores em produção (K1: 1 conta, 0 gestores), então o **impacto atual é limitado** [I]. O risco cresce no momento em que a rede tiver usuários reais. **H1 precisa estar resolvido antes de reabrir cadastro ou de criar gestores** (Q4-C).

## 3. Perguntas para a instituição

| # | Pergunta | Quem responde |
|---|---|---|
| HQ1 | A organização **reconhece** esta conta como conta de operação da rede, e não como a conta demo da migration? | Proprietária |
| HQ2 | Alguém da equipe **desfez o banimento** ou **devolveu o papel** depois de 09/07? Quem, quando e por quê? | Proprietária / quem tem acesso ao projeto |
| HQ3 | Quem tem hoje acesso a: (a) workspace Lovable; (b) repositório GitHub; (c) clones locais com o histórico? | Proprietária |
| HQ4 | Existe **outra pessoa** que deveria ser `admin_rede`? Essa pessoa tem conta? | Proprietária |
| HQ5 | Há dados pessoais reais em produção além desta conta? (K1 sugere que não [I]) | Proprietária |

## 4. Opções

**H1-A. A conta é legítima e será mantida (HQ1 = sim)**
- Registrar quem decidiu desfazer o banimento e devolver o papel (HQ2).
- **Mesmo assim, trocar a senha** pelo painel do Lovable Cloud, gerando uma senha forte num gerenciador de senhas. A senha anterior pode ser a do repositório (H1-F9), e não há como confirmar sem testá-la.
- Considerar renomear a conta e o perfil (deixar de ser "Demo").
- Fecha H1 com risco residual baixo.

**H1-B. A conta não é reconhecida ou é a conta demo (HQ1 = não)** (recomendada se houver dúvida)

A ordem evita deixar a rede sem administrador:
1. **Antes de tudo:** decidir quem será o `admin_rede` legítimo (HQ4). Criar essa conta pelo painel, conforme o procedimento Q4-C. O papel pode ser dado por quem administra o projeto (painel/SQL) ou, enquanto a conta atual existir, por `AdminUsers`.
2. Confirmar que a nova conta entra e tem **um** papel `admin_rede`.
3. Na conta antiga: trocar a senha por um valor aleatório, banir e retirar `admin_rede`. É o mesmo efeito da `20260709180000` §1, aplicado de novo por decisão registrada; feito pelo painel ou por **nova** migration forward-only, nunca editando a antiga.
4. Conferir, só por leitura sim/não: banimento ativo, sem `admin_rede`, uma única conta admin.

**H1-C. Sem decisão agora: contenção mínima**
- Apenas trocar a senha da conta pelo painel, por um valor forte e guardado no gerenciador.
- Fecha o cenário da seção 2 sem mudar papel nem banimento. Pode ser revertida e não deixa a rede sem admin.

**Recomendação de engenharia:** **H1-C imediatamente** (barata, reversível e sem efeito colateral), seguida de **H1-A ou H1-B** conforme HQ1. Em qualquer opção, a senha do repositório deve ser tratada como **comprometida para sempre**.

## 5. Medidas complementares (independem da opção)

- **Acesso:** revisar a lista de HQ3; remover quem não precisa. Isso cobre também `.release-playbook-review/` e outros clones.
- **Rastreabilidade:** para o futuro, mudanças em `user_roles` e em `auth.users` precisam deixar registro. Proposta separada: gatilho de auditoria em `user_roles` (gravando quem e quando) e conferir a retenção do log do Auth.
- **LGPD:** com HQ5 = não, não há indício de exposição de dados de terceiros [I]. Registrar a avaliação com quem responde pela LGPD.
- **Convite fixo de admin** citado na `20260709180000` §1: ainda não conferido em produção. Pode ser conferido com uma leitura sim/não ("está revogado e expirado?"), se autorizada.
- **Prevenção:** nenhum seed com credencial em migration. A regra já existe em `CLAUDE.md` (secrets); vale incluir um teste no CI que procure `crypt('` com literal em migrations novas (proposta separada).

## 6. O que este documento não faz

- Não testa a senha do repositório contra produção. Isso seria usar uma credencial e não é feito pelo agente.
- Não bane, não altera papel, não troca senha.
- Não identifica quem fez a mudança (H1-F5/F6 só datam a gravação).

## 7. Execução: H1-B passos 1 e 2 (23/11/2026)

Decisão da proprietária: manter acesso administrativo por **conta própria nova** e desativar a conta demo depois (caminho H1-B).

1. A proprietária criou a conta nova pelo painel (Cloud → Users → Add user, senha definida por ela e guardada em gerenciador) e confirmou o login. A conta nasceu com papel `estudante`. [P]
2. Com autorização explícita no chat ("Sim, pode tornar minha conta nova administradora"), o agente fez **uma escrita** em produção: trocou o único papel da conta nova de `estudante` para `admin_rede` (`granted_at = now()`). A escrita só valia se houvesse exatamente uma conta e um papel; alterou 1 linha.
3. Conferência por leitura: a conta nova tem **1 papel (`admin_rede`)**; produção tem **2 contas `admin_rede`** (a nova e a demo). [P]

**Pendente:** a proprietária confirma o acesso ao painel admin com a conta nova; então, com **novo sim explícito**, passo 3 do H1-B na conta demo (senha aleatória, banimento, retirada de `admin_rede`) e conferência final (1 `admin_rede`).

## 8. Execução: H1-B passo 3, conta demo desativada (23/11/2026)

A proprietária confirmou o acesso ao painel admin com a conta nova e autorizou explicitamente ("Abriu, desative a demo").

**Identificação (leitura):** um único alvo, isto é, a outra conta com `admin_rede`. O e-mail dela confere com o da migration `20260529181632`. O nome no perfil **não** é mais "Demo Admin Rede"; foi alterado em algum momento [P], autoria desconhecida.

**Escrita (um bloco, com travas):** só rodaria se houvesse exatamente um alvo e outro `admin_rede` existente.
- removeu todos os papéis da conta demo;
- trocou a senha por um valor aleatório e irrecuperável;
- `banned_until = infinity`;
- encerrou as sessões abertas (havia 4).

**Conferência (leitura):**

| Item | Resultado |
|---|---|
| Demo banida | sim |
| Demo com papéis | 0 |
| Demo com sessões | 0 |
| Contas `admin_rede` em produção | **1** (a conta nova da proprietária) |
| Papel da conta nova | `admin_rede` |

**Riscos residuais e pendências:**
- **Recorrência:** se o bloco de `20260529181632` for executado de novo (por exemplo, colado no editor SQL), ele **restaura a senha do repositório e o `admin_rede`**, embora não desfaça o banimento. Ninguém deve reexecutar migrations antigas.
- Quem desfez o banimento depois de 09/07, e quem renomeou o perfil, continua **desconhecido** (HQ2). Rastreabilidade de `user_roles`: proposta separada (§5).
- Convite fixo de admin da `20260709180000` §1: ainda não conferido.
- Revisão de quem tem acesso ao workspace e ao repositório (HQ3).

**Convite fixo de admin (leitura autorizada, 23/11):** encontrado 1; **revogado: sim; expirado: sim; já foi usado: sim**. Convites de `admin_rede` ativos em produção: **0**. O convite não serve mais. Ele foi resgatado em algum momento; quando e por quem não foi verificado (o `redeem_invite_token` antigo ignorava revogação, ver `20260709180000` §1/§4).

**Data do uso do convite (leitura sim/não, 23/11):** usado depois de 09/07/2026 = **não**. O resgate é anterior à correção de julho e não indica atividade nova.

## 9. Prevenção: trilha de auditoria (proposta, 23/11/2026)

Proposta **não aplicada**: [h1-role-audit-trail-proposal.sql](h1-role-audit-trail-proposal.sql).

- Tabela nova `security_change_log`, só leitura para `admin_rede`, sem escrita por cliente.
- Gatilho em `user_roles`: toda inclusão, troca ou remoção de papel, com quem fez (`auth.uid()`, papel de banco, login de sessão, papel do JWT). Mudanças pelo editor SQL ficam com `actor_uid` vazio, mas **registradas**.
- Gatilho em `auth.users`: só troca de senha e de banimento, guardando **booleanos** (nunca hash nem e-mail).
- Não usa `audit_log` (exige `user_id` e aceita inserção por qualquer autenticado, RV5).
- **Limite:** é detectiva. Quem é dono do banco pode desligar o gatilho; a trilha torna isso mais difícil e visível, não impossível.
- Casos AT1–AT11 para H2. **Bloqueios:** H2, revisão de segurança e decisão de retenção (LGPD).

Se esta trilha existisse em julho, H1-c teria respondido **quem** devolveu o papel e desbaniu a conta.
