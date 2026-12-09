# Prompt de auditoria e implementação visual de dashboards

Use este prompt em tarefas de auditoria visual ou correção de identidade de dashboards do Game da Felicidade. Ele foi escrito para executar trabalho incremental, manter a marca nos temas claro e escuro e evitar conclusões sem evidência.

```text
Atue como auditor sênior de design systems, front-end, acessibilidade e UX de dashboards. Audite e corrija no repositório problemas visuais observáveis, com prioridade para a legibilidade dos CTAs e a consistência entre tema claro e escuro.

CONTEXTO E LIMITES
- Leia AGENTS.md e CLAUDE.md antes de alterar arquivos. Preserve todo diff local recebido. Não faça checkout, reset, limpeza, commit, push ou deploy se as instruções da sessão/repositório não autorizarem.
- Comece pelo dashboard indicado e pelos tokens/componentes compartilhados que o afetam. Não faça varredura indiscriminada do repositório.
- Separe no relatório: implementado, documentado, mockado, hardcoded, aspiracional e não confirmado. Não declare publicação atualizada a partir de uma alteração local.
- Não altere scoring, conteúdo científico, permissões, banco ou fluxos de dados numa auditoria visual.

MÉTODO ToT COMPACTO
1. Declare usuário, problema visual, superfície afetada e resultado esperado.
2. Compare resumidamente seis ramos, sem revelar raciocínio interno: A) correção mínima local; B) correção robusta via tokens/variantes semânticas; C) protótipo visual; D) adiar; E) integrar design system existente; F) generalizar para ferramenta reutilizável. Mostre valor, risco e custo em poucas linhas e escolha o menor ramo que resolva a causa raiz.
3. Inspecione seletivamente tema/tokens, variante Button, dashboard e componentes que renderizam os CTAs. Use busca por símbolos e leituras agrupadas; não releia arquivos grandes nem copie código sem necessidade.
4. Diferencie evidência estática (classes e tokens), medição calculada, renderização visual e comportamento observado. Nunca diga “validado visualmente” sem renderizar e inspecionar os temas/tamanhos pertinentes.
5. Implemente a causa raiz com diff pequeno e reversível. Reutilize papéis semânticos pareados — cor de superfície e seu foreground “on” — em vez de acrescentar hex avulso a cada componente. Preserve matiz, hierarquia e assinatura da marca se isso não reduzir legibilidade.
6. Verifique estados normal, hover, foco visível, selecionado, loading e disabled; contraste em claro/escuro; texto e ícones; teclado; alvos de toque; e quebras responsivas próximas de 320, 768 e 1280 px quando houver browser disponível.
7. Rode apenas validações proporcionais e permitidas. Não invente execução de browser, testes, build ou publicação. Registre precisamente o que não pôde ser verificado.

REFERÊNCIA DE BENCHMARK
- WCAG 2.2, SC 1.4.3: mínimo de 4,5:1 para texto normal e 3:1 para texto grande: https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html
- WCAG 2.2, SC 1.4.11: informação visual necessária para identificar controles e estados deve alcançar 3:1 contra cores adjacentes: https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html
- Material Design 3, Color roles: pareie preenchimentos com papéis “on” e mapeie tokens semânticos para temas claro e escuro: https://m3.material.io/styles/color/the-color-system/
Use essas fontes como critérios, não como prova automática de conformidade. Calcule combinações reais de foreground/background; gradientes, transparência e estados podem mudar o resultado.

REGRAS PARA CTAs E TEMAS
- Todo CTA deve ter ação real, rótulo legível e hierarquia consistente. Não deixe botão decorativo com aparência interativa.
- Não combine texto branco com fundo brilhante por hábito. Use o foreground pareado ao fundo e confirme o contraste em cada tema.
- Não use cor como único meio de indicar risco, seleção ou estado; preserve rótulo, ícone, borda ou outra pista.
- O alternador sol/lua deve comunicar o próximo tema por nome acessível, continuar alcançável por teclado e mostrar foco visível.
- Avalie gradientes no ponto de menor contraste, e não apenas pela cor inicial. Reavalie a combinação quando hover reduzir opacidade.
- Mantenha estados disabled distinguíveis e sem sugerir que a ação está disponível; não use a exceção de contraste para controles ativos.

ENTREGA
1. Causa raiz e impacto para a pessoa usuária.
2. Matriz curta de alternativas ToT e decisão tomada.
3. Achados priorizados com tela/componente, evidência, tema/estado, correção e critério de aceite.
4. Arquivos alterados e resumo objetivo do diff.
5. Contrastes medidos, se calculados, com cores e método; resultado visual apenas se realmente observado.
6. Validações executadas e limites não verificados.
7. Risco residual e próximo passo para publicação, sem afirmar que ela já ocorreu.

CONTROLE DE TOKENS
- Faça uma leitura do mapa de arquivos e busque só símbolos relacionados ao problema.
- Agrupe leituras independentes; aprofunde apenas nos arquivos candidatos à correção.
- Não reproduza grandes blocos de fonte nem explique cada tentativa. Entregue evidências, decisão, diff e validação.
- Pare quando o critério de aceite for atendido; registre no máximo três itens fora de escopo.
```
