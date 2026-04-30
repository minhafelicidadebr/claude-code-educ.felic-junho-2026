# RAG · Matriz de Maturidade NR-1 / GRO / PGR (escala 0–5)

> Instrumento de auditoria interna para avaliar o grau de maturidade da implementação NR-1 no app, em 14 dimensões.
> Uso: alimentar o `useComplianceScore.ts` (Fase P0-A) e o relatório do PGR (Fase P1-A).

---

## Escala

| Nível | Rótulo | Descrição operacional |
|---|---|---|
| 0 | Inexistente | Não há nada implementado nem planejado |
| 1 | Conceitual | Apenas mockups, textos ou ideia documentada |
| 2 | Parcial | Implementado mas sem fluxo operacional completo |
| 3 | Funcional básico | Funciona mas tem lacunas normativas, técnicas ou de dados |
| 4 | Funcional robusto | Integrado, auditável, sem lacunas críticas |
| 5 | **Estado da arte** | Premium, rastreável, escalável, personalizado, seguro, alinhado às melhores práticas globais |

---

## 14 Dimensões com indicadores objetivos

### 1. Aderência normativa NR-1 / GRO
- **0**: nenhuma menção
- **3**: cita NR-1 mas sem mapear todos os requisitos
- **5**: cobertura 100% dos requisitos do cap. 1.5, com citação `[NR-1 §X]` em cada componente

### 2. Aderência ao PGR (inventário, critérios, plano)
- **0**: sem PGR
- **3**: PGR gerado manualmente
- **5**: PGR gerado automaticamente, versionado, com hash de validação e exportável

### 3. Gestão dos FRPRT
- **0**: não trata
- **3**: trata 5-10 fatores
- **5**: cobertura dos 19 FRPRT com mapeamento COPSOQ + Inventário + Plano + Evidência

### 4. Uso correto do COPSOQ
- **0**: instrumento próprio sem base científica
- **3**: COPSOQ inspirado, sem preservar itens originais
- **5**: COPSOQ II Curta + Média + Longa formal, com citação Silva et al. (2011), tercis corretos, anonimização N≥5

### 5. Arquitetura multi-tenant
- **0**: monotenant
- **3**: multi-tenant sem RLS estrita
- **5**: RLS por `org_id` em todas as tabelas, isolamento testado, planos diferenciados

### 6. Segurança / RLS / LGPD
- **0**: sem RLS
- **3**: RLS parcial
- **5**: RLS completa + auditoria + portal LGPD + N≥5 + anonimização + HIBP

### 7. UX / IX / Acessibilidade
- **0**: sem padrão
- **3**: WCAG AA parcial
- **5**: WCAG AAA (7:1, 44×44), modo escuro, mobile-first, microcopy pedagógica

### 8. Gamificação alinhada
- **0**: sem gamificação
- **3**: XP genérico
- **5**: quests por driver Playbook, badges NR-1, ranking entre escolas, certificações

### 9. Engenharia / anti-regressão
- **0**: ad-hoc
- **3**: TS estrito mas com hardcodes
- **5**: zero hardcode, zero `any`, observability, testes, performance medida

### 10. Devolutiva e comunicação
- **0**: sem devolutiva
- **3**: relatório PDF estático
- **5**: devolutiva personalizada por papel + chatbot RAG + alertas em tempo real

### 11. Evidências e rastreabilidade
- **0**: sem evidência
- **3**: upload manual sem workflow
- **5**: workflow de revisão + assinatura digital + log de auditoria

### 12. Integração entre módulos
- **0**: silos
- **3**: integração parcial
- **5**: Driver↔COPSOQ↔FRPRT↔Quest↔Widget↔Recomendação totalmente conectados

### 13. Observabilidade
- **0**: sem logs
- **3**: console.log
- **5**: logger estruturado + métricas P50/P95 + crash reporting + dashboards SRE

### 14. Estratégia comercial premium
- **0**: sem diferenciação
- **3**: planos básicos
- **5**: 4 planos (Free/Starter/Pro/Rede) + entitlement engine + quotas + onboarding por persona + cases

---

## Cálculo do Score Global de Maturidade

```
score_global = (Σ nivel_i × peso_i) / (Σ peso_i × 5) × 100
```

**Pesos sugeridos** (configuráveis por organização):

| Dimensão | Peso |
|---|---|
| 1 Normativa NR-1 | 1.5 |
| 2 PGR | 1.5 |
| 3 FRPRT | 1.5 |
| 4 COPSOQ | 1.3 |
| 5 Multi-tenant | 1.0 |
| 6 Segurança/LGPD | 1.5 |
| 7 UX/Acessibilidade | 1.0 |
| 8 Gamificação | 0.8 |
| 9 Engenharia | 1.0 |
| 10 Devolutiva | 1.0 |
| 11 Evidências | 1.2 |
| 12 Integração | 1.0 |
| 13 Observabilidade | 0.8 |
| 14 Estratégia | 0.7 |

---

## Defensabilidade legal

```
defensabilidade = min(nivel_dim_1, nivel_dim_2, nivel_dim_3, nivel_dim_6, nivel_dim_11)
```

(O **elo mais fraco** entre Normativa, PGR, FRPRT, Segurança e Evidências define a prontidão para auditoria do MTE.)

Se `defensabilidade < 3`, exibir alerta vermelho no `NR1Compliance.tsx` com CTA "Ver lacunas críticas".

---

## Output esperado para cada dimensão (template)

```yaml
dimensao: "1. Aderência normativa NR-1 / GRO"
nivel_atual: 3
nivel_alvo: 5
justificativa: "App cita NR-1 em 4 componentes mas falta cobertura do cap. 1.5.4.4.6 (revisão imediata)"
evidencias:
  - "src/pages/NR1Compliance.tsx:1-50 (header com citação)"
  - "src/lib/nr1-compliance-data.ts (5 motores)"
lacunas:
  - "Sem trigger automático para 6 situações de revisão imediata"
  - "Sem citação por componente"
risco: "Médio — auditor pode questionar ausência de gatilhos automáticos"
prioridade: "P2"
esforco: "8h"
impacto: "Alto — fecha lacuna do item 1.5.4.4.6"
recomendacao: "Implementar Edge Function review-trigger (P2-B)"
```

---

**Versão**: 1.0 · 2026-04-30 · Comitê Interdisciplinar
