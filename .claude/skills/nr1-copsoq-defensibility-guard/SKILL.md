---
name: nr1-copsoq-defensibility-guard
description: >
  Proteger a defensabilidade técnica e jurídica de NR-1 / COPSOQ II / LGPD neste produto.
  Separa dado real vs demo vs mock vs proxy vs hardcoded vs aspiracional; impede claims fortes
  sem evidência auditável; preserva k-anonimato (N<5) e minimização LGPD. Use ao mexer em
  diagnósticos, devolutivas, dashboards agregados, PDFs, landing/copy com números, prompts de IA
  clínica, ou qualquer texto que afirme conformidade, resultados ou métricas.
---

# NR-1 / COPSOQ II Defensibility Guard

Este produto faz gestão de riscos psicossociais (NR-1, GRO/PGR) com instrumento COPSOQ II.
O risco central do portfólio é **claim forte sem lastro** — número/percentual/conformidade
afirmado que não sobrevive a uma auditoria do MTE, de um DPO ou de um perito. Esta skill existe
para tornar cada afirmação **rastreável ou removida**.

## A regra de ouro: rotular a proveniência de todo dado exibido

Antes de exibir/afirmar qualquer número, resultado ou status, classifique:

| Rótulo | Significado | Pode virar claim público? |
|--------|-------------|---------------------------|
| **real** | vem de resposta de usuário / cálculo sobre dado coletado, auditável no banco | Sim, com fonte |
| **demo** | dado de demonstração/onboarding, visível como exemplo | Só rotulado como exemplo |
| **mock** | fixture de teste/dev (`@faker-js/faker`, `msw`) | **Nunca** em prod/landing |
| **proxy** | estimativa/derivação indireta (não é medição direta) | Só com ressalva explícita |
| **hardcoded** | valor cravado no código/copy | **Nunca** como resultado real |
| **aspiracional** | meta/roadmap, ainda não existe | Só no futuro do verbo |

Se você não consegue rotular, o dado **não pode** ser apresentado como resultado.

## Regras COPSOQ / NR-1 que não se negociam

- **k-anonimato N<5:** nunca exibir resultado agregado com menos de 5 respondentes. Vale para
  dashboards, devolutivas por setor/turma, PDFs e exports. É regra LGPD + ética, já presente nos
  prompts (`N < 5`). Ao criar nova agregação, o filtro N≥5 é obrigatório e testável.
- **Sem parecer jurídico.** O produto educa e organiza; não emite parecer legal, não cita multa/prazo
  como certeza. Copy que promete "conformidade garantida" é indefensável — trocar por "apoia a
  construção do PGR conforme NR-1".
- **Sem diagnóstico clínico individual.** COPSOQ mede dimensões de risco, não transtorno. Nunca rotular
  indivíduo ("você tem burnout"). Nível organizacional/dimensional, sempre.
- **Anti-alucinação em IA:** toda afirmação técnica precisa de fonte (`[COPSOQ-PT §X]`, `[NR-1 §X]`,
  `[Dados-Usuário]`). Não inventar percentuais, médias, prazos, artigos de lei. (Ver `docs/ai/` e
  `supabase/functions/psychosocial-chat`.)
- **Minimização LGPD:** só coletar/exibir o necessário; dado sensível de saúde mental exige base legal
  e finalidade. Export/eliminação existem (`supabase/functions/lgpd-export-data`) — não regredir isso.

## Onde os claims costumam vazar (checar sempre)

- Landing/marketing (`src/pages/Landing*.tsx`) — números de países, corpus, "cientificamente validado",
  "X% de melhora". Cada um precisa de lastro rotulado ou vira ressalva.
- Devolutivas/PDF (`DevolutivasIA`, `diagnostic-pdf-master-prompt.md`).
- Dashboards agregados (`Dashboard*`, `MapaTerritorial`, admin analytics).
- Selos/credenciais (`issue-credential`, `verify-credential`) — o que o selo atesta deve ser verdade verificável.

## Saída

Para cada claim/dado revisado: **texto exato · proveniência classificada · defensável? (sim/não/ressalva)
· correção (remover / rotular / adicionar fonte / aplicar N≥5)**. Separe explicitamente
**implementado vs documentado vs mockado vs hardcoded vs aspiracional** no relatório final.
