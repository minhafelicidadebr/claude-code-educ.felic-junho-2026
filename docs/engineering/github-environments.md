# GitHub Environments — staging e production

> Plano Master Plus, Onda 8A. **Nada aqui foi configurado por mim** —
> criar environment, cadastrar secret e definir reviewer são ações do
> founder no GitHub. Este documento é a especificação a seguir e o
> registro de quem faz o quê.

## Por que dois environments separados

O achado que motivou a Onda 8A: o `.env` local aponta para produção e o
`supabase/config.toml` também (`EXTERNAL_ACTIONS.md` #11 e #12). Enquanto
"o ambiente default" for produção, qualquer descuido vira incidente. A
separação por GitHub Environment move o controle pra fora do repositório:
o secret de staging só existe no environment `staging`, e produção exige
aprovação humana.

## `staging`

| Item | Valor esperado |
|---|---|
| Uso | CI de E2E, seed sintético, reconciliação, smoke, adversarial suites |
| Proteção | Nenhum reviewer obrigatório (precisa rodar sozinho no cron) |
| Branches | Restringir a `main` e `feat/*` do próprio repo |
| Secrets | `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `NON_PRODUCTION_PROJECT_REFS`, `E2E_*`, `MERCADO_PAGO_ACCESS_TOKEN` (sandbox `TEST-`), `MERCADO_PAGO_WEBHOOK_SECRET` |
| Regra | `NON_PRODUCTION_PROJECT_REFS` **precisa** conter o ref de staging — sem isso todo guard bloqueia (fail-closed por design) |

## `production`

| Item | Valor esperado |
|---|---|
| Uso | **Somente deploy.** Nenhum job de manutenção destrutiva |
| Proteção | **Required reviewer** (humano) + wait timer, se possível |
| Branches | Só `main` |
| Secrets | Mínimo necessário pro deploy. **Nunca** `NON_PRODUCTION_PROJECT_REFS` |
| Regra | Nenhum workflow de purge/seed/reconciliação-com-escrita pode referenciar este environment |

## Proibições (valem no código, não só na configuração)

- `.github/workflows/billing-reconciliation.yml` → `environment: staging`, nunca `production`.
- `scripts/lgpd/purge-expired-exports.ts` → recusa produção por código
  (`assertDestructiveOperationAllowed`), independente de environment.
- `check-env-hygiene` (CI) trava script destrutivo sem guard/dry-run/commit.

## Quem faz o quê

| Ação | Responsável |
|---|---|
| Criar projeto Supabase de staging | Founder |
| Anotar o project ref de staging | Founder |
| Criar os environments `staging` e `production` | Founder |
| Cadastrar secrets em cada environment | Founder |
| Definir required reviewer em `production` | Founder |
| Decidir quais refs entram em `NON_PRODUCTION_PROJECT_REFS` | Founder |
| Manter guard, gate e workflows coerentes com isto | Engenharia (feito) |

## Como validar que staging e produção são de fato diferentes

Antes de confiar no ambiente, com os secrets já cadastrados:

1. O ref em `NON_PRODUCTION_PROJECT_REFS` **não pode** ser
   `kyiovirzsjhltxyhwakf` (o de produção). O guard já recusa isso, mas
   confira na configuração também — defesa em profundidade.
2. Rodar `bun run billing:reconcile` (read-only) no environment
   `staging` e confirmar que ele **executa** em vez de dar `NOT_RUN`.
3. Confirmar que a base de staging tem dado **sintético** (o seed
   "Colégio Aurora"), não dado real de escola.
4. Só então considerar qualquer gate como `PROVEN`.
