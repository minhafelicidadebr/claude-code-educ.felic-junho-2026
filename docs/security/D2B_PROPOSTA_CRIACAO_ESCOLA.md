# D2-B: restringir `create_school_with_admin` e substituir papel ao conceder gestor (23/11/2026)

**Status: PROPOSTA NÃO APLICADA. NÃO pronta para aplicar.** H2 (banco isolado) segue BLOCKED; também faltam o fluxo operacional Q4-C, a revisão de segurança e a comparação somente de leitura com a função/permissões em produção.

**23/11: Q1–Q6 decididas** (Q1-B, Q2-A, Q3-B, Q4-C agora/Q4-B depois, Q5-B, Q6-A); ver [D2B_DECISOES_Q1_Q6.md](D2B_DECISOES_Q1_Q6.md). O SQL e os casos foram atualizados para refletir essas decisões. O fluxo seguro para criar a conta no painel ainda não foi definido; H2 continua pendente.

Q1–Q6 estão decididas e registradas no documento de decisões. O convite de gestor pela rede continua fora do escopo desta proposta; o fluxo Q4-C exige conta existente e procedimento administrativo. Q5-B requer suspender a criação de preferências de pagamento em `mp-create-preference`; não é coberto por este SQL.

- SQL: [d2b-create-school-restriction-proposal.sql](d2b-create-school-restriction-proposal.sql).
- Decisão de origem: D2-B em [C0_DECISOES_D1_D3.md](C0_DECISOES_D1_D3.md).

Nada foi executado: sem SQL, migration, mudança de código, banco, Auth, contas ou dados.

Legenda:
- **[R]** confirmado no repositório;
- **[A]** observado pelo agente em produção, somente leitura;
- **[I]** inferência;
- **[?]** a confirmar.

## 1. Contexto de produção (contagem de 23/11)

- 1 escola; autor **indeterminável** (sem `school_created` no `audit_log`); 0 escolas sem turmas e sem pessoas [A].
- **Não há evidência de que a RPC tenha criado a escola atual.** O histórico também não prova que a RPC nunca foi usada (escolas removidas, auditoria incompleta).

## 2. A função hoje (`20260709180000` §3) [R]

| Aspecto | Comportamento atual |
|---|---|
| Quem chama | Qualquer `authenticated` (GRANT em `20260401182526`). `anon`: sem GRANT explícito; o estado efetivo em produção não foi conferido [?] |
| Autoatendimento | Usuário **sem escola** cria escola e recebe `gestor_escolar` |
| `p_admin_user_id` | Só `admin_rede` pode indicar outra pessoa; não verifica se ela existe nem se é admin |
| Admin sem alvo | **Admin é movido para a escola nova** (`profiles.school_id`) e **ganha `gestor_escolar` além de `admin_rede`**: dois papéis |
| Papéis | `INSERT … ON CONFLICT DO NOTHING`: **soma** `gestor_escolar` ao papel anterior. O cliente lê o papel com `.single()` (`useAuth.tsx:73`) e falha fechado com dois papéis (F2/A4) |
| Alvo já em escola | Admin **move** a pessoa de escola sem aviso (o `already_in_school` só vale para não-admin) |
| `search_path` | `public` (não vazio) |
| Efeito colateral | Gatilho `on_school_node_created` cria assinatura `free/trial` de 30 dias |

## 3. Chamadores e dependências [R]

| Ponto | Relação | Efeito da proposta |
|---|---|---|
| `src/pages/SetupEscola.tsx:127` (passo 1 "criar escola") | Único chamador no código. Rota `/setup/escola` só para `gestor_escolar` (`AppRoutes.tsx:136`); quem já tem escola começa no passo 2 (`SetupEscola.tsx:82`) | **Passo 1 passa a receber `not_allowed`.** Só gestor **sem escola** chegava nele. Passos 2–4 (temporada, convites, importação) não mudam. A UI precisa de mensagem própria (Q6). Hoje mostra "Erro ao criar escola" |
| `LancamentoEscola.tsx:115`, `next-action-copy.ts`, menu em `rbac.ts:94` | Levam a `/setup/escola` | Sem efeito para gestor com escola |
| Landing "Cadastrar Escola" (`Landing.tsx` → `/auth`) | Leva ao cadastro público, hoje **fechado** (D0/D1-C) | Já não funciona por D0; precisa de copy/rota de contato (Q6) |
| `activate_subscription_from_mp` (`20260726110000`) | Checkout cria escola/convite sem esta RPC | Q5-B: suspensão server-side em `mp-create-preference` e trabalho separado; estado em produção e compras existentes ainda precisam de leitura autorizada; avaliar T8 se houver compras |
| `bulk_create_invites` (`20260725150000`) | Exige que o chamador **pertença** à escola | Admin **não** consegue convidar gestor para escola recém-criada sem alvo (Q4) |
| `redeem_invite_token` (`20260709180000` §4) | Soma papel em alguns fluxos | Não é alterada aqui; correção de substituição de papel e conferência do e-mail depende de proposta própria para convites |
| `AdminUsers.tsx:114` | Admin troca papel por `UPDATE` direto em `user_roles` | Concorrência com o provisionamento e com resgate de convite precisa de caso H2; preservar consistência entre papel e escola |
| `is_admin()` | `admin_rede` em `user_roles` | Passa a ser o critério único de autorização |
| Edge functions, OpenAPI, E2E | Nenhuma referência encontrada | — |
| Testes Vitest de `SetupEscola` | Não existem | Criar teste do passo 1 com `not_allowed` junto da mudança de UI |

## 4. Critérios de autorização propostos

| Chamador | Alvo (`p_admin_user_id`) | Resultado |
|---|---|---|
| `anon` | — | Sem EXECUTE (REVOKE explícito) |
| `authenticated` sem `admin_rede` (qualquer papel, com ou sem escola) | qualquer | `not_allowed`; nada muda |
| `admin_rede` | NULL ou omitido | `manager_required`; escola não criada (Q1-B) |
| `admin_rede` | pessoa inexistente | `target_not_found` |
| `admin_rede` | pessoa já vinculada a escola | `target_already_in_school`; transferência fica fora deste fluxo (Q2-A) |
| `admin_rede` | pessoa com `admin_rede` | `target_is_admin`; nunca rebaixa admin |
| `admin_rede` | alvo com exatamente um papel permitido e sem escola | cria escola, vincula o alvo e deixa apenas `gestor_escolar` |
| `admin_rede` | alvo sem papel, com vários papéis ou com papel fora da lista | `target_role_not_allowed`; nada criado |
| qualquer | nome vazio ou com mais de 200 caracteres | `invalid_name` |

**Papéis permitidos como origem (Q3-B):** `estudante`, `professor_mentor`, `funcionario` e `gestor_escolar` sem escola. O papel `gestor_escolar` é elegível apenas se for o único papel atual.

**Papéis recusados:** `familia` (até DM08), `lider_estudantil`, `parceiro` e `admin_rede`. Alvos com estado legado de papéis múltiplos também são recusados, mesmo que um dos papéis esteja na lista permitida.

**Substituição de papel:** a auxiliar interna valida a mesma lista, remove o papel anterior permitido, concede apenas `gestor_escolar`, define `granted_by` como o admin da rede e renova `granted_at = now()`. Ela recusa `admin_rede` e não é chamável por clientes.

**Limite operacional:** a UI atual de `SetupEscola` chama a RPC sem `p_admin_user_id` e seu chamador não é admin da rede; depois desta proposta, essa chamada será negada. Ainda não existe um fluxo de UI para o admin selecionar uma conta existente. O procedimento de criação de conta pelo painel e entrega segura de acesso também está pendente; não usar em escola real até ser definido e testado.

## 5. Casos de teste (H2; escritos, não executados)

**Fixture sintética:** admin A1 (`admin_rede`, escola X); alvos sem escola com um papel cada: estudante E1, professor P1, funcionario W1, familia F1, lider L1, parceiro R1 e gestor G0; incluir também um alvo sem escola e com `class_id` preenchido; gestor G1 com escola X; admin A2 sem escola; E2 com escola X. Incluir alvos com zero papéis e com combinações de papéis para provar rejeição. Usar apenas e-mails `.invalid`, JWTs sintéticos e banco isolado.

**Permitidos**

| # | Chamada | Esperado |
|---|---|---|
| S1 | A1 cria escola indicando E1 (`estudante`) | sucesso; E1 vinculado; único papel `gestor_escolar`; `granted_by` = A1; auditoria registra `estudante` removido |
| S2 | A1 indica P1 (`professor_mentor`) | sucesso; papel único `gestor_escolar`; concessão/auditoria corretas |
| S4 | A1 indica G0 (`gestor_escolar` sem escola) | sucesso; papel continua único; `granted_at` renovado |
| S8 | A1 indica W1 (`funcionario`) | sucesso; único papel `gestor_escolar`; `funcionario` registrado como removido |
| S7 | Chamada da RPC com JWT admin e alvo elegível | retorno contém `success` e `school_id`, compatível com o contrato RPC |

**Negados**

| # | Chamada | Esperado |
|---|---|---|
| N1 | `anon` chama a RPC | erro de permissão |
| N2 | estudante sem escola chama sem alvo | `not_allowed`; escolas e papéis intactos |
| N3 | gestor sem escola (passo 1 atual) chama | `not_allowed` |
| N4 | gestor com escola chama | `not_allowed` |
| N5 | professor ou familia chama | `not_allowed` |
| N6 | usuário não-admin indica outra pessoa | `not_allowed` |
| N7 | A1 indica A2 (`admin_rede`) | `target_is_admin`; A2 intacto; nenhuma escola criada |
| N8 | A1 indica E2 já vinculado a escola X | `target_already_in_school`; nenhuma alteração |
| N9 | A1 indica usuário sem perfil | `target_not_found` |
| N10 | nome vazio/espaços ou com mais de 200 caracteres | `invalid_name`; nenhuma escola criada |
| N11 | dois admins indicam simultaneamente o mesmo alvo elegível | exatamente uma criação; segunda chamada `target_already_in_school`; um papel final |
| N12 | cliente tenta chamar `replace_user_role` | erro de permissão |
| N13 | falha após inserir escola (por exemplo, ao substituir papel) | bloco de escrita inteiro revertido; sem escola, assinatura ou auditoria órfãs; recusa da auxiliar volta como JSON (`target_role_not_allowed`/`target_is_admin`); qualquer outro erro propaga |
| S3 | A1 indica F1 (`familia`) | `target_role_not_allowed`; sem escola/vínculo alterado (DM08 pendente) |
| S5 | A1 omite alvo ou envia NULL | `manager_required`; nenhuma escola criada |
| N14 | A1 indica L1 (`lider_estudantil`) | `target_role_not_allowed`; nada alterado |
| N15 | A1 indica R1 (`parceiro`) | `target_role_not_allowed`; nada alterado |
| N16 | alvo tem mais de um papel, mesmo combinando permitido + recusado | `target_role_not_allowed`; nada alterado |
| N17 | alvo não tem papel em `user_roles` | `target_role_not_allowed`; nada alterado |
| N18 | perfil sem escola, mas com `class_id` preenchido | `target_has_class`; nada alterado |
| N19 | `AdminUsers` altera o papel durante o provisionamento | **AdminUsers primeiro:** a RPC espera a trava e recusa com `target_role_not_allowed` (JSON), nada criado. **RPC primeiro:** o `update` de `AdminUsers` encontra a linha apagada pela auxiliar e altera **0 linhas sem erro**; papel final = `gestor_escolar` e a tela mostra sucesso. Resultado esperado *hoje*, registrado como defeito de `AdminUsers` (conferir linhas afetadas; trabalho separado) |
| N20 | `redeem_invite_token` altera papel durante o provisionamento | Serializa pela trava do perfil. **Redeem primeiro:** RPC recusa com `target_already_in_school`. **RPC primeiro:** o resgate move a pessoa para a escola do convite e apaga `gestor_escolar`; **a escola nova fica sem gestor e com trial ativo** (contraria Q1-B); a pessoa fica com um papel e uma escola. Resultado esperado *hoje*, registrado como defeito a corrigir na proposta de `redeem` (Q4-B): recusar resgate por quem já é gestor de uma escola |
| N21 | Papel do alvo muda entre a checagem da RPC e a auxiliar (injeção de atraso no teste) | `target_role_not_allowed` em JSON; nenhuma escola, assinatura, vínculo ou auditoria |
| N22 | `consume_invite_token` (autenticado, para si) roda depois do provisionamento | Mesma trava de perfil (serializa). **RPC primeiro:** o consumo grava a escola do convite no perfil e substitui todos os papéis pelo do convite; **escola nova sem gestor** (como N20). Hoje só alcançável no cadastro com convite (fechado por D0). Resultado esperado *hoje*; correção junto da etapa 2 do C0 / proposta de convites |

**Q5-B, fora deste SQL:** teste separado da Edge Function `mp-create-preference`: enquanto o checkout estiver suspenso, chamadas à Edge não criam novas preferências nem iniciam pagamentos; webhooks de pagamentos já aprovados precisam de reconciliação separada e não devem ser rejeitados apenas por causa da suspensão. A proposta dessa proteção server-side ainda não existe e deve ser revisada separadamente.

**Invariantes depois da suíte D2-B**
- Nenhum alvo alterado termina com mais de um papel; o papel final é exclusivamente `gestor_escolar`.
- Admin chamador mantém escola e papéis inalterados.
- Papéis recusados, perfis e escolas preexistentes não mudam.
- Cada sucesso cria exatamente uma linha `school_created`; negações não criam escola, assinatura, papel nem auditoria.
- Corrida, erro intermediário e qualquer exceção revertem escola, assinatura, perfil, papel e auditoria da chamada.

## 6. Pendências antes de aplicar

As decisões Q1–Q6 estão registradas; permanecem bloqueios operacionais e técnicos:
- **Q4-C (operação):** definir quem cria a conta pelo painel e como as credenciais/acesso chegam com segurança. O caminho de convite do painel depende de entrega de e-mail ainda não verificada.
- **Conta família + gestor:** a orientação para responsável de estudante que também será gestor não foi decidida; uma conta separada é apenas uma possibilidade, não política adotada.
- **Checkout Q5-B:** autorizar leitura de estado/compra em produção; definir atendimento de compras já realizadas; avaliar T8 se houver compras. A suspensão em `mp-create-preference` é separada e não implementada aqui.
- **UI:** Q6-A requer uma mudança de código própria; o CTA deve apontar para contato. A UI administrativa para indicar um gestor também não existe ainda.
- **H1 e DM08:** continuam sem decisão; familia permanece inelegível ate DM08.
- **H2:** continua BLOCKED. Todos os casos da seção 5 estão escritos, não executados.
- **Pré-aplicação:** comparar por leitura o corpo e os GRANTs de produção com `20260709180000`, conferir origem da divergência de privilégios, revisar outros caminhos de escrita de `user_roles` (incluindo `AdminUsers.tsx:114` e `redeem_invite_token`) e fazer revisão de segurança da RPC.

## 7. Ordem sugerida no plano D3

Corresponde ao **passo 3** da ordem aceita: depois da etapa 1 do C0 e da etapa 2 (`consume_invite_token`).
- Pode ser provada em H2 no mesmo ciclo.
- Vai em migration separada.
- A UI (Q6) vai em PR próprio.
- Q4 em proposta própria.

## 8. Revisão estática da proposta atualizada (23/11/2026)

**Escopo:** só leitura do repositório, com o checklist de `supabase-rls-security-definer-auditor`. Nenhum SQL, teste de banco ou acesso remoto. **Não substitui** H2 nem a revisão final antes de aplicar.

Severidade: **P1** escalonamento; **P2** endurecimento ou integridade.

**Conforme o checklist** [R]:
- **Autorização:** vem do banco (`is_admin(auth.uid())`), nunca de parâmetro do cliente.
- **Alvo** validado na ordem: existência → escola → turma → `admin_rede` → lista Q3-B (exatamente um papel).
- **`SECURITY DEFINER` com `search_path = ''`:**
  - todas as tabelas e funções do projeto qualificadas (`public.`);
  - funções embutidas usadas (`btrim`, `length`, `regexp_replace`, `gen_random_uuid`, `jsonb_build_object`, `to_jsonb`, `array_agg`, `now`) resolvem em `pg_catalog`;
  - literais de papel comparados à coluna `app_role` resolvem pelo tipo da coluna.
  - O padrão do skill é `public, pg_temp`; `''` é mais restritivo e compatível porque tudo está qualificado.
- **Permissões:**
  - `create_school_with_admin`: `REVOKE` de `PUBLIC`/`anon` e `GRANT` só a `authenticated`, com autorização interna;
  - `replace_user_role`: `REVOKE ALL` de `PUBLIC`/`anon`/`authenticated`.
- **Transação:** todas as escritas (escola + assinatura do gatilho, perfil, papel, auditoria) no mesmo bloco. A recusa da auxiliar volta como JSON; qualquer outro erro (por exemplo, colisão de `school_id`) propaga e aborta tudo.
- **Auditoria:** uma linha `school_created` por sucesso, com papéis removidos só por nome. `audit_log` é legível só por `admin_rede` (policy `is_admin`, `20260320143318`).
- **Ordem de travas:** esta RPC trava perfil → papéis. `redeem_invite_token` (UPDATE perfil → DELETE papéis) e `consume_invite_token` (upsert perfil → DELETE papéis) seguem a mesma ordem. `AdminUsers` só toca papéis. **Não foi encontrada ordem inversa**, então não se prevê deadlock [I]; H2 deve confirmar.

**Achados**

| # | Sev. | Onde | Achado | Tratamento |
|---|---|---|---|---|
| RV1 | P2 | proposta §1 | `replace_user_role` não revoga `service_role`. O privilégio padrão da plataforma costuma conceder EXECUTE a `service_role` em funções novas; o repositório não tem `ALTER DEFAULT PRIVILEGES` [?] | Aceitável (papel confiável), mas decidir explicitamente: incluir `service_role` no `REVOKE` ou documentar a exceção. Conferir em H2 |
| RV2 | P2 | proposta §2 (handler) | O tratamento de exceção distingue recusas pelo **texto** de `SQLERRM`; mudar a mensagem quebra o mapeamento (falha fechada: vira erro propagado) | Preferir SQLSTATE próprio por motivo ou `HINT`/`DETAIL` estável |
| RV3 | P1 (efeito) | fora da proposta: `redeem_invite_token`, `consume_invite_token` | Depois do provisionamento, os dois **movem** o novo gestor para a escola do convite e apagam `gestor_escolar`. A escola nova fica sem gestor, contra a Q1-B (N20, N22). A trava serializa, mas não impede | Corrigir nas propostas de convite (Q4-B) e na etapa 2 do C0: recusar resgate ou consumo por quem já é gestor de uma escola (coerente com Q2-A) |
| RV4 | P2 | fora da proposta: `AdminUsers.tsx:114` | O `update` em `user_roles` depois do provisionamento altera 0 linhas sem erro, e a tela mostra sucesso (N19) | Conferir linhas afetadas; trabalho de código separado |
| RV5 | P2 (integridade de evidência), **preexistente** | `20260320143318` | A policy de INSERT em `audit_log` permite a **qualquer autenticado** inserir linhas com o próprio `user_id`, com qualquer `action`/`resource`. Logo, `school_created` pode ser forjado por usuário comum | **Afeta a leitura de evidências:** a contagem de D2-B e futuras análises H1 não podem tratar `audit_log` como prova à prova de adulteração. Proposta própria: INSERT só via funções `SECURITY DEFINER` |
| RV6 | P2 | proposta §2 | Escola criada sempre inicia trial de 30 dias pelo gatilho. Com Q1-B sempre há gestor | Sem ação; registrar para o comercial |

**Coerência dos casos:**
- S1–S8 e N1–N22 refletem Q1-B, Q2-A e Q3-B.
- N19, N20 e N22 descrevem o comportamento **atual** dos fluxos concorrentes, não o desejado.
- Faltam, para H2:
  - caso de colisão de `school_id` (erro propaga, nada persiste);
  - verificação de `has_function_privilege` para `service_role` na auxiliar (RV1).

**Conclusão:** a proposta continua **não aplicada e não pronta para aplicar**. Nada nesta revisão foi executado.

Antes de aplicar:
- H2 com todos os casos;
- decidir RV1 e RV2;
- comparar por leitura o corpo e os GRANTs da função em produção com `20260709180000`;
- revisão final com o auditor.

RV3–RV5 ficam em propostas separadas.
