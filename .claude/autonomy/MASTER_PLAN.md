# MASTER_PLAN — Plano Master Plus (condensado)

> Fonte original: documento fornecido pelo founder em 2026-07-25,
> "PLANO MASTER PLUS — CLAUDE CODE: MVP Comercial Seguro, Ondas Autônomas Longas
> e Elevação do App para SaaS Premium". Este arquivo é a versão condensada para
> continuidade entre sessões — não reabrir o documento original a cada retomada.

**Baseline decisório do founder**: maturidade ~57/100, estágio E2+, comercialmente V2
(piloto institucional assistido). **Meta imediata**: R0 (promoção segura). **Meta
operacional**: R2 (piloto pago operacional). **Meta subsequente**: R3. **Meta
premium**: R4/R5.

## Objetivos mandatórios (não negociáveis)

1. Promoção comercial segura o quanto antes.
2. Fechar requisitos mínimos de piloto pago institucional.
3. Eliminar bloqueadores de produção SaaS limitada.
4. Preservar funcionalidades já maduras.
5. Zero overclaim científico/regulatório/comercial.
6. Zero dado real em ambiente de teste.
7. Não depender de supervisão contínua do founder pra decisão técnica reversível.
8. Continuar noutra frente quando dependência externa bloquear parte da onda.
9. Economia de tokens: auditoria incremental, não repetitiva.
10. Premium = confiança + clareza + tempo até primeiro valor, não acúmulo de telas.

## Modelo comercial-arquitetural (3 camadas)

- **Núcleo compartilhado**: identidade/auth, tenants, papéis, assinatura/entitlements,
  analytics, governança de IA, logs/auditoria, onboarding, suporte/admin.
- **Oferta A — Educação Positiva Institucional** (produto principal do 1º piloto pago):
  jornadas, gamificação coletiva ética, diagnósticos delimitados, missões, dashboards
  institucionais, relatórios, formação de gestores.
- **Oferta B — Apoio à Gestão de Fatores Psicossociais**: enquanto gates
  metodológicos/jurídicos/operacionais não fecharem, vender como **serviço assistido
  habilitado por software**, nunca como automação de conformidade. Pode: organizar
  campanhas, coletar estruturado, agregar com k-anon, priorizar, registrar evidência,
  acompanhar. NUNCA pode afirmar: garante conformidade NR-1, substitui profissional
  habilitado, produz diagnóstico clínico, laudo automático suficiente, elimina risco
  fiscal/multas.

## Protocolo de autonomia (resumo operacional)

**Permitido sem pedir confirmação**: criar branch, editar código/docs, criar testes,
migrations forward-only, feature flags seguras, refactor cirúrgico da própria onda,
scripts de bootstrap/validação, mocks/adapters pra dependência externa, commits
pequenos coerentes, atualizar continuidade, pular pra outra tarefa se uma bloquear.

**Proibido sem autorização explícita**: push/merge em `main`, deploy produção,
migration em produção, alterar/expor secret, seed contra produção, exclusão
destrutiva, cobrança real, credencial de pagamento real, claim jurídico não
aprovado, troca definitiva de provedor, e-mail/notificação a usuário real.

**Pausar só a superfície bloqueada** (não a onda inteira) quando: falta credencial
externa; precisa criar projeto Supabase/GitHub environment/conta em provedor; risco
de migration destrutiva; achado de vazamento cross-tenant sem correção segura óbvia;
decisão contratual/jurídica/preço/claim do founder; sinal de workspace errado.

## Releases

- **R0 — Promoção segura**: landing, campanhas, leads, demo, lista de espera,
  proposta de piloto, venda consultiva. NÃO: contratação automática, cobrança
  recorrente, dado real irrestrito, claim de conformidade automática.
- **R1 — Demo/staging confiáveis**: dado sintético, QA/E2E com escrita, demo
  institucional reproduzível.
- **R2 — Piloto pago operacional**: contrato de piloto, implantação assistida,
  tenant real controlado, faturamento manual/assistido, suporte próximo.
- **R3 — SaaS produção limitada**: onboarding semi-automatizado, cobrança recorrente
  sandbox+produção controlada, entitlements server-side, renovação/cancelamento/
  reconciliação, múltiplos tenants em volume limitado.
- **R4 — SaaS premium self-service**: tudo automatizado, observabilidade formal,
  escala com qualidade.

## As 9 ondas (Onda 0 deste plano ≠ "Ondas" do histórico de commits do repo)

| # | Nome | Release-alvo | Núcleo |
|---|---|---|---|
| 0 | Espinha de execução e continuidade | — | branch, `.claude/autonomy/`, baseline, matriz de blockers |
| 1 | MVP comercial defensável | R0 | Claim Registry, modos demo/pilot/production, CTAs seguros, 2 pacotes comercializáveis |
| 2 | Staging real, dados sintéticos | R1 | env config tipada, `assert-non-production`, seed sintético idempotente ("Colégio Aurora"), workflow staging |
| 3 | Isolamento multi-tenant, RLS real, LGPD | pré-R2 | testes de autorização reais, correção de RPCs (`get_subscription_summary`, `check_feature_access`, etc.), purchase_intents seguro, LGPD operacional mínima |
| 4 | Onboarding institucional, 1º valor | R2 | jornada canônica, SetupEscola real (CSV dry-run/idempotente), Launchpad, modo piloto |
| 5 | Billing, entitlements, ciclo de vida | R3 | modo `assisted_contract` vs `self_service_subscription`, catálogo único server-side, seat provisioning, state machine de assinatura, ledger de eventos, entitlements server-side, quotas |
| 6 | Confiabilidade, observabilidade, release eng. | pré-R4 | logs correlacionáveis, health/readiness, alertas, backup/restore, CI orientado a risco, performance budgets |
| 7 | Experiência premium (Evidence-to-Action) | R4 | Mission Control, IA governada, personalização com governança, gamificação ética, design system/a11y, relatório de impacto defensável |
| 8 | Lançamento controlado | — | cohort fundadora, métricas de MVP, gate de GA |

## Caminho crítico (não esperar a Onda 7 pra promover)

Onda 1 (verdade comercial) → Onda 2 (staging/demo) → Onda 3 (tenant/RLS/LGPD) →
Onda 4 (onboarding/1º valor) → **R2 começa** → Onda 5 (billing/entitlements) →
Onda 6 (operação) → **R3** → Onda 7 (premium) → Onda 8 (cohort/escala).

**Checkout self-service só liga depois que Onda 5 provar**: billing recorrente real,
webhook idempotente, catálogo único, seats corretos, entitlements server-side,
cancelamento, reconciliação, E2E sandbox, observabilidade.

## Backlog priorizado (ordem de execução, 40 itens — ver documento original §17
para a lista completa linha a linha se necessário; os itens já concluídos por onda
ficam registrados em STATE.md, não repetidos aqui)

## Formato de decisão material (ToT enxuto)

Só para decisões estruturais. 3 caminhos possíveis — A (correção mínima reversível),
B (fundação reutilizável), C (contorno comercial seguro) — pontuados 1-5 em
segurança/isolamento (25%), tempo até valor (20%), reversibilidade (15%), coerência
arquitetural (15%), testabilidade (10%), custo de manutenção (10%), tokens (5%).
Registrar 1 linha em DECISIONS.md: `DEC-XXX — Escolha: [caminho]. Motivo: [...].
Alternativa descartada: [motivo].` Não reabrir sem evidência nova.

## Formato de relatório de onda (ao fechar cada onda)

```text
ONDA: [número e nome]
OBJETIVO: [uma frase]
ENTREGAS: [máximo 8 bullets]
ARQUIVOS-CHAVE: [máximo 12]
TESTES: [comandos e resultados]
GATE: PASS | PASS COM RESSALVAS | BLOCKED_EXTERNAL | FAIL
RISCOS RESTANTES: [máximo 5]
AÇÕES EXTERNAS: [somente as necessárias]
PRÓXIMA ONDA: [nome]
```
