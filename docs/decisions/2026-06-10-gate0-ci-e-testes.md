# Decisão · Gate 0 — CI + primeiros testes nos contratos normativos

**Data:** 2026-06-10 · **Status:** Implementado · **Origem:** Super Prompt Fable v5.0, Aposta Mínima (Gate 0)

## Contexto
Auditoria v5.0 encontrou: 0 testes, 0 CI, 378 arquivos de fonte, 63 migrations,
18 edge functions. O cálculo NR-1 (`useComplianceScore`) — que sustenta a promessa
de defensabilidade perante o MTE — não tinha nenhuma verificação automatizada.

## Decisão
1. Lógica pura extraída para `src/lib/compliance-score.ts` (comportamento idêntico);
   o hook só busca dados e orquestra React Query.
2. Vitest + 30 testes congelando os contratos: fórmulas dos 5 motores GRO,
   defensabilidade min(M1,M2,M3), tercis COPSOQ (2.33/3.66), inversão de
   recurso (6−mean), N≥5 (LGPD).
3. CI GitHub Actions: typecheck + test + build **bloqueantes**; lint
   **não-bloqueante** (334 erros pré-existentes — ratchet futuro).
4. `useSREObservability` usava tabelas/RPCs ausentes dos tipos gerados →
   alias `sreDb` documentado até regenerar `integrations/supabase/types`.

## Achados registrados (evidência para próximas decisões)
- **Motor 4 (Educar) marca 50/100 sem nenhum dado** — "Trilhas ativas" e
  "IA mentora" valem 100 incondicionalmente. Risco: score de compliance
  inflado em escola vazia. Avaliar correção da fórmula (mudança normativa —
  exige decisão do comitê, não só técnica).
- Tipos do Supabase desatualizados (tabelas `sre_*`, RPCs de uptime/p95).
- 17 vulnerabilidades npm (1 crítica) reportadas no install — triagem pendente.

## Adendo (mesma data) — Fronteira de serviços, flags e segurança
5. **Camada de contratos de serviço** (`src/lib/services/`): RPCs validadas com
   Zod na fronteira, rollout report-only → enforce via flag. Primeiro contrato:
   `get_subscription_summary` (caminho de receita, Fluxo 6). `useSubscription`
   migrado — fim do `(supabase as any).rpc` no billing.
6. **Feature flags tipadas** (`src/lib/flags.ts`): mecanismo de rollback sem
   deploy (regra C7). Flags registradas: `foundation-mode` (trilho único de
   onboarding, ainda desligada) e `service-contracts-enforce`.
7. **Ratchet de cobertura**: gates por arquivo testado no vitest.config —
   aperta, nunca afrouxa. CI passou a rodar `test:coverage`.
8. **Segurança**: `npm audit fix` eliminou 14 vulnerabilidades (jspdf crítica,
   react-router/lodash altas). Resíduo: 3 moderadas (esbuild/vite dev server,
   só afeta desenvolvimento; correção exige vite 8 — adiada como breaking).

## Critério de morte / revisão
Revisar em 2026-09-10: se o CI não estiver verde há 30 dias ou os testes não
tiverem evitado nenhuma regressão, o investimento em testes muda de
"congelar contratos" para "testar fluxos de receita" (Fluxo 6).
