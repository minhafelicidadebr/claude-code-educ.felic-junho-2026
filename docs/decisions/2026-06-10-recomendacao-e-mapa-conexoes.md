# Decisão · Testes do motor de recomendações + integridade do Mapa de Conexões

**Data:** 2026-06-10 · **Status:** Implementado · **Origem:** continuação Sprint 4 adiantado

## Contexto
`lib/recommendation/recommendationEngine.ts` (elo diagnóstico→ação) e
`driver-copsoq-nr1-map.ts` (tecido conjuntivo Driver↔COPSOQ↔FRPRT, item H2
do roadmap) estavam em 0% de cobertura. Uma referência quebrada no mapa
significa devolutiva apontando para driver/subescala inexistente — erro
silencioso até a tela do gestor.

## Decisão
1. **20 testes do recommendation engine**: regras de cuidado congeladas
   (humor ≤2 → acolhimento antes de IA; streak 0 → reengajamento prioridade
   máxima; PERMA <60 → prática focada; ≥60 → NÃO patologiza quem está bem),
   contrato de saída (máx. 5, ordenado, reasoning obrigatório — C2).
2. **Testes de INTEGRIDADE REFERENCIAL do mapa** (padrão novo no repo):
   - toda subescala da matriz existe em copsoq2-data
   - todo driverId existe no catálogo dos 12 [WWP 2.0]
   - pesos de cada nó somam 1.0 (média ponderada válida)
   - nenhum driver órfão (todos alcançáveis por campanha COPSOQ)
   - todo nó tem quest + intervenção (diagnóstico nunca termina sem ação)

## Verificado na 1ª execução (conhecimento novo, não esperança)
A matriz atual está ÍNTEGRA: pesos consistentes, 12/12 drivers alcançáveis,
zero referências quebradas. Qualquer edição futura que viole isso quebra o CI.

## Padrão estabelecido
Dados estruturados que conectam frameworks (mapas, matrizes, catálogos)
recebem testes de integridade referencial, não só testes de função.
Próximos candidatos: copsoq-playbook-matrix.ts, mte-psychosocial-factors-map.ts.
