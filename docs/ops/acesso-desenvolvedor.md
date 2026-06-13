# Acesso de desenvolvedor — testar todos os perfis com segurança

**Sua pergunta:** *"Quero uma conta de desenvolvedor para acessar o site publicado
e testar todos os níveis de permissão de todos os perfis. É possível de forma
segura sem causar erro no que foi criado?"*

**Resposta curta: sim — e o app já tem 80% do mecanismo pronto.** Existe uma
ferramenta de impersonação (admin "vê como" qualquer papel) que é segura por
construção. O único que falta é a sua primeira conta admin — e dá para criá-la
sem tocar no gate B2B que protege os cadastros reais.

## Por que é seguro (não quebra nada)

| Preocupação | Por quê está protegido |
|---|---|
| "Vou enfraquecer o cadastro?" | Não. Você cria sua conta pelo **painel Supabase**, não pelo signup do app. O gate "só escolas contratantes" continua intacto para usuários reais. |
| "Impersonar admin dá acesso a dados de outras escolas?" | Não. A troca de papel é **client-side** (só muda a UI/menu). O servidor (RLS) usa sua identidade real — você não lê dado que sua conta não tem. |
| "Posso bagunçar dados reais?" | Não, se usar uma **organização demo** (passo opcional). E a impersonação não escreve nada de risco — só marca onboarding concluído. |
| "Como volto ao normal?" | A barra âmbar **"Voltar ao perfil original"** aparece sempre que você está impersonando. Um clique e acabou. |

## Passo a passo (5 minutos)

### 1. Crie sua conta auth (painel, não pelo app)
No **Supabase Dashboard → Authentication → Users → Add user**:
- E-mail + senha (marque "Auto Confirm User").
- Isso cria a conta sem passar pelo gate B2B do app.

### 2. Vire admin_rede
No **Supabase Dashboard → SQL Editor**, cole o script
[`supabase/seed/dev-grant-admin.sql`](../../supabase/seed/dev-grant-admin.sql),
troque o e-mail na linha `\set dev_email` pelo da conta do passo 1, e rode.
É idempotente (pode rodar de novo) e reversível.

### 3. Faça login no site publicado
Entre com a conta do passo 1. Você cai no dashboard como **admin_rede**.

### 4. Percorra TODOS os papéis (sem criar 8 contas)
Vá em **/admin/usuarios**. Para cada papel (gestor, professor, líder, estudante,
família, funcionário, parceiro) use **"Ver como [papel]"**. O dashboard inteiro
re-renderiza como aquele papel — menu, permissões, telas.
- Para o **Centro de Comando da Gestão** (gestor/professor): ative a flag antes —
  no console do navegador: `localStorage.setItem('flag:gestao-command-center','on')`.
- A barra âmbar no topo te traz de volta ao admin quando quiser.

## O que cada liga vê (para sua conferência)

- **Liga das Gestões** (admin, gestor, professor, funcionário): dashboard com o
  Centro de Comando (COPSOQ por convite, Playbook Oxford, NR-1), Gestão
  Psicossocial, Relatórios.
- **Liga das Turmas** (estudante, líder, família): dashboard gamificado
  (streak, IFT, VIA, temporada, missões).

## Limpeza (quando terminar)

- Encerrar impersonação: botão "Voltar ao perfil original".
- Remover o acesso dev: `DELETE FROM public.user_roles WHERE user_id =
  (SELECT id FROM auth.users WHERE email = 'voce@exemplo.com');`
- Remover a conta: painel → Authentication → Users → delete.

## Limitação honesta

Telas que dependem de **dados reais** (score de compliance com números, heatmap
COPSOQ com k≥5) aparecerão vazias até existir uma campanha real com respostas —
isso é o comportamento correto (anti-inflação + k-anonimato), não um bug. Para
testar a **experiência e as permissões** de cada papel, o caminho acima é
completo. Para testar com **dados**, é preciso uma campanha real (ou o passo
opcional de organização demo + seed de dados, fora deste guia).
