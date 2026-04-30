
# Plano · Uplift Pedagógico 90% — Bem-Estar no Trabalho × WWP Gamified Learning OS

Objetivo: elevar a **experiência pedagógica** (interatividade, chatbot, design instrucional gráfico, narrativa científica) em 90% sobre o estado atual do módulo **Corporativo › Bem-Estar no Trabalho › Gestão Psicossocial**, aplicando o JSON `WWP_Gamified_Learning_OS v1.1.0` como blueprint e o **Work-Wellbeing-Playbook 2.0** como RAG canônico. Entrega que um comitê pós-doc de ciência da aprendizagem, EdTech unicórnio e IA generativa avalie como **estado da arte**.

---

## 1 · Princípios pedagógicos (não negociáveis)

Aplicados em todas as superfícies novas:

- **Multimodal Learning** (Mayer): texto + imagem + vídeo + interação reduzem carga cognitiva
- **Spaced Repetition + Retrieval Practice** (SM-2 já existe — reusar)
- **Worked Examples → Fading** (mostra → guia → solta)
- **Productive Failure** (cenários permitem errar com debrief)
- **Dual Coding** (cada conceito em verbo + ícone + cor)
- **Elaborative Interrogation** (botão "Entenda o porquê" em cada afirmação)
- **Self-Explanation Prompts** (após cada quiz/cena: "explique em 1 frase o que aprendeu")
- **Anti-toxicity gamification** (sem ranking individual público — JSON gate G4)
- **WCAG AAA**: contraste 7:1, alvos 44×44, reduced motion, foco visível

---

## 2 · Super Prompt v4.0 (artefato pedagógico)

Criar `docs/ai/super-prompt-wwp-gamified-learning-os-v4.md` — comitê pós-doc + Tree-of-Thoughts + Constitutional AI + RAG-grounded. Especifica:

- Persona AlegrIA por driver (12 vozes coerentes com tagline do driver)
- Estrutura de resposta: claim → evidência (URL completa) → mecanismo → ação → "Entenda o porquê"
- Bloqueio anti-alucinação: nenhuma URL fora do `content-registry`
- Safety: redirect CVV 188 em sinais clínicos · não diagnostica indivíduos · N≥5 LGPD
- Microcopy não-clínica voltada à intervenção organizacional

## 3 · Camada de dados WWP (`src/lib/wwp/`)

Espelha exatamente o JSON em código (catálogo curatorial estável):

```text
src/lib/wwp/
├── manifest.ts                # versão + índice
├── drivers.ts                 # 12 drivers canônicos (slug, name, tagline, color)
├── content-registry.ts        # SRC-PLAYBOOK, TED-001..003, YT-WWP-001 + link_check
├── evidence-catalog.ts        # evidências por driver com URLs verificadas
├── chatbots.ts                # 12 personas + AlegrIA central
├── driver-worlds.ts           # 12 ambientes imersivos (cenário visual + microcosmo)
├── learning-dynamics.ts       # D1-D6 + X1-X3 (9 dinâmicas)
├── gamification-economy.ts    # IFT, badges, streaks, anti-toxicity
├── pdf-specs.ts               # technical (≥3pg) + poetry (≥2pg)
├── microcopy-ptbr.ts          # CTAs, a11y, motivation toasts
└── link-verification.ts       # G1-G5 gates
```

## 4 · Migrations (progresso vai pro Supabase)

```sql
wwp_ift_wallet            (user_id, ift_balance, last_updated)
wwp_ift_transactions      (user_id, action_id, ift_delta, driver_slug, ts)
wwp_dynamic_progress      (user_id, driver_slug, dynamic_id, status, score, completed_at)
wwp_badges_earned         (user_id, badge_id, earned_at)
wwp_action_log            (user_id, driver_slug, action_text, evidence_url, ts)
wwp_streaks               (user_id, current, longest, grace_left, last_action_date)
wwp_chatbot_sessions      (user_id, driver_slug | 'global', messages jsonb, ts)
wwp_pdf_history           (user_id, driver_slug, pdf_type, payload jsonb, ts)
wwp_explain_why_views     (user_id, concept_id, viewed_at)   -- analytics pedagógicas
```

Todas com RLS por `user_id`. RPC `award_ift(user_id, action_id, driver_slug)` aplica `caps_per_day` do JSON.

## 5 · Componentes pedagógicos (uplift 90%)

Em `src/components/wwp/`:

| Componente | Inovação pedagógica |
|---|---|
| **DriverWorldShell** | Hero cinematográfico com gradient temático do driver, parallax leve, gauge de maestria, narrativa de boas-vindas em 3 atos |
| **AlegrIAAvatar** | Avatar **hiperrealista** gerado via `google/gemini-3-pro-image-preview` (1 global + 12 por driver, multiétnica brasileira). Idle: respiração Lottie. Streaming: pulse no halo. Pensando: shimmer suave |
| **AlegrIAChatPanel** | Streaming SSE token-a-token · sugestões dinâmicas por contexto · cada parágrafo da IA tem chip "📎 Fonte" abrindo `ExplainWhyModal` · histórico persistido |
| **ExplainWhyModal** | Mecanismo (neurociência/psico organizacional) + 2-3 evidências com URL completa + autor + ano + tipo de estudo + CTA "abrir fonte" — aprende-se o **porquê**, não só o **quê** |
| **VideoLab** (D3) | Embed TED + pop-out modal 16:9 · pré-pergunta de ativação · pausa-prompt aos 50% · quiz pós-vídeo · ActionLog real-world · +10 IFT ao fechar com prática |
| **QuizEngineAdaptive** (D1) | 3 níveis (básico/aplicado/avançado) · feedback instantâneo com mecanismo · self-explanation prompt obrigatório · burst particles em acerto |
| **FlashcardDeck** (D2) | SM-2 · flip 3D · focus mode (oculta UI lateral) · "lembro / parcial / esqueci" granular |
| **EvidenceExplorer** (D4) | Filtros (tipo, ano, OA) · badges OPEN/PAYWALL/PENDING · gate por `link_check` · preview-card hover com abstract |
| **PDFWizard** (D5+D6) | 6 etapas guiadas com preview live · technical PDF (3+pg, jsPDF, template IFT) e poetry PDF (2+pg) |
| **ScenarioLab** (X1) | Branching nodes SVG · debrief guiado por consequência · evidência por escolha · permite errar e revisitar |
| **InterventionBuilder** (X2) | Canvas drag-drop de blocos (problema → causa → ação → métrica) · checks de dependência/trade-off em tempo real |
| **DebateArena** (X3) | Argument mapping claim-evidence-counter · rubrica de qualidade · contraposição da AlegrIA |
| **IFTWallet** | Saldo + ring de progresso + nível + histórico filtrado por driver |
| **AchievementBurst** | Confetti + badge toast + chime opcional + haptic mobile (toggleável) |
| **ProgressMap** | Mapa horizontal dos 12 drivers com estágios (Explorar → Praticar → Aplicar → Multiplicar) |
| **NarrativeRibbon** | Faixa narrativa em 3 atos por driver: "Por que importa" → "Como funciona" → "O que fazer segunda-feira" |

**Padrão visual** (todos): Framer Motion `y:20→0`, hover `y:-4`, dark/light tokens semânticos, glassmorphism sutil em hero, `motion-safe:`, alvos 44×44, foco visível 2px.

## 6 · Rotas

```text
/bem-estar-trabalho                       → WWPHub (refatora atual)
/bem-estar-trabalho/driver/:slug          → DriverWorld imersivo
/bem-estar-trabalho/biblioteca            → EvidenceLibrary global
/bem-estar-trabalho/planos                → PDFWizard
/bem-estar-trabalho/perfil                → Wallet IFT + Badges + Streaks
/bem-estar-trabalho/alegria               → AlegrIA Central
```

## 7 · AlegrIA com Avatar Hiperrealista + Edge Function

- **Geração de assets**: 13 PNGs 512×512 via `google/gemini-3-pro-image-preview` (script `lovable_ai`), salvos em `src/assets/wwp/avatars/`
- **Edge function** `supabase/functions/wwp-chatbot/index.ts`:
  - System prompt = Super Prompt v4.0 + RAG do driver_slug
  - Streaming SSE token-a-token (pattern do `psychosocial-chat`)
  - `driver_slug` filtra namespace de RAG
  - Citação automática com URL completa
  - Anti-clinical safety + redirect CVV 188
  - 45s timeout + fallback cacheado
  - 429/402 tratados com toast amigável
- Frontend usa hook `useAlegrIAChat` com persistência em `wwp_chatbot_sessions`

## 8 · Integração com Gestão Psicossocial / NR-1 (resolve dor declarada)

- O `PsychosocialDashboard` ganha aba **"Hub Pedagógico Bem-Estar"** mostrando os 12 drivers + score COPSOQ por subescala correlata + CTA "abrir DriverWorld"
- Empty state da Gestão Psicossocial recomenda o driver de maior risco (usando `driver-copsoq-nr1-map.ts` já existente)
- Cada widget de motor GRO (NR-1) tem botão "aprender com AlegrIA" abrindo o chatbot temático correto

## 9 · Gamificação anti-tóxica

Earning rules exatamente do JSON com caps respeitados via SQL. Badges: Fundação · Pensamento Sistêmico · Implementador · Cultura Viva · Curador. Streaks opt-in com 2 grace days/mês. Zero leaderboard individual público (gate G4).

## 10 · QA Gates G1-G5

- **G1** Sem referência inventada (validador join evidências × content-registry)
- **G2** CTA bloqueado se `link_check ≠ VERIFIED` (badge "Verificando…")
- **G3** A11y baseline (teclado, foco, ARIA modal, reduced motion)
- **G4** LGPD/anti-toxicity
- **G5** Completude — cada driver com D1..D6 + X1..X3

## 11 · Detalhes técnicos (para devs)

```text
src/
├── lib/wwp/                           (~12 catálogos)
├── components/wwp/                    (~17 componentes)
├── pages/wwp/
│   ├── WWPHub.tsx
│   ├── DriverWorld.tsx
│   ├── EvidenceLibrary.tsx
│   ├── PDFPlans.tsx
│   ├── WWPProfile.tsx
│   └── AlegrIACentral.tsx
├── hooks/
│   ├── useIFTWallet.ts
│   ├── useWWPProgress.ts
│   ├── useAlegrIAChat.ts             (streaming SSE)
│   └── useLinkVerification.ts
├── assets/wwp/avatars/                (13 PNGs)
└── docs/ai/super-prompt-wwp-gamified-learning-os-v4.md

supabase/
├── migrations/<ts>_wwp_gamified_os.sql
└── functions/wwp-chatbot/index.ts
```

**Reuso**: `useSM2Reviews`, `EvidenceUpload`, `pdf-report-generator.ts`, `modelRouter`, `policyEngine`, `entitlementEngine`, `useAIGovernance` (já existe — `dynamicType: 'chatbot'`).

**Anti-regressão**: tudo novo em `src/lib/wwp/` e `src/components/wwp/`. `BemEstarTrabalho.tsx` atual vira `WWPHub.tsx` mantendo `WELLBEING_DRIVERS` legado como fallback de compat.

## 12 · Faseamento

| Fase | Escopo |
|---|---|
| **F0** | Super Prompt v4.0 + camada `src/lib/wwp/*` + migrations + tipos |
| **F1** | DriverWorld + dinâmicas D1-D6 + IFTWallet + AchievementBurst + ExplainWhyModal + NarrativeRibbon |
| **F2** | AlegrIA hiperrealista (13 avatares) + edge `wwp-chatbot` + integração com Gestão Psicossocial |
| **F3** | X1 ScenarioLab + X2 InterventionBuilder + X3 DebateArena |
| **F4** | PDFWizard (technical+poetry) + EvidenceLibrary + ProgressMap |
| **F5** | QA gates G1-G5 + a11y final + analytics pedagógicas |

## 13 · Critérios de aceite

- [ ] 12 drivers navegáveis com 9 dinâmicas cada
- [ ] AlegrIA responde com citações verificadas (zero invenção)
- [ ] Avatar hiperrealista renderizado em todos os chatbots
- [ ] IFT creditado via RPC com caps respeitados
- [ ] PDFs (técnico ≥3pg, poético ≥2pg) com template IFT
- [ ] "Entenda o porquê" disponível em cada afirmação científica
- [ ] Empty state Gestão Psicossocial linka para driver de maior risco
- [ ] WCAG AAA: contraste 7:1, foco visível, teclado, reduced motion, alvos 44×44
- [ ] Modo claro **e** escuro sem regressão em 375/768/1145/1440
- [ ] Zero `Math.random()` em dados, zero mock em produção
- [ ] CTAs com `link_check ≠ VERIFIED` mostram badge "Verificando…"
