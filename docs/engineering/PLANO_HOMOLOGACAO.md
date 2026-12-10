# Plano de homologação (staging)

9/12/2026. Nada aqui foi executado. Cada passo marcado **[dona]** depende da
responsável pelo projeto; os demais rodam com os scripts já existentes, que
recusam produção por construção (`scripts/lib/assert-non-production.ts`).

## Objetivo

Provar, num banco isolado e com dados sintéticos, o que hoje é só documento:
isolamento entre escolas, RLS efetiva, vínculos de turma e o núcleo
estudante–mentor–gestor. Sai daqui a prova que libera as Fases 3 e 4.

## Pré-condições

1. **[dona]** Criar um projeto Supabase de staging (HA10), separado do Lovable
   Cloud de produção. Plano gratuito basta para a primeira rodada.
2. **[dona]** Guardar como secrets do GitHub Environment `staging`:
   `STAGING_PROJECT_REF`, `STAGING_DB_PASSWORD`,
   `STAGING_SERVICE_ROLE_KEY`, `STAGING_ANON_KEY`, `E2E_EMAIL`,
   `E2E_PASSWORD`. Nunca em arquivo `.env` versionado.
3. Desligar efeitos externos **antes** de aplicar migrations: `pg_cron`
   sem jobs HTTP e `pg_net` sem rota de saída (achado F-002). Desagendar
   depois não conta.
4. Confirmar que nenhuma migration semeia conta (`bun run check-env-hygiene`,
   já no CI desde o PR #50).

## Rodada

| Passo | Comando | Prova esperada |
| --- | --- | --- |
| 1. Aplicar migrations | `supabase link --project-ref $STAGING_PROJECT_REF && supabase db push` | 90 migrations aplicadas; `supabase migration list` sem pendências |
| 2. Paridade | `bun run check-migration-parity` e `supabase migration list` | Mesma lista no repositório e no banco |
| 3. Dados sintéticos | `scripts/local-bootstrap/synthetic-fixtures.ts` (escolas A e B, um usuário por perfil) | Nenhum e-mail fora de domínio reservado |
| 4. Isolamento | `bun run security-test:cross-tenant`, `:is-admin`, `:billing`, `:action-plan` | Todos verdes |
| 5. Casos de RLS | `docs/security/REVISAO_SEGURANCA_2026-12-09.md` §4 e `season-delivery-gate-cases.md` (folha gerada por `bun run scripts/staging/season-gate-roteiro.ts`, sem conexão) | Cada caso com resultado registrado |
| 6. Smoke | `bun run smoke:staging` | Tabela final verde |
| 7. E2E | `E2E_ALLOW_WRITES=true bun run e2e` contra staging | 8 fluxos passando |
| 8. Restauração | `bun run restore:verify` | Backup restaurado e verificado |

## Saída

Relatório em `docs/game-felicidade/HOMOLOGACAO_<data>.md` com SHA do `main`,
resultado de cada passo e desvios. A rodada de isolamento deixa de constar
como NOT_RUN só com esse relatório.

## Fora de escopo

Produção, Yale, dados reais, cobrança real.
