# C0: resultados da verificação em produção (21/11/2026)

Execução do [roteiro C0](C0_ROTEIRO_VERIFICACAO_PRODUCAO.md). Somente leitura: nenhuma configuração, dado, papel, migration ou publicação foi alterado.
Sem dados pessoais: nenhum e-mail, nome ou ID foi coletado ou registrado.

**Fontes**
- **[P]** Consultas SQL de leitura feitas pela proprietária no banco de produção e relatadas nesta sessão. Não reexecutadas pelo agente; ainda precisam ser confirmadas no ambiente conectado antes de qualquer correção.
- **[A]** Observação do agente nesta sessão.

## Tabela do roteiro

| # | Resultado | Fonte |
|---|---|---|
| Projeto conferido | Endpoint: `kyiovirzsjhltxyhwakf`, o projeto que o bundle do domínio oficial `gamedafelicidade.com.br` usa. Consultas SQL de 21/11: projeto não registrado no relato | [A] / — |
| 1.1 Cadastro público habilitado? | **SIM**: `disable_signup = false` (22/11, `GET /auth/v1/settings`, autorizado pela proprietária). Em 21/11 o painel estava inacessível | [A] |
| 1.2 Confirmação de e-mail obrigatória? | **NÃO**: `mailer_autoconfirm = true`, a conta fica ativa sem confirmar e-mail (22/11) | [A] |
| 1.3 Outros provedores de login? | **NÃO**: só `email` ativo em `external`; `phone_autoconfirm = false` (22/11) | [A] |
| 2.1 `handle_new_user` lê o papel dos metadados | **Sim**: atribui o papel a partir de `raw_user_meta_data->>'role'`. Assinatura md5 não registrada | [P] |
| 2.2 Gatilho de cadastro | **Ativo**: `on_auth_user_created` | [P] |
| 2.3 Concessões sem "concedido por" | `admin_rede`: **1**, em 2026-07. `gestor_escolar`/`professor_mentor`: não registrado | [P] |
| 2.4 Papel coincide com o do formulário | `admin_rede`: **1**. `gestor_escolar`: não registrado | [P] |
| 2.5 Escolas criadas no cadastro | Não registrado | — |
| 2.6 Policies de `user_roles` | A policy `ALL` exige `is_admin(auth.uid())`, não é irrestrita. Coerente com o repositório (mais SELECT do próprio usuário, a confirmar) | [P] |
| 2.7 `consume_invite_token` | **Rejeita** usuário autenticado que tente aplicar convite a outro `p_user_id`. O cenário T6 **não foi confirmado** | [P] |

## Classificação

- **C0: condições de banco CONFIRMADAS em produção [P]; cadastro público NÃO VERIFICADO.**
  - Pelo critério do roteiro (1.1 = sim **e** 2.1 verdadeiro **e** 2.2 ativo), **C0 não pode ser declarado confirmado**.
  - Também **não pode ser descartado**: se o cadastro estiver aberto, qualquer pessoa que envie `role=admin_rede` no cadastro recebe esse papel.
  - Se o cadastro estiver fechado, o risco fica latente e volta quando alguém reabrir o cadastro.
- **Sinal para revisão individual:** 1 `admin_rede` com papel igual ao dos metadados e 1 concessão de `admin_rede` sem concedente (2026-07). **Não prova origem nem abuso.** Pode ser, por exemplo, uma conta legítima criada pelo próprio cadastro antes do convite existir.
- **T6:** não confirmado. A função rejeita aplicar convite a outra conta.

## Recomendação de contenção (para decisão humana; nada foi executado)

Em ordem de urgência, cada item com autorização própria:

1. **Verificar 1.1–1.3 no painel de Auth.**
   - Quem tem acesso faz login no Supabase Dashboard (ou na tela de Auth do Lovable Cloud) e anota só sim/não.
   - **Alternativa somente leitura, se o painel seguir inacessível:** consultar o endpoint público `GET https://kyiovirzsjhltxyhwakf.supabase.co/auth/v1/settings` com a chave **pública** (publishable/anon) do app. Ele informa `disable_signup`, `mailer_autoconfirm` e os provedores externos ativos. É leitura de configuração pública, mas usa a chave do app, por isso requer autorização explícita para o agente fazer.
2. **Se 1.1 = sim:** considerar **desligar temporariamente o cadastro público** (configuração reversível) até a correção da função. Impacto: novos estudantes só entram por convite ou importação durante a janela.
3. **Revisão individual da(s) conta(s) `admin_rede` sinalizada(s)**, dentro do painel e sem exportar: a organização reconhece a pessoa? A data bate com uma concessão conhecida? Remover papel é escrita em produção e exige decisão e registro de quem decidiu.
4. **Correção definitiva (C0-B do memo):** migration revisada que faz `handle_new_user` ignorar `role`/`school_id` dos metadados (sempre `estudante` sem escola) e UI sem seleção de papel. Antes: prova em banco isolado (procedimento de homologação) e o caso V9.
5. **Privacidade:** se a revisão indicar conta não reconhecida, avaliar com o responsável os logs de acesso e a eventual comunicação (LGPD).

## Pendente

- 1.1–1.3 (painel ou endpoint autorizado).
- Projeto conferido e assinatura md5 de `handle_new_user`, para comparar com o repositório.
- 2.3/2.4 para `gestor_escolar`; 2.5.
- Reexecução das consultas no ambiente conectado antes de qualquer correção.

## Continuação (22/11/2026)

A análise estática, os riscos adjacentes e a proposta de correção estão em [C0_ANALISE_E_PROPOSTA.md](C0_ANALISE_E_PROPOSTA.md). Os itens 1.1–1.3 continuam **NÃO VERIFICADOS**.

## Verificação dos itens de Auth (22/11/2026)

**Método** (autorizado pela proprietária nesta sessão):
- No navegador embutido, a partir do domínio oficial, um script leu a URL do Supabase e a chave **pública** que o próprio app entrega a qualquer visitante.
- A chave foi validada como `role = anon`.
- O script chamou `GET https://kyiovirzsjhltxyhwakf.supabase.co/auth/v1/settings`, que respondeu HTTP 200.
- **A chave não foi exibida, copiada nem registrada.** Só os campos de configuração foram lidos.
- Nenhuma conta foi criada e nada foi alterado.

| Campo | Valor |
|---|---|
| `disable_signup` | `false` |
| `mailer_autoconfirm` | `true` |
| `phone_autoconfirm` | `false` |
| provedores `external` ativos | `email` |

## Classificação atualizada (22/11/2026)

**C0 CONFIRMADO em produção pelo critério do roteiro:**
- 1.1 = sim (endpoint, agente);
- 2.1 = verdadeiro e 2.2 = ativo (consultas de leitura relatadas pela proprietária em 21/11).

Com `mailer_autoconfirm = true`, **qualquer pessoa** que se cadastrar pelo site escolhendo "Administrador" recebe `admin_rede` na hora, sem confirmar e-mail.

**Ressalvas:**
- 2.1 e 2.2 vêm do relato e ainda precisam ser reconfirmados no ambiente conectado antes de aplicar a correção, assim como a assinatura md5.
- A confirmação de que a falha **existe** não indica que ela **foi explorada**. A conta `admin_rede` sinalizada continua sendo só um sinal para revisão individual.

**Contenção:** ver [C0_ANALISE_E_PROPOSTA.md](C0_ANALISE_E_PROPOSTA.md) §5, decisão D0. É decisão humana e nada foi executado.

## Decisão de contenção D0 (22/11/2026)

**Decisão da proprietária:** desligar o cadastro público ("Allow new users to sign up" = desligado) até a correção da função de cadastro ser provada e aplicada.

**Quem executa:** a proprietária, no painel de Auth. O agente não tem sessão no painel.

**Impacto esperado durante a janela:**
- Contas existentes continuam entrando normalmente.
- **Nenhuma conta nova** é criada pela API pública, **inclusive por convite**: tanto `Auth.tsx` com `?invite=` quanto a rota `AcceptInvite` chamam `signUp` e passam a receber erro.
- Pessoas novas só entram por convite enviado pelo painel (Invite user) ou criação administrativa.
- Convidados que **já têm conta** continuam podendo aceitar convite (`redeem_invite_token`).
- A mensagem de erro do cadastro na tela é a genérica do app (`getAuthErrorMessage`), não uma explicação específica.

**Reversão:** religar a opção no mesmo painel. Só depois da correção (etapa 1) aplicada e verificada.

**Verificação:** após a mudança, `GET /auth/v1/settings` deve retornar `disable_signup = true` (mesmo método autorizado). **Pendente.**

## Reconfirmação no ambiente conectado e tentativa de contenção (22/11/2026)

**Projeto identificado pelo conector Lovable:** "Claude code - educ.felic - junho - 2026", banco Supabase habilitado.
- `latest_commit_sha = 80adef36…`, igual ao `main` do GitHub (`git ls-remote`, 21/11) e à revisão relatada pelo Lovable.
- **A sincronização Lovable ↔ GitHub main passa de inferida a confirmada.**

**Consultas somente SELECT** (via `query_database` do conector; sem dados pessoais):

| Item | Resultado |
|---|---|
| `handle_new_user` lê `raw_user_meta_data->>'role'` | **true** (reconfirma 2.1) |
| Assinatura md5 de `handle_new_user` | `00b8486b50c595c4c29f54f3d0c21f34` |
| Gatilho em `auth.users` | `on_auth_user_created:O` (**ativo**; reconfirma 2.2) |
| `anon` executa `consume_invite_token` | **false**: A1 não se confirma em produção |
| `anon` executa `create_school_with_admin` | **false** |
| `anon` executa `redeem_invite_token` | true (a função retorna `auth_required` sem sessão) |

**C0 permanece CONFIRMADO**, agora com 2.1 e 2.2 reconfirmados pelo agente.

**Tentativa de contenção D0 pelo agente:**
- Foi enviado ao agente do Lovable um pedido restrito: só desligar o cadastro, sem mudar código, outras configurações, dados ou deploy.
- **Recusado antes de executar:** o workspace está sem créditos ("out of credits"). **Nenhuma alteração foi feita.**
- O conector não tem outra ferramenta para configuração de Auth.
- A escrita direta no banco **não** foi usada como atalho.

**Pendente:** desligar o cadastro pelo editor do Lovable (Cloud → Users/Auth settings), com créditos adicionados ou manualmente pela proprietária, e verificar `disable_signup = true` pelo endpoint.

## Contenção D0 executada e verificada (23/11/2026)

**Execução (proprietária):** editor do Lovable → Mais → Users → Settings (Authentication settings). Ativou **"Disable sign-up"** e salvou; o painel exibiu "Auth config updated". Nenhuma outra opção foi alterada: métodos de login, usuários anônimos, Site URL e Redirect URLs (9) ficaram como estavam.

**Verificação (agente), pelo mesmo método autorizado:** no domínio oficial, a chave pública foi lida do bundle e não foi exibida nem registrada; `GET /auth/v1/settings` respondeu HTTP 200.

| Campo | Antes (22/11) | Depois (23/11) |
|---|---|---|
| projeto | `kyiovirzsjhltxyhwakf` | `kyiovirzsjhltxyhwakf` |
| `disable_signup` | `false` | **`true`** |
| `mailer_autoconfirm` | `true` | `true` |
| `phone_autoconfirm` | `false` | `false` |
| provedores `external` ativos | `email` | `email` |

Isso confirma que o Lovable Cloud do projeto c3ac2e22 é o mesmo backend usado pelo site oficial.

**Estado do C0:** **CONTIDO, não corrigido.** A função `handle_new_user` continua aceitando o papel enviado nos metadados. O risco volta se o cadastro for religado antes da correção (etapa 1, C0-B).

**Pendentes:**
- H1: revisão individual da conta `admin_rede` sinalizada.
- Decisões D1–D3.
- H2: prova da correção em banco isolado.
- Comunicar que contas novas, inclusive por link de convite, dependem do Invite user do painel durante a janela.

## Pauta H1: revisão individual (instituição), atualizada em 23/11/2026

H1 é **decisão institucional e não está decidida**. Cada item abaixo é só **leitura e registro de sim/não**. Remover papel, banir ou desbanir é escrita em produção, exige decisão explícita e registro de quem decidiu.

**Item H1-a (já existente): conta `admin_rede` sinalizada**
- 1 papel igual ao dos metadados; 1 concessão sem concedente, de 2026-07.
- A organização reconhece a pessoa? A data bate com uma concessão conhecida?

**Item H1-b (novo): banimento previsto na migration `20260709180000`**

*Motivo para conferir, não prova de uso indevido:*
- A seção "Verificação" dessa migration prevê banir uma conta específica e retirar dela `admin_rede`.
- A lista de usuários do painel do Lovable Cloud, vista pela proprietária em 23/11, mostrou **um único usuário**. O e-mail coincide com o da conta citada na migration, e o último acesso aparece como recente.
- Coincidência de e-mail e último acesso **não demonstram** abuso: a migration pode não ter sido aplicada, o banimento pode ter sido revertido de propósito ou a conta pode ser legítima.

*Checagem somente leitura* (pela proprietária, no painel: Lovable Cloud → Users → detalhe da conta, ou tela de Auth do Supabase). Registrar **apenas sim/não**, sem e-mail, ID ou outro dado pessoal:

| # | Pergunta | Resposta |
|---|---|---|
| H1-b.1 | A conta citada na migration aparece como **banida** (banimento ativo, com data futura ou indefinida)? | **não** |
| H1-b.2 | A migration `20260709180000` consta no histórico de produção? | **sim** (ledger) |
| H1-b.3 | A conta tem hoje o papel `admin_rede`? | **sim** |
| H1-b.4 | É a mesma conta sinalizada em H1-a? | **sim** |

**Resultado da checagem direcionada (23/11):** uma consulta somente de leitura no Lovable Cloud, solicitada pela proprietária, retornou apenas uma contagem de alvos e quatro booleanos. Havia um alvo correspondente à migration. Banimento ativo: **não**; migration no ledger: **sim**; papel `admin_rede`: **sim**; mesma conta dos sinais H1-a: **sim**. Nenhum e-mail, ID ou linha individual foi retornado ou registrado.

**Interpretação limitada:** o ledger confirma que a migration consta como aplicada, mas o estado atual do alvo não reflete o banimento nem a retirada do papel previstos. A consulta não determina por que isso ocorreu nem prova uso indevido. H1 continua dependendo da decisão institucional; não banir nem alterar papel sem autorização específica.

*Encaminhamento* (decisão da instituição, não executado):
- **Se H1-b.1 = não:** decidir se o banimento deve ser aplicado, se houve reversão intencional e quem a fez. Avaliar logs de acesso e eventual comunicação (LGPD) com o responsável.
- **Se H1-b.1 = sim:** registrar e encerrar o item. O "último acesso" pode ser anterior ao banimento ou corresponder a uma tentativa recusada.

### H1-b: fatos agregados de 23/11 (K1; ver [PA1_T5_DECISOES §6](PA1_T5_DECISOES.md#6-resultado-de-k1-23112026))

São contagens, sem identificação de conta. As respostas H1-b.1 a H1-b.4 foram verificadas por consulta direcionada. A contagem agregada de banimentos de K1 foi incluída fora do escopo original e não é a base dessas respostas.

- Produção tem **1 conta** em `auth.users`, e ela tem `admin_rede`.
- **Nenhuma conta tem banimento ativo.** Esta contagem foi incluída pelo agente fora da lista autorizada; ver a nota de escopo.

A consulta direcionada confirmou que a conta única é a citada na migration e coincide com os sinais de H1-a. O estado atual não tem banimento ativo e mantém `admin_rede`, embora o histórico registre a migration como aplicada. Isso **não prova** uso indevido nem esclarece a origem da divergência. Possibilidades incluem:
- a migration consta como aplicada no ledger, mas o alvo pode não ter correspondido a uma linha em auth.users quando o bloco de banimento rodou;
- o banimento ou o papel podem ter sido alterados depois, por decisão operacional ou ação manual;
- a conta pode ser legítima; isso precisa de confirmação institucional.

É o ponto principal de H1, uma **decisão institucional**.

### H1-c: datação da mudança (23/11, leituras sim/não autorizadas pela proprietária)

Duas consultas somente de leitura em produção (projeto Lovable confirmado antes). Cada uma retornou **um único valor**, sem e-mail, ID ou linha individual.

| # | Pergunta | Resposta |
|---|---|---|
| H1-c.1 | O `admin_rede` atual foi concedido (`user_roles.granted_at`) **depois** de 09/07/2026? | **sim** |
| H1-c.2 | O log de auditoria do Auth tem ação `user_modified` sobre essa conta depois de 09/07/2026? | **não** |

**Interpretação limitada [I]:**
- H1-c.1 indica que a linha de papel atual foi **gravada depois** da data da migration. Isso é coerente com o papel ter sido **devolvido** após a migration, e não com a migration ter deixado de retirá-lo. Limite: `granted_at` reflete a última gravação da linha; não diz quem gravou nem por qual caminho.
- H1-c.2 = não **não prova** que o banimento nunca foi desfeito: mudanças feitas por SQL direto em `auth.users` não passam pelo log do Auth, e a retenção desse log não foi verificada. A troca de papel em `public.user_roles` não aparece nesse log em nenhum caso.
- Nada aqui identifica quem fez a mudança nem prova uso indevido. H1 segue como **decisão institucional**; nenhuma escrita foi feita.

**Pauta de decisão:** ver [H1_PAUTA_DECISAO.md](H1_PAUTA_DECISAO.md). Fato novo [R]: a conta nasceu de uma migration com senha em texto no repositório. Recomendação: trocar a senha já (H1-C) e depois decidir H1-A/H1-B.
