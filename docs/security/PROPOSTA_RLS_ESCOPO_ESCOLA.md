# Proposta: escopo por escola nas leituras abertas (RLS)

Data: 9/12/2026. Status: **proposta, não aplicada**. SQL em
[`propostas/2026-12-rls-escopo-escola.sql`](propostas/2026-12-rls-escopo-escola.sql)
(fora de `supabase/migrations/`, de propósito).

## Problema

Reconstruindo as 90 migrations, 22 tabelas têm policy de leitura
`USING (true)`. Doze são catálogo ou conteúdo editorial e ficam como estão.
Dez guardam dado de pessoa ou de turma e hoje podem ser lidas por qualquer
usuário autenticado de **qualquer escola** (duas delas também por `anon`).

## Decisão por tabela

| Tabela | Dado exposto | Proposta | Precisa de decisão de produto? |
|---|---|---|---|
| `weekly_xp` | XP semanal por pessoa | própria escola | não |
| `embaixadoria_assignments` | módulo sorteado por turma | própria escola | não |
| `tournament_participants` | escolas e turmas inscritas | escolas do mesmo torneio | **sim**: torneio é entre escolas? |
| `tournament_results` | ranking e XP por participante | escolas do mesmo torneio | **sim** (mesma) |
| `boss_damage_log` | dano por pessoa | escola da batalha | não |
| `practice_likes` | quem curtiu cada remix | própria escola; contagem via RPC | **sim**: vitrine da rede mostra quem curtiu? |
| `practice_replications` | relato livre e autor | própria escola; vitrine via RPC sem autor | **sim**: relato vira público após validação? |
| `league_transitions` | liga e posição por turma | própria escola | não |
| `story_reactions` | reação por pessoa (hoje inclui `anon`) | própria escola | não |
| `school_nodes` | diretório de escolas (hoje inclui `anon`) | mantém autenticado, tira `anon` | não |

Recomendação para as decisões marcadas: começar fechado (como na tabela) e
abrir depois, por RPC agregada sem `user_id`, o que o produto quiser mostrar
para a rede. Abrir depois é fácil; fechar depois de vazar não é.

Em todas, `is_admin(auth.uid())` mantém a leitura da rede (`admin_rede`).

## Impacto no app

Leitura direta dessas tabelas pelo frontend é rara: `useSystemHealth`
(`weekly_xp`, tela de admin, coberta por `is_admin`), `useBossBattle`
(`boss_damage_log`, sempre da batalha da própria escola) e a assinatura
realtime de `weekly_xp` em `useWeeklyLeaderboard` (só dispara refetch). O
resto passa por RPC `SECURITY DEFINER`, que não é afetada por RLS. Risco de
quebra baixo, mas só a homologação confirma.

## Achados que entram junto

1. `trigger_health_check_manual` é `SECURITY DEFINER` sem `search_path`
   fixo: `ALTER FUNCTION ... SET search_path = public` no fim do SQL.
2. `list_signup_schools()` existe em produção (está no `types.ts` gerado) mas
   **não em nenhuma migration**. O SQL propõe uma definição; antes de aplicar,
   copiar a definição real de produção e só versioná-la.
3. Helpers novos `same_school_as(uuid)` e `my_school_in_tournament(uuid)`
   são `SECURITY DEFINER` com `search_path` fixo e sem `EXECUTE` para `anon`.
   O segundo evita recursão de RLS (policy que lê a própria tabela).

## Catraca no CI (já ativa neste PR)

`bun run check-rls` agora falha se **qualquer tabela nova** ganhar leitura
`USING (true)` fora da lista aceita, e avisa (sem falhar) enquanto as 10
pendentes não forem escopadas. Quando a migration for aplicada, o script
pede para mover as tabelas para `TENANT_TABLES`, que trava a regressão.

## Casos de teste na homologação (HA10)

Dois usuários, escola A e escola B, mais um `admin_rede` e uma sessão `anon`.

1. A não lê nenhuma linha de B em cada uma das 10 tabelas (`select count(*)`
   filtrando por dado de B retorna 0).
2. A lê as próprias linhas (sem regressão de tela: Ranking semanal, Boss
   Battle, Embaixadoria, Ligas, Histórias, Vitrine).
3. Torneio com A e B inscritas: ambas leem participantes e resultados dele;
   escola C, fora do torneio, não lê.
4. `admin_rede` lê as 10 tabelas inteiras.
5. `anon` não lê `story_reactions` nem `school_nodes`; o cadastro continua
   listando escolas via `list_signup_schools()`.
6. `bun run check-rls` sem avisos depois da migration.

## Caminho até produção

Decisões de produto → aplicar o SQL na homologação → casos acima → copiar
para `supabase/migrations/` com timestamp novo, em PR próprio → merge
(publica via Lovable).
