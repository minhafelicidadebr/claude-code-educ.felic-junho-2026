# Conta de desenvolvedor / QA — testar todos os papéis com segurança

**Pergunta:** "Quero uma conta de dev para acessar o site publicado e testar
todos os níveis de permissão de todos os perfis. É possível fazer de forma
segura, sem causar erro no que foi criado?"

**Resposta curta: sim — e o mecanismo seguro já existe no app.** Você precisa de
**uma única conta** (admin da rede numa escola demo). A partir dela, o "Modo
Demo" já implementado deixa você visualizar o app como qualquer papel.

## Por que isto é seguro (não quebra nada)

O app **já tem** troca de papel para QA, e ela é segura por construção:

| Garantia | Onde está | Efeito |
|---|---|---|
| Só admin aciona | `/admin/usuarios` é restrito a `admin_rede`/`gestor` (RBAC) | ninguém sem permissão entra em modo demo |
| Sobrepõe só a EXIBIÇÃO | `useAuth`: `getDemoActiveRole() \|\| roleData.role` (sessionStorage) | não altera papel no banco, não escala privilégio real |
| Sempre visível | `DemoRoleBanner` (faixa âmbar persistente) | impossível esquecer que está em modo demo |
| Reversível | botão "Voltar ao perfil original" | um clique restaura |
| Isolamento de dados | RLS por `school_id` na escola demo | o tenant de QA não vê nem altera dados reais |

Ou seja: **nenhum código novo de bypass foi criado.** A conta de QA é uma conta
real numa escola isolada — exatamente como a conta de uma escola contratante.

## Passo a passo (5 minutos)

1. **Crie a escola demo.** No SQL Editor do Supabase (use o ambiente de
   **staging/preview** se possível), rode o **BLOCO A** de
   [`supabase/seed/dev-qa-tenant.sql`](../../supabase/seed/dev-qa-tenant.sql).

2. **Cadastre-se pela UI** do app publicado, em `/auth?mode=signup`, escolhendo
   a **"ESCOLA DEMONSTRAÇÃO (QA)"** no seletor de escola. Use um e-mail dedicado
   (ex.: `qa-dev@seu-dominio.com`). Isso cria sua conta com senha real, pelo
   fluxo real — sem gambiarra de senha em SQL.

3. **Promova a conta** a admin: edite o e-mail no **BLOCO B** do mesmo arquivo e
   rode-o. Ele torna sua conta `admin_rede` e a vincula à escola demo.

4. **Teste todos os papéis.** Logue, vá em **`/admin/usuarios`**, use o
   **"Modo Demo"** e escolha o papel (estudante, professor, família, líder,
   funcionário…). A faixa âmbar confirma o papel ativo; "Voltar ao perfil
   original" encerra.

5. **Ao terminar:** rode o **BLOCO C** (comentado) para reverter.

## Limitações honestas

- **Eu não rodei o seed** — não tenho (nem devo ter) credenciais do seu Supabase.
  O script é turnkey e idempotente; você o executa.
- **Prefira staging.** Rodar em produção é seguro (tenant isolado), mas a escola
  demo apareceria no seletor de escolas para qualquer um que abra o signup.
  Se rodar em produção, rode o BLOCO C ao terminar para removê-la do seletor.
- **Modo Demo é camada de exibição.** Ele mostra a UI de cada papel. Fluxos que
  dependem de dados reais daquele papel (ex.: um estudante com check-ins) podem
  aparecer vazios — o que é o comportamento correto para uma conta nova.
