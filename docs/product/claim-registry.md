# Claim Registry

Fonte única da verdade sobre claims comerciais/jurídicos/científicos permitidos em
copy pública (landing, pricing, contratação, NR-1, COPSOQ, IA). Criado na Onda 1
(Frente A) do Plano Master Plus — ver `.claude/autonomy/MASTER_PLAN.md`.

## Onde vive

- **Dados**: `src/lib/claims/claimRegistry.ts` — array tipado `CLAIM_REGISTRY`.
- **Testes**: `src/lib/claims/claimRegistry.test.ts` — integridade do registro.
- **Gate**: `scripts/check-claims.ts` (`bun run check-claims`) — varre `src/` por
  qualquer `forbidden_variant` de um claim `status: 'forbidden'`. Falha o comando
  (e deve falhar o CI, ver nota abaixo) se encontrar.

## Relação com `testimonials-provenance.md`

`docs/product/testimonials-provenance.md` (Onda 20 do histórico do repo) já
resolve proveniência de **testemunhos nominais específicos** (quem disse, onde,
autorização). O Claim Registry cobre um escopo mais amplo — qualquer afirmação de
conformidade, capacidade técnica ou resultado — e **não duplica** aquele arquivo;
testemunhos continuam vivendo só lá.

## Os 4 status possíveis

| Status | Significado | Vira gate bloqueante? |
|---|---|---|
| `verified` | Já correto em produção — registrado como referência para não regredir. | Não |
| `conditional` | Precisa de citação/nomenclatura consistente, mas o claim de fundo é defensável. | Não |
| `demo_only` | Só pode aparecer rotulado como exemplo/demonstração. | Não (ver Frente B) |
| `forbidden` | Claim indefensável — `forbidden_variants` popula o scanner. | **Sim** |

## Substituições obrigatórias aplicadas nesta onda (17 padrões, 8 entradas forbidden)

| Encontrado | Onde | Trocado por |
|---|---|---|
| "conformidade NR-1 automática" | `PricingSection.tsx` (hero) | "apoio estruturado à gestão NR-1" |
| "É blindagem jurídica..." | `PricingSection.tsx` | "Gestão de risco... trilha auditável, não blindagem jurídica" |
| "pronto para fiscal" / "...fiscalização" | `PricingSection.tsx`, `Nr1OxfordSection.tsx` | "trilha auditável para apoiar a fiscalização" |
| "Evite multas...", "NR-1 sem riscos" | `Contratar.tsx` | "Gestão NR-1 defensável... apoio estruturado" |
| "Conformidade NR-1 / GRO / PGR completa" | `pricing-data.ts` | "Apoio estruturado à gestão NR-1 (GRO/PGR)" |
| **"COPSOQ III"** (5 ocorrências) + citação "COPSOQ III (NRCWE Dinamarca)" | `Nr1OxfordSection.tsx` | "COPSOQ II" — **correção factual**, não só de tom: `src/lib/copsoq-data.ts` autodocumenta o item bank implementado como COPSOQ II (Rodrigues 2020; Burr et al. 2019). O `surveyId` interno `copsoq-iii` é um identificador legado que não indica versão III do instrumento. |

## Achado factual — `copsoq-iii` como identificador interno

O código usa a string `'copsoq-iii'` como `surveyId` em vários lugares
(`copsoq-data.ts`, `diagnostic-access.ts`, `Diagnosticos.tsx`, etc.) — mas o
conteúdo do item bank é COPSOQ II. Isso não foi renomeado nesta onda (escopo:
copy pública, não refactor de schema interno) — só a copy visível ao usuário foi
corrigida para citar o instrumento certo. Se o identificador interno for
renomeado no futuro, é uma mudança de escopo maior (toca `diagnostic-access.ts`,
gamificação, dashboards) e deve ser uma decisão própria, não um efeito colateral
deste registry.

## Nomenclatura canônica de instrumento

`src/lib/instruments/copsoq-registry.ts` já define os labels oficiais (`COPSOQ II
— Versão Curta/Média/Longa`). Toda copy nova que cite o instrumento deve usar essa
nomenclatura + citação (Silva et al., 2011), nunca "COPSOQ II validado" solto sem
fonte. **A Versão Longa (119 itens) está `available: false`** — nunca comercializar
como disponível até esse campo mudar.

## Como adicionar um claim novo

1. Antes de escrever a copy, adicione a entrada em `CLAIM_REGISTRY` com `status`
   apropriado.
2. Se `forbidden`, rode `bun run check-claims` — deve falhar, provando que o
   scanner pegaria a regressão se alguém reintroduzisse o texto.
3. Escreva a copy usando `approved_copy` como base.
4. Rode `bun run check-claims` de novo — deve passar.

## Limitação conhecida do scanner

`check-claims.ts` é um scanner de substring, não NLP. Ele ignora linhas de
comentário (`//`, `/* */`, `{/* */}`) e não conta como violação um match
imediatamente precedido por "não"/"nunca" (até 15 caracteres antes) — necessário
para não barrar disclaimers aprovados como "não garante conformidade automática".
Se um caso novo escapar dessa heurística, ajuste `scripts/check-claims.ts`, não
amplie a lista de exceções do registry.
