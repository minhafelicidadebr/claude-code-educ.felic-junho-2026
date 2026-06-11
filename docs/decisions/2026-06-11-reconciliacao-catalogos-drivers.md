# Decisão · Reconciliação dos catálogos de drivers (colisão de IDs neutralizada)

**Data:** 2026-06-11 · **Status:** Implementado · **Origem:** chip de 2026-06-10, executado inline no ciclo v7.1

## O bug era pior do que o chip descrevia

O chip registrava slugs incompatíveis entre `driver-copsoq-nr1-map.ts` (catálogo
NR-1: fair-pay, belonging, recognition…) e `wellbeing-drivers-data.ts` (catálogo
UI: compensation, inclusion_belonging, appreciation…). A inspeção encontrou a
camada mais grave: **colisão de IDs numéricos**.

- O **engine NR-1** (caminho de produção, grava `driver_id` no banco) usa a
  semântica do catálogo NR-1: id 5 = Suporte, id 8 = Energia.
- O **mock do plano de ação** usava a ORDEM do catálogo de UI: id 5 = "Energia
  & Recuperação", id 3 = "Estresse & Carga" (driver que nem existe no NR-1),
  id 1 = "Gestão & Liderança" (idem).
- O mock também referenciava **4 subescalas fantasmas** (`quality_of_leadership`,
  `recognition`, `stress_symptoms`, `meaning_of_work`) inexistentes na matriz.
- Bônus: `createFromRecommendation` gravava `driver_name: ''` no banco.

No piloto: gestor aprende o produto com o mock (id 5 = Energia), engine grava
id 5 = Suporte. Corrupção semântica silenciosa no dado mais auditável do produto.

## ToT

- **Conservador** (documentar e não tocar): podado — o piloto herdaria a colisão.
- **Evolutivo** (fonte única de IDs + mock realinhado + ponte explícita): **escolhido**.
- **Disruptivo** (fundir os dois catálogos em um): podado — a matriz canônica tem
  pesos científicos atribuídos sobre os 12 drivers NR-1; fundir exige redistribuir
  pesos (belonging+inclusion→1 driver; autonomy sem equivalente; management/stress
  sem contraparte) — decisão de critério científico, não de refatoração mecânica.
  Registrado como evolução futura com assento do Cientista.

## Implementação

1. **IDs numéricos têm UMA fonte**: `PLAYBOOK_DRIVERS` (semântica NR-1).
2. **Mock realinhado pela matriz canônica**: todo item agora usa subescala real
   e o driver primário daquele nó (work_pace→8 Energia; burnout→8; leadership_quality→10
   Confiança; rewards→12 Reconhecimento; social_support_sup→5 Suporte; meaning→3 Propósito).
3. **Ponte explícita `uiSlug`** no tipo PlaybookDriver, com os mapeamentos
   não-1:1 documentados no código: belonging+inclusion→inclusion_belonging,
   autonomy→flexibility; management/stress (UI) sem contraparte NR-1.
4. **Hook grava `driver_name` real** via getDriverById (era '').
5. **6 testes novos** congelam: zero uiSlug fantasma; cobertura UI=10/12 travada;
   mock 100% consistente com catálogo e matriz (o teste que teria pegado o bug).

## Verificação

| Comando | Exit | Resultado |
|---|---|---|
| `npm run test` | 0 | **293 testes** (era 287, +6) |
| `npm run typecheck` | 0 | limpo |

## Critério de morte da ponte

Se a fusão dos catálogos acontecer (com redistribuição de pesos validada),
`uiSlug` e estes testes são removidos juntos — a ponte é transitória por design.
