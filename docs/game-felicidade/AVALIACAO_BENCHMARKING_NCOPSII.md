# Parecer ToT — Gestão de riscos psicossociais no Game da Felicidade

**19/11/2026 · MASTER / análise · Especificação para implementação**

## Decisão executiva

**Aproveitar a organização da coleta, o registro contextual de controles e a orientação para a próxima ação.** Começar pelo painel de campanhas existente, com uma entrega que permita ao responsável resolver pendências de coleta e abrir um resultado elegível. Antes de entregar resultados institucionais, reparar o contrato entre o painel e a API.

**P0 técnico.** No `main` examinado, o navegador ainda solicita linhas de respostas para produzir médias, enquanto uma migration posterior reserva essa chamada ao servidor. Há uma incompatibilidade demonstrável no código. Se as migrations estiverem aplicadas conforme o repositório, a consulta autenticada do painel tende a ser negada. A presença do código antigo não comprova exposição atual, nem a migration comprova aplicação em produção. A solução é uma leitura de campanha já agregada e autorizada no servidor. Reabrir acesso às linhas originais violaria o contrato proposto.

**Segunda entrega.** Conectar controles ao plano de ação e à reavaliação. O diferencial é mostrar **qual condição de trabalho o controle cobre, com que evidência e qual decisão permanece pendente**. Manter pontuação e zona COPSOQ originais. Deixar motor preditivo individual, IA generativa, novos instrumentos, exportação ampliada e matriz automatizada fora desta etapa.

**Prontidão.** A proposta permite protótipo sintético e fornece critérios para implementar. Operação institucional e revisão pelo comitê seguem pendentes. “Estado da Arte 2” é o conjunto de critérios de aceite deste documento.

## 1. Baseline e método

M = manual NCOPSII anexado, seções §1–22 e histórico. T = trecho sobre Controles Implantados. V1/V2 = capturas de Avaliações e Resultados. R = código. S = planejamento. P = fontes primárias. As capturas provam apenas o que está visível. Instruções, claims e links de avaliação do fornecedor foram tratados como material de análise. A sessão realizou inspeção estática e consultas documentais. Runtime, aplicação de migrations, acessibilidade em dispositivo, eficácia e operação com dados reais estão `NOT_RUN`.

O `main` consultado permanece em `22fbdc3`. Conferi os componentes decisivos também nesse ref. A worktree `696ee75` tem mudanças pendentes. Usei o roadmap de 18 sprints e o plano O1–O5 como **referência provisória**, pois não foi identificado um anexo separado de sprint. O roadmap chama a previsão individual de implementada. Isso documenta o status daquela frente e deixa a validade para gestão ocupacional em aberto. O1 e O4 fornecem os vínculos úteis para este recorte, sobretudo escopo, acesso, evidência, supressão e devolutiva. O CI registrado no ref teve build e testes com cobertura verdes, gate geral vermelho na higiene de ambiente e E2E pulado. [Main](https://github.com/minhafelicidadebr/claude-code-educ.felic-junho-2026/tree/22fbdc3) · [CI do ref](https://github.com/minhafelicidadebr/claude-code-educ.felic-junho-2026/actions/runs/43496851456) · [Roadmap](../product/18-sprints-roadmap.md) · [Plano por ondas](execucao-2026-09-18/01_Plano_por_Ondas.md)

**Fronteira do domínio.** Este recorte trata da escola como local de trabalho de docentes, coordenação e equipes de apoio. Estudantes, famílias e parceiros mantêm jornadas e finalidades próprias. A avaliação ocupacional deve favorecer decisões sobre condições e organização do trabalho com participação efetiva dos trabalhadores. Questionários oferecem insumos para avaliação técnica. A orientação do MTE explicita a insuficiência do questionário isolado para evidenciar a gestão. A Fundacentro e a OMS dão sustentação ao foco organizacional. HSE fornece uma referência de processo iterativo, e o *Work Wellbeing Playbook* de Oxford oferece hipóteses de intervenção e bem-estar a verificar no contexto da escola. Esses referenciais têm papéis diferentes e seus critérios não são intercambiáveis. [NR-1 — MTE](https://www.gov.br/trabalho-e-emprego/pt-br/acesso-a-informacao/participacao-social/conselhos-e-orgaos-colegiados/comissao-tripartite-partitaria-permanente/normas-regulamentadora/normas-regulamentadoras-vigentes/nr-1) · [MTE, perguntas e respostas, questão 2](https://www.gov.br/trabalho-e-emprego/pt-br/assuntos/inspecao-do-trabalho/manuais-e-publicacoes/2026/perguntas-e-respostas-gro-pgr-maio-2026/) · [Fundacentro](https://www.gov.br/fundacentro/pt-br/comunicacao/noticias/noticias/2026/maio/fundacentro-lanca-diretrizes-para-aplicar-nr-1-com-inclusao-dos-riscos-psicossociais) · [OMS](https://www.who.int/publications-detail-redirect/9789240053052) · [HSE](https://www.hse.gov.uk/stress/standards/) · [Oxford](https://wellbeing.hmc.ox.ac.uk/publications/work-wellbeing-playbook/)

## 2. Matriz de benchmarking

Confiança alta abaixo significa evidência diretamente observada na fonte indicada. Quando a evidência é documental ou estática, a confiança se limita a essa camada. Aplicabilidade e desempenho no uso real seguem como hipóteses.

| Pauta e fonte | Equivalente no app e estado | Decisão e prova |
| --- | --- | --- |
| **Preparar e acompanhar** · M §§5–8, 10–11, 18, FAQ e V1 | Campanhas, quadro e estados de ciclo estão implementados em código. O cálculo de adesão limita o resultado exibido a 100% e usa zero quando a contagem está ausente. R `CampaignManagerPanel.tsx:136`. Alta. | **Adaptar agora.** Quadro incerto, contagem desconhecida e contagem incompatível ganham estados distintos. A próxima ação pode ser conferir o quadro, comunicar a coleta ou examinar a qualidade do resultado. Sete dias é uma referência do fornecedor. Adotar prazo só se houver política operacional e evidência de utilidade. |
| **Controles existentes** · M §9 e T | Há recomendações e plano com ações e evidências persistíveis. Nenhum cadastro canônico de controles por contexto foi confirmado no recorte. R `useNR1ActionPlans.ts:109` e `NR1Compliance.tsx:643`. Média. | **Adaptar na segunda entrega.** Padrão de catálogo como entrada. Estado, escopo, evidência e vigência determinam se a ação pode virar revisão. Provar com caso parcial e vencido que a recomendação continua visível. |
| **Compreensão e aprendizagem** · M §§11–13 e FAQ | Há wizard COPSOQ, painéis e explicações de domínio. Compreensão em contexto escolar e comportamento com tecnologia assistiva seguem não confirmados. R `CopsoqFormWizard.tsx`, `PsychosocialDashboard.tsx`. Média. | **Aproveitar o padrão de ajuda contextual.** Explicar primeiro a decisão operacional e a diferença entre percepção, hipótese e evidência. Orientações de aplicação precisam de revisão de conteúdo, preservação dos itens e teste de neutralidade. |
| **Instrumento e régua** · M §§2, 12–14 e FAQ | Registro local com curta 41, média 76 e longa 119 indisponível. Alias legado `copsoq-iii`. Há classificação derivada e código de matriz, capacidade que exige rastreamento de origem antes de combinar resultados. R `copsoq-registry.ts:45`, `copsoq-scoring.ts:46`. Alta. | **Preservar e auditar.** Estudos brasileiros da forma curta e de uma versão média estudam versões e populações específicas. Igualdade no nome ou número de itens não demonstra equivalência. Não transportar margem universal de ±3, conversão de zonas em P×S, cutoffs, tolerabilidade, periodicidade ou rótulo AIHA sem fonte correspondente e validação. [Forma curta](https://www.scielo.br/j/rsp/a/kMgXCN8kZGFfdcWH6ND5vsc/) · [Versão média, Lima et al.](https://pubmed.ncbi.nlm.nih.gov/30829629/) · [Licença da rede COPSOQ](https://www.copsoq-network.org/licence-guidelines-and-questionnaire) |
| **Plano, triangulação e evidência** · M §§14–17 e FAQ | Hook consulta e grava plano/evidências, com fallback de exemplo. A cadeia da tela nasce de dados demonstrativos em estado React, com verificador e exportação. R `useNR1ActionPlans.ts:94`, `NR1EvidenceChain.tsx:63`. Alta. | **Reusar o plano.** Diferenciar fonte, evidência de implantação, indicador de eficácia e decisão revisada. Identificar demo de forma inequívoca e impedir sua circulação como prova institucional. Um hash local verifica consistência da cadeia apresentada. Autoria, persistência e integridade operacional precisam de evidência própria. |
| **Resultado e comunicação** · M §§16–18, FAQ e V2 | Há PDF da campanha e painel. V2 mostra diversas opções com zero respostas, inclusive “Dados Brutos”. M FAQ descreve restrições, mas também relata visibilidade em tela sob o piso e mudanças na inclusão de unidades pequenas. São diferenças de camada/versão a conferir. Alta para o material, baixa para o runtime do fornecedor. | **Adaptar com restrição.** Organizar por tarefa e público. Permitir saída apenas de um snapshot autorizado e elegível. Fornecer primeiro devolutiva agregada revisada, com origem, versão, escopo e limitações. Adiar novos formatos e verificar que política de supressão é a mesma na tela, no PDF, nos dados servidos e nos caches. |
| **Reteste, adesão e causalidade** · M §13 e FAQ | Há componentes de comparação e percentil por rede. Comparabilidade da população, versões e períodos da amostra ocupacional não confirmada. R `useNr1Benchmark.ts` e `NR1BenchmarkCard.tsx`. Média. | **Adiar ranking e benchmark estatístico.** Prototipar comparação descritiva por período dentro da unidade. Exigir instrumento, critérios, condições de coleta e grupos comparáveis. Informar diferenças de composição e intervenção. Mudança observada permite investigar, sem atribuir efeito causal. |
| **Importação, leitura assistida e SRQ-20** · M §2, FAQ, histórico e V1/V2 | A Edge Function agrega linhas por item e setor para construir o insumo de IA. Isso é código confirmado no ref. A autorização efetiva e a execução do gateway não foram confirmadas. O manual também alterna entre proporção de pessoas e de itens na explicação do SRQ-20. R `nr1-elias-analysis/index.ts:22,99`. | **Adiar nesta fatia.** Iniciar com glossário e explicação determinística. Se houver caso funcional para IA, fazê-la receber somente o agregado aprovado para sua finalidade, sem título livre ou contagens frágeis. Exigir validação de saída, fontes, custo, fallback e revisão. Triagem, importação de respostas e leitura de relatos exigem escopo e governança próprios. |

### Achados que mudam a prioridade

| ID | Constatação estática | Consequência |
| --- | --- | --- |
| **P0-A** | A consulta antiga retorna respostas por linha após um limiar no total da campanha. A migration posterior revoga execução autenticada. O consumidor web continua tentando chamar essa função e só extrai `data` e `isLoading` da consulta. A Edge Function usa o cliente autenticado para o mesmo caminho. | Resolver o contrato antes de ampliar resultado, PDF ou IA. Preservar a restrição. Exibir erro ou indisponibilidade autorizada, com telemetria sem conteúdo de resposta. Confirmar grants efetivos e comportamento em homologação isolada. [Definição inicial](https://github.com/minhafelicidadebr/claude-code-educ.felic-junho-2026/blob/22fbdc3/supabase/migrations/20260528135825_06a291eb-4ee8-4c8d-b66b-fe541d5a0d13.sql#L31) · [Hardening](https://github.com/minhafelicidadebr/claude-code-educ.felic-junho-2026/blob/22fbdc3/supabase/migrations/20260812203402_44d67a43-01b4-4485-a927-959e915d2510.sql#L37) · [Consumidor web](https://github.com/minhafelicidadebr/claude-code-educ.felic-junho-2026/blob/22fbdc3/src/components/nr1/CampaignResultsDashboard.tsx#L51) |
| **P0-B** | O agregado por escola existente usa `diagnostic_results`, múltiplos identificadores de instrumento e não tem parâmetro de campanha, versão ou período. A campanha usa outro conjunto de dados. | Validar população, finalidade e recorte antes de reaproveitar qualquer agregado escolar. Definir contrato por campanha e snapshot com proveniência. Limitar detalhes e definir supressão complementar antes de compor totais e recortes. [RPC agregada](https://github.com/minhafelicidadebr/claude-code-educ.felic-junho-2026/blob/22fbdc3/supabase/migrations/20260710120000_onda3_kanon_aggregate_rpcs.sql#L58) |
| **P1-C** | O texto de fundação do módulo afirma automação de cada etapa e garantia de defensabilidade. A mesma jornada contém cadeia demonstrativa e condições de execução não comprovadas. | Revisar o claim e marcar a origem de cada evidência na interface. Separar rascunho técnico, decisão aprovada e artefato de exemplo. [Texto no código](https://github.com/minhafelicidadebr/claude-code-educ.felic-junho-2026/blob/22fbdc3/src/lib/nr1-compliance-data.ts#L244) · [Cadeia demonstrativa](https://github.com/minhafelicidadebr/claude-code-educ.felic-junho-2026/blob/22fbdc3/src/components/nr1/NR1EvidenceChain.tsx#L63) |

O piso de produto de cinco respondentes válidos é condição mínima de elegibilidade para cada célula. A proteção depende também da granularidade, filtros, contexto conhecido, disponibilidade de totais e diferenças entre divulgações. Avaliar risco de reidentificação no conjunto das saídas. Reduzir detalhe e ocultar células complementares quando necessário. [Estudo técnico da ANPD](https://www.gov.br/anpd/pt-br/centrais-de-conteudo/documentos-tecnicos-orientativos/estudo_tecnico_sobre_anonimizacao_de_dados_na_lgpd___analise_juridica.pdf)

## 3. Árvore ToT e decisão de sprint

Escala 0–10. Pesos em ordem: rigor 20%, privacidade 20%, valor 15%, UX 15%, aderência 10%, custo/complexidade 10%, tempo até aprendizagem 5%, reuso 5%. Nota alta em custo significa esforço menor. São julgamentos prospectivos, condicionados ao cumprimento dos invariantes. A pontuação não libera dados.

| Ramo | Rigor | Priv. | Valor | UX | Fit | Custo | Tempo | Reuso | Total | Evidência decisiva e modo de falha |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| **A · Próxima ação na campanha** | 8 | 9 | 9 | 9 | 9 | 9 | 9 | 8 | **8,75** | Usa entrada atual. Valida leitura e ação correta a partir de resumo seguro. Falha se confundir pendência com resultado. |
| **B · Controles com revisão** | 9 | 8 | 10 | 8 | 9 | 5 | 5 | 9 | **8,20** | Testa redução de recomendações duplicadas e revisão de cobertura. Falha se virar checklist usado para encerrar prioridade. |
| **C · Protótipo sintético** | 6 | 10 | 5 | 8 | 7 | 9 | 10 | 6 | **7,55** | Mede compreensão cedo. Falha se for comunicado como capacidade operacional. |
| **D · Adiar mudanças** | 5 | 9 | 3 | 3 | 5 | 10 | 2 | 3 | **5,45** | Preserva capacidade para segurança. Reabrir quando a evidência de integração permitir que o usuário destrave a próxima decisão. |
| **E · Integrar serviço externo** | 6 | 5 | 6 | 6 | 5 | 5 | 5 | 5 | **5,50** | Comunicação ou documento padronizado podem acelerar. Falha se dependência, custos e circulação de dados superarem o benefício. |
| **F · Abstrair o núcleo** | 8 | 7 | 7 | 7 | 6 | 3 | 3 | 10 | **6,65** | Reuso potencial entre fluxos. Falha se nivelar casos diferentes antes de um segundo caso demonstrar compatibilidade. |

Com custo de suporte valendo 20%, A continua à frente de B (8,80 a 7,85). Com privacidade a 35%, A mantém a vantagem (8,80 a 8,30), desde que o contrato agregado seja comprovado. Se a prova falhar, o ramo C é o caminho de execução imediato. O melhor argumento por B é que verificar controles é um benefício mais distintivo do que organizar uma lista. B assume precedência quando houver fonte autorizada, operador habilitado a revisar evidência e casos que mostrem custo recorrente de duplicidade ou prioridade indevidamente encerrada. Exportação de respostas, redução automática do escore por checklist e mistura de populações são vetos.

## 4. Fatia vencedora — Da pendência de coleta ao resultado elegível

**História.** Uma coordenadora responsável por uma campanha abre a lista, localiza uma pendência, confere o contexto, registra uma decisão operacional ou abre um resultado agregado quando ele pode ser exibido. Um profissional autorizado interpreta o resultado com a ficha metodológica. O trabalhador acessa instruções de participação e devolutivas aprovadas para seu público. Nenhuma dessas ações exige descobrir quem respondeu.

**Duas opções.** Uma central com alertas, cartões e vários atalhos dá visão ampla em desktop, mas aumenta competição visual e repete ações em telas estreitas. Escolha uma **fila com uma ação principal por item**, seguida de detalhe com contexto e divulgação progressiva. Preserve grupos e filtros que atendam a uma decisão identificada. O painel usa a navegação e os componentes do app.

| Vista | Conteúdo e ação |
| --- | --- |
| **Lista** | Título, escopo visível autorizado, fase, pendência prioritária e ação. Busca limitada ao escopo visível. Filtros de fase e pendência. Destino explícito como “Conferir quadro” ou “Abrir resultado”. |
| **Detalhe de coleta** | Quadro e origem, período, estado calculado, pendências e última decisão. “Copiar convite institucional” quando a campanha estiver ativa e o papel puder distribuir. Ajuste de quadro exige permissão, origem, confirmação e versão. |
| **Resultado** | Rótulo de finalidade, escopo e período, explicação das limitações e próxima ação. Para grupo elegível, dados protegidos e ficha metodológica. Para amostra protegida, sem gráfico ou contagem que revele o grupo. CTA “Ver opções de avaliação” leva a orientações revisadas para ampliar coleta com segurança ou avaliar qualitativamente. |

**Protótipo textual com dados fictícios**

```text
Celular · Campanhas
  [Buscar campanha]  [Filtros]
  Escola Horizonte · Coleta da equipe
  Em andamento · Quadro a conferir
  [Conferir quadro]

  Detalhe → Origem do quadro → Revisar → Confirmar
  Retorno à lista com estado atualizado e foco no item.

Desktop · Campanhas                         Detalhe
  [Busca] [Fase] [Pendência]                 Escola Horizonte · Equipe
  Escola Horizonte [Abrir resultado]  →     Resultado para revisão
                                           Período · Versão · Limitações
                                           [Ver ficha metodológica]
```

| Condição | Mensagem e resposta |
| --- | --- |
| Fase rascunho | “Campanha em preparação.” Mostrar as condições de ativação e quem pode publicar. |
| Sem respostas, conforme autorização da informação | “A coleta ainda não recebeu respostas.” Permitir copiar convite institucional quando autorizado. |
| Quadro ausente ou contagem não verificada | “A adesão ainda não pode ser calculada.” Oferecer conferência. Nunca exibir 0% por ausência de dados. |
| Contagem maior que quadro | “Confira o quadro e a contagem da campanha.” Bloquear percentual até revisão. O rótulo de inconsistência aparece só a quem pode verificar o contexto. |
| Abaixo de meta pactuada | “Coleta abaixo da meta definida para esta campanha.” A meta e o piso de publicação são independentes. Orientar comunicação coletiva, sem listas de adesão individual. |
| Amostra protegida | “O resultado deste grupo está protegido.” Explicar motivo e alternativas sem revelar quantidade quando isso gerar risco. |
| Pronto para interpretação | “Resultado disponível para revisão.” Exibir versão e janela. Persistir qualquer decisão separadamente do agregado. |
| Consulta falhou, escopo revogado ou offline | “Não foi possível consultar o resultado.” Oferecer ação apropriada conforme a condição. Uma falha ou revogação não pode recuperar resultado sensível do cache. |

**Interação e responsividade.** Em celular, lidar com 320 e 390 px, zoom e textos longos em uma coluna. Filtros em diálogo com contagem de filtros ativos e ação “Limpar”. Em 768 px, mostrar lista e detalhe sequencialmente. Em 1024 e 1440 px, permitir painel lateral para o detalhe sem duplicar sua hierarquia de leitura. Ação principal vem antes dos atalhos no DOM. Detalhes do gráfico têm alternativa textual ou tabela. Validar navegação por teclado, foco visível e retorno ao controle de origem, leitor de tela, sequência de títulos, reflow, contraste, alvos de toque, mensagens de estado, redução de movimento e ausência de dependência da cor. Aplicar o design aos layouts desta fatia. [WCAG 2.2 — W3C](https://www.w3.org/TR/WCAG22/)

### Contrato de engenharia

- **Recortes e papéis.** Separar capacidade de operar a coleta, consultar agregado, revisar tecnicamente e divulgar devolutiva. Mapear vínculos efetivos do repositório antes de decidir quais papéis existentes recebem cada capacidade. Administrador de rede fica no recorte explicitamente concedido. Estudante, família, parceiro e trabalhador sem função de gestão ficam fora das superfícies ocupacionais administrativas.
- **Leitura.** Estender o contrato de campanha com fases e estados operacionais tipados. Produzir no servidor apenas o necessário para a tela. Resultado deriva de snapshot que identifica campanha, finalidade, público, instrumento/versão, janela, agregação e política de supressão. Em V1 do produto, usar poucos recortes aprovados e sem cruzamentos arbitrários. DTOs de operação, resultado e erro têm esquemas distintos. Nenhuma chave de consulta ou rota substitui autorização.
- **Particionamento e lifecycle.** Gates por campanha e dimensão. Separar desconhecido, protegido, indisponível e válido. Autorizar cada leitura de snapshot e arquivo, incluindo após mudança de papel ou de escola. Sem cache persistente de resultados sensíveis no dispositivo. Para documentos futuros, emitir exatamente do snapshot revisado e registrar versão, autoria, data e motivo de substituição.
- **Escrita e auditoria.** Reusar mutações de campanha apenas depois de confirmar seu contrato. Em correção do quadro, validar transição no servidor, usar revisão esperada para detectar concorrência e registrar origem, autor, data e motivo. Repetição do envio retorna o mesmo resultado quando compatível. Uma alteração concorrente apresenta recarga e recuperação. O log guarda o mínimo necessário para auditoria.
- **Reaproveitamento provável.** `CampaignManagerPanel.tsx`, `CampaignResultsDashboard.tsx`, `useNr1Campaigns.ts`, `useNr1Results.ts`, `copsoq-registry.ts` e padrões existentes de roteamento e componentes. Confirmar contratos a partir do ref de implementação. Mudança de schema ou permissões exige decisão própria. Uma flag desativa a nova superfície em caso de regressão e preserva campanhas e histórico. A restrição a linhas originais permanece como invariante de rollback.

## 5. Próxima fatia — Controles declarados, evidência e revisão

Um checklist é rápido para iniciar o registro, mas confunde presença de política com execução. Reutilizar somente o plano preserva trabalho existente, mas deixa o estado do controle disperso. A melhor hipótese é **catálogo curto como entrada, registro contextual e revisão vinculada ao plano**. Começar com poucos exemplos escolares nas seis categorias de T. Itens personalizados precisam de descrição e vínculo a condição de trabalho, com escopo verificável. Catalogar apoio ao empregado separadamente de medidas que mudam a organização do trabalho.

| Registro lógico | Campos mínimos e autoria |
| --- | --- |
| **Catálogo versionado** | Tipo de controle, categoria, condição ou fator que pode abordar, mecanismo, referência e validade da versão. Curadoria por produto e SST. |
| **Aplicação no contexto** | Organização/escola, atividade ou turno aplicável, responsável operacional, status, data, cobertura e versão do item. Gestor autorizado declara e atualiza no seu escopo. |
| **Revisão independente** | Tipo de evidência, período, limites observados, suficiência da implantação, critério de eficácia, decisão, responsável técnico e reavaliação. Revisor competente decide e registra. |

Estados independentes de implantação e eficácia. Implantação pode estar declarada, em verificação, verificada ou vencida. Eficácia pode estar ainda sem avaliação, inconclusiva, com evidência favorável no período ou com revisão necessária. Cobertura é específica da situação de trabalho. Um controle pode cobrir docentes de um turno e deixar outro sem comprovação.

**Regra proposta.** Declaração, cobertura parcial ou evidência vencida preservam a recomendação. Cobertura verificada e equivalente de uma medida permite sinalizar possível duplicidade e propor vínculo ou revisão. Só a decisão humana autorizada encerra ou substitui uma ação com motivo registrado. Ausência de evidência pede seguimento. Sinal desfavorável pede verificar alcance, execução e contexto. Um resultado favorável não demonstra por si só a eficácia. O COPSOQ mantém versão, escore e zona originais. Eventual classificação de risco residual é outro registro técnico, com critérios e autoria próprios.

**Ensaio de ponta a ponta.** O gestor declara uma regra de comunicação fora do horário e anexa o procedimento institucional sem dados pessoais. O profissional confirma a existência da regra e registra que a aplicação no turno da noite segue sem evidência. Um agregado elegível de exigências elevadas abre a revisão, sem fechar recomendações organizacionais pertinentes. A direção pactua quem vai acompanhar a implantação, qual evidência de execução é aceitável e quando revisar. A devolutiva descreve o alcance da medida e a próxima verificação. Se a amostra de um turno não for elegível, o agregado continua protegido e o responsável pode adotar escuta qualitativa apropriada, em processo próprio. A evidência dos trabalhadores é registrada de forma coletiva e minimizada.

## 6. Backlog e aceite Estado da Arte 2

| Ordem | Entrega e responsável principal | Esforço e condição de aceite |
| --- | --- | --- |
| **P0 · Contrato agregado de campanha** | Backend, segurança e SST. Fechar leitura autorizada, snapshots e política de saída. | Médio/alto. Contrato isolado demonstra ausência de linhas individuais, recortes coerentes, erro tratável e revogação. CI do ref elegível. |
| **P1 · Fila e detalhe** | Produto, design e frontend. Projetar com dados sintéticos em paralelo ao P0. | Médio. Operador resolve a pendência correta e distingue indicador desconhecido de ausência de respostas. Acesso operacional depende do P0. |
| **P1 · Resultado elegível e ficha curta** | Frontend, SST e conteúdo. Reusar leitura e relatório somente após verificar o contrato. | Médio. Tela, leitura humana e eventual PDF aprovado reconciliam escopo e snapshot. Corrigir claim e modo exemplo. |
| **P1 · Controles e revisão** | Produto, SST, backend e design. | Médio/alto. Declaração, implantação, revisão e fechamento são rastreáveis. Critério de eficácia e vínculo ao plano testados em cenário escolar. |
| **P2/P3 · Reteste, novos formatos, importação, IA** | Produto, psicometria e governança. | Depende de demanda recorrente, maturidade de autorização e prova de valor. SRQ-20, relatos e classificação automatizada têm decisão metodológica própria. |

| Verificação | Aceite observável |
| --- | --- |
| **A01 · Escore estável** | Fixtures de cada versão elegível. As mesmas respostas válidas produzem o mesmo escore e zona com qualquer status de controle, inclusive parcial ou vencido. Confrontar itens faltantes, polaridade e referências do instrumento. |
| **A02 · Privacidade e coortes** | Testar N=0, 4, 5 e 6, célula com faltantes, grupo complementar, populações distintas, escopos múltiplos e revogação. Para N≥5, a saída continua condicionada à política aprovada. Nenhuma linha individual, conteúdo protegido ou dimensão inelegível aparece em tela, API, documento, cache ou telemetria do fluxo. |
| **A03 · Falhas e concorrência** | Sem quadro ou sem contagem produz estado próprio. Contagem acima do quadro fica em revisão. Sessão expirada, erro de rede e edição simultânea têm recuperação e sem falsa confirmação de salvamento. |
| **A04 · UX inclusive** | Sem falha crítica de teclado, foco, leitor de tela ou reflow nos fluxos de lista, detalhe e resultado. Testar cinco larguras, zoom e leitores de tela representativos. Testes automatizados complementam a execução manual. |
| **A05 · Traço documental** | Dado, interpretação e decisão humana distinguíveis. Versão, escopo, fonte e limitações presentes. Exemplo sintético identificado. Aprovador e trilha verificáveis no fluxo aplicável. |
| **A06 · Sinal de valor** | Avaliação formativa com seis participantes do público previsto para a fatia, incluindo responsáveis por coleta e revisores técnicos. Usar tarefas equivalentes e dados sintéticos. Meta inicial proposta: pelo menos cinco concluem as tarefas críticas do seu papel sem ajuda e todos distinguem “protegido” de “sem respostas”. Relatar denominador, desvios e resultados por perfil. |

### Mensuração e passagem de bastão

Colete linha de base **na jornada atual com os mesmos cenários sintéticos**. No protótipo, meça taxa de tarefa concluída sem intervenção, tempo mediano, primeiro clique adequado e erros sobre escopo ou privacidade. No piloto autorizado, meça pendências resolvidas por campanha ativa, tempo até primeira devolutiva elegível, horas de formação/suporte por escola e controles revisados em relação aos previstos. A revisão semanal deve olhar também para carga docente, clareza da comunicação e retorno percebido pelos trabalhadores. Tempo, taxa e satisfação são métricas distintas de eficácia ocupacional.

Suspenda a ampliação se a proteção falhar ou a evidência perder rastreabilidade. Amplie após reproduzir a jornada, com aceite de SST, segurança, produto e UX, em uma segunda escola com contexto documentado. Comercialmente, essa trilha fortalece **implantação assistida com resultado rastreável**, com equipe responsável e esforço de suporte medido. O prognóstico de bem-estar, a conformidade e a renovação precisam de suas próprias evidências.

**Primeiro passo executável.** Abrir a decisão técnica para o DTO agregado de campanha no ref alvo e documentar o comportamento esperado de `ready`, `protected`, `unavailable` e acesso revogado. Em paralelo, testar o protótipo de lista, detalhe e resultado sintético com os scripts de tarefa acima. Usar Bun e registrar os resultados por commit em execução posterior. Nesta entrega, conferência das fontes e do código é `PASS` no escopo descrito. CI, E2E, análise de grants efetivos, testes com participantes e homologação da implementação não foram executados nesta sessão.
