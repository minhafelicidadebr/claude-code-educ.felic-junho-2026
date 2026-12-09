# Revisão de segurança — 9/12/2026

Leitura estática do repositório e do histórico completo do Git (1.090 commits,
todas as branches). Nenhum banco, ambiente ou serviço externo foi acessado.
Valores sensíveis não são reproduzidos aqui.

## 1. Varredura de segredos no histórico

Padrões procurados: JWT, chaves Stripe, OpenAI, Google, Supabase `sb_secret_`,
Mercado Pago, GitHub, AWS, chaves privadas PEM, JWK privada (`"d"`), senha em
`crypt()` e URL Postgres com senha.

| Achado | Onde | Gravidade | Situação |
| --- | --- | --- | --- |
| Senha literal de conta `admin_rede` | migration `20260529181632` (commit `06db784`) | Alta | Migration neutralizada no PR #49. O valor segue no histórico: trocar em qualquer serviço onde tenha sido reutilizado. |
| Convite estático de `admin_rede` com validade de 10 anos | migration `20260612183016` | Média | Revogado pela migration `20260709180000`. Conferir no banco de produção que o convite está com `revoked_at` preenchido. |
| JWTs do Supabase | `.env` (jan–jul/2026), `.env.production`, `client.ts`, `config.ts` | Baixa | Todos com papel `anon` (chave pública). Nenhuma chave `service_role` encontrada. |
| Senha de conta E2E | `e2e/01-onboarding.spec.ts` | Baixa | Fixture para staging, que ainda não existe. Ao criar staging, usar senha vinda de secret do CI. |

Nenhuma chave privada, token de API de terceiros ou URL de banco com senha foi
encontrada.

## 2. Guarda contra contas semeadas

`check-env-hygiene` (já no CI) passa a falhar se qualquer migration inserir em
`auth.users`/`auth.identities` ou contiver senha literal em `crypt()`.

## 3. RLS no papel

Estado final aproximado, reconstruído das 90 migrations (criação e remoção de
policies em ordem). Não substitui consulta ao catálogo do banco.

- 144 tabelas em `public`, todas com RLS habilitado. O schema
  `season_guide_private` tem acesso revogado de `anon` e `authenticated`.
- `SECURITY DEFINER`: uma migration de novembro revoga `anon` de toda função
  fora de uma allowlist pública de 8 funções, e `search_path` foi fixado por
  `ALTER FUNCTION` nas funções de SRE. Exceção a conferir:
  `trigger_health_check_manual` não tem `search_path` fixado no histórico.
- Policies de leitura `USING (true)` para qualquer autenticado, sem filtro de
  escola. Aceitáveis para catálogos (`seasons`, `quest_*`, `quiz_item_bank`,
  `plan_features`, `plan_catalog_versions`, `tournaments`). **Risco de
  vazamento entre escolas** onde há dado de pessoa ou de turma:
  `weekly_xp`, `embaixadoria_assignments`, `tournament_participants`,
  `tournament_results`, `boss_damage_log`, `practice_likes`,
  `practice_replications`, `league_transitions`, `story_reactions` (inclui
  `anon`) e `school_nodes` (inclui `anon`). Ranking ou torneio entre escolas
  pode ser intencional: é decisão de produto, a registrar antes de escopar.

## 4. Casos de teste para a homologação

Rodar com duas escolas sintéticas (A e B), um usuário de cada perfil por escola
e um visitante anônimo. Complementam `season-delivery-gate-cases.md` e
`scripts/security-tests/*`.

1. Estudante A não lê linhas de B em `weekly_xp`, `embaixadoria_assignments`,
   `tournament_participants`, `tournament_results`, `boss_damage_log`,
   `practice_likes`, `practice_replications`, `league_transitions`.
2. Anônimo não lê `story_reactions`; lê de `school_nodes` só o necessário ao
   cadastro (nome e id, sem dados internos).
3. Nenhum perfil lê `season_guide_private` diretamente.
4. `anon` só executa as 8 funções da allowlist pública (consulta a `pg_proc`
   e `has_function_privilege`).
5. Banco novo criado das migrations não contém conta `admin_rede` nem convite
   `DEV-ADMIN-2026` válido.
6. `bun run security-test:cross-tenant`, `:billing`, `:action-plan` e
   `:is-admin` passam contra staging.

## 5. Próximas correções (precisam de migration nova, só depois da homologação)

- Escopar por escola as policies listadas em §3 que expõem dados de pessoa.
- Fixar `search_path` em `trigger_health_check_manual`.
