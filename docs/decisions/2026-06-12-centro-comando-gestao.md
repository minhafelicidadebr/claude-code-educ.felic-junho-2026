# Decisão · Centro de Comando da Gestão (super-prompt v8 educ.felic)

**Data:** 2026-06-12 · **Status:** Implementado (atrás de flag) · **Origem:** pedido do usuário — dashboard estado-da-arte para promover COPSOQ/Playbook/NR-1 à Liga das Gestões, inspirado no app-lente01.

## Contexto

O Dashboard do educ.felic é 100% da Liga das Turmas (gamificação: streak, IFT,
VIA, temporada). A Liga das Gestões (gestor, professor, admin, funcionário) via a
mesma tela gamificada — irrelevante para o segmento ocupacional. O app-lente01
(COPSOQ/NR-1) serviu de inspiração: dashboard como hub de promoção das ferramentas.

## Implementação (ramo Evolutivo, atrás de flag — C7)

`GestaoCommandCenter` renderiza no topo do dashboard SÓ para a Liga das Gestões
(`getRoleLeague === 'gestoes'`) com a flag `gestao-command-center` ligada.
Três pilares com dados reais do próprio app:

| Pilar | Fonte real | Invariante |
|---|---|---|
| Mensurar · COPSOQ II | `useNr1Campaigns` (campanha ativa/rascunho) | [NCOPSII-01] formulário NUNCA no painel — só convite individual |
| Educar · Playbook Oxford | `WWP_DRIVERS` (12 drivers) → /bem-estar-trabalho | conteúdo real, zero invenção |
| Governar · NR-1 | `useComplianceScore` (defensabilidade) → /nr1-compliance | [NR1-LANG] apoio à gestão, nunca certificação |

Lógica pura testável em `gestao-command-center.ts` (15 testes):
- visibilidade por liga + flag (turmas NUNCA veem)
- [NCOPSII-02] adesão suprimida com k<5
- banda de prontidão pela DEFENSABILIDADE (elo mais fraco), não pela média —
  média 80 com motor zerado → banda "inicial", não engana.

## Bug latente encontrado e corrigido (fora do escopo, mas real)

O gate de cobertura quebrou em `recommendationEngine.ts` — **não pelo meu código**.
Causa-raiz: `getTimeOfDay()` tem 3 ramos (morning/afternoon/evening) e o teste só
cobria o ramo da hora atual. **A cobertura passava ou falhava conforme a hora em
que o CI rodasse** — flakiness temporal latente. Corrigido: `hour` injetável
(como `todayISODate`), 3 ramos testados deterministicamente. O CI agora é estável
a qualquer hora.

## Verificação

| Comando | Exit | Resultado |
|---|---|---|
| `npm run test:coverage` | 0 | **318 testes** (+17) |
| `npm run typecheck` | 0 | limpo |
| `node scripts/lint-ratchet.mjs` | 0 | 271 = baseline |

## Ativação

Flag default OFF. Para piloto: `localStorage flag:gestao-command-center = on`
(QA por navegador) ou `VITE_FLAG_GESTAO_COMMAND_CENTER=true` (build). Rollback
sem deploy desligando a flag.
