# 18 Sprints Roadmap — Estado-da-Arte (Extended Thinking Edition)

> Estratégia interdisciplinar de produto inspirada em frameworks de unicórnios
> EdTech (Duolingo, Khan Academy, Headspace), com Tree-of-Thoughts aplicado a
> cada sprint: **Hipótese → Sinais → Intervenção → Mensuração**.

## Eixos estratégicos

| Eixo | Sprints | Objetivo |
|------|---------|----------|
| 🧠 AI & Predictive | 1, 4, 7, 10, 13, 16 | Modelos preditivos, agentes, RAG, recomendação |
| 💼 Enterprise & Receita | 2, 5, 8, 11, 14, 17 | Billing, API pública, SSO, white-label |
| 🔥 Engajamento Viral | 3, 6, 9, 12, 15, 18 | Multiplayer, social, UGC, tournaments |

---

## ✅ Sprint 1 — Predictive Risk Engine (IMPLEMENTADO)
**Eixo:** AI · **Status:** Done
- Tabelas: `risk_predictions`, `risk_intervention_log`, `model_performance_metrics`
- RPCs: `predict_user_risk`, `trigger_risk_intervention`
- UI: `RiskPredictionCard` (framing compassivo, CVV 188 em casos críticos)
- Hook: `useRiskPrediction` com observability (logger + metrics)
- Conformidade NR-1: backlog ILI alimentado automaticamente

## 🔜 Sprint 2 — Stripe/Paddle Billing + Self-Serve Upgrade
**Eixo:** Enterprise
- Integração `enable_stripe` ou `enable_paddle` (após `recommend_payment_provider`)
- Edge function `create-checkout` + webhook `stripe-webhook`
- UI: pricing page com checkout inline; portal de gerenciamento
- Tabelas existentes (`subscriptions`, `invoices`) já preparadas

## 🔜 Sprint 3 — Realtime Collaborative Missions
**Eixo:** Engajamento
- Supabase Realtime: canal `mission:{id}` com presença
- Tabela `mission_collaborators` + cursor/avatar live
- UX: ver colegas resolvendo a mesma missão em tempo real

## 🔜 Sprint 4 — RAG sobre Evidências (Best Practices)
**Eixo:** AI
- Embeddings via Lovable AI (gemini-embedding) → `pgvector`
- Edge function `evidence-rag-query` para consultas semânticas
- IA Mentora cita evidências validadas com link ao caso original

## 🔜 Sprint 5 — Public REST API + API Keys
**Eixo:** Enterprise
- Tabela `api_keys` com hash + scopes
- Edge function `api-gateway` com rate limiting por plano
- Docs OpenAPI 3.1 em `/docs/api`

## 🔜 Sprint 6 — Inter-School Tournaments
**Eixo:** Engajamento
- Tabela `tournaments`, `tournament_brackets`, `tournament_results`
- Cron edge function `tournament-scheduler` (semanal)
- Liga Nacional de Bem-Estar com badges legendários

## 🔜 Sprint 7 — Sentiment Analysis em Check-ins
**Eixo:** AI
- Edge function `sentiment-analyze` (Lovable AI gemini-2.5-flash)
- Coluna `check_ins.sentiment_score` + `emotion_primary`
- Alimenta o Predictive Risk Engine (Sprint 1)

## 🔜 Sprint 8 — SSO/SAML para redes públicas
**Eixo:** Enterprise
- Tool `configure_saml_sso` (Okta, Entra ID, Google Workspace)
- Domínio educacional → auto-provisioning de escola

## 🔜 Sprint 9 — User Generated Practices (Vitrine 2.0)
**Eixo:** Engajamento
- Tabela `practice_remixes` (forks de práticas)
- Sistema de moderação assistida por IA
- Likes, comentários, replicação cross-school

## 🔜 Sprint 10 — Autonomous AI Agent (Goal-driven Mentor)
**Eixo:** AI
- Edge function `mentor-agent` com tool calling
- Tools: `schedule_checkin`, `recommend_practice`, `notify_mentor`
- Memória de longo prazo via `alegria_memory` (já existe)

## 🔜 Sprint 11 — White-label & Custom Domains
**Eixo:** Enterprise
- Tabela `tenant_branding` (logo, cores, fontes, domínio)
- CSS variables dinâmicas servidas por edge function
- Suporte a `*.suaescola.com.br`

## 🔜 Sprint 12 — Push Notifications (Web Push + FCM)
**Eixo:** Engajamento
- Service worker já existe → adicionar `push` listener
- Tabela `push_subscriptions`
- Edge function `send-push` com segmentação por risco

## 🔜 Sprint 13 — Personalized Learning Paths (Bandit MAB)
**Eixo:** AI
- Tabela `learning_path_arms` (multi-armed bandit Thompson Sampling)
- Edge function `next-best-content` adapta trilha por usuário

## 🔜 Sprint 14 — Asaas/Stripe Invoicing B2G
**Eixo:** Enterprise
- Geração de NF-e via integração com emissor
- Contratos de licitação (PNCP) com módulo de relatórios anuais

## 🔜 Sprint 15 — Stories & Reels (Conteúdo Efêmero)
**Eixo:** Engajamento
- Tabela `stories` (24h TTL via cron)
- Upload via storage; reactions com XP

## 🔜 Sprint 16 — Bias Audit & Fairness Dashboard
**Eixo:** AI
- Edge function `audit-ai-fairness` (paridade demográfica)
- Dashboard admin: gaps por gênero, raça (auto-declarada), região
- Alertas se desvio > 10%

## 🔜 Sprint 17 — Data Export Portal (LGPD Article 18)
**Eixo:** Enterprise
- UI portal: exportar JSON/CSV completo do usuário
- Cron edge function `cleanup-data-requests` (30d TTL)

## 🔜 Sprint 18 — Achievement NFTs / Verifiable Credentials
**Eixo:** Engajamento
- W3C Verifiable Credentials para certificações de escola
- Compartilháveis em LinkedIn (badges Open Badges 3.0)

---

## Métricas de Unicorn Readiness

| KPI | Meta 12m | Sprint que move |
|-----|----------|-----------------|
| MRR | R$ 500k | 2, 5, 8, 11, 14 |
| DAU/MAU | > 0.40 | 3, 6, 9, 12, 15 |
| AI Safety Flag Rate | < 0.5% | 1, 7, 16 |
| Time-to-Value | < 5min | 4, 10, 13 |
| LGPD Compliance Score | 100% | 16, 17 |
| Net Revenue Retention | > 120% | 5, 8, 11 |
