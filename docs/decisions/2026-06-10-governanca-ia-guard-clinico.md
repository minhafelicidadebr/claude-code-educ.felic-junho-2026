# Decisão · Governança de IA — correção do registry e blindagem do guard clínico

**Data:** 2026-06-10 · **Status:** Implementado · **Origem:** ToT comitê — assento IA + Segurança

## Contexto

A pilha de governança de IA (`policyEngine`, `promptRegistry`, `modelRouter`, `usageContract`)
estava em 0% de cobertura. É o código de maior estaca do app: contém o guard clínico
(detecção de risco suicida → redirect CVV 188) de um produto usado dentro de escolas.

## Bug real encontrado (inconsistência tripla entre módulos)

`PLAN_QUOTAS` (usageContract) vendia `emotion_coach`, `diagnostic_chat` e
`professor_insight` nos planos Pro/Rede — mas esses dynamics **não existiam** no
`PROMPT_REGISTRY`. Consequências:

1. **Receita**: `preflightCheck` retornava "Tipo de dinâmica não reconhecido" para
   features pagas. Cliente Pro/Rede pagava por algo que o gate de governança bloqueava.
2. **Cuidado**: o recommendation engine envia usuários com humor ≤2 para o
   `emotion_coach` — o usuário mais vulnerável recebia um erro técnico.
3. **Segurança**: mesmo se registrado sem `clinical_guard`, uma conversa emocional
   com menção a risco suicida não redirecionaria ao CVV.

## Decisão (ramo Evolutivo do ToT — correção aditiva)

1. Registrados os 3 dynamics ausentes no `PROMPT_REGISTRY`:
   - `emotion_coach` → **clinical_guard** (conversa emocional; fallback inclui CVV 188)
   - `diagnostic_chat` → **clinical_guard** (conversa sobre estado emocional)
   - `professor_insight` → elevated (dados agregados N≥5, não conversa com aluno)
2. 38 novos testes (209 total), 4 módulos no ratchet de cobertura.

### Invariantes congelados

- **[SEGURANÇA]** todo dynamic de conversa emocional (`chatbot`, `emotion_coach`,
  `diagnostic_chat`) tem `clinical_guard` — regressão para 'standard' quebra o CI.
- **[CROSS-MÓDULO]** todo dynamic em `PLAN_QUOTAS.allowedDynamics` existe ativo no
  registry — exatamente o invariante que teria capturado este bug.
- **[COMERCIAL]** monotonicidade de quotas entre planos (upgrade nunca perde
  dynamic nem reduz limite) — mesma regra do billing/entitlementEngine.
- **[CUSTO]** plano free nunca usa modelo premium; throttle a 95%; estimador de
  custo nunca retorna zero para modelo desconhecido (falha fechada).

## Pendência de produto (não resolvida aqui — decisão de pricing)

`emotion_coach` é exclusivo do plano Rede, mas o recommendation engine o sugere para
qualquer usuário com humor ≤2. Hoje free/starter/pro caem no `chatbot` (que tem
clinical_guard, então o guard protege). Avaliar: liberar emotion_coach básico em
todos os planos (argumento de cuidado) vs. manter como diferenciador (argumento
comercial). O teste `ai-usage-contract.test.ts` documenta o estado atual.

## Ramos podados

- **Conservador** (testar sem corrigir): deixar furo clínico conhecido sem correção
  seria indefensável em auditoria.
- **Disruptivo** (Zod schemas por dynamic + telemetria): exige validação de produto
  e credenciais Supabase. Fica para quando o Sprint 3 destravar.
