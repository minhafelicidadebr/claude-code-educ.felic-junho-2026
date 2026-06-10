# Decisão · Sprint 2 — Receita testável (Fluxo 6)

**Data:** 2026-06-10 · **Status:** Implementado · **Origem:** v5.0 Aposta 0→1 + ToT

## Contexto
`src/lib/billing/` (entitlementEngine, quotaPolicy) estava em 0% de cobertura —
é o código que decide quem paga o quê. O checkout (`Contratar.tsx` →
`mp-create-preference`) consumia a edge function sem validação de contrato.
Nenhuma tela renderizava o funil trial→pago.

## Decisão
1. **32 testes de billing**, incluindo dois testes de INVARIANTE:
   - *Monotonicidade de entitlements*: upgrade nunca perde feature nem reduz
     limite (protege o contrato comercial contra regressão de catálogo).
   - *Monotonicidade de quotas*: free ≤ starter ≤ pro ≤ rede (-1 = infinito).
   Resultado da 1ª execução: catálogo atual SEM violações (verificado).
2. **Contrato `MpCreatePreferenceResponseSchema`** aplicado no checkout
   (report-only → enforce via flag, mesmo rollout dos demais contratos).
3. **`FunnelCard` genérico** (components/admin): renderiza qualquer funil de
   `funnelDefinitions.ts` com conversão por usuário distinto (anti-Goodhart —
   contagem de linhas inflaria etapas repetíveis). Plugado no AdminAnalytics
   para `foundation_rail` (KPI Sprint 1) e `premium_conversion` (trial→pago).

## ToT — ramos podados
- Painel one-off no AdminBilling: redundante com FunnelCard genérico no
  AdminAnalytics; cortado (altitude certa é o componente reutilizável).
- Testar a edge function mp-webhook em si (Deno): exigiria harness separado;
  adiado — o contrato no front cobre o risco de shape, e o webhook é
  servidor→servidor (validar na revisão do backend de billing).

## Critério de morte / revisão
Se na primeira escola pagante real o funil premium_conversion divergir do
extrato do Mercado Pago (eventos faltando), instrumentação de conversão tem
gap — auditar disparo de SUBSCRIPTION_CREATED no retorno do checkout.

## Pendências conhecidas (honestidade R5)
- `activation_events` consultado via `(supabase as any)` no FunnelCard e
  useProductAnalytics — tabela fora dos tipos gerados; resolver na
  regeneração de tipos (Sprint 3).
- Gate "caminho dinheiro-entra-feature-libera 100% testado": entitlements e
  quotas cobertos; falta o elo `mp-webhook → activate_subscription_from_mp`
  (backend) — entra no Sprint 3 com a regeneração de tipos.
