# Decisão · Sprint 1 — Modo Fundação (Fluxo 1)

**Data:** 2026-06-10 · **Status:** Implementado (flag desligada) · **Origem:** v5.0 Aposta Mínima item 3 + ToT

## Contexto
55 páginas no menu afogam o momento-aha. KPI do Fluxo 1 (tempo até a 1ª
recomendação <5min) não era medível por funil dedicado. Base científica:
PDFs fornecidos pelo usuário (Manual COPSOQ-PT 2013, NCOPSII, Guia MTE 2026,
WWP 2.0) + destilações em `docs/rag/`.

## ToT — ramos avaliados
- **Conservador** (só filtrar sidebar): barato, mas não guia nem mede. Podado.
- **Evolutivo** (trilho no Dashboard + filtro de nav + funil): reusa rotas e
  analytics existentes, zero página nova, reversível por flag. **Escolhido.**
- **Disruptivo** (wizard server-driven por tenant): viola R1/R5 no estágio
  atual (complexidade especulativa sem evidência de demanda). Podado;
  reavaliar no Gate 2 com dados do funil.

## Decisão
1. `src/lib/foundation-trail.ts` — lógica pura: trilhas por papel (R4:
   gestor ≠ professor ≠ estudante), resolução de progresso, rotas de navegação.
   Cada passo cita base científica (C2). Sem lock de passos (C3).
2. `useFoundationTrail` — progresso real via `check_ins`/`diagnostic_results`
   (head counts, tabelas tipadas); passos informativos (wwp/nr1) concluem por
   visita (localStorage).
3. `FoundationTrail.tsx` no topo do Dashboard + filtro na Sidebar com
   "Explorar tudo" — ambos atrás da flag `foundation-mode` (rollback C7).
4. Funil `foundation_rail` em funnelDefinitions + eventos
   `foundation_step_clicked`/`foundation_trail_completed` → KPI do Fluxo 1
   passa a ser medível no AdminAnalytics via `activation_events`.
5. 11 testes novos (54 total); `foundation-trail.ts` no ratchet de cobertura.

## Critério de morte / revisão
Ligar a flag em 1 escola piloto. Revisar em 30 dias de dados: se o tempo
mediano até `first_diagnostic` não cair vs. baseline pré-flag, o problema de
ativação não é navegação — investigar copy/valor antes de iterar UI.
Rollback: desligar `foundation-mode` (zero deploy).
