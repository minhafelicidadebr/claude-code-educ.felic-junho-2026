# ADR 0001 — Base de trabalho e reconciliação da preview

Data: 9/12/2026 · Status: aceita

## Contexto

`main` e `feat/game-felicidade-lovable-preview` divergiram de `80adef3`. A
preview reunia 112 arquivos de seis naturezas (docs, lógica, demo, telas,
Supabase/Auth, IA e migrations) e nunca teve CI. O Lovable publica a partir do
`main`.

## Decisão

Todo trabalho novo sai do `main`. A preview entra em PRs separados por risco,
nesta ordem: docs (#47), lógica (#48), telas existentes (#52), admin (#53),
demo (aguarda decisão sobre a rota pública) e, por último, IA e migrations,
só depois da homologação.

## Consequências

Cada PR tem CI e revisão próprios. Migrations e funções Edge não chegam a
produção antes de prova em staging. A branch de preview é arquivada quando os
seis PRs estiverem resolvidos.
