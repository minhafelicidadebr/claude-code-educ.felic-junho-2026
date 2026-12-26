# Plano de homologação (staging)

9/12/2026. Nada aqui foi executado. Cada passo marcado **[dona]** depende da
responsável pelo projeto; os demais rodam com os scripts já existentes, que
recusam produção por construção (`scripts/lib/assert-non-production.ts`).

## Objetivo

Provar, num banco isolado e com dados sintéticos, o que hoje é só documento:
isolamento entre escolas, RLS efetiva, vínculos de turma e o núcleo
estudante–mentor–gestor. Sai daqui a prova que libera as Fases 3 e 4.

## Pré-condições

Criação do projeto e cadastro dos segredos **[dona]**:
[`HOMOLOGACAO_PASSO_A_PASSO.md`](../game-felicidade/HOMOLOGACAO_PASSO_A_PASSO.md).
Os nomes dos segredos são os da tabela de lá, iguais aos que scripts e
workflows leem (os antigos `STAGING_*` não eram lidos por script nenhum).

Nunca rode `supabase db push` direto de `supabase/migrations/` num banco novo:

- `20260609234327_sre_cron_scheduler.sql` tem erro de sintaxe (`$$` aninhado)
  e cria policy sobre view. As outras 89 passam num parser de Postgres.
- Se passasse, agendaria HTTP a cada 5 minutos (F-002).
- Projetos novos não expõem tabelas à API sozinhos, e só 6 das 143 tabelas têm
  `GRANT` para `authenticated`.

`bun run homologacao:preparar` gera a cópia que resolve os três pontos em
`supabase/.temp/homologacao/`, sem tocar nas migrations originais.

## Rodada

| Passo | Como | Prova esperada |
| --- | --- | --- |
| 1. Conferir | Workflow "Homologação isolada", modo `conferir` | Configuração coerente, sem conectar |
| 2. Simular | modo `simular` | Lista das 90 migrations, nada alterado |
| 3. Aplicar | modo `aplicar` + ref digitado | 90 aplicadas sem erro |
| 4. Publicar funções | `import-members-csv`, `lgpd-export-data`, `health` (exige autorização própria) | Funções respondem |
| 5. Isolamento | modo `testar` | Quatro suítes verdes, com o controle positivo 0 |
| 6. Casos de RLS | `docs/security/REVISAO_SEGURANCA_2026-12-09.md` §4 e folha de `scripts/staging/season-gate-roteiro.ts` | Cada caso com resultado registrado |
| 7. Smoke | `bun run smoke:staging` | Tabela final verde |
| 8. E2E | label `e2e` num PR, com o app publicado em endereço de homologação | 8 fluxos executados, nenhum pulado |
| 9. Restauração | `bun run restore:verify` contra o projeto restaurado | Backup verificado |

Sem o passo 4, o cenário 7 de `cross-tenant` falha de propósito: função
ausente também devolve erro, e erro não é prova de bloqueio.

## Saída

Relatório em `docs/game-felicidade/HOMOLOGACAO_<data>.md` com SHA do `main`,
resultado de cada passo e desvios. A rodada de isolamento deixa de constar
como NOT_RUN só com esse relatório.

## Fora de escopo

Produção, Yale, dados reais, cobrança real.
