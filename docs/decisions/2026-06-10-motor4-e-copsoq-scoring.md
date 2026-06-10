# Decisão · Correção Motor 4 (anti-inflação) + testes do scoring COPSOQ

**Data:** 2026-06-10 · **Status:** Implementado · **Origem:** achado de auditoria do Gate 0 + Sprint 4 adiantado

## Mudança NORMATIVA — Motor 4 (Educar)

**Antes:** "Trilhas dos 12 drivers ativas" e "Interações com IA mentora"
valiam 100 incondicionalmente → escola sem nenhum dado marcava 50/100 no
Motor 4 e 18/100 no global. Score de compliance inflado = risco de
credibilidade em fiscalização MTE (viola C1).

**Depois:** componentes condicionados a uso real:
- Trilhas → `academy_progress` (count > 0)
- IA mentora → `ai_interaction_log` (count > 0)

Escola vazia agora: Motor 4 = 0, global = 10. Escola madura: inalterada (90).
Novo teste de INVARIANTE: escola sem dados nunca passa de 40 em motor algum.

**Impacto visível:** escolas em onboarding verão score global cair de ~18
para ~10 até gerarem uso real. É o comportamento correto (verdade sobre
vaidade) — comunicar no rollout que o número anterior era inflado.

## Testes do copsoq-scoring (15 novos — motor das devolutivas)

Congelados, citando [COPSOQ-PT 2013]:
- Conversão 1..5 → risco 0..100; INVERSÃO de itens de RECURSO (q7 influence:
  resposta 5 = risco 0)
- Bandas nas fronteiras exatas: 33→low, 67→high
- Exclusão de respostas inválidas (fora de 1..5)
- **N≥5 por setor (LGPD/C4)**: setor com 4 respondentes NÃO aparece na quebra
  setorial, mas as respostas contam no agregado geral (não se perdem)
- topRisks só ≥50; campanha vazia não explode

## Nota de arquitetura (registrar, não agir agora)
O app tem DOIS modelos de leitura COPSOQ: tercis 1-5 (copsoq-constants,
alinhado ao manual PT) e risco 0-100 (copsoq-scoring, para devolutivas
visuais). Ambos agora testados e consistentes internamente. Unificação só
com decisão normativa explícita — mudar escala muda devolutivas já entregues.

## Critério de morte / revisão
Se na 1ª escola piloto o Motor 4 ficar >30 dias em 0 com Academy em uso,
investigar: ou o RLS está bloqueando os counts, ou o gestor não vê valor
nas trilhas (problema de produto, não de fórmula).
