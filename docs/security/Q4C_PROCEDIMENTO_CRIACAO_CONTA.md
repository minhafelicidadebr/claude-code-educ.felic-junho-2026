# Q4-C: procedimento de criação de conta pelo painel (23/11/2026)

**Status:** proposta de procedimento, **não adotada e não executada**. Quem adota é a proprietária. Nenhuma conta foi criada, nenhum painel ou banco foi acessado e nenhum código foi alterado.

Contexto:
- O cadastro público está desligado (D0/D1-C).
- Pela decisão Q4, pessoas novas entram por conta criada pela rede no painel, e a escola nasce com gestor indicado (Q1-B).

Ver [D2B_DECISOES_Q1_Q6.md](D2B_DECISOES_Q1_Q6.md) e [D2B_PROPOSTA_CRIACAO_ESCOLA.md](D2B_PROPOSTA_CRIACAO_ESCOLA.md).

Legenda:
- **[R]** confirmado no repositório;
- **[A]** observado em produção (somente leitura, ou tela mostrada pela proprietária);
- **[I]** inferência;
- **[?]** a confirmar.

## 1. Fatos que condicionam o procedimento

| # | Fato | Classe |
|---|---|---|
| F1 | O app **não tem** fluxo de senha: nenhuma chamada a `resetPasswordForEmail`, `updateUser` (troca de senha) ou `signInWithOtp`, nem tratamento de link de convite ou recuperação, nem "esqueci minha senha" em `Auth.tsx` | [R] (busca em `src/`) |
| F2 | Conta criada pelo painel nasce **`estudante`** e **sem escola**: o gatilho `handle_new_user` não recebe metadados de papel ou escola | [R] (`20260320160028`) / [I] (o formulário do painel não envia metadados [?]) |
| F3 | Em `AdminUsers`, a troca de **papel** por `admin_rede` funciona: `user_roles` tem policy `ALL` para `is_admin`, e o `update` substitui o papel único | [R] (`AdminUsers.tsx:114`, `20260120190543`) |
| F4 | Em `AdminUsers`, a troca de **escola ou turma de outra pessoa não grava**: `profiles` só tem policy de UPDATE do próprio usuário. O código **não confere erro nem linhas afetadas** e mostra "Perfil atualizado!" mesmo assim | [R] (`AdminUsers.tsx:105-117`, `20260525150842:80-82`) |
| F5 | A pessoa pode gravar a **própria** escola (onboarding com lista pública; T5/C1) | [R] (`Onboarding.tsx`, policy de UPDATE do próprio perfil) |
| F6 | `admin_rede` cria escola em `AdminUsers` por INSERT direto em `school_nodes`, **sem registro em `audit_log`**. O gatilho cria trial de 30 dias | [R] (`AdminUsers.tsx:275`, policy em `20260308230301:100`) |
| F7 | `create_school_with_admin` **atual**, com alvo, **soma** `gestor_escolar` ao papel anterior: duas linhas, e o login falha (`.single()`). Sem alvo, move o próprio admin. **Não usar até a proposta D2-B estar aplicada** | [R] |
| F8 | A Site URL de Auth é um subdomínio `lovable.app`, não o domínio oficial. Links de convite ou recuperação sem `redirect` levam para lá | [A] (tela de Auth mostrada pela proprietária em 23/11) |
| F9 | Envio de e-mail transacional (remetente, entrega) **não verificado** | [?] (pendência de D3) |
| F10 | Opções exatas do botão "Add user" do Lovable Cloud (convite por e-mail, senha definida pelo admin, confirmação automática) | [?] |

**Achados de segurança novos** (fora do procedimento; propostas próprias):

| # | Sev. | Achado | Classe |
|---|---|---|---|
| PA1 | **P1** | A policy `"Admins can manage school nodes"` (`20260308230301:100`) é `FOR ALL` com `USING (is_admin(...) OR has_role(..., 'gestor_escolar'))` e **sem `WITH CHECK`** (vale o mesmo `USING`). **Qualquer `gestor_escolar` pode inserir, alterar ou apagar qualquer escola**, inclusive de outro tenant, e **criar escola direto pela API**, contornando D2-B. Nenhuma migration posterior a substitui | [R]; produção **não verificada** |
| PA2 | P2 | `AdminUsers` ignora erros e linhas afetadas nas duas gravações (perfil e papel) e grava em duas requisições separadas (não atômico) | [R] |
| PA3 | P1 (operação/segurança) | Sem troca nem recuperação de senha no app (F1): uma senha definida pelo admin vira permanente, e uma conta convidada sem senha perde o acesso ao expirar a sessão | [R] / [I] |

## 2. O que existe hoje para pôr um gestor numa escola

**Escola existente; caminho atual, sem SQL:**
1. A rede cria a conta no painel (F10) → a pessoa nasce `estudante` e sem escola (F2).
2. A pessoa entra e escolhe a própria escola no onboarding (F5). **Ponto fraco:** escolha autodeclarada (C1).
3. A rede **confere** em `AdminUsers` se a escola exibida é a correta e, só então, troca o papel para `gestor_escolar` (F3).
4. A rede reabre a ficha e confirma papel e escola. A tela mostra sucesso mesmo quando falha (F4/PA2).

**Escola nova:**
- Hoje só pelo INSERT de `AdminUsers` (F6), sem auditoria, seguido dos passos acima.
- **Não usar** `create_school_with_admin` atual (F7).
- O caminho-alvo é a RPC D2-B com alvo indicado, depois de H2 e de uma tela de admin que ainda não existe.

**Bloqueio prático:** com F1/PA3, entregar o acesso inicial com segurança ainda não é possível (seção 3).

## 3. Opções para entregar o acesso inicial

| Opção | Como | Riscos | Pré-requisitos |
|---|---|---|---|
| **P-A. Convite do painel** (link por e-mail) | Painel envia link; a pessoa define a senha ao abrir | Hoje o app não trata o link nem tem tela de definir senha (F1): a pessoa entra uma vez e perde o acesso. Link vai para a Site URL `lovable.app` (F8) | Tela de definir/redefinir senha; "esqueci minha senha"; e-mail verificado (F9); decidir Site URL/redirects |
| P-B. Senha temporária definida pela rede | Admin cria com senha forte gerada por gerenciador de senhas e entrega por canal separado | A senha passa por uma pessoa e **não pode ser trocada pelo usuário** (F1); fica permanente | Aceite explícito de risco pela proprietária; canal de entrega definido |
| P-C. Aguardar pré-requisitos | Nenhuma conta nova até existir o fluxo de senha | Atrasa a entrada de gestores | Os mesmos de P-A |

**Recomendação de engenharia:**
- **P-C → P-A:** implementar primeiro o fluxo mínimo de senha (definir pelo link de convite, "esqueci minha senha", trocar senha logado), verificar o envio de e-mail em ambiente não produtivo e decidir a Site URL. Depois usar o convite do painel.
- **P-B só se houver gestor esperando**, com aceite de risco registrado e as regras da seção 4.

## 4. Procedimento-alvo (quando os pré-requisitos existirem)

Registro de cada criação **fora do repositório** (planilha interna da rede), com: quem pediu, quem aprovou, quem criou, data, canal de entrega e verificação final. **No repositório e nos documentos, só contagens.**

1. **Pedido e aprovação:** a escola ou instituição pede e uma pessoa autorizada da rede aprova (quem são os autorizados é decisão da proprietária).
2. **Conferência de identidade:** confirmar com a instituição, por canal já conhecido, que o e-mail pertence à pessoa indicada. Não usar um contato enviado no próprio pedido.
3. **Criação:**
   - P-A: "Invite user" com o e-mail conferido.
   - P-B: senha gerada no gerenciador de senhas, nunca reutilizada, entregue por canal diferente do e-mail (por exemplo, pessoalmente ou por telefone), **nunca** junto do login, nem por chat ou e-mail.
4. **Vínculo de escola e papel:**
   - **Até a D2-B estar aplicada:** a pessoa entra e escolhe a escola; a rede confere a escola em `AdminUsers` e troca o papel; depois reabre a ficha e confirma papel e escola (F4).
   - **Depois da D2-B e de uma tela de admin:** `create_school_with_admin` com alvo (escola nova), ou fluxo equivalente para escola existente (a propor).
5. **Verificação final** (sim/não no registro interno):
   - a pessoa entra;
   - vê só a própria escola;
   - `AdminUsers` mostra **um** papel e a escola correta.
6. **Desfazer, se algo der errado:** banir ou desativar a conta no painel; restaurar o papel anterior em `AdminUsers`; registrar quem decidiu. É escrita em produção e exige decisão.

**Nunca:** religar o cadastro público para "facilitar"; usar `create_school_with_admin` atual (F7); dar `admin_rede` por este procedimento; registrar e-mail ou senha em documentos, chat ou repositório.

## 5. Perguntas para a proprietária

**Respostas só sim/não ou descrição, sem criar conta e sem dados pessoais:**

| # | Pergunta |
|---|---|
| PQ1 | Quais opções o botão "Add user" do Lovable Cloud oferece: convite por e-mail, definir senha, confirmar automaticamente? Só descrever a tela, sem concluir |
| PQ2 | Há gestor ou escola **esperando** entrada agora? (decide entre P-C e P-B) |
| PQ3 | Quem está autorizado a pedir, aprovar e criar contas? |
| PQ4 | A Site URL de Auth deve passar a ser o domínio oficial? (configuração de Auth; decisão) |
| PQ5 | Aceita priorizar, como código separado, o fluxo mínimo de senha (PA3)? |
| PQ6 | PA1 (gestor gravando qualquer escola): prioriza uma proposta de policy e a checagem somente leitura em produção? |

## 6. Trabalho de engenharia liberado por estas decisões

Todos separados, a autorizar e sem execução:
- fluxo mínimo de senha (PQ5);
- proposta de policy para `school_nodes` (PA1/PQ6), com casos para H2;
- correção de `AdminUsers` para conferir erros e linhas afetadas, gravando de forma atômica via RPC (PA2, junto de RV4);
- tela de admin para criar escola com gestor indicado (depois da D2-B e de H2).

**H2 continua BLOCKED.** Nenhuma proposta SQL desta lista vai para `supabase/migrations/` antes da prova.

## Atualização 23/11/2026: PA1

Proposta não aplicada em [PA1_POLICY_ESCOLAS.md](PA1_POLICY_ESCOLAS.md) e [pa1-school-nodes-policy-proposal.sql](pa1-school-nodes-policy-proposal.sql).

Confirmado no repositório: além de alterar e criar, o gestor pode **apagar** qualquer escola, com **CASCADE em 4 tabelas**.

Com PB1-A, o caminho "criar escola pelo `AdminUsers`" do §2 deixa de existir; escola nova só pela RPC D2-B.

## Atualização 23/11/2026: leitura em produção (ver [PA1 §2](PA1_POLICY_ESCOLAS.md#2-estado-confirmado-em-produção-2311))

- **Corrige o §2 (caminho atual):** em produção, quem não tem escola **não vê nenhuma escola** (policy de SELECT só da própria escola). O passo "a pessoa escolhe a escola no onboarding" **não funciona** para conta nova [I].
- Com isso, **não há hoje caminho pela UI** para vincular uma conta nova a uma escola:
  - `AdminUsers` não grava a escola de outra pessoa (F4);
  - a pessoa não enxerga escolas;
  - a RPC atual soma papéis (F7).
- Vincular exige a RPC D2-B (depois de H2) ou uma nova função administrativa de vínculo, a propor.
- **PA1 confirmado em produção.**

## Atualização 23/11/2026: primeira conta criada pelo painel (H1-B)

Ao criar a própria conta administrativa (ver [H1_PAUTA_DECISAO.md](H1_PAUTA_DECISAO.md) §7), a proprietária respondeu na prática parte das perguntas:

| # | Resposta | Classe |
|---|---|---|
| PQ1 | "Add user" do Lovable Cloud permite **definir a senha** na criação; o e-mail já nasce **confirmado** | [A] |
| F2 | Confirmado: a conta nasce com **perfil** e **um papel `estudante`**, sem escola | [A] |
| — | Sem papel confirmado, o app mostra "Seu vínculo precisa ser confirmado" e não libera telas (falha fechada) | [A] |
| — | Trocar o papel por SQL com trava (uma conta, um papel) funcionou; `AdminUsers` não foi usado | [A] |

Consequências para o procedimento:
- **P-B** (senha definida por quem cria) funciona pelo painel. Para uma pessoa que **não é** a própria proprietária, o risco de F1/PA3 continua: ela não consegue trocar a senha no app.
- O **vínculo de escola** para gestores segue sem caminho pela UI (atualização anterior); só a RPC D2-B ou uma função administrativa de vínculo resolvem.
- PQ2–PQ5 continuam abertas.
