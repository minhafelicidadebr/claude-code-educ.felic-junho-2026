
# Recepção Magistral · "Felicidade no Trabalho" (antes "WWP")

Transformar a página `/bem-estar-trabalho` em uma **recepção visual de nível museu**, com neuromarketing aplicado, hero cinematográfico, avatares hiperrealistas, slide premium 1920×1080 acessível por CTA, cards 3D dos drivers e um **Maestro AlegrIA** — chatbot orquestrador com RAG completo do Playbook + NR-1 + ecossistema.

---

## 1 · Renomeações estratégicas (linguagem empática, fim do jargão)

| Antes (técnico) | Depois (empático/pedagógico) |
|---|---|
| "Learning OS · WWP 2.0" (aba) | **"Universo do Bem-Estar"** |
| "12 Drivers (legado)" | **"12 Caminhos da Felicidade"** |
| "Dinâmicas" | **"Jornadas de Aprender"** |
| "Economia IFT" | **"Carteira de Conquistas"** |
| "Mapa de Domínio" | **"Mapa do Florescer"** |
| "WWP Driver" badge | **"Caminho · Oxford & Indeed"** |
| "WWP Gamified Learning OS" | **"Florescer no Trabalho · método baseado em ciência"** |

A sigla **WWP some da UI** — fica apenas em metadados/atribuições científicas no rodapé do slide e na seção "Por que isto?" (citação acadêmica).

---

## 2 · Hero cinematográfico (recepção magistral)

Substitui o `HeroSection` atual por uma composição em 3 camadas com neuromarketing:

```text
┌──────────────────────────────────────────────────────────────────┐
│  [aurora gradient teal→violet, partículas suaves animadas]      │
│                                                                  │
│  ▸ EYEBROW (autoridade): Oxford Wellbeing Research × Indeed     │
│    25M+ trabalhadores · 15 países · evidência peer-reviewed     │
│                                                                  │
│  ▸ H1 GRANDE (38–48px): Florescer no Trabalho                    │
│  ▸ Subtítulo: 12 caminhos que transformam pessoas e organizações│
│                                                                  │
│  ▸ Quote rotativa (loop fade): "Pequenos passos, grandes        │
│    sistemas." — com selo "manifesto"                            │
│                                                                  │
│  ▸ CTAs (3 botões premium):                                     │
│    [▶ Conhecer o Método]  [✦ Falar com o Maestro]               │
│    [📊 Carteira: 1.240 IFT · Nível 4]                            │
│                                                                  │
│  Lado direito: Trio de avatares hiperrealistas (Maestro centro, │
│  AlegrIA + 2 mentores satélite) com pulso, parallax suave e     │
│  hover-zoom revelando role + driver-foco.                       │
└──────────────────────────────────────────────────────────────────┘
```

**Neuromarketing aplicado:**
- *Autoridade* (Oxford+Indeed, números) → eyebrow no topo
- *Prova social* (25M+ trabalhadores) → métrica visível
- *Reciprocidade* (carteira IFT visível) → CTA direita
- *Escassez/movimento* (quote rotativo, partículas) → atenção dirigida
- *Storytelling* (manifesto "Pequenos passos…") → memória episódica
- *Ancoragem visual* (trio de avatares) → personificação confiável

**Efeitos visuais master:**
- Aurora gradient animado (CSS `@keyframes auroraDrift`, 18s loop)
- Camada de partículas (`framer-motion` 12 dots flutuando, `mix-blend-screen`)
- Parallax de 3 níveis no scroll (background, conteúdo, avatares)
- Avatares com `motion.div` hover scale 1.06 + glow ring pulsante
- Respeita `prefers-reduced-motion` (degrada para fade simples)

---

## 3 · Avatar Maestro hiperrealista + 2 satélites

Gerar via `gemini-3-pro-image-preview` (já documentado no skill `ai-image-generation`):

| Asset | Prompt resumido | Path |
|---|---|---|
| `maestro-avatar.jpg` (1024²) | Mentor brasileiro hiperrealista 35-40 anos, traje formal moderno azul-petróleo, traços inclusivos, fundo neutro, iluminação Rembrandt cinematográfica, lente 85mm f/1.4 | `src/assets/maestro-avatar.jpg` |
| `mentor-satelite-1.jpg` | Mulher 30s, jaleco leve, expressão acolhedora, mesma paleta | `src/assets/mentor-vitalidade.jpg` |
| `mentor-satelite-2.jpg` | Homem 50s, óculos, expressão sábia | `src/assets/mentor-proposito.jpg` |

Reusa pattern de `AlegrIAAvatar.tsx` → cria `MaestroAvatar.tsx` com 3 anéis pulsantes em camadas + halo dourado (diferenciação visual do orquestrador).

**Transição entre avatares:** carrossel `framer-motion` (auto-play 5s, `AnimatePresence` cross-fade + scale 0.95→1, pause on hover, dot indicators).

---

## 4 · Maestro do Bem-Estar (chatbot orquestrador com RAG completo)

Novo edge function + componente UI.

**Edge function:** `supabase/functions/maestro-bem-estar-chat/index.ts`
- Modelo padrão: `google/gemini-2.5-pro` (256k contexto = aguenta RAG completo)
- Streaming SSE (mesmo padrão de `wwp-alegria-chat`)
- **Super-prompt sistema** combina:
  - Persona "Maestro" (caloroso, sábio, ponte entre todos os mentores)
  - Resumo curado dos 12 drivers (de `WWP_DRIVERS`)
  - Resumo das 9 dinâmicas pedagógicas
  - Resumo NR-1 (de `docs/rag/nr1-guia-mte-2026.md`, `nr1-maturity-matrix.md`)
  - Resumo COPSOQ III (`docs/rag/copsoq-ii-manual-pt.md`, `copsoq-playbook-matrix.md`)
  - Resumo Playbook 2.0 (`docs/rag/work-wellbeing-playbook-2.0.md`)
  - Lista de **rotas e funcionalidades** do app (Dashboard, Loop Semanal, Diagnósticos, Práticas, Loja, Círculos Restaurativos, Escola de Pais, NR-1 Compliance) → o Maestro sabe **para onde mandar o usuário**
  - Salvaguardas clínicas (CVV 188, redirecionamento de crise) iguais à AlegrIA
  - Output: ≤220 palavras, markdown leve, 1 ação concreta + 1 rota sugerida + 1 citação `[Autor, Ano]`

**Componente:** `src/components/wwp/MaestroChat.tsx` — variante visual do `AlegrIAChat` com:
- Header em gradiente dourado/teal (distinção do AlegrIA)
- `MaestroAvatar size="lg"` no hero do chat
- Pílulas de "tópicos sugeridos" iniciais ("Como começo?", "Diferença entre os 12 caminhos", "O que é NR-1?", "Recomende uma prática para hoje")
- Botões inline gerados pela IA quando ela cita uma rota → `<Link to="/loop-semanal">Ir agora</Link>` (parser markdown → React Router)

**Modal de acesso:** `MaestroDialog.tsx` (Radix Dialog, 90vw × 85vh, glassmorphism) acionado pelo CTA "Falar com o Maestro" do hero **e** por um FAB flutuante persistente no canto inferior direito da página.

---

## 5 · Apresentação 1920×1080 (slide de entrada premium)

Acessada via CTA "▶ Conhecer o Método" do hero. Implementação **in-app** (React, escalável) seguindo pattern `slides-app` da knowledge:

**Componente:** `src/components/wwp/WelcomeDeck.tsx` — 5 slides 1920×1080 escalados via `transform: scale()`:

| # | Slide | Conteúdo visual |
|---|---|---|
| 1 | **Manifesto** | Tipografia massiva "Florescer no Trabalho", aurora gradient fullbleed, marca Oxford×Indeed em pé de página |
| 2 | **O Problema** | Stat gigante "1 em 5 trabalhadores em sofrimento" (NR-1), ilustração ícone-3D minimalista |
| 3 | **Os 12 Caminhos** | Constelação SVG dos 12 drivers em órbita, cada um com seu ícone Lucide + cor canônica do driver |
| 4 | **Como Funciona** | Diagrama 3 colunas: Diagnosticar → Aprender → Florescer (com avatar Maestro central) |
| 5 | **Comece Agora** | CTA grande "Entrar no Universo" + carteira IFT teaser |

**Controles:** setas ←/→, Space, ESC fecha, dots indicadores, autoplay opcional (8s/slide). Layout obedece `SlideLayout` com fonts escalonadas (`.slide-content .text-xl { font-size: 32px }` etc.). Container: Dialog fullscreen com `bg-black`.

Botão "Baixar PDF" no footer do deck → usa `jsPDF` (já no projeto) para exportar versão estática 1920×1080.

---

## 6 · Cards 3D premium dos drivers e CTAs

**Cards das abas (`Universo`, `12 Caminhos`, `Jornadas`, `Carteira`, `Mapa do Florescer`):** novo `PremiumTabCard.tsx`:
- Glassmorphism (`backdrop-blur-xl`, borda 1px com gradiente cônico)
- Ícone em "moeda 3D": SVG com 3 camadas (sombra projetada, base com gradient radial, ícone Lucide elevado com `drop-shadow`)
- Hover: tilt 3D real via `framer-motion` `useMotionValue` + `transform-style: preserve-3d` (rotateX/Y baseado em posição do mouse, máx 8°)
- Glow conditional: `box-shadow: 0 20px 60px -10px {driver.color}/40`
- Microinteração: ícone faz `rotate: [0, -10, 10, 0]` em hover (0.6s)

**Cards dos 12 drivers (`WWPDriverCard`):** upgrade para versão "art-direction":
- Background: gradiente do driver + textura SVG sutil (grão de papel, opacity 0.04)
- Ícone em **orbe 3D** (círculo com 4 stops radial gradient simulando esfera vidro)
- Badge "D{n}" vira selo lacrado (chip com sombra interior)
- Linha de progresso vira mini-gauge circular SVG
- Footer com avatar miniatura do mentor responsável + "9 jornadas · IA mentora"
- Entrada animada em cascata (`stagger 0.04s`) + `whileHover` com lift 6px + tilt 3°

**Cards das dinâmicas (`DynamicCard` em DriverWorld):** mesma linguagem 3D, ícone em moeda, badge "Core/Ultra" vira fita diagonal no canto.

---

## 7 · Pop-outs informativos (ciência aplicada ao aprendizado)

Novo `DriverInsightPopover.tsx` — disparado por hover/click no ícone de cada driver no hero ou nos cards:
- `<HoverCard>` (Radix) com 360px:
  - Imagem hiperrealista contextual (gerada via Gemini, ex: "ambiente de trabalho colaborativo iluminado")
  - "Por que importa" (já existe em `driver.whyItMatters`)
  - 1 evidência citada com autor/ano (de `evidence-catalog`)
  - 1 dado relevante do Playbook (extrair de `docs/rag/work-wellbeing-playbook-2.0.md`)
  - Mini-CTA "Entrar neste caminho →"
- Animação entrada: `scale 0.95→1` + fade, 220ms (`ease-out-expo`)
- Pré-carregamento da imagem via `<link rel="preload">` no primeiro hover

---

## 8 · Estrutura de arquivos (criar/editar)

**Criar:**
- `src/assets/maestro-avatar.jpg` (geração IA pro)
- `src/assets/mentor-vitalidade.jpg`, `src/assets/mentor-proposito.jpg`
- `src/assets/hero-bg-aurora.jpg` (textura sutil opcional)
- `src/components/wwp/MaestroAvatar.tsx`
- `src/components/wwp/MaestroChat.tsx`
- `src/components/wwp/MaestroDialog.tsx` (modal + FAB)
- `src/components/wwp/HeroCinematic.tsx` (substitui HeroSection)
- `src/components/wwp/AvatarTrio.tsx` (carrossel do hero)
- `src/components/wwp/PremiumTabCard.tsx`
- `src/components/wwp/PremiumDriverCard.tsx` (substitui WWPDriverCard inline)
- `src/components/wwp/DriverIcon3D.tsx` (orbe SVG reutilizável)
- `src/components/wwp/DriverInsightPopover.tsx`
- `src/components/wwp/WelcomeDeck.tsx` (slides 1920×1080)
- `src/components/wwp/SlideLayout.tsx` (wrapper escalado)
- `src/lib/wwp/maestro-knowledge.ts` (resumo curado dos docs RAG para system prompt)
- `src/lib/wwp/playbook-stats.ts` (dados-chave extraídos do Playbook para popovers)
- `supabase/functions/maestro-bem-estar-chat/index.ts`

**Editar:**
- `src/pages/BemEstarTrabalho.tsx` — renomeações de tabs, novo HeroCinematic, FAB Maestro, CTA "Conhecer o Método", trocar WWPDriverCard por PremiumDriverCard, trocar tab triggers por PremiumTabCard
- `src/components/wwp/AlegrIAChat.tsx` — atualizar microcopy ("WWP" → "método")
- `src/components/wwp/DriverWorld.tsx` — DynamicCard com novo visual 3D, badge "WWP Driver" → "Caminho Oxford & Indeed"
- `src/index.css` — keyframes `auroraDrift`, `pulseRing3D`, classes `.glass-premium`, `.tilt-3d`

---

## 9 · Detalhes técnicos

- **3D tilt:** `framer-motion` `useMotionValue` + `useTransform`; `perspective: 1000px` no parent; sem libs extras
- **Avatares hiperrealistas:** geração one-shot via skill ai-gateway (`google/gemini-3-pro-image-preview`) salvos em `src/assets/`
- **Maestro RAG:** **não** carrega documentos inteiros (custo) — usa `maestro-knowledge.ts` com resumos densos curados (~6k tokens) injetados no system prompt; modelo Gemini 2.5 Pro tem 256k tokens disponíveis
- **Roteamento dentro do chat:** parser leve em `MaestroChat.tsx` que detecta `[Ir para: /rota]` e renderiza `<Link>` do React Router
- **Performance:** todos os novos componentes via `React.lazy` no `lazy-pages.ts` se aplicável; imagens com `loading="lazy"` + `width/height` explícitos
- **Acessibilidade (WCAG AAA, regra Core):** alvos ≥44×44, contraste ≥7:1, `aria-label` em todos os botões icônicos, `prefers-reduced-motion` respeitado em aurora/parallax/avatares, ESC fecha decks/modais, foco visível
- **Memória/identidade:** mantém paleta teal + Inter/SF, segue `mem://style/identidade-e-tema` e `mem://style/acessibilidade-avancada`

---

## 10 · Ordem de execução (1 sessão build)

1. Gerar 3 avatares hiperrealistas (IA pro) → salvar em `src/assets/`
2. `MaestroAvatar`, `AvatarTrio`, `DriverIcon3D` (primitivos visuais)
3. `HeroCinematic` + integração na página + renomeação das tabs
4. `PremiumTabCard` + `PremiumDriverCard` + atualizar `DynamicCard`
5. `DriverInsightPopover` + `playbook-stats.ts`
6. `maestro-knowledge.ts` + edge function `maestro-bem-estar-chat`
7. `MaestroChat` + `MaestroDialog` + FAB
8. `SlideLayout` + `WelcomeDeck` (5 slides) + integração com CTA "Conhecer o Método"
9. Polimentos: keyframes em `index.css`, `prefers-reduced-motion`, microcopy final, QA visual

Resultado: recepção de **estado da arte** que comunica autoridade científica em 3s, convida ao toque em 8s, e oferece um Maestro IA que orquestra todo o ecossistema de bem-estar — sem jargão técnico, com narrativa pedagógica empática.
