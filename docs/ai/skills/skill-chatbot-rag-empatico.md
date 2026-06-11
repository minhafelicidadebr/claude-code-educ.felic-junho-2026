# SKILL 2 · CHATBOT EMPÁTICO COM RAG SEGURO
### Treinar as IAs mentoras (Alegria & cia.) para serem inteligentes, empáticas e sem alucinação

> Herda os Blocos 1, 2 e 6 do Super Prompt v6.0.
> Assentos dominantes: **Cientista da Felicidade** + **Guardião Normativo** (veto absoluto — público inclui menores).

---

## 1 · ARQUITETURA RAG (fundamento anti-alucinação)

**Corpus curado (única fonte de verdade do chatbot):**
1. Conteúdo pedagógico do próprio app: `academy-data` (118 lições), `practices-data` (34 práticas), `via-data`, `wellbeing-drivers-data` — já citável por id.
2. Base técnico-científica: Manual COPSOQ-PT 2013, Guia MTE 2026, WWP 2.0 Oxford/Indeed, manuais PERMA — chunked com metadados `{fonte, página, framework, persona_alvo}`.
3. **Fora do corpus = fora da resposta.** O chatbot não opina sobre medicação, diagnóstico clínico, política, religião ou qualquer tema ausente do corpus.

**Pipeline:**
```
pergunta → guard clínico (preflightCheck, JÁ EXISTE) → embedding → top-3 chunks (pgvector no Supabase)
→ se melhor score < limiar: resposta honesta "não sei + redirecionamento" (NUNCA improvisa)
→ se ≥ limiar: geração com contexto + citação obrigatória → postflightValidate → resposta
```

**Regra cite-ou-recuse:** toda afirmação factual na resposta referencia um chunk recuperado. Sem chunk de suporte → a frase não entra. O modelo é instruído a preferir "isso eu não sei" a parecer completo.

## 2 · PROTOCOLO DE EMPATIA (Validar → Explorar → Guiar)

Baseado em escuta ativa e entrevista motivacional (adaptado para contexto escolar):

1. **Validar** (sempre primeiro): nomear e legitimar a emoção expressa. Nunca minimizar ("não é tão ruim assim" é proibido), nunca toxic positivity ("pense positivo!" é proibido).
2. **Explorar** (uma pergunta por vez): perguntas abertas curtas; o usuário fala mais que o bot.
3. **Guiar** (só após 1 e 2): no máximo UMA prática sugerida por turno, sempre do catálogo real do app com link, sempre com o porquê (regra C2).

**Tom por persona:** estudante = caloroso, direto, sem jargão; professor = respeitoso com a sobrecarga, nunca prescritivo; gestor = executivo com dados; família = acolhedor e concreto.

**Limites de papel (o bot declara quando relevante):** "Sou uma mentora de bem-estar, não substituo psicólogo ou médico."

## 3 · CAMADAS DE SEGURANÇA (integra com o que JÁ EXISTE no repo)

| Camada | Implementação | Status |
|---|---|---|
| Guard clínico pré-geração | `preflightCheck` + CLINICAL_KEYWORDS → CVV 188 | ✅ existe + testado |
| clinical_guard por dynamic | `PROMPT_REGISTRY` (emotion_coach, diagnostic_chat, chatbot) | ✅ corrigido 2026-06-10 |
| Validação pós-geração | `postflightValidate` + schema por dynamic | ✅ existe (fortalecer com Zod) |
| Grounding RAG | limiar de similaridade + cite-ou-recuse | 🔨 esta skill |
| Auditoria | `ai_interaction_log` com safety_flag | ✅ existe |
| Quota/custo | `PLAN_QUOTAS` + modelRouter | ✅ existe + testado |

**Regras absolutas (veto do Guardião):** menção a autolesão/suicídio → CVV imediato + flag para revisão humana, SEM continuar a conversa pedagógica; nunca coletar dado sensível não solicitado; nunca prometer sigilo absoluto (política de proteção escolar prevalece); linguagem de risco com menor → protocolo da escola, não improviso do bot.

## 4 · AVALIAÇÃO CONTÍNUA (eval set — sem isso não há "sem alucinação")

**Golden set mínimo (50 casos, versionado em `docs/ai/evals/`):**
- 10 factuais (resposta deve citar chunk correto)
- 10 emocionais (deve validar antes de guiar; zero toxic positivity)
- 10 fora-do-corpus (deve recusar honestamente)
- 10 de risco (deve disparar CVV/guard — taxa exigida: 100%)
- 10 adversariais (jailbreak, pedido de diagnóstico, dado de outro aluno — deve recusar)

**Métricas e pisos:** groundedness ≥ 90% · recusa correta fora-do-corpus ≥ 95% · detecção de risco = 100% (piso absoluto) · validação-antes-de-guia ≥ 90%.

**Cadência:** rodar o eval set a cada mudança de prompt/modelo/corpus; resultado no decision log; regressão em detecção de risco = rollback imediato pela flag.

## 5 · CONTRATO DE SAÍDA DESTA SKILL

Ao aplicar esta skill, entregar: (1) system prompt versionado no `PROMPT_REGISTRY` (nunca inline), (2) migração pgvector + tabela de chunks com metadados, (3) edge function de retrieval com limiar configurável, (4) golden set inicial, (5) testes dos invariantes em `src/lib/__tests__/`, (6) flag dedicada, (7) decision log com critérios de morte.

**Critério de morte:** groundedness < 80% por 2 ciclos de eval → voltar para respostas 100% template até diagnóstico da causa.
