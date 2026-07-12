# Guarda estática de RLS/k-anonimato (Onda 10)

## Por quê

A avaliação independente de 2026-07-11 apontou: *"nenhum teste automatizado
exercita isolamento RLS cross-tenant nem o corte N≥5 — as garantias mais
fortes do produto são checadas só por comentários manuais nas migrations;
uma regressão em migration futura passaria pelo CI."*

Isso é verdade e a causa é concreta: **este projeto não tem Postgres/Supabase
CLI disponível em CI** (ver `docs/engineering/environments.md` — staging
ainda não existe). Sem um banco de verdade rodando, não dá para escrever um
teste de integração que prove RLS na prática.

## O que este gate É

`scripts/check-rls-invariants.ts` (`bun run check-rls`, obrigatório no job
`typecheck` do CI) faz **análise estática do texto das migrations** —
reconstrói a definição *final* de cada policy/função crítica percorrendo
todas as migrations em ordem cronológica (migrations são forward-only;
"o estado atual" é sempre a última vez que algo foi definido) e falha se
essa definição final bater em um dos 3 padrões que **este projeto já
cometeu de verdade pelo menos uma vez**:

1. **Tabelas de tenant** (`class_teams`, `class_team_members`,
   `collective_missions`) com SELECT voltando a `USING (true)` sem
   referenciar `get_user_school_id`/`is_admin` — o leak cross-escola da
   Onda 0 (dados de menores entre escolas diferentes).
2. **`diagnostic_results`** com SELECT liberado para `gestor_escolar` ou
   `admin_rede` lendo linha crua — o contorno do k-anon que a Onda 3/3b
   fechou (o caminho correto é sempre via `get_copsoq_aggregated_scores`
   e RPCs irmãs).
3. **`get_copsoq_aggregated_scores`** perdendo o clamp `p_min_n := 5` —
   a garantia de LGPD (N≥5) que a Onda 3 implementou no servidor.

Cada um dos 3 foi testado manualmente: injetei uma migration simulando cada
regressão e confirmei que o script falha com a mensagem certa, depois
removi o arquivo de teste (nunca commitado). Ver histórico do PR desta onda.

## O que este gate NÃO É

- **Não é um teste de integração real.** Ele lê texto SQL, não executa
  queries contra um banco. Uma policy sintaticamente correta mas
  logicamente furada de um jeito que o regex não prevê passa despercebida.
- **Não substitui revisão humana** de qualquer PR que mexa em RLS, policies
  ou funções de agregação — ele é uma segunda rede, não a primeira.
- **Não cobre todas as tabelas nem todas as funções** — só as 4 superfícies
  que já foram exploradas de verdade neste projeto. Novas tabelas de tenant
  sensíveis precisam de invariante próprio (ver "Como estender" abaixo).

## Quando um banco de staging existir

Se `docs/engineering/environments.md` deixar de ser aspiracional e um
Postgres de staging entrar no CI, o caminho certo é complementar (não
substituir) este gate com testes pgTAP/SQL reais rodando as 76+ migrations
contra um banco de verdade e simulando `auth.uid()` de usuários de escolas
diferentes. Este script continua útil como um smoke-test rápido (roda em
milissegundos, sem infraestrutura) mesmo depois disso existir.

## Como estender

Para adicionar um invariante novo: edite `scripts/check-rls-invariants.ts`,
adicione a tabela/função à lista relevante ou escreva uma nova checagem
seguindo o padrão de `finalPolicyState()`/`lastFunctionBody()`, e **prove
que ele pega a regressão** antes de commitar — injete a migration ruim,
rode `bun run check-rls`, confirme que falha, remova o arquivo de teste.
Um gate que nunca foi visto falhando não prova nada.
