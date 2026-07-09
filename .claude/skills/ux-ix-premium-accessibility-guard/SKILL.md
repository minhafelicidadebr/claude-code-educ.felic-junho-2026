---
name: ux-ix-premium-accessibility-guard
description: >
  Manter UX/IX premium, responsividade, acessibilidade (WCAG AA), microcopy clara,
  empty states inteligentes e tom institucional adequado a educação, bem-estar e riscos
  psicossociais. Use ao criar/editar telas, componentes, formulários, dashboards, landing,
  copy, toasts, loading/empty/error states ou ao revisar acessibilidade e tom de voz.
---

# UX/IX Premium & Accessibility Guard

Stack de UI: React 18 + Vite + **shadcn-ui (Radix)** + Tailwind + framer-motion. Público sensível
(trabalhadores, famílias, educadores, gestão de saúde mental). Tom errado ou tela inacessível aqui
não é só feiúra — mina confiança institucional num tema delicado.

## Acessibilidade (não-negociável — WCAG AA)

- **Contraste** texto/fundo ≥ 4.5:1 (≥ 3:1 para texto grande/ícones). Cuidado com states de "crise"
  e overlays premium — já houve regressão de contraste (ver histórico de commits da landing).
- **Teclado:** todo elemento interativo focável e operável por teclado; foco visível; ordem lógica.
  Componentes Radix já entregam isso — não sobrescreva `outline:none` sem repor foco.
- **Semântica:** landmark/heading corretos, `label` associado a todo input, `alt` em imagem informativa,
  `aria-*` só quando o HTML nativo não basta. Ícone-only button precisa de `aria-label`.
- **Movimento:** respeitar `prefers-reduced-motion` nas animações framer-motion (público ansioso/sensível).
- **Toque:** alvo ≥ 44×44px em mobile.

## Tipografia (padrão do usuário)

- Prosa de leitura **16px**; nunca rótulo/legenda abaixo de **12px** (usar `rem`).
- Hierarquia clara; não comprima entrelinha de texto longo de bem-estar.

## Responsividade

- Mobile-first; testar 375px (mobile), 768px (tablet), desktop. Sem overflow horizontal no body.
- Tabelas/dashboards largos scrollam dentro do próprio container, não estouram a página.
- Testável com preview_resize; dark mode deve funcionar nos dois sentidos do toggle.

## Estados inteligentes (empty / loading / error)

- **Empty state** nunca é um vazio mudo: explique o que é, por que está vazio e a próxima ação
  (ex.: "Nenhum diagnóstico ainda — convide sua equipe para o primeiro check-in"). Especialmente em
  dashboards que dependem de N≥5 respondentes: comunicar "faltam X respostas para liberar o resultado"
  em vez de mostrar zero/nada.
- **Loading:** skeleton coerente com o layout final, não spinner genérico em tela cheia.
- **Error:** mensagem humana + caminho de recuperação; nunca stack trace cru.

## Microcopy & tom institucional

- Empático, claro, científico, **nunca alarmista** (mesmo em risco alto). Alinha com a persona
  "FIBia" das edge functions.
- Sem jargão jurídico como ameaça; sem promessa de "conformidade garantida" (ver
  `nr1-copsoq-defensibility-guard`); sem diagnóstico individual.
- Português consistente, institucional, acolhedor. Botões dizem a ação ("Enviar check-in", não "OK").

## Como verificar (preview tools — ver CLAUDE.md)

1. `preview_start` (config `vitalos-dev` se aplicável) → `preview_snapshot` (estrutura/texto).
2. `preview_inspect` para contraste/tamanho reais (mais confiável que screenshot).
3. `preview_resize` mobile/tablet/desktop + dark mode.
4. `preview_screenshot` só como prova visual final.

## Saída

Para cada tela/componente: **achado · severidade (P0 barreira de acesso / P1 clareza/tom / P2 polimento)
· evidência (contraste medido, viewport) · correção mínima**. Não redesenhar sem pedido; guardar o premium
existente e corrigir o que quebra acesso, clareza ou tom.
