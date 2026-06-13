# Decisão · Roteiro de Execução GRO (fluxos operacionais inspirados no lente01)

**Data:** 2026-06-12 · **Status:** Implementado · **Origem:** prioridade do usuário — dashboard/roadmap de execução dos fluxos operacionais NR-1, inspirado no app-lente01.

## Contexto

A página NR-1 do educ.felic é rica em ANÁLISE (motores, matriz 5×5, plano de ação,
benchmark) mas não tinha um **roteiro operacional**: "onde estou no ciclo e qual a
próxima ação". O app-lente01 resolve isso com um roteiro de 7 passos no /app.
Trazido para o educ.felic, adaptado às 4 lentes e ao schema real.

## Implementação (ramo Evolutivo)

`GroExecutionRoadmap` no topo da página NR-1: stepper de 6 passos com estado
derivado de DADOS REAIS, espelhando o fluxo do Manual NCOPSII:

| Passo | Lente | "Done" quando (dado real) |
|---|---|---|
| Organização ativa | Mensurar | `useOrganization().org` existe |
| Campanha COPSOQ II | Mensurar | `useNr1Campaigns` > 0 |
| Escuta com k≥5 | Mensurar | respondentes únicos COPSOQ ≥ 5 (query precisa) |
| Riscos mapeados | Entender | `useComplianceScore().hasData` |
| Plano de ação | Transformar | `useNR1ActionPlans` real (não mock) > 0 |
| Evidências & documento | Governar | conservador (CTA, nunca falso-done) |

Lógica pura em `gro-roadmap.ts` (13 testes):
- [NCOPSII-01] passo de campanha carrega o guard "pesquisa só por convite individual"
- [NCOPSII-02] passo de riscos BLOQUEADO até k≥5 (resultados não liberados)
- conservadorismo: passo só fica "done" com sinal real — nunca marca concluído
  por inferência (documento não fica done só porque há ações)
- "current" = primeiro passo não-concluído e não-bloqueado; progresso e próxima ação.

## Rigor que evitou overclaim

O passo "k≥5" usa contagem PRECISA de respondentes únicos (mesma definição do
k-anonimato), não um proxy de "tem algum dado". O passo "documento" fica
conservador (CTA) porque não há fonte persistida de contagem de documentos —
preferir pendente a falso-concluído.

## Verificação

| Comando | Exit | Resultado |
|---|---|---|
| `npm run test:coverage` | 0 | **331 testes** (+13) |
| `npm run typecheck` | 0 | limpo |
| `node scripts/lint-ratchet.mjs` | 0 | 271 = baseline |
| `npm run build` | 0 | produção OK |

## Efeito

O gestor agora tem um norte operacional: o ciclo GRO deixa de ser um conjunto de
abas analíticas e vira uma jornada guiada com próxima ação clara — exatamente o
diferencial do lente01, com o rigor de dados e invariantes do educ.felic.
