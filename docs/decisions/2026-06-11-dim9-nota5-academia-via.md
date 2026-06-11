# Decisão · Dimensão 9 → nota 5: contrato de ciência em Academia + VIA

**Data:** 2026-06-11 · **Status:** Implementado · **Origem:** ciclo v7.1, continuação da dim. 9

## Régua honesta por tipo de conteúdo (decisão central)

Tornar `scientificSource` obrigatório nos 57 itens da Academia exigiria fabricar
~25 citações para EXERCISE/REFLECTION — **veto do Cientista da Felicidade**.
A régua adotada:

| Tipo | Regra | Justificativa |
|---|---|---|
| VIDEO, ARTICLE | fonte **obrigatória** (testado) | transmitem conhecimento factual |
| QUIZ | explicação obrigatória por questão (testado) | afirma fatos; ensina, não só avalia |
| EXERCISE, REFLECTION | fonte recomendada, não exigida | prática vivencial; exigir = fabricar |
| Catálogo de Práticas | obrigatório no tipo (ciclo anterior) | toda prática declara desfecho que mira |
| VIA | fidelidade canônica testada | é instrumento: 6 virtudes, 24 forças exatas |

Mais um **ratchet de cobertura geral** (≥50%, só sobe) para impedir regressão.

## Furo real encontrado e corrigido

O teste de ARTICLE encontrou exatamente 1 item sem fonte: `eng-m1-c2`
("As 8 Características do Flow") — conteúdo inequivocamente de Csikszentmihalyi.
Fonte adicionada: *Csikszentmihalyi, M. (1990). Flow: The Psychology of Optimal
Experience*. Não é fabricação: o artigo cita o autor no próprio corpo.

## VIA verificado canônico na 1ª execução

6 virtudes, exatamente 24 forças com ids únicos, toda força com back-reference
correta à virtude, toda questão referenciando força/virtude existente, toda
força medida por ao menos uma questão. O instrumento está fiel a Peterson &
Seligman (2004) — agora qualquer edição que o corrompa quebra o CI.

## Verificação

| Comando | Exit | Resultado |
|---|---|---|
| `npx vitest run academy-via-science` | 1→0 | 1 furo real → corrigido |
| `npm run test:coverage` | 0 | **287 testes** (era 277, +10) |
| `npm run typecheck` | 0 | limpo |

## Gate avançado

Dimensão 9: 4 → **5** (com isenção EXERCISE/REFLECTION documentada — régua do
próprio comitê, não atalho). Média global: 3,25 → **3,33**. Pedagogia: 3,0.

## Próxima ação única

Dimensões executáveis sem piloto restantes: **dim. 1 (eliminar `as any` do
useSREObservability)** — exige regenerar tipos Supabase OU declarar os tipos
sre_* manualmente como contrato local tipado. A segunda opção é executável já.
