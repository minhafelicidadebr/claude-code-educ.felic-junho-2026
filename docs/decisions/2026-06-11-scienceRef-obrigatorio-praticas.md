# Decisão · scienceRef obrigatório no Catálogo de Práticas (dimensão 9: 3→4)

**Data:** 2026-06-11 · **Status:** Implementado · **Origem:** ciclo v7.1 — próxima ação executável declarada

## Contexto

Dimensão 9 (conteúdo científico) estava em nota 3 com cobertura de `scienceNote`
não auditada. O gate para 5 é "scienceRef em 100% dos itens". Sem isso, a
dimensão 12 (eficácia medida) fica sem base: não se pode medir o pré/pós de uma
prática que não declara qual desfecho científico mira.

## Evidência inspecionada (Nível 1)

`practices-data.ts`: 20 práticas, `scienceNote?` **opcional**, 17/20 preenchidas
(85%) com citações canônicas reais (Emmons, Lyubomirsky, Csikszentmihalyi,
Seligman, Kabat-Zinn, Fredrickson, Locke & Latham…). 3 sem nota: `m-legado`,
`a-vitorias-diarias`, `v-pausa-ativa`.

## ToT

- **Conservador:** medir e relatar a lacuna sem corrigir. Podado — a lacuna é
  pequena (3 itens) e fechável honestamente.
- **Evolutivo:** tornar `scienceNote` obrigatório no tipo (TS força cobertura
  futura), preencher as 3 com literatura canônica verificável, e travar com
  teste de integridade que valida o padrão de citação. **Escolhido.**
- **Disruptivo:** unificar todos os catálogos (academy + via + práticas) num
  contrato único de conteúdo. Podado por escopo — fica como gate_next incremental.

## Por que NÃO foi fabricação (veto do Cientista da Felicidade respeitado)

As 3 citações adicionadas são achados consagrados e verificáveis, não inventados:
- `m-legado` → Grant & Wade-Benzoni (2009), motivação prosocial via legado.
- `a-vitorias-diarias` → Amabile & Kramer (2011), princípio do progresso.
- `v-pausa-ativa` → Albulescu et al. (2022), meta-análise de micro-pausas.

## Implementação

- `practices-data.ts`: `scienceNote?: string` → `scienceNote: string` (obrigatório
  no tipo — o compilador agora recusa prática sem ciência). +3 citações.
- `practices-science.test.ts`: 14 testes. Cobertura 100% de scienceNote validada;
  padrão de citação datada (regex autor+ano); integridade estrutural (ids únicos,
  módulos sem órfã, 6 fatores PERMA+V cobertos); smoke dos 5 helpers.
- `vitest.config.ts`: ratchet de practices-data (functions 100%).

## Verificação executada

| Comando | Exit | Resultado |
|---|---|---|
| `npm run typecheck` | 0 | confirma: nenhuma 4ª prática faltante (tipo obrigatório passaria a falhar) |
| `npm run test:coverage` | 0 | 277 testes (era 272, +5 efetivos / +14 no arquivo) |

## Gate avançado

| Dimensão | Antes | Depois | Evidência |
|---|---|---|---|
| 9 · Conteúdo científico | 3 | 4 | núcleo pedagógico acionável (práticas) com scienceRef 100% type-enforced + testado |

Média global: 3,17 → **3,25**. Pedagogia: 2,5 → **2,75**.

## Próxima ação única

Estender o mesmo contrato (campo obrigatório + teste de citação) a `academy-data.ts`
(118 lições) e `via-data.ts`. É o passo que leva a dimensão 9 de 4 a 5 — e é
totalmente executável sem piloto.
