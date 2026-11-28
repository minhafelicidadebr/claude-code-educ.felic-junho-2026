# D2-B: perguntas Q1–Q6 preparadas para decisão (23/11/2026)

## Decisões registradas da proprietária (23/11/2026)

A proprietária confirmou na sessão as escolhas abaixo, com os ajustes discutidos. É registro documental: **nada foi executado**. A proposta D2-B continua **NÃO APLICADA** até as mudanças decorrentes serem feitas no documento e até H2. **H1 e DM08 continuam NÃO decididos.**

| # | Decisão | Condições registradas |
|---|---|---|
| **Q1-B** | A escola nasce com gestor indicado: `p_admin_user_id` obrigatório | Evita escola sem responsável e trial correndo sem gestor. A chamada sem alvo passa a ser negada |
| **Q2-A** | Negar alvo já vinculado a outra escola (`target_already_in_school`) | Transferência entre escolas será fluxo próprio e auditado, ainda não proposto |
| **Q3-B** | Substituição de papel só a partir de uma lista permitida | **Pode substituir:** `estudante` (necessário, porque toda conta criada pelo painel nasce `estudante`), `professor_mentor`, `funcionario`, `gestor_escolar` sem escola. **Recusar:** `familia` (até DM08), `lider_estudantil`, `parceiro`, `admin_rede`. **`granted_at` renovado** na concessão |
| **Q4** | **Caminho principal: Q1-B + Q4-C.** A rede indica conta existente e a escola é criada por `create_school_with_admin`, com o papel substituído por `replace_user_role` (sem resgate de convite). **Q4-B depois:** RPC dedicada só para `admin_rede` convidar `gestor_escolar` | Q4-B só junto da correção de `redeem_invite_token` (substituir papel, conferir e-mail, A3/A4) e de um fluxo testado para convidados sem conta |
| **Q5-B** | Suspender temporariamente a contratação enquanto o cadastro estiver fechado | A suspensão vale **também no servidor** (checagem na edge `mp-create-preference`), não só na tela. Antes: confirmar se o checkout está ativo e definir o atendimento de compras já feitas. **T8 passa à frente** se houver compras |
| **Q6-A** | Informar que a rede cria escolas e direcionar para contato | Com Q5-B, o CTA **não** aponta para `/contratar` |

**Pendências que estas decisões criam (sem execução)**
- **Ajustar a proposta SQL D2-B:**
  - `p_admin_user_id` obrigatório (Q1-B);
  - lista permitida de papéis e erro próprio para papel recusado (Q3-B);
  - `granted_at = now()` na concessão (Q3-B);
  - revisar os casos: S5 vira negado; S3 (`familia`) vira negado; entram casos para `lider_estudantil` e `parceiro`.
  - Ainda não feito: depende de autorização para editar o documento.
- **Procedimento de criação de conta pelo painel** (Q4-C): quem cria; se por "Add user", quem define a senha e como ela chega à pessoa sem trânsito inseguro; se por "Invite user", depende do envio de e-mail, ainda não verificado.
- **Orientação para responsável de aluno que também é gestor** (consequência de Q3-B): por exemplo, conta separada com outro e-mail. **Não decidido.**
- **Checkout (Q5-B):** leitura autorizada para saber se está ativo e se houve compras desde D0. Proposta de suspensão no servidor e na UI. Atendimento manual de compras existentes.
- **T8** (`get_invite_for_intent` acessível a `anon`): avaliação própria; prioritária se houver compras.
- **Q4-B e correção de `redeem_invite_token`:** proposta própria, depois de D2-B.
- **H1-b:** checagem no painel pela proprietária (sim/não). A restrição do AGENTS.md vale para o agente, não para ela.
- **H2:** BLOCKED; nenhuma proposta vai para `supabase/migrations/` antes da prova.

Base:
- [D2B_PROPOSTA_CRIACAO_ESCOLA.md](D2B_PROPOSTA_CRIACAO_ESCOLA.md);
- [d2b-create-school-restriction-proposal.sql](d2b-create-school-restriction-proposal.sql).

A proposta continua **NÃO APLICADA**, e assim fica até as decisões abaixo e H2. **Nenhuma decisão foi presumida.** As recomendações são de engenharia e segurança.

Só preparação documental: nenhum banco ou painel remoto foi acessado e nada foi alterado.

Legenda:
- **[R]** confirmado no repositório (leitura estática);
- **[I]** inferência;
- **[?]** a confirmar.

## Fatos que condicionam Q4 e Q5

**R1. Convite exige pertencer à escola** [R]
- `bulk_create_invites` (`20260725150000`) só aceita chamador cuja `profiles.school_id` seja a escola do convite **e** que seja `gestor_escolar` ou `admin_rede`.
- **`admin_rede` só convida para a própria escola.** Não consegue convidar gestor para escola recém-criada.

**R2. Hoje, quem é convidado e não tem conta não consegue entrar** [R]
- Os dois caminhos de convite para quem não tem conta usam `signUp`: `Auth.tsx?invite=` e `AcceptInvite`.
- Com o cadastro fechado (D0/D1-C), ambos falham.
- Única saída: conta criada no painel (Users → Add user) + login + `redeem_invite_token`.

**R3. Resgatar convite soma papéis** [R]
- `redeem_invite_token` (`20260709180000` §4) insere o papel do convite sem remover `estudante`. Só remove gestor/professor ao trocar de escola.
- Uma conta criada no painel nasce `estudante` pelo gatilho. Ao resgatar convite de gestor, fica com **dois papéis**, e o login falha fechado (`useAuth.tsx:73`, `.single()`) (A4/F2).

**R4. O checkout cria escola e convite de gestor sem passar pela rede** [R]
- `activate_subscription_from_mp` (`20260726110000`), chamada pela edge `mp-webhook` com `service_role` após pagamento aprovado.
- Cria escola, assinatura e convite `gestor_escolar` de 30 dias para o e-mail da compra.
- A página `ContratarSucesso` monta o link `/auth?invite=…`, que **leva ao cadastro, hoje fechado** (R2).

**R5. Token portador exposto a `anon`** [R]
- `get_invite_for_intent(p_reference)` (`20260522011411`) tem **GRANT para `anon`**.
- Devolve o token de convite de gestor e o e-mail da compra a quem souber a `external_reference`. Essa referência aparece na URL de retorno (`/contratar/sucesso?ref=…`).
- **Risco a avaliar separadamente (T8)**, fora de D2-B. Não verificado em produção.

**R6. Checkout ativo em produção?** [?]
- O repositório não tem feature flag de pagamento encontrada nesta leitura.
- O estado efetivo (secrets do Mercado Pago, rota `/contratar` publicada, compras recentes) precisa ser conferido por leitura autorizada.

---

## Q4. Como a rede convida o gestor de uma escola nova? (prioridade)

**Problema:** D2-B diz "provisionamento pela rede **ou convite de gestor**", mas a rede não consegue emitir esse convite (R1). Mesmo emitido, o convidado sem conta não entra (R2) e, ao resgatar, fica com dois papéis (R3).

| Opção | Como funciona | Prós | Contras |
|---|---|---|---|
| Q4-A. Ampliar `bulk_create_invites`: `is_admin()` convida para **qualquer** escola | Muda a condição de autorização da função genérica | Pouco código; reaproveita a UI de convites | Amplia uma função usada por gestores; o admin passa a poder convidar qualquer papel em qualquer escola |
| **Q4-B. RPC dedicada `admin_invite_school_manager(p_school_id, p_email)`**: só `admin_rede`, só papel `gestor_escolar`, escola existente, auditada | Função nova e estreita | Menor privilégio; auditoria específica; não mexe no fluxo dos gestores | Função e tela novas |
| Q4-C. Sem convite: a rede sempre indica uma conta existente (`p_admin_user_id`) | Usa só a proposta atual | Nada novo | Com o cadastro fechado, a conta precisa ser criada no painel; mais trabalho manual |
| Q4-D. Criar escola e convite na mesma chamada (`create_school_with_admin` com `p_manager_email`) | Muda a assinatura | Um passo só para a rede | Quebra compatibilidade de assinatura; mistura responsabilidades |

**Recomendação de engenharia:** **Q4-B**, com Q4-C disponível enquanto o cadastro estiver fechado.

**Dependências obrigatórias para qualquer opção de convite funcionar:**
1. `redeem_invite_token` precisa **substituir** o papel (reusar `replace_user_role`), senão o convidado fica com dois papéis (R3).
2. Exigir e-mail coincidente no resgate quando o convite tiver e-mail (A3/T7).
3. Caminho de conta para quem não tem conta: painel (manual) enquanto D1-C vigorar.

**Impactos**
- Nova proposta SQL e nova tela, ou ação em `AdminUsers`.
- Novos casos para H2 (convite permitido e negado, resgate com substituição de papel).
- Nada muda para gestores.

**A confirmar:**
- [?] Se a rede pode atribuir escola e papel hoje pela tela `AdminUsers` (vi a troca de papel em `AdminUsers.tsx:114`; o vínculo de escola não foi lido).

---

## Q5. O checkout pago continua criando escolas? (prioridade)

**Problema:** o caso S6 da proposta pressupõe que sim. Hoje o checkout cria a escola e um convite que leva a um cadastro fechado (R4/R2). Quem pagar fica sem conseguir entrar.

| Opção | Como funciona | Prós | Contras |
|---|---|---|---|
| Q5-A. Manter como caminho permitido | Compra → escola → convite de gestor | Aquisição self-service paga continua | Hoje quebra no cadastro fechado. Exige atendimento manual (conta pelo painel) e as dependências de Q4 (R3, A3). R5 precisa de tratamento |
| **Q5-B. Suspender temporariamente** (rota de contratação fora do ar ou com aviso "fale com a equipe") até C0, D2-B e Q4 estarem aplicados | Mudança de UI e de operação; sem mudança de banco | Ninguém paga sem conseguir entrar; reduz superfície (R5) | Pausa receita self-service |
| Q5-C. Escola "pendente": o checkout cria pedido aprovado pela rede antes de virar escola | Novo estado e fila | Coerente com D2-B estrito | Esforço médio/alto; muda o webhook |

**Recomendação de engenharia:** **Q5-B enquanto o cadastro estiver fechado.** Depois, Q5-A com as correções de Q4 e com R5 tratado, ou Q5-C se a instituição quiser aprovação da rede em toda escola nova.

**Impactos**
- **Testes:**
  - com Q5-A, S6 continua como regressão e entram casos de resgate do convite do checkout;
  - com Q5-B, S6 vira "checkout indisponível" e o webhook não é exercitado;
  - com Q5-C, entra uma proposta nova.
- **Comercial e jurídico:** compras feitas durante a janela (se o checkout estiver ativo) precisam de atendimento manual.

**A confirmar:**
- [?] R6: se o checkout está ativo em produção e se houve compras desde D0. É leitura, a autorizar.
- [?] R5: avaliação de segurança própria (T8).

---

## Q1. A rede pode criar escola sem gestor definido?

| Opção | Efeito |
|---|---|
| Q1-A. Sim (proposta atual, caso S5) | Escola fica sem gestor até convite ou indicação |
| Q1-B. Não: gestor sempre obrigatório (`p_admin_user_id` exigido) | Exige conta existente (painel, com cadastro fechado) |
| Q1-C. Sim, mas só com convite de gestor emitido logo em seguida (depende de Q4-B) | Escola sem gestor é transitória |

**Recomendação:** Q1-A agora; Q1-C quando Q4-B existir.

**Impacto:** escola sem gestor não consome convites nem aparece para ninguém além da rede [I]. O gatilho cria assinatura trial de 30 dias, que corre sem uso.

**A confirmar:**
- [?] Se o trial de 30 dias deve começar só quando houver gestor (decisão comercial).

---

## Q2. Alvo já vinculado a outra escola

| Opção | Efeito |
|---|---|
| **Q2-A. Negar (`target_already_in_school`)**, proposta atual | Nada muda sem decisão explícita |
| Q2-B. Mover com parâmetro explícito | Remove o vínculo antigo; dados e escopo da pessoa mudam de escola |
| Q2-C. Negar aqui e criar fluxo próprio de transferência | Transferência auditada e separada (relaciona-se a T5) |

**Recomendação:** Q2-A agora; Q2-C se houver demanda real de transferência.

**Impacto:** a rede precisa desvincular a pessoa antes, por um caminho ainda não mapeado [?].

---

## Q3. Que papéis são substituídos ao virar gestor

| Opção | Efeito |
|---|---|
| **Q3-A. Remover qualquer papel anterior (exceto `admin_rede`, que é recusado)**, proposta atual | Coerente com o modelo atual de um papel por pessoa (`.single()`; `AdminUsers` faz `update`) |
| Q3-B. Recusar alvos com certos papéis (por exemplo `familia`, `lider_estudantil`) | Evita retirar acesso familiar sem querer; exige outra conta para a mesma pessoa |
| Q3-C. Permitir vários papéis | Exige mudar o cliente (`useAuth`, guardas de rota); fora do escopo |

**Recomendação:** Q3-A, com os papéis removidos registrados no `audit_log` (já previsto).

**`granted_at`:** a proposta preserva. Recomendo **renovar** para a data da nova concessão, porque análises como a de "tinha `admin_rede` no momento" dependem dessa data. É uma linha a ajustar no SQL depois da decisão.

**Impacto:** uma pessoa que é responsável de aluno e vira gestora perde o acesso de família nessa conta. Isso se relaciona com DM08 (não decidida).

---

## Q6. Texto e destino na interface

**Pontos:**
- passo 1 do SetupEscola, que passa a receber `not_allowed`;
- CTA "Cadastrar Escola" da landing, que hoje leva a `/auth`, com cadastro fechado.

| Opção | Efeito |
|---|---|
| **Q6-A.** SetupEscola, passo 1: em vez do formulário, "Escolas novas são cadastradas pela equipe da rede", com contato. CTA da landing aponta para contato/agendamento (o botão "Agendar" já existe) ou para `/contratar` se Q5-A | Mensagem clara; sem promessa |
| Q6-B. Esconder o passo 1 e o CTA | Menos texto, mas o usuário fica sem saber o próximo passo |
| Q6-C. Manter e só tratar o erro | Mostra um formulário que sempre falha |

**Recomendação:** Q6-A. O destino do CTA depende de Q5.

**Impacto:** mudança de código separada, a autorizar, com teste Vitest do passo 1 e revisão de acessibilidade e tom (`ux-ix-premium-accessibility-guard`). Não depende de H2 e pode vir antes do SQL.

---

## Resumo para decisão

| # | Recomendação | Quem decide | Bloqueia |
|---|---|---|---|
| **Q4** | Q4-B (RPC dedicada) + Q4-C no meio-tempo; corrigir `redeem_invite_token` (substituir papel, e-mail) | Proprietária (produto) | Convite de gestor por D2-B; casos novos em H2 |
| **Q5** | Q5-B (suspender) enquanto o cadastro estiver fechado; depois Q5-A ou Q5-C | Proprietária (comercial) + instituição | S6; atendimento de compras; T8 |
| Q1 | Q1-A agora, Q1-C depois | Proprietária | Caso S5 |
| Q2 | Q2-A | Proprietária / instituição | Caso N8 |
| Q3 | Q3-A, com `granted_at` renovado | Proprietária; DM08 (instituição) para família | S1–S4; uma linha do SQL |
| Q6 | Q6-A; CTA conforme Q5 | Proprietária (produto/UX) | PR de UI |

**Engenharia liberada depois das decisões** (cada uma com autorização própria; nada executado):
- **Q4:** proposta SQL de convite pela rede e de substituição de papel em `redeem_invite_token`.
- **Q5:** mudança de UI ou operação do checkout; avaliação de R5/T8.
- **Q3:** ajuste de uma linha no SQL D2-B.
- **Q6:** PR de UI.

**Dependem de H2 (BLOCKED):**
- todos os casos S/N/I da proposta e os novos de Q4/Q5;
- `search_path = ''` com `is_admin` e com o gatilho de assinatura;
- rollback em `replace_user_role`.

**Antes de aplicar:** conferir por leitura o corpo e os GRANTs da função em produção.

## Atualização 23/11/2026: procedimento Q4-C

Procedimento de criação de conta pelo painel preparado em [Q4C_PROCEDIMENTO_CRIACAO_CONTA.md](Q4C_PROCEDIMENTO_CRIACAO_CONTA.md). **Não adotado.**

Achados que mudam a pendência:
- o app não tem fluxo de definir, recuperar ou trocar senha (PA3);
- `AdminUsers` não consegue gravar a escola de outra pessoa e mostra sucesso mesmo assim (PA2);
- a policy de `school_nodes` permite a qualquer `gestor_escolar` gravar qualquer escola, contornando D2-B (PA1, P1, não verificado em produção).

Perguntas PQ1–PQ6 abertas.
