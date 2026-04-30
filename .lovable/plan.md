
## Síntese do Comitê (Tree of Thoughts)

Os 4 PDFs foram avaliados em paralelo:

| Anexo | Tipo | Contribuição central |
|---|---|---|
| Work-Wellbeing Playbook 2.0 (Oxford/Indeed) | Científico | 12 drivers de bem-estar no trabalho (Salário Justo, Pertencimento, Propósito, Conquista, Suporte, Inclusão, Flexibilidade, Energia, Aprendizado, Confiança, Autonomia, Reconhecimento) |
| Matriz COPSOQ II × Playbook 2.0 × Gamificação × Dashboard × Recomendação | Engenharia de produto | Cruzamento N×N entre 26 subescalas COPSOQ ↔ 12 drivers ↔ quests ↔ widgets ↔ regras de recomendação |
| NR-1 Ajustes (ChatGPT) | Auditoria normativa | Matriz de maturidade 0–5 em 14 dimensões + protocolo anti-regressão |
| NR-1 Ajustes (Claude) | Implementação técnica | useComplianceScore, gerador PGR, Matriz 5×5, hub central, mapeamento Driver↔COPSOQ↔FRPRT, gatilhos de revisão imediata |

**Convergência ToT** (Ramo A conservador / Ramo B inovador / Ramo C disruptivo → Síntese):
Os dois super-prompts NR-1 são **complementares** — ChatGPT entrega o *quê auditar* (matriz de maturidade), Claude entrega o *como implementar* (hooks, schemas, edge functions). A Matriz COPSOQ×Playbook é o **tecido conjuntivo** que conecta diagnóstico → ação gamificada → dashboard → recomendação. O Playbook 2.0 é a **lente de bem-estar** que humaniza o compliance frio da NR-1.

**Lacuna crítica detectada no código atual**: `src/pages/NR1Compliance.tsx` linhas 57, 97-98, 142, 190 contêm scores **hardcoded (72, 85, 68)** — risco de credibilidade alto em auditoria SST. Confirmado por `rg`.

---

## Entregável principal: Super Prompt Master Plus v3.0

Novo arquivo único, RAG-grounded, que consolida e supera os 4 anexos:

**`docs/ai/super-prompt-nr1-wellbeing-master-v3.md`** (~600 linhas)

Estrutura (Tree of Thoughts + Constitutional AI + RAG):

```text
SEÇÃO 0  Instrução de leitura silenciosa + ativação ToT
SEÇÃO 1  Identidade do Comitê (10 perfis pós-doc)
SEÇÃO 2  Mandato duplo: implementar + ampliar criativamente
SEÇÃO 3  Contexto produto (stack, domain map, persona escolar)
SEÇÃO 4  Regras anti-alucinação (10 regras invioláveis)
SEÇÃO 5  Tree of Thoughts operacional
         ├─ Árvore Normativa (NR-1/GRO/PGR)
         ├─ Árvore Psicossocial (FRPRT)
         ├─ Árvore COPSOQ (psicometria)
         ├─ Árvore SaaS Multi-tenant
         ├─ Árvore UX/IX/Acessibilidade
         └─ Árvore Engenharia/Anti-regressão
SEÇÃO 6  Matriz de Maturidade 0–5 (14 dimensões)
SEÇÃO 7  Mapa de Conexões (Driver↔COPSOQ↔FRPRT↔Quest↔Widget↔Recomendação)
SEÇÃO 8  Backlog priorizado (P0/P1/P2 + Quick Wins/Sprint 1/2/3)
SEÇÃO 9  Padrão visual mandatório (motion, shadcn, dark theme)
SEÇÃO 10 Protocolo de execução + critérios de aceite + rollback
APÊNDICE A  Citações normativas (NR-1 §§, Guia MTE cap., COPSOQ-PT §§)
APÊNDICE B  12 Drivers do Playbook 2.0 com definição operacional
APÊNDICE C  Matriz cruzada 26×12 (subescala COPSOQ × driver)
APÊNDICE D  Catálogo de quests/widgets/recomendações por fator
```

Também salvar 3 arquivos RAG suplementares (consumidos pelo `psychosocial-chat` e futuras edge functions):

- `docs/rag/work-wellbeing-playbook-2.0.md` — 12 drivers, evidências Oxford/Indeed
- `docs/rag/copsoq-playbook-matrix.md` — matriz cruzada normalizada (JSON-like em markdown)
- `docs/rag/nr1-maturity-matrix.md` — matriz 0–5 com indicadores objetivos

---

## Roadmap de implementação alinhado (após aprovação do prompt)

Apenas registro — implementação fica para mensagens seguintes, conforme o usuário pedir.

### Fase P0 (corrige risco de credibilidade)
1. `src/hooks/useComplianceScore.ts` — substitui hardcodes (fórmulas dos 5 motores GRO conforme prompt Claude)
2. Migration `compliance_scores` (snapshot por org + RLS)
3. Refactor `NR1Compliance.tsx` para consumir o hook

### Fase P1 (gera valor regulatório)
4. `src/lib/pgr-generator.ts` + edge function `generate-pgr` (PDF assinável com QR de validação)
5. `src/components/diagnostics/RiskMatrix5x5.tsx` (Severidade × Probabilidade)
6. `src/lib/copsoq-constants.ts` (unificação dos survey IDs `copsoq-ii-*`)

### Fase P2 (diferencial unicórnio)
7. `src/lib/driver-copsoq-nr1-map.ts` + componente `MapaConexoesNR1.tsx`
8. Edge function `review-trigger` (6 situações do item 1.5.4.4.6)
9. Hub central de compliance no `BemEstarTrabalho.tsx` (nova aba "Mapa de Conexões NR-1")
10. Gamificação NR-1 (quests, badges "Escola Psicossocialmente Segura", ranking entre escolas)

### Fase P3 (inovação disruptiva)
11. IA Conselheira de Pauta (gera pauta de reunião pedagógica a partir de scores COPSOQ)
12. Canal de escuta contínua privacy-by-design (relatos classificados, conteúdo nunca armazenado)

---

## Detalhes técnicos importantes

- **Não tocar** em `src/integrations/supabase/{client,types}.ts`, `.env`, `supabase/config.toml` (project_id).
- Toda nova tabela com **RLS habilitado** + policies por `org_id`.
- Toda Edge Function nova: CORS + auth + observability log + 45s timeout + fallback (padrão da `psychosocial-chat`).
- Modelos: roteamento via `modelRouter.ts` — Pro para PGR/relatórios, Flash para chat, Flash-Lite no plano Free.
- Persona obrigatória: **escola** (não "empresa"), **colaborador da escola**, **gestor escolar**, segmentação por **turno**.
- Anti-regressão: anonimização **N≥5** em qualquer divulgação agregada (LGPD).

## O que esta entrega NÃO faz

- Não modifica nenhum componente React existente nesta rodada (apenas cria documentos)
- Não roda migrations (preserva o banco atual intacto)
- Não toca Edge Functions já deployadas

Após sua aprovação, na próxima mensagem você poderá dizer "implemente a Fase P0" (ou outra), e o prompt v3.0 será o guia mestre que a IA seguirá para entregar código no padrão estado-da-arte exigido pelo comitê.
