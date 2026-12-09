# Critérios de pronto por fase

9/12/2026. Uma fase só fecha com a evidência listada; documento, migration no
repositório ou demo não contam como prova de runtime. Decisões ficam em
`docs/adr/`.

| Fase | Entrada | Saída (pronto) | Evidência |
| --- | --- | --- | --- |
| 0. Higiene e segurança | — | Repositório privado; `main` protegido; secret scanning ativo; F-001 tratado; acessos revisados (HA3) | Prints das configurações; PRs #49 e #50 |
| 1. Base única | Fase 0 | PRs 1–5 da preview no `main`; PR 6 decidido; #43/#44 resolvidos; branches triadas; lint sem erro fora de `any` | CI verde em cada PR; `ESTADO_VIGENTE.md` atualizado |
| 2. Homologação | Fase 1 e HA10 | Rodada de `docs/engineering/PLANO_HOMOLOGACAO.md` executada | Relatório `HOMOLOGACAO_<data>.md` |
| 3. Isolamento multi-escola | Fase 2 e HA7 | Policies de `REVISAO_SEGURANCA_2026-12-09.md` §5 aplicadas em staging; 63 casos de gate verdes | Saída dos testes com escolas A e B |
| 4. Persistência da temporada | Fase 3 | Adaptador Supabase do `SeasonDeliveryRepository` no núcleo | E2E dos 3 perfis em 2 escolas |
| 5. Piloto | Fase 4 | Release com rollback testado; acessibilidade real (HA2) | Checklist de release; teste com leitor de tela e celular |
| 6. SaaS | Fase 5 | Pacotes, permissões e marca por instituição | Testes de entitlement; `billing:reconcile` limpo em sandbox |

## Regras de cada PR

- Uma intenção por PR; migration nunca junto de tela.
- CI verde (typecheck, testes, build, quality gate); lint sem erro novo.
- Mudança visível revisada no preview do Lovable antes do merge.
- Nenhuma migration, seed, deploy ou acesso a banco remoto sem autorização
  explícita, a cada vez.
