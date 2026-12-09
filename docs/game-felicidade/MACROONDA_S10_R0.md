# Macroonda S10 → R0 · Da evidência aceita à decisão de continuidade

**Status.** Orientação de desenvolvimento para a demo sintética. Os critérios deste plano são propostas para simulação e aguardam revisão editorial para uso institucional.

## Resultado esperado

Em `/demo/sua-semana`, uma pessoa deve conseguir rastrear cada conclusão de S10 até os registros que a sustentam e usar o diagnóstico para propor a próxima ação em R0. O aceite do mentor confirma a revisão da aplicação simulada. Uma conclusão sobre mudança no indicador exige evidência própria e comparável. Mesmo com dados comparáveis, a demo descreve a mudança observada e suas limitações.

## Árvore de conhecimento Touch

Interpretação adotada nesta macroonda: cada nó conecta uma pergunta a uma fonte, uma decisão de implementação e uma prova de aceite. As folhas podem ser executadas quando suas dependências passam. Lacunas ficam registradas junto à decisão que limitam.

| Nó e pergunta | Fonte a confrontar | Decisão e prova |
|---|---|---|
| 1. O que S10 e R0 pedem? | Contratos 00, 01, 02, 03, 12 e 13, especificação §§15 e 19 e código atual | Mapear etapa, marco, perfil, entradas e divergências com referências de arquivo. Resolver divergências locais com base no contrato e registrar as institucionais como pendentes. |
| 2. A evidência pertence a esta avaliação? | Projeto, adaptação, versão do pacote, entrega e revisão da aplicação | Reutilizar identificadores existentes. Uma revisão aceita só é elegível se corresponder à revisão da evidência, ao projeto e à versão avaliados. Provar rejeição de cruzamentos. |
| 3. O que cada evidência permite concluir? | Parecer aceito, indicador inicial, observação posterior e limitações | Registrar critérios versionados com requisitos explícitos. Provar resultados distintos para aplicação revisada, dados insuficientes e comparação descritiva. |
| 4. Como a pessoa verifica a conclusão? | Fluxo atual em `SeasonProject.tsx` | Mostrar critério, resultado, justificativa e referência legível para cada registro. Provar que a pessoa chega à fonte usando teclado e entende o estado quando falta evidência. |
| 5. Como a decisão vira próxima ação? | Avaliação S10 e formulário R0 | Vincular a ação, o responsável e o prazo a uma conclusão ou lacuna da avaliação. Provar a passagem a R0 também quando a próxima ação é coletar o dado faltante. |

## Escolha técnica

Notas de 0 a 10, com 10 favorável. Em custo, risco, complexidade e prazo, 10 significa menor custo, menor risco, menor complexidade e retorno mais rápido. São estimativas de planejamento. As restrições da worktree valem independentemente da pontuação.

| Caminho | Valor | Segurança | Custo | Risco | Tese | Reuso | Complexidade | Escala | Prazo |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| A. Exibir o parecer em S10 | 5 | 9 | 10 | 9 | 5 | 4 | 10 | 4 | 10 |
| B. Avaliação derivada, versionada e ligada a R0 | 9 | 9 | 7 | 8 | 10 | 8 | 7 | 8 | 8 |
| C. Cartões com resultados fixos | 4 | 9 | 9 | 7 | 3 | 2 | 9 | 2 | 10 |
| D. Aguardar homologação | 1 | 10 | 8 | 8 | 4 | 1 | 10 | 2 | 1 |
| E. Integrar certificação ou serviço externo | 6 | 3 | 3 | 3 | 5 | 5 | 3 | 7 | 3 |
| F. Criar motor genérico de regras | 6 | 7 | 3 | 4 | 6 | 9 | 3 | 9 | 3 |

Executar B em fatias. Começar com um critério para a aplicação revisada e um segundo para verificar se existe comparação interpretável. A avaliação descritiva usa a mesma unidade, definição e uma janela explicitada para cada observação. Exigir proveniência adequada para os dois registros e expor limitações da comparação. A primeira regra cabe em lógica pura dentro do domínio da demo. Extrair abstrações quando houver um segundo consumidor concreto.

## Execução autônoma

1. **Inventário.** Traçar um caso do pacote à revisão e de S07 a R0. Registrar onde estão os IDs, as versões e os valores. Se faltar um vínculo, acrescentar o menor campo necessário à simulação e exercitá-lo pela rota normal.
2. **Derivação.** Definir entradas, saídas e versão do critério. Cada resultado deve carregar referências às evidências utilizadas e a razão da insuficiência quando aplicável. Valores ausentes, inválidos ou incomparáveis ficam explícitos. Zero válido permanece zero. Um aceite de versão anterior perde elegibilidade para a nova versão. Um registro repetido conta uma vez.
3. **S10.** Aplicar a derivação ao fluxo existente. Preservar a trava atual enquanto a aplicação aguarda revisão. Exibir o resultado dos critérios junto à reflexão do participante. Registrar a versão e as referências usadas no momento da avaliação para que uma mudança posterior nas entradas não reescreva a conclusão registrada.
4. **R0.** Usar a avaliação registrada como fonte da continuidade. Exigir uma referência à conclusão ou lacuna tratada, ação, responsável e prazo. A insuficiência de evidência permite uma ação de investigação e continua visível no registro.
5. **Aceite.** Rodar a verificação local com Bun e registrar comandos, resultados e pendências. Conferir a rota com dados sintéticos, teclado, foco após transições, 320 px e texto ampliado a 200%. Informar separadamente quando leitor de tela ou dispositivo físico ficarem sem verificação.

## Provas para revisão independente

| Cenário | Resultado exigido |
|---|---|
| Aplicação aceita, medida posterior ausente | Aplicação revisada. Evidência insuficiente para comparar resultado. R0 permite planejar a coleta. |
| Registros comparáveis e aceitos, incluindo valor zero | Exibe a mudança descritiva com unidades, períodos, fontes e limites. |
| Unidade ou definição incompatível | Insuficiência com motivo e sem cálculo de mudança. |
| Evidência de outra adaptação, projeto ou versão | Excluída da conclusão, mesmo com aceite. |
| Ajuste, reenvio e novo aceite | Somente a revisão elegível sustenta a avaliação. O registro anterior permanece rastreável. |
| Avaliação registrada e catálogo atualizado depois | O registro histórico mantém resultados, referências e versão dos critérios usados. |

O pacote de revisão deve reunir o mapa fonte → regra → interface → cenário, o diff, o roteiro reproduzível, as saídas das verificações e os limites da simulação. Revisores podem contestar a semântica pedagógica, a proveniência, a acessibilidade e a reprodutibilidade de forma independente. Divergências de identidade ou versão, conclusões sem sustentação e impossibilidade de repetir o fluxo bloqueiam o aceite da macroonda. O parecer externo permanece pendente até que esses revisores avaliem a entrega.

## Fronteiras de decisão

O agente pode inspecionar fontes locais, escolher detalhes reversíveis, editar a demo, executar verificações locais compatíveis com o procedimento da worktree e corrigir regressões. Dúvidas de conteúdo podem seguir como hipótese identificada em dados sintéticos. Mudanças de critério institucional, autorização, persistência real e integração ao Dashboard exigem decisão e homologação próprias. Para a integração, continuam valendo H2, a comprovação de T4/T5 e as decisões C1/C3/C4/C6. A worktree veda commit, push, checkout, merge, deploy e acesso a bancos remotos nesta execução.

## Evidência local da versão s10-demo-2

| Fonte | Regra e superfície | Prova automatizada |
|---|---|---|
| S07 e S09, medidas declaradas | A comparação exige valores numéricos com a mesma notação de unidade, período e fonte para cada observação. S10 guarda a trilha junto à conclusão. | `project-assessment.test.ts`, com zero, vírgula decimal, unidade divergente e dados ausentes |
| Aplicação e parecer do mentor simulado | A revisão aceita abre S10. O reenvio incrementa a revisão e o resumo guarda o parecer aceito. | `DemoSuaSemana.test.tsx`, com pedido de ajuste e aceite da revisão 2 |
| Avaliação registrada de S10 | R0 associa a ação ao critério selecionado e guarda a conclusão registrada. | `DemoSuaSemana.test.tsx`, com continuidade a partir da lacuna de períodos |

### Vínculo de escopo na versão s10-demo-3

Ao registrar S07 e S09, a demo atribui a cada medida a etapa, o pacote de origem, sua versão e a adaptação do projeto. S10 confere esses vínculos antes da comparação. O teste injeta uma etapa incorreta, outro pacote, outra adaptação e uma versão anterior com valores comparáveis e confirma que a regra rejeita os quatro casos.

### Comparabilidade declarada na versão s10-demo-4

S07 e S09 registram a definição do indicador, incluindo a unidade, e o método de coleta. S10 exige correspondência textual dos dois campos, ignorando caixa e diferenças de espaçamento. S10 registra ambas as declarações na trilha da avaliação. A falta ou divergência de definição ou método gera insuficiência e permite que R0 vincule a próxima ação à lacuna.

O vínculo identifica onde a medida foi registrada dentro da demo. A correspondência textual verifica a consistência do que foi declarado. A verificação independente da procedência segue pendente.

### Histórico e verificação de ponta a ponta

O registro de S10 identifica pacote, versão, adaptação, revisão aceita e versão dos critérios. R0 registra o mesmo identificador com a conclusão escolhida. O teste unitário comprova que registrar uma conclusão com uma versão nova preserva a conclusão anterior em memória. O teste de fluxo cobre o pedido de ajuste, a preservação do parecer anterior, o aceite da revisão 2 e a continuidade vinculada à avaliação.

Para repetir a verificação em navegador, abra `/demo/sua-semana`, revise o pacote da oficina, complete as três aplicações no intercâmbio e registre S07 a S09. Envie e aceite a replicação. No caso comparável, use 0% e 12,5%, períodos distintos, fontes declaradas e a mesma definição e método. No caso insuficiente, deixe os períodos em branco. Em ambos, registre S10 e R0 e verifique o foco após cada envio e o identificador compartilhado.

A suíte completa passou com 755 testes em 67 arquivos. Typecheck e lint direcionado passaram. Chrome percorreu o fluxo comparável a 320 px e o fluxo insuficiente a 640 px com fonte raiz a 200%, sem rolagem horizontal no estado final. Os envios foram acionados por Enter e o foco chegou a S10, R0 e à confirmação final. A verificação usou um servidor Vite isolado com configuração sintética, PWA desativada e requisições da página limitadas ao servidor local. Leitor de tela, aparelho físico e persistência entre sessões permanecem fora da evidência obtida.

### Registro estruturado e roteiro de revisão

S10 conserva uma cópia dos dois registros de medida, do escopo, dos limites e do parecer aceito. A interface apresenta as observações inicial e final em blocos separados. R0 usa a conclusão da avaliação registrada. O teste unitário altera as entradas originais e registra uma nova versão dos critérios para conferir que a avaliação anterior conserva os dados e sua conclusão.

| Pergunta para revisão | Onde conferir | Condição de aceite |
|---|---|---|
| A conclusão depende apenas de observações pertencentes ao projeto? | `project-assessment.ts` e `project-assessment.test.ts` | Rejeitar etapas invertidas e observações de outro pacote, adaptação ou versão. |
| A avaliação anterior fica intacta diante de novas entradas? | Teste de histórico em `project-assessment.test.ts` | Preservar período, parecer, resultado, identidade e versão anteriores. |
| O fluxo chega a R0 com os dois resultados possíveis? | Teste parametrizado em `DemoSuaSemana.test.tsx` | Persistir em memória o cálculo ou a insuficiência exibidos em S10 e preservar a referência em R0. |
| O histórico permite distinguir revisão aceita de revisão que pediu ajuste? | Na demo, abra “Revisões anteriores da aplicação” e depois o registro de S10. | Mostrar os pareceres nas revisões corretas e usar somente a aceita em S10. |

Para repetir os testes deste recorte, execute `bun run test src/lib/demo/sua-semana/project-assessment.test.ts src/pages/DemoSuaSemana.test.tsx`. A verificação anterior no Chrome documenta a rodada de histórico. Para revisar visualmente os novos blocos de medida, repita o roteiro de navegador acima.

Nesta rodada, `bun run test` passou com 756 testes em 67 arquivos. `bun run typecheck` e o lint dos arquivos alterados também passaram.
