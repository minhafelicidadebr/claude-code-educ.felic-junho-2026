# Decisão · Funil do Ciclo GRO — execução operacional mensurável

**Data:** 2026-06-12 · **Status:** Implementado · **Origem:** continuação da prioridade "fluxos operacionais GRO" — execução que não se mede não é premium.

## Contexto

O Roteiro de Execução GRO mostra onde a escola está no ciclo, mas não havia
medição: quão longe as escolas chegam? Onde travam? Sem isso, o produto não
aprende com a operação.

## Implementação (instrumentação anti-Goodhart)

Marcos de funil derivados de DADO REAL (não cliques): cada passo concluído do
roteiro emite um evento de marco, deduplicado por usuário+evento.

- **6 eventos novos** em `events.ts` (gro_org_ready … gro_document_generated).
- **Funil `gro_cycle`** em funnelDefinitions (90 dias) — renderizado no
  AdminAnalytics ao lado de foundation_rail e premium_conversion.
- **Helper puro** `groFunnel.ts`: mapeia passo→evento, `groMilestoneEvents`
  retorna marcos dos passos concluídos.
- **Disparo** em `useGroRoadmap` (useEffect; trackEvent deduplica por sessão).
- O `FunnelCard` já conta **usuários distintos por evento** — então o funil mede
  escolas que realmente avançaram, não engajamento inflado.

## Teste de integridade NOVO (vale para todos os funis)

`groFunnel.test.ts` adiciona um invariante que faltava: **todo evento citado por
qualquer funil precisa existir em ANALYTICS_EVENTS**. Uma referência quebrada =
funil que nunca mede nada (cego e silencioso). Mesmo padrão de integridade
referencial dos mapas COPSOQ/driver. Verificado: os 6 funis estão íntegros.

## Verificação

| Comando | Exit | Resultado |
|---|---|---|
| `npm run test:coverage` | 0 | **339 testes** (+8) |
| `npm run typecheck` | 0 | limpo |
| `node scripts/lint-ratchet.mjs` | 0 | 271 = baseline |
| `npm run build` | 0 | produção OK |

## Efeito (dim. 10 e 12)

O ciclo GRO agora se auto-observa: o admin vê quantas escolas chegam a cada
marco (org → campanha → k≥5 → riscos → ações → documento). É a ponte entre
"execução" e "eficácia medida" — o gargalo dim. 12 ganha seu primeiro
instrumento operacional real (ainda dependente de tráfego de piloto para dados).
