# Roteiro C0: verificar em produção se o cadastro concede papel escolhido

**Data:** 21/11/2026 · **Natureza:** somente leitura · **Quem executa:** a proprietária, com o acesso que já tem ao Lovable Cloud ou ao painel Supabase do projeto.
**Contexto:** [memo de decisão, C0](../game-felicidade/MEMO_DECISAO_VINCULOS_E_ENTREGAS.md#c0--papel-autodeclarado-no-cadastro-achado-novo-crítico).

## Regras deste roteiro

- **Não criar conta de teste em produção** e não tentar se cadastrar como administrador. A prova é feita lendo a configuração e contando registros.
- **Não alterar nada.** Todas as consultas rodam dentro de `BEGIN TRANSACTION READ ONLY; … ROLLBACK;`. Se aparecer "cannot execute … in a read-only transaction", pare: a consulta não é deste roteiro.
- **Sem dados pessoais no resultado.** As consultas devolvem só contagens, datas agregadas por mês e definições de funções. Não copie e-mails, nomes ou IDs para chats, documentos ou tickets.
- **Não colar segredos.** Nenhuma consulta lê chaves, hashes ou `.env`.
- Confirme no topo do painel que o projeto é o de produção (referência registrada no snapshot: `kyiovirzsjhltxyhwakf`). Se for outro, anote qual era.

## Passo 1: configuração de Auth (pela interface, sem SQL)

Em **Authentication → Sign In / Providers** (ou a tela equivalente de autenticação no Lovable Cloud), anote apenas **sim/não**:

| # | Item | Resultado |
|---|---|---|
| 1.1 | Novos usuários podem se cadastrar (sign-up habilitado)? | |
| 1.2 | Confirmação de e-mail obrigatória? | |
| 1.3 | Provedores além de e-mail (Google etc.) habilitados? | |

## Passo 2: consultas somente leitura (SQL Editor)

Cole o bloco inteiro e execute **uma vez**.

```sql
BEGIN TRANSACTION READ ONLY;

-- 2.1  A função de cadastro em produção ainda lê o papel dos metadados?
SELECT
  position('raw_user_meta_data->>''role''' IN pg_get_functiondef('public.handle_new_user()'::regprocedure)) > 0
    AS le_papel_dos_metadados,
  position('admin_rede' IN pg_get_functiondef('public.handle_new_user()'::regprocedure)) > 0
    AS menciona_admin_rede_na_funcao,
  md5(pg_get_functiondef('public.handle_new_user()'::regprocedure)) AS assinatura_md5;

-- 2.2  O gatilho de cadastro está ativo em auth.users?
SELECT t.tgname AS gatilho, t.tgenabled AS habilitado, p.proname AS funcao
  FROM pg_trigger t JOIN pg_proc p ON p.oid = t.tgfoid
 WHERE t.tgrelid = 'auth.users'::regclass AND NOT t.tgisinternal;

-- 2.3  Papéis de gestão concedidos sem "concedido por" (padrão do gatilho de cadastro), por mês
SELECT r.role,
       to_char(date_trunc('month', r.granted_at), 'YYYY-MM') AS mes,
       count(*) FILTER (WHERE r.granted_by IS NULL)     AS sem_concedente,
       count(*) FILTER (WHERE r.granted_by IS NOT NULL) AS com_concedente
  FROM public.user_roles r
 WHERE r.role IN ('admin_rede', 'gestor_escolar', 'professor_mentor')
 GROUP BY 1, 2
 ORDER BY 2 DESC, 1;

-- 2.4  Quantos admin_rede têm o papel igual ao que veio do formulário de cadastro (só contagem)
SELECT count(*) AS admin_rede_com_papel_vindo_do_cadastro
  FROM auth.users u
  JOIN public.user_roles r ON r.user_id = u.id AND r.role = 'admin_rede'
 WHERE u.raw_user_meta_data->>'role' = 'admin_rede';

SELECT count(*) AS gestor_com_papel_vindo_do_cadastro
  FROM auth.users u
  JOIN public.user_roles r ON r.user_id = u.id AND r.role = 'gestor_escolar'
 WHERE u.raw_user_meta_data->>'role' = 'gestor_escolar';

-- 2.5  Escolas criadas pelo cadastro (nome novo → id 'school-<hex>'), por mês
SELECT to_char(date_trunc('month', created_at), 'YYYY-MM') AS mes, count(*) AS escolas_criadas_no_cadastro
  FROM public.school_nodes
 WHERE school_id ~ '^school-[0-9a-f]{32}$'
 GROUP BY 1 ORDER BY 1 DESC;

-- 2.6  Quem pode gravar em user_roles (policies vigentes)
SELECT policyname, cmd, roles
  FROM pg_policies
 WHERE schemaname = 'public' AND tablename = 'user_roles';

-- 2.7  Achado lateral: consume_invite_token(text, uuid) recebe o ID do usuário como parâmetro
SELECT has_function_privilege('authenticated', 'public.consume_invite_token(text, uuid)', 'EXECUTE') AS authenticated_executa,
       has_function_privilege('anon',          'public.consume_invite_token(text, uuid)', 'EXECUTE') AS anon_executa,
       position('auth.uid()' IN pg_get_functiondef('public.consume_invite_token(text, uuid)'::regprocedure)) > 0
         AS confere_auth_uid;

ROLLBACK;
```

Se uma consulta der erro de "função não existe", anote o erro: isso também é resultado, porque significa que a produção difere do repositório.

**Leitura rápida:**
- Em 2.2, `habilitado = O` significa ativo e `D` significa desativado.
- Em 2.3, "sem concedente" é só um **sinal**: a função de cadastro não preenche `granted_by`, mas papéis editados depois também podem ficar sem esse campo.

## Passo 3: anotar os resultados (sem dados pessoais)

| # | Resultado |
|---|---|
| Projeto conferido | |
| 1.1 / 1.2 / 1.3 | |
| 2.1 `le_papel_dos_metadados` / `assinatura_md5` | |
| 2.2 gatilho ativo? | |
| 2.3 linhas com `sem_concedente` > 0 para `admin_rede`/`gestor_escolar` (meses) | |
| 2.4 contagens | |
| 2.5 escolas criadas no cadastro (meses) | |
| 2.6 policies de `user_roles` | |
| 2.7 privilégios e `confere_auth_uid` | |

## Passo 4: interpretar

| Situação | Leitura | Próximo passo (cada um exige autorização própria; nada aqui executa) |
|---|---|---|
| 1.1 = **não** | O cadastro público está fechado; o risco C0 fica latente (volta se alguém reabrir) | Corrigir a função mesmo assim (migration revisada) e registrar no memo |
| 1.1 = sim **e** 2.1 = verdadeiro **e** 2.2 ativo | **C0 confirmado em produção**: qualquer cadastro pode obter `admin_rede` | Contenção imediata: considerar **desligar o sign-up** (configuração reversível, decisão sua). Depois, migration corrigindo a função e revisão humana das contas (passo 5) |
| 2.1 = falso | A produção difere do repositório (função já corrigida ou diferente) | Comparar `assinatura_md5` com o repositório e atualizar o memo; C0 pode estar resolvido |
| 2.4 > 0 | Há administradores cujo papel coincide com o escolhido no formulário | Revisão humana conta a conta (passo 5). **Não apagar em lote** |
| 2.3 com `admin_rede` sem concedente em meses inesperados | Sinal de concessão pelo gatilho | Cruzar com quem a organização reconhece como administrador |
| 2.7 `authenticated_executa` = verdadeiro **e** `confere_auth_uid` = falso | Um usuário com token válido pode aplicar o convite a **outra** conta (troca de papel e escola) | Registrar como achado (T6) para a proposta de correção |

## Passo 5: se houver contas suspeitas (somente com decisão explícita)

1. Listar as contas **dentro do painel**, sem exportar: papel, data de criação e se a organização reconhece a pessoa. A revisão é feita por alguém autorizado da instituição.
2. Para cada conta não reconhecida, decidir se o papel deve ser removido. Isso é uma escrita em produção e exige autorização separada, registro de quem decidiu e quando, e preferencialmente a correção da função antes.
3. Avaliar com o responsável por privacidade se houve acesso a dados pessoais (logs de auditoria) e se há obrigação de comunicação (LGPD). O roteiro não presume que houve.

## O que este roteiro não faz

- Não corrige a função, não desliga o cadastro e não remove papéis.
- Não prova que ninguém explorou a falha. Mostra só se ela existe e se há sinais compatíveis.
- Não substitui a revisão de C1/C3/C4 nem a homologação dos 63 casos.
