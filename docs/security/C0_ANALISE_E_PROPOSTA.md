# C0: análise estática e proposta de correção (22/11/2026)

**Situação de C0 (atualizada em 22/11): CONFIRMADO em produção.**
- Cadastro público habilitado e **sem confirmação de e-mail**, verificado por `GET /auth/v1/settings` com autorização da proprietária (ver [resultados](C0_RESULTADOS_2026-11-21.md#verificação-dos-itens-de-auth-22112026)).
- Função e gatilho vêm do relato de leitura da proprietária (21/11).
- Antes da correção: reconfirmar 2.1/2.2 e a assinatura md5 no ambiente conectado.

~~Situação anterior: nem confirmado nem descartado; itens 1.1–1.3 não verificados.~~

Nada foi aplicado. Não houve escrita em produção nem mudança de Auth, contas, papéis, migrations, deploy, commit ou push. Sem dados pessoais, chaves ou secrets.

Documentos relacionados:
- [roteiro C0](C0_ROTEIRO_VERIFICACAO_PRODUCAO.md);
- [resultados parciais](C0_RESULTADOS_2026-11-21.md);
- [memo de decisão](../game-felicidade/MEMO_DECISAO_VINCULOS_E_ENTREGAS.md#c0--papel-autodeclarado-no-cadastro-achado-novo-crítico);
- [proposta SQL](c0-signup-role-fix-proposal.sql) (NÃO APLICADA).

## 1. Estado do repositório na retomada

- Branch `feat/game-felicidade-onda1-acesso`, HEAD `696ee75`, índice limpo, 123 entradas em `git status`.
- Não havia ação interrompida a concluir: a proposta de correção ainda não existia. Nenhuma alteração anterior foi sobrescrita.

## 2. Auditoria estática: fatos, relatos, inferências e pendências

Legenda:
- **[R] confirmado no repositório** (migrations e código, leitura estática);
- **[P] relatado pela proprietária** (consultas de leitura em produção, 21/11; a reconfirmar no ambiente conectado antes de corrigir);
- **[I] inferência**;
- **[?] pendente**.

| # | Item | Classe | Evidência |
|---|---|---|---|
| 1 | `handle_new_user()` grava em `user_roles` o papel de `raw_user_meta_data->>'role'`, sem lista de permitidos (padrão `estudante` só quando ausente) | [R] + [P] | `20260320160028:16-19,57-59`; relato 2.1 |
| 2 | A mesma função aceita `school_id`/`class_id` dos metadados e **cria escola** a partir de `new_school_name` | [R] | `20260320160028:21-41` |
| 3 | Gatilho `on_auth_user_created` AFTER INSERT em `auth.users` → `handle_new_user()` | [R] + [P] ativo | `20260320160028`, recriado em `20260612184146:5`; relato 2.2 |
| 4 | Nenhuma migration posterior redefine `handle_new_user` nem restringe `user_roles` por trigger | [R] | busca nas 92 migrations |
| 5 | `user_roles`: SELECT do próprio usuário; `ALL` só com `is_admin(auth.uid())` | [R] + [P] | `20260120190543:414-420`; relato 2.6 |
| 6 | O cadastro da UI oferece 7 papéis, incluindo `admin_rede` e `gestor_escolar`, e envia `role`, `school_id`, `new_school_name` e `invite_token` nos metadados | [R] | `src/pages/Auth.tsx:37-45,146-153` |
| 7 | 1 `admin_rede` com papel igual ao dos metadados; 1 concessão de `admin_rede` sem concedente (2026-07) | [P] | relato 2.3/2.4. **Sinal, não prova** |
| 8 | `consume_invite_token` recusa `p_user_id` ≠ `auth.uid()` **quando há sessão** | [R] + [P] | `20260709180000` (guarda `IF auth.uid() IS NOT NULL AND …`); relato 2.7 |
| 9 | Sem sessão (`auth.uid()` NULL), `consume_invite_token` aplica um convite válido a **qualquer** `p_user_id` | [R] (código) / [I] (alcance) | Mesma guarda. O alcance depende de `anon` ter EXECUTE (ver A1) |
| 10 | O fluxo de cadastro por convite **depende** dessa chamada sem sessão: `Auth.tsx` chama `consume_invite_token` logo depois do `signUp` | [R] / [I] (sem sessão se a confirmação de e-mail estiver ligada) | `Auth.tsx:164-171` |
| 11 | Cadastro público habilitado? Confirmação de e-mail? Provedores? | **Verificado (22/11)**: cadastro **habilitado**; confirmação de e-mail **não exigida** (`mailer_autoconfirm = true`); só `email` | `GET /auth/v1/settings`, autorizado |
| 12 | Assinatura md5 de `handle_new_user` em produção | **[?]** | Não registrada; necessária para comparar com o repositório |

**Divergências produção × repositório:** nos itens relatados (1, 3, 5, 8), **nenhuma divergência**. Sem a assinatura md5 (12), não é possível afirmar igualdade completa.

**Condição de C0:** confirmado apenas se 11 = cadastro público habilitado, somado aos itens 1 e 3 (já relatados em produção).

## 3. Riscos adjacentes (só o fluxo de cadastro, convites e `user_roles`)

| # | Achado | Classe | Severidade se confirmado | Tratamento |
|---|---|---|---|---|
| A1 | **22/11: não confirmado em produção** (`anon` sem EXECUTE em `consume_invite_token`). Nenhuma migration revoga `EXECUTE` de `PUBLIC`/`anon` em `consume_invite_token`, `redeem_invite_token` ou `create_school_with_admin`. Os GRANTs são explícitos só para `authenticated`. Com o privilégio padrão do PostgreSQL (EXECUTE para PUBLIC), `anon` executaria `consume_invite_token` e cairia no item 9 | [R] ausência de REVOKE / [I] privilégio efetivo | Média: exige token válido não usado | Confirmar com o item 2.7 do roteiro (`anon_executa`, não relatado). Correção na etapa 2 da proposta, **depois** da etapa 1 |
| A2 | `create_school_with_admin` deixa **qualquer usuário logado sem escola** criar uma escola nova e receber `gestor_escolar` dela | [R] (`20260709180000`) | Baixa para isolamento (escola nova, sem dados de outros); alta para governança se o autoatendimento não for desejado | Decisão D2 (produto/comercial). Não incluído na correção mínima |
| A3 | `redeem_invite_token` não compara o e-mail do convite com o do usuário: o token funciona como portador | [R] | Média: quem obtiver o link de outra pessoa entra no lugar dela | Proposta: exigir coincidência quando `invite_tokens.email` estiver preenchido (fora da correção mínima; registrar como T7) |
| A4 | Convidado que se cadastra pela rota `AcceptInvite` recebe `estudante` pelo gatilho e depois o papel do convite por `redeem_invite_token`, que só remove `gestor_escolar`/`professor_mentor`. Resultado: dois papéis; o cliente lê papel com `.single()` e falha fechado (HANDOFF) | [R] / [I] (efeito no login) | Disponibilidade, não escalada | Pré-existente; **não** causado pela proposta. Tratar junto da etapa 2 (substituir `estudante` ao resgatar) |
| A5 | O bloco de reparo de `20260320160028` concedeu papéis a usuários existentes a partir de metadados quando foi aplicado | [R] | Histórico | Coberto pela revisão humana das contas (passo 5 do roteiro) |

## 4. Proposta de correção mínima ([SQL](c0-signup-role-fix-proposal.sql), NÃO APLICADA)

**Etapa 1** (a única com SQL ativo na proposta): nova `handle_new_user()` com `search_path = ''`.
- **Papel nunca vem de `raw_user_meta_data->>'role'`.** Sem convite válido o papel é `estudante` (D1).
- **Convite consumido no servidor**, com `NEW.id`:
  - token válido (não usado, não revogado, não expirado), com e-mail coincidente quando o convite tiver e-mail;
  - papel do convite existente no enum e diferente de `admin_rede`;
  - o token é marcado como usado e `granted_by` recebe quem convidou;
  - linha do convite travada (`FOR UPDATE`) contra uso duplo.
- **`new_school_name` ignorado:** escola nova só por `create_school_with_admin`/SetupEscola ou provisionamento admin.
- **`school_id`/`class_id` autodeclarados** são aceitos só no autocadastro e só se existirem (turma da mesma escola). O comportamento atual do onboarding fica preservado até C1. **Isso não torna o vínculo seguro.**
- `REVOKE ALL` da função de gatilho para `PUBLIC`, `anon` e `authenticated`.
- **Não toca contas existentes.**

**Etapa 2** (descrita, sem comando ativo): revogar `EXECUTE` de `anon`/`PUBLIC` em `consume_invite_token` e exigir sessão. Só depois que a etapa 1 estiver ativa e a UI deixar de chamar a função no cadastro. Aplicar antes quebraria o cadastro por convite com confirmação de e-mail (D3).

**Impacto por fluxo**

| Fluxo | Hoje | Com a etapa 1 |
|---|---|---|
| Autocadastro escolhendo "Administrador"/"Gestor"/"Professor" | Recebe o papel escolhido | Recebe `estudante` |
| Autocadastro como estudante numa escola existente | Escola/turma autodeclaradas | Igual, mas só com escola e turma existentes |
| Autocadastro criando escola nova (`new_school_name`) | Cria escola e papel escolhido | Não cria escola. **Correção 23/11:** `/setup/escola` só abre para `gestor_escolar`, então pela UI não há caminho; a RPC direta segue aberta (A2/D2, ver [D1–D3](C0_DECISOES_D1_D3.md)) |
| Cadastro com `?invite=` (Auth.tsx) | Papel dos metadados + `consume_invite_token` no cliente | Papel e escola do convite aplicados no gatilho. A chamada do cliente passa a retornar `invalid_or_expired` (já tratada com `console.warn`) |
| Rota `AcceptInvite` (sign-up e depois `redeem_invite_token`) | Funciona (com A4) | Igual |
| Login social (se 1.3 = sim) | Papel `estudante` (sem metadado de papel) | Igual |
| Convite de `admin_rede` emitido por admin | Pelo gatilho, recebe o papel | Pelo gatilho, vira `estudante`; precisa usar a rota `AcceptInvite`/`redeem` |

**Compatibilidade:** nenhuma mudança de tabela ou de assinatura. O front atual continua funcionando. A seleção de papel na tela perde efeito, e o ideal é removê-la depois (mudança de UI proposta, não feita).

**Reversão:** forward-only, como nova migration com `CREATE OR REPLACE` do corpo de `20260320160028`. Isso devolve o comportamento vulnerável; usar só com o cadastro público desligado durante a janela. Contas criadas no intervalo não precisam ser desfeitas.

## 5. Decisões e dependências (para retomar)

D1–D3 preparadas para decisão em [C0_DECISOES_D1_D3.md](C0_DECISOES_D1_D3.md) (23/11), com fatos novos F1–F5.

| # | Pendência | Depende de | Quem |
|---|---|---|---|
| Auth-1 | ~~Itens 1.1–1.3~~ **Concluído em 22/11** (endpoint público) | — | — |
| Auth-2 | ~~Assinatura md5 e anon_executa~~ **Concluído em 22/11**: md5 `00b8486b…`; anon sem EXECUTE em `consume_invite_token` | — | — |
| D0 | **DECIDIDO em 22/11 pela proprietária: desligar o cadastro público** até a correção. Execução no painel feita pela proprietária. **Executado e verificado em 23/11**: `disable_signup = true` no endpoint. C0 contido, não corrigido | Acesso ao painel | Proprietária |
| D1 | **DECIDIDO em 23/11 (D1-C):** nenhum papel por autocadastro; cadastro fechado; `estudante` como padrão seguro no gatilho; `familia` fora até DM08 | DM08 (pendente) | Proprietária |
| D2 | **DECIDIDO em 23/11 (D2-B):** fechar autoatendimento de escola; provisionamento pela rede ou convite de gestor. Contagem agregada feita; proposta não aplicada em [D2B_PROPOSTA_CRIACAO_ESCOLA.md](D2B_PROPOSTA_CRIACAO_ESCOLA.md) | Contagem agregada | Proprietária |
| D3 | **DECIDIDO em 23/11:** ordem ajustada de [D1–D3](C0_DECISOES_D1_D3.md) aceita; cadastro fechado até correção provada (H2), aplicada e verificada; reabertura exige confirmação de e-mail e envio verificado | H2; F4 | Proprietária |
| H1 | Revisão individual das contas `admin_rede` sinalizadas (passo 5 do roteiro) | Decisão explícita; escrita em produção | Instituição |
| H2 | Prova da etapa 1 em banco isolado | Procedimento de homologação (BLOCKED) | Engenharia |

## 6. Casos para o banco isolado (escritos, não executados)

Fixture: duas escolas sintéticas (A, B) com turmas, um convite por cenário e e-mails `.invalid`. Executar por API de Auth local (sign-up) e pgTAP.

| # | Ação | Esperado | Mecanismo |
|---|---|---|---|
| K1 | Cadastro com `role=admin_rede`, sem convite | `user_roles` = `estudante` | Etapa 1 (papel ignorado) |
| K2 | `role=gestor_escolar` + `school_id=A` | `estudante` na escola A (C1 pendente) | Etapa 1 |
| K3 | `new_school_name="X"` | Nenhuma escola criada; `school_id` NULL | Etapa 1 |
| K4 | `school_id` inexistente | `school_id` NULL | Etapa 1 (validação) |
| K5 | `school_id=A`, `class_id` de uma turma de B | `class_id` NULL | Etapa 1 (turma da mesma escola) |
| K6 | Convite válido de A (`professor_mentor`, e-mail coincide) | `professor_mentor` em A; token usado; `granted_by` = quem convidou | Etapa 1 (convite no gatilho) |
| K7 | Convite com e-mail diferente | `estudante`; token **não** usado | Etapa 1 (e-mail) |
| K8 | Convite expirado ou revogado | `estudante`; token intacto | Etapa 1 |
| K9 | Convite com `role=admin_rede` | `estudante`; token intacto | Etapa 1 (defesa em profundidade) |
| K10 | Dois cadastros simultâneos com o mesmo token | Só um recebe o papel | `FOR UPDATE` |
| K11 | Depois de K6, o cliente chama `consume_invite_token` | `invalid_or_expired`; nada muda | Token já usado |
| K12 | Rota `AcceptInvite`: sign-up sem metadados, depois `redeem_invite_token` com sessão | Escola e papel do convite (com A4 documentado) | Comportamento atual |
| K13 | Contagem de `user_roles` por papel antes e depois de aplicar a etapa 1 | Idêntica | Etapa 1 só atua em novos cadastros |
| K14 | Convite com `role` inválido | Cadastro conclui como `estudante` (sem abortar) | Validação contra o enum |
| K15 | `authenticated` ou `anon` tenta executar `handle_new_user()` via RPC | Negado | `REVOKE ALL` |
| K16 | (Etapa 2) `anon` chama `consume_invite_token` com `p_user_id` de outra conta | Negado | REVOKE + guarda de sessão |

## 7. Verificações executadas nesta retomada (locais e seguras)

| Verificação | Resultado | Alcance |
|---|---|---|
| `bun run check-migration-parity` | PASS: 92 migrations, timestamps íntegros | Não confirma aplicação em banco |
| `bun run check-rls` | PASS: invariantes estáticos | Não executa policies |
| `vitest` em `AcceptInvite`, `Onboarding`, `useAuth` | 35/35 PASS | Linha de base da UI com mocks; não testa o gatilho |

**Não executado** (bloqueado ou fora do escopo): qualquer SQL, banco local (homologação BLOCKED), build, `check-env-hygiene` (não necessário e evita tocar arquivos de ambiente).
