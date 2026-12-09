# Dashboard por perfil — próxima ação e indicadores

9/12/2026. Implementado como lógica pura em
`src/lib/season-delivery/next-action.ts` (`deriveProfilePanel`), com testes.
Componente de UI pronto e testado, sem rota: `src/components/season/ProfilePanelCard.tsx`
(recebe o `ProfilePanel`, mostra uma ação primária, progresso obrigatório,
fila de revisão e dependências; `null` aparece como indisponível).
`loadProfilePanel` (`src/lib/season-delivery/load-panel.ts`) liga a porta
`SeasonDeliveryRepository` ao componente: mesma chamada para o adaptador em
memória e para o futuro adaptador Supabase. Entra na
demo quando a rota `/demo/sua-semana` for decidida, e no `/dashboard` real
só na Fase 4 (persistência).

## Regra: uma ação primária por perfil

A primeira condição verdadeira vence.

| Perfil | Ordem de prioridade |
| --- | --- |
| Estudante | 1. ajuste solicitado · 2. rascunho · 3. leitura em andamento · 4. nova entrega liberada (obrigatória antes de opcional) · 5. entrega bloqueada, com o motivo · 6. aguardando revisão · 7. tudo em dia |
| Mentor | 1. revisão aberta · 2. próxima entrega enviada (com tamanho da fila) · 3. dependência que é dele · 4. acompanhar a turma · 5. turma em dia |
| Gestão | 1. dependência que é dela (com quantas entregas esperam) · 2. revisões pendentes nos mentores · 3. etapa concluída · 4. acompanhar a etapa |

A gestão nunca recebe texto de entrega, retorno ou rubrica: só contagens.

## Indicadores do painel

| Indicador | Fonte | Perfis |
| --- | --- | --- |
| Entregas por estado (7 estados) | `countStates` | todos (no escopo do ator) |
| Progresso obrigatório (aceitas / obrigatórias) | `requiredProgress`; `null` quando não há obrigatórias | todos |
| Fila de revisão | estado `enviada` | mentor, gestão |
| Dependências abertas | `listDependencies` | mentor, gestão |

`null` significa "sem dado" e deve aparecer como indisponível, nunca como zero.

## Contrato de dados

Telas dependem só da porta `SeasonDeliveryRepository`
(`src/lib/season-delivery/repository.ts`): `list`, `listDependencies`,
`apply`, `resolveDependency`, com o ator derivado no servidor de
`auth.uid()` e dos vínculos de escola e turma. Para a gestão, o adaptador
Supabase usará o RPC proposto `season_delivery_counts`, que devolve só
contagens por estado. Nenhum RPC existe ainda; dependem da Fase 3.
