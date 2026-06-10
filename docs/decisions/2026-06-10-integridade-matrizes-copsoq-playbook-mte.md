# Decisão · Integridade referencial das matrizes COPSOQ × Playbook × MTE/NR-1

**Data:** 2026-06-10 · **Status:** Implementado · **Origem:** Sprint 4 — cobertura de dados estruturais

## Contexto

Três arquivos de dados estruturados (`copsoq-playbook-matrix.ts`, `mte-psychosocial-factors-map.ts`,
`copsoqPlaybookNr1Matrix.ts`) sem cobertura de teste. Estes arquivos são o "tecido conjuntivo"
entre diagnóstico COPSOQ, ação do gestor e PGR NR-1. Uma referência quebrada significa
intervenção recomendada apontando para driver inexistente — erro silencioso na tela do gestor.

## Decisão

Aplicar o padrão de testes de integridade referencial estabelecido em `driver-copsoq-nr1-map.ts`
aos três novos módulos. 47 novos testes (171 total), gates de cobertura adicionados.

### Invariantes de segurança capturados (MTE/NR-1)

1. **requiresTechnicalReview=true em TODOS os fatores** — NR-1 §1.5.1 exige profissional
   habilitado para qualquer conclusão sobre risco psicossocial. Um `false` aqui seria infração.

2. **interpretation='supporting_evidence' em TODOS os fatores** — COPSOQ aponta indícios,
   não faz diagnóstico causal. Usar `'indicator'` implicaria automatismo que a norma não autoriza.

3. **burnout, depressive, stress têm requiresHumanValidation=true na matriz canônica** —
   sinais clínicos não entram em plano de ação automático [Guia MTE 2026 §6.1].

### Descoberta em execução: dois catálogos de drivers conflitantes

Durante os testes foi detectado que `driver-copsoq-nr1-map.ts` (PLAYBOOK_DRIVERS) usa
nomenclatura diferente de `wellbeing-drivers-data.ts` (WELLBEING_DRIVERS):

| Catálogo A (driver-copsoq-nr1-map) | Catálogo B (wellbeing-drivers-data) |
|---|---|
| fair-pay | compensation |
| belonging | inclusion_belonging |
| recognition | appreciation |
| inclusion | inclusion_belonging |
| autonomy | (sem equivalente direto) |
| management | (ausente em A) |
| stress | (ausente em A) |

**Os testes foram escritos apontando para a fonte correta por módulo.** A reconciliação
dos catálogos é rastreada separadamente.

## Verificado na 1ª execução

- `copsoq-playbook-matrix.ts`: 84 células (7×12), pesos consistentes, todos os drivers com
  correlação forte, catálogo de intervenções íntegro — **nenhum gap real encontrado**.
- `mte-psychosocial-factors-map.ts`: 7 fatores, ambas as invariantes de segurança verificadas.
- `copsoqPlaybookNr1Matrix.ts`: todas as 6 categorias FRPRT cobertas, burnout/depressive/stress
  com validação humana, adapter consistente com fonte.
- **Bug real encontrado**: catálogos divergentes — rastreado como tarefa separada.

## Padrão estendido

Dados estruturais com invariantes de segurança jurídica (NR-1, saúde do trabalhador) recebem
testes nomeados com `[INVARIANTE DE SEGURANÇA]` e `[INVARIANTE LEGAL]` — clareza intencional
para que qualquer editor entenda o impacto de mudar o valor.
