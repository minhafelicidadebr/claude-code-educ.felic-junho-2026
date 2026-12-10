# Reconciliação da branch de preview com o main

10/12/2026. `feat/game-felicidade-lovable-preview` está em `e257654` e tem 4
commits que o `main` não tem: `13c2643` (sync), e, em 9/12 por volta de 01h UTC,
três commits do Lovable (`cab5055`, `01bfe59` "Security: lock game economy…",
`e257654`). De 135 arquivos alterados desde a base, 73 já estão idênticos no
`main`. Restam **62**, separados abaixo por risco.

## Já trazidos (PRs abertos)

| PR | O que veio | De onde |
|---|---|---|
| #78 | `csvCell`: CSV sem injeção de fórmula (auditoria + WWP) | `01bfe59` |
| #79 | `sanitizeChatMessages` (6 chats) e `effectivePlanId` (plano pago só com assinatura vigente) | `01bfe59` |
| #80 | import CSV sem ler a base inteira e sem revelar e-mail de outra escola; credencial só na própria escola; sentimento só do próprio check-in; retorno do checkout com origens fixas | `01bfe59` |

## Pendentes, por grupo

| Grupo | Arquivos | Risco | Próximo passo |
|---|---|---|---|
| **Banco** | `drizzle/migrations/0006_harden_game_economy_and_rpcs.sql` (+ meta), `supabase/migrations/20260922110404_gate09…`, `20261119152358_nr1_campaign_dimension_aggregates.sql`, `drizzle.config.ts` | Alto | Só depois da homologação (HA10). Ver "Atenção" abaixo. |
| **Tipos gerados** | `src/integrations/supabase/types.ts` (+269/−95) | Médio | Regenerar a partir do banco de homologação, nunca copiar à mão. Depende do grupo Banco. |
| **Demo Sua Semana** | `src/components/sua-semana/*` (5), `src/pages/DemoSuaSemana*.tsx`, `scripts/demo/sua-semana.env`, rota em `AppRoutes.tsx`/`routePermissions.ts` | Médio | Rota tratada como **não pública** (decisão de 9/12). Pode entrar sem rota, como o `ProfilePanelCard`. |
| **NR-1 resultados** | `src/lib/nr1/copsoq-scoring.ts` (+teste), `copsoq-pdf.ts`, `readinessExport.ts`, `useNr1Results.ts`, `CampaignResultsDashboard.tsx`, `NR1CommandCenter.tsx`, `NR1Compliance.tsx`, `WorkloadLearningCard.tsx` (+teste), `nr1-elias-analysis` | Médio | Depende da migration `nr1_campaign_dimension_aggregates`. Revisar com a skill de defensabilidade NR-1 antes. |
| **Guia da temporada** | `SeasonGuideJourney.tsx`, `guide-types.ts`, `season-guide/guide-examples.json` + `index.ts`, `SeasonGuide.test.tsx` | Baixo | PR próprio: exemplos vêm do servidor em vez do bundle. |
| **Auth de preview** | `src/integrations/supabase/previewAuthStorage.ts` | Médio | Revisar isolado (sessão em domínios de preview). |
| **Ajustes pequenos** | `DailyLoginBonusCard`, `VIACharacterStrengthsSection`, `PsychosocialChatbot`, `CoDesignStudio`, `Dashboard`, `Auth`, `AdminUsers`, `PsychosocialDashboard`, `Radar`, `wwp-alegria-chat`, `ai-mentor`, `psychosocial-chat`, `maestro`, `diagnostic-chat` | Baixo | Boa parte é o `main` mais novo (sem `any`, guarda de crise nova) contra a preview antiga: conferir arquivo a arquivo com `git diff <base> preview` antes de trazer. |
| **Ferramentas** | `.claude/launch.json`, `scripts/check-test-floor.ts`, `scripts/local-bootstrap/sanitize.test.ts`, `scripts/seed-aurora/06,07` | Baixo | Trazer junto com o grupo que precisar deles. |

## Atenção: banco pode estar à frente do repositório

`drizzle.config.ts` aponta para `LOVABLE_DB_MIGRATION_URL`, e os commits de 9/12
foram feitos pelo próprio Lovable. Então é provável que a migration
`0006_harden_game_economy_and_rpcs.sql` já tenha rodado no banco do Lovable
Cloud, mesmo sem estar no `main`. Ela injeta guardas em RPCs existentes,
protege `gamification_stats` contra escrita direta do cliente, limita XP diário
e cria `store_catalog` + `purchase_store_item`.

**Não foi verificado** (sem acesso ao banco, por regra). Para confirmar, o
responsável roda no painel do Lovable Cloud:
`select proname from pg_proc where proname in ('_rpc_assert','purchase_store_item','protect_gamification_stats');`
Se as três existirem, o banco já tem a 0006 e o `main` precisa recebê-la como
registro (sem reaplicar), senão o `check-migration-parity` fica cego para ela.
