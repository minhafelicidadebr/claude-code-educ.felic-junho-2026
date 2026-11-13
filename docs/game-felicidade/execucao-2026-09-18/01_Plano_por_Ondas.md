# Game da Felicidade

## Plano de desenvolvimento por ondas

**Versão 1.0 | 18 de setembro de 2026 | Instituto Felicidade para Todos**

**Decisão recomendada:** completar uma temporada educacional verificável, com acesso correto, entregas persistentes e feedback, antes de ampliar o catálogo ou a automação de IA. O valor central é permitir que uma comunidade aprenda, pratique, transforme seu contexto e demonstre o que realizou.

Este é um plano proposto de desenvolvimento e operação. Não é uma declaração de que o sistema está pronto, uma validação científica do produto ou um parecer de um comitê que já se reuniu. A análise combina o framework original de 156 páginas, a auditoria anterior e leitura adicional de permissões e fluxos. Base de código: commit **696ee75770e90d3384fd9b7c0fed663e396ff6eb**, confirmado no GitHub em 18/09/2026. Nenhuma alteração foi feita no aplicativo ou no banco remoto.

### Como usar este pacote

Leia este plano para decidir sequência e investimento. Use o Caderno da Temporada para coordenar as dez semanas. A Matriz de Acessos orienta desenvolvimento e homologação. Entregue a cada pessoa somente o manual de seu perfil. Os prompts traduzem as ondas em trabalho técnico com evidências de conclusão. As versões Markdown são editáveis; o contrato JSON mantém os mesmos identificadores de semanas, perfis e entregas.

## 1. Escolha de caminho inspirada em ToT

A comparação abaixo resume alternativas e critérios de decisão. Não apresenta raciocínio interno passo a passo. Priorizam-se segurança, continuidade da jornada, aprendizagem observável, inclusão, custo de operação e possibilidade de auditoria.

| Caminho considerado | Benefício e limite | Decisão |
| --- | --- | --- |
| Mais telas, conteúdos e IA primeiro | Aumenta variedade e apelo demonstrativo; amplia jornadas incompletas e custo de manutenção | Adiar expansão não essencial |
| Refazer toda a arquitetura | Pode uniformizar a base; posterga entrega e descarta componentes úteis | Evitar reescrita ampla sem evidência |
| Completar jornadas em ondas integradas | Preserva investimento, fecha dependências e mede valor real por perfil | Caminho recomendado |

**Regra de poda:** uma solução não avança se expõe dados fora do escopo, troca metodologia sem registro, simula entrega concluída ou depende de uma capacidade ainda inexistente para cumprir uma obrigação semanal. Uma ideia promissora pode permanecer no roteiro futuro sem ser apresentada como disponível.

**Regra de decisão:** preferir a menor mudança que conclua o fluxo inteiro: orientar, executar, registrar, revisar, devolver e acompanhar. Uma tela bonita sem confirmação de salvamento não conclui esse fluxo.

## 2. O que preservar e o que completar

Há uma base aproveitável: React, TypeScript, componentes de interface, Supabase, papéis definidos, academia com progresso persistente, missões coletivas, publicação de embaixadorias, cadastro de projetos ODS e estruturas de operação da temporada. A proposta preserva essas partes e verifica os contratos entre elas.

| Evidência no código | Implicação para o desenvolvimento |
| --- | --- |
| Oito perfis e navegação diferenciada; várias rotas usam apenas autenticação | Unificar autorização por ação e escopo, com verificação no servidor |
| Loop semanal e desafios de família guardam conclusão em estado local | Persistir evidência e progresso antes de usar em auditoria |
| Embaixadoria possui conteúdo, revisão e publicação; prova de rede e troca não estão integradas à jornada observada | Completar intercâmbio e validação; resolver tabelas concorrentes |
| Cadastro ODS possui diagnóstico, meta e indicador; fluxo observado não completa atualização e tarefas | Implementar projeto até execução, medição e revisão |
| Vitrine mostra práticas; botão de replicação sem ação | Criar vínculo entre prática original, adaptação e resultado |
| Temporada possui tarefas e checkpoints persistentes; percentual simples de itens concluídos | Distinguir progresso de cumprimento dos critérios pedagógicos |
| NR-1 e educação coexistem; Funcionário está fora das rotas corporativas | Criar uma jornada de participação do trabalhador separada de gestão ocupacional |

Esses achados são de inspeção estática. Não equivalem a teste de todos os papéis em produção. Os detalhes e links estão na Matriz de Acessos.

## 3. Arquitetura da experiência desejada

**Contrato central de uma ação:** objetivo de aprendizagem; perfil elegível; escola/turma/temporada; abertura e prazo; instruções; duração estimada; formatos acessíveis; entrega esperada; revisor; rubrica; estado; próxima ação; histórico. Toda funcionalidade principal deve conseguir responder a esses campos.

### Uma página inicial útil para cada perfil

O primeiro bloco responde: **o que faço agora, por quê, até quando e como sei que entreguei?** Abaixo ficam progresso da semana, retorno recebido e ajuda. Gestão vê pendências de decisão; professor vê sua fila de revisão; estudante vê sua próxima prática; família vê seu convite; parceiro vê seu compromisso; funcionário vê a atividade elegível no horário combinado.

**Estados propostos:** planejada, disponível, em andamento, enviada, em revisão, ajuste solicitado, validada, dispensada com justificativa e encerrada. Atraso é uma condição calculada pelo prazo, não um rótulo moral. Alterar prazo preserva data original, motivo e responsável. Reenvio cria versão; não apaga feedback anterior.

### Três jornadas que precisam se encontrar

| Jornada | Fluxo completo | Prova de conclusão |
| --- | --- | --- |
| Individual | Entender, praticar, explicar, receber retorno e reaplicar | Evidência adequada ao objetivo e nova tentativa quando necessária |
| Coletiva | Pactuar, distribuir funções, produzir, testar com outra turma e melhorar | Produto revisado, cooperação registrada e aplicação confirmada |
| Gestão | Preparar, acompanhar exceções, remover barreiras, avaliar e planejar continuidade | Decisão fundamentada, responsável, prazo e registro do resultado |

Não misturar acesso administrativo com permissão para ler respostas pessoais. Dados educacionais, questionários de bem-estar, dados ocupacionais e informações comerciais têm finalidades e contratos distintos.

## 4. As cinco macro-ondas

As ondas são blocos de engenharia; as semanas são blocos da experiência educacional. **Cinco ondas não significam cinco semanas de aula.** As faixas de esforço são hipóteses para uma equipe com um profissional de aplicação e um de backend, apoio de QA/UX e responsável pedagógico disponíveis. Devem ser recalibradas após a primeira onda; não são orçamento ou promessa de prazo.

| Onda | Resultado que o cliente percebe | Faixa inicial de calendário técnico |
| --- | --- | --- |
| O1 Base confiável e acesso correto | Cada pessoa entra no contexto certo e encontra orientação coerente | 2-3 semanas |
| O2 Temporada e aprendizagem persistente | As tarefas semanais são entregues, revisadas e retomadas | 2-3 semanas |
| O3 Cooperação e transformação | Embaixadoria, prova de rede e ODS chegam à aplicação real | 3-4 semanas |
| O4 Gestão, avaliação e continuidade | Painéis explicam os dados e apoiam decisões e devolutivas | 2-3 semanas |
| O5 Homologação e operação assistida | Todos os perfis concluem suas jornadas e recebem suporte | 1-2 semanas técnicas, mais acompanhamento das 10 semanas letivas |

Faixa sequencial técnica: **10-15 semanas**, sujeita a acesso ao ambiente, complexidade dos contratos e capacidade da equipe. A observação de uma temporada real não pode ser comprimida em testes de software. Conteúdo e formação podem ser preparados durante as ondas; desenvolvimento concorrente não deve editar as mesmas áreas sem coordenação.

### O1 Base confiável e acesso correto

**Entrega:** uma política canônica de ações e escopos usada no menu, nas rotas, na API/RPC e no banco; entrada por convite e vínculo; calendário e catálogo versionados; indicação de capacidades disponíveis; plano de homologação com identidades sintéticas.

**Trabalho:** reconciliar rbac.ts, routePermissions.ts e AppRoutes.tsx; impedir elevação de papel no cliente; vincular professor às suas turmas; gestor à sua escola; rede às organizações autorizadas; família a convites e materiais permitidos; parceiro aos projetos contratados. Rever policies de season_tasks e embaixadoria_content, funções agregadoras e permissões de exportação. Configurar ambiente sem depender de URL fixa do Supabase. Tratar elegibilidade, privacidade, instrumentos e faixas etárias por contrato próprio.

**Pronto quando:** oito identidades sintéticas executam ações permitidas e recebem negação verificável nas proibidas; troca de escola, URL direta, RPC e sessão expirada não ampliam acesso; ausência de vínculo não vira estudante por conveniência; questionários não misturam versões ou públicos; nenhum fluxo bloqueado é anunciado como liberado.

**Evidência:** matriz executada, casos positivos e negativos, artefatos de CI do commit, scripts reprodutíveis, registros sem dados pessoais e mapa de permissões migradas. Se não houver banco isolado disponível, declarar testes de banco pendentes e manter o recurso fora da homologação operacional.

### O2 Temporada e aprendizagem persistente

**Entrega:** preparação, semanas 1-10 e reciclo com tarefas por perfil; loop semanal e missão de família persistentes; retomada após interrupção; revisão docente; manual contextual com versão.

**Trabalho:** reutilizar season_tasks e checkpoints após revisar o escopo; separar definição da atividade, instância da turma e submissões; identificar temporada em todos os registros; motor de prazos com fuso configurável e calendário escolar; trilha âncora de 12 temas; notificações com limite e resumo; sincronização segura ou alternativa impressa formal. Organizar 13 capítulos narrativos dentro do calendário, sem inventar 13 semanas.

**Pronto quando:** uma pessoa inicia, sai e retorna sem perder progresso; uma entrega enviada duas vezes gera uma submissão lógica; professor devolve ajuste e estudante reenvia; tarefa de outra turma é negada; prazos alterados permanecem auditáveis; pausa, ausência e adaptação acessível têm caminho de recuperação.

**Evidência:** execução de uma semana com todos os estados, testes de idempotência e concorrência, validação de calendário, captura de revisão e reconciliação de dados online/offline. O ambiente simulado pode acelerar relógio; isso não comprova retenção de aprendizagem.

### O3 Cooperação e transformação

**Entrega:** sorteio equilibrado de embaixadorias, troca em 48 horas, pacote de conteúdo, três experiências com outras embaixadorias, projeto ODS executável e replicação com autoria preservada.

**Trabalho:** escolher um modelo canônico entre as tabelas existentes e migrar sem perda; sorteio transacional e auditável com cobertura dos temas; troca consensual sem reduzir cobertura; professor publica após revisão. Cada turma produz seu tema e aprende com três outros. Projeto ODS recebe tarefas, responsáveis, recursos, medida inicial, execução e resultado. Replicação cria vínculo com a prática original, adaptação e evidência de aplicação. XP nasce de evento validado no servidor, com reversão auditada.

**Pronto quando:** duas solicitações simultâneas não duplicam atribuição; troca expirada é negada e registra motivo; três práticas distintas validadas completam a prova de rede; não é possível revisar a própria entrega; reenvio não duplica XP; projeto passa de rascunho a revisado com tarefas concluídas e medição documentada; botão de replicar produz um registro utilizável.

**Evidência:** percurso completo entre turmas sintéticas de escolas diferentes, teste de poucos temas disponíveis, ausência de conectividade, revisão recusada e repetição de requisição. A troca inter-escolar publica apenas conteúdo educacional autorizado, nunca respostas individuais de questionários.

### O4 Gestão, avaliação e continuidade

**Entrega:** painel com denominadores explícitos, devolutivas compreensíveis, avaliação de aprendizagem separada de participação e bem-estar, certificação explicável e plano para a temporada seguinte.

**Trabalho:** toda consulta agrega por organização, escola, turma autorizada, temporada, instrumento e versão; aplicar limiar por célula e supressão complementar conforme contrato aprovado. Ausência de dados é ausência de dados. Integrar critérios de certificação à mesma fonte usada por interface e exportação. Substituir auditoria demonstrativa por eventos reais. IA ajuda a explicar e organizar evidências, com fontes e revisão humana; não emite diagnóstico, certificação ou inferência clínica a partir de frequência de uso.

**Pronto quando:** painel e relatório concordam com o mesmo conjunto de dados; grupo insuficiente não revela escore nem metadados que permitam reconstrução; critérios não atendidos são explicados; não há selo baseado apenas em XP; comparação temporal declara mudança de composição e perdas; gestores encontram uma ação, um responsável e um prazo para cada prioridade.

**Evidência:** fixtures de agregação, reconciliação de relatório, casos de dados faltantes, revogação de certificado e teste de IA com solicitações indevidas. Indicador de engajamento não pode ser chamado de previsão científica de sofrimento.

### O5 Homologação e operação assistida

**Entrega:** ensaio completo com oito perfis, formação dos responsáveis, materiais imprimíveis, suporte e uma temporada acompanhada com escolas selecionadas.

**Trabalho:** executar percursos em 320, 375, 768 e 1280 px, teclado, ampliação de texto, leitor de tela e conexão intermitente; verificar exclusão e troca de conta em dispositivo compartilhado; treinar gestores em 8h e professores em 4h; testar compreensão dos manuais por tarefa. Ensaiar o ciclo acelerado com dados sintéticos. Só iniciar participação real quando os contratos correspondentes e os critérios de liberação estiverem atendidos.

**Pronto quando:** cada perfil consegue identificar a próxima ação, entregar e localizar o retorno; nenhuma falha crítica de acesso permanece; fluxos essenciais passam sem assistência indevida; suporte possui responsáveis e prazos comunicados; há plano de recuperação de incidentes e de inclusão de quem não tem dispositivo.

**Evidência:** relatório de homologação com denominador de testes, falhas remanescentes, decisões e responsáveis; avaliações de aprendizagem e carga de trabalho do piloto; reunião de continuidade ao término da semana 10. Dados reais só são coletados nas condições aprovadas para o programa.

## 5. Três decisões de liberação e autonomia entre elas

**D1 Contrato da temporada, após O1:** responsável pelo produto, coordenação pedagógica e responsáveis pelos dados confirmam o contrato versionado. Questões de privacidade ou metodologia não são decididas silenciosamente por uma IA. O desenvolvimento de funcionalidades não dependentes pode continuar.

**D2 Início da temporada assistida, após O2-O5 técnicas:** testar o ciclo inteiro com dados sintéticos e verificar o escopo efetivamente disponível. A liberação identifica escolas, público, instrumentos, calendário e limites. Preparar o material concreto antes de pedir a decisão humana.

**D3 Continuidade e escala, ao final da temporada:** avaliar experiência, aprendizagem, carga docente, barreiras e qualidade das evidências. Aprovar, adaptar ou suspender elementos específicos. Não converter engajamento alto em prova automática de impacto.

Entre essas decisões, a equipe executa tarefas reversíveis de sua onda, resolve defeitos, atualiza documentos e apresenta evidências sem solicitar confirmação para cada arquivo. Publicação, dados reais, mudanças científicas e operações irreversíveis seguem a autorização aplicável ao projeto.

## 6. Decisões metodológicas que o framework precisa explicitar

| ID | Questão observada | Proposta e responsável |
| --- | --- | --- |
| DM01 | 10 semanas, 13 capítulos e reciclo de 2 semanas | Dez semanas letivas; preparação anterior; capítulos 10-11 no fechamento e 12 na continuidade. Coordenação pedagógica valida calendário anual |
| DM02 | 12 temas originais versus 6 módulos de embaixadoria no app | Preservar 12 temas pedagógicos; mapear explicitamente para a taxonomia técnica. Produto e pedagogia versionam o catálogo |
| DM03 | Toda turma é embaixadora, mas o texto cita turmas não embaixadoras | Cada turma produz um tema e aprende com três outros. Escola pequena usa intercâmbio de rede |
| DM04 | Rotina descrita como cerca de 1h; soma e trilha excedem esse tempo | 65-80 min nas semanas comuns; 95-105 min nas semanas 3-6, antes de eventos. Confirmar integração curricular e medir carga |
| DM05 | Limiares de grupos variam por público no original | Definir por instrumento e público; não copiar n=5 para tudo nem afirmar que elimina reidentificação |
| DM06 | Bronze menciona melhora de 1 ou 2 indicadores em trechos diferentes | Congelar regra única antes da temporada; comissão avalia, instituição emite. Não inventar selo por aproximação |
| DM07 | Cooperação de 70% e rubrica com 10% específico de cooperação | Tratar desenho de atividades e peso de rubrica como medidas distintas; explicitar como verificar a meta de cooperação |
| DM08 | Acesso total do administrador e progresso do filho descrito de modo ambíguo | Administração operacional com menor privilégio; família acessa o que foi explicitamente autorizado, sem respostas íntimas |

Status das oito decisões: **propostas para ratificação no contrato**, não mudanças já aprovadas da metodologia. O Caderno usa essas propostas de modo consistente e identifica os pontos que condicionam a implantação.

## 7. Ciência da aprendizagem aplicada

Princípios de recuperação ativa, revisão espaçada, exemplos concretos e perguntas explicativas orientam o desenho das atividades. A literatura apoia esses princípios; não valida automaticamente este aplicativo ou sua gamificação. Referência: [IES - Organizing Instruction and Study](https://ies.ed.gov/ncee/wwc/PracticeGuide/1).

Feedback deve apontar a tarefa e a próxima tentativa, reservando tempo para o estudante agir sobre ele. Quantidade de comentários não mede qualidade. Referência: [EEF - Teacher Feedback](https://educationendowmentfoundation.org.uk/education-evidence/guidance-reports/feedback).

Oferecer formas alternativas de acesso, participação e expressão reduz barreiras; texto, áudio, desenho explicado e material impresso podem demonstrar o mesmo objetivo. Referência: [CAST - UDL Guidelines 3.0](https://udlguidelines.cast.org/).

**Aplicação autoral neste pacote:** cada semana contém uma pergunta recuperada da semana anterior, uma prática observável, uma explicação, um retorno e uma oportunidade de reaplicação. Os temas podem mobilizar competências gerais da BNCC indicadas pelo framework, mas cada escola deve mapear objetivos e componentes curriculares; citar BNCC ou ODS não comprova alinhamento curricular completo.

## 8. UX, narrativa e interação

**Narrativa:** a escola observa seu contexto, aprende em conjunto, realiza uma mudança e compartilha evidências. O adversário simbólico é a barreira enfrentada, nunca o aluno que não participou. A linguagem pode reconhecer território e cultura sem infantilizar adolescentes, trabalhadores ou famílias.

**Especificação de interface:** uma ação principal por cartão; verbos claros; tempo estimado e prazo completo; confirmação com data; estados salvos e pendentes distintos; feedback ao lado da entrega; ajuda contextual; navegação coerente entre computador e celular. Datas respeitam o fuso configurado pela escola. Cor nunca é o único indicador de status.

**Textos propostos:** “Seu registro foi recebido. A revisão está prevista para a data indicada”; “Falta explicar como a prática foi aplicada. Você pode responder em texto, áudio ou conversa registrada pelo professor”; “Ainda não há respostas suficientes para exibir este resultado”; “Este registro está neste dispositivo e ainda precisa ser sincronizado”. Só mostrar confirmação depois da persistência correspondente.

Para o app, adotar WCAG 2.2 AA como meta de homologação, verificando critérios aplicáveis de contraste, teclado, foco, reflow, rótulos, erros e tamanho de alvo. Um tamanho de fonte isolado não comprova acessibilidade. Para estes manuais, usar hierarquia consistente, texto selecionável e versão editável; PDF visualmente revisado não equivale a certificação PDF/UA. Referência: [W3C - WCAG 2.2](https://www.w3.org/TR/WCAG22/).

## 9. Inovações úteis e como validá-las

| Proposta | Valor esperado | Experimento e limite |
| --- | --- | --- |
| Passaporte de aprendizagem | Mostra o que a pessoa sabe explicar, praticar e transferir | Comparar compreensão com checklist de tarefa; não usar como perfil psicológico |
| Fila docente por exceção | Destaca atrasos de revisão e barreiras; reduz procura manual | Medir minutos por turma e qualidade do retorno; amostragem não substitui revisão das entregas críticas |
| Biblioteca de práticas com linhagem | Permite adaptar uma prática e devolver aprendizado à autoria original | Registrar origem, contexto, mudança e resultado; download não conta como replicação |
| IA como assistente editorial | Ajuda professor a redigir instruções acessíveis e feedback | Avaliar correção, fontes, adequação e necessidade de edição; revisão humana antes de publicação |
| Painel de barreiras de participação | Orienta transporte, horário, formato e conectividade | Trabalhar com agregados seguros; ausência não vira rótulo de risco individual |

Essas capacidades são propostas. A fila por exceção começa por regras transparentes; não precisa de modelo preditivo. Inovação só permanece no produto se melhora uma tarefa observável sem aumentar indevidamente carga, exclusão ou exposição de dados.

## 10. Serviço, SaaS e valor para o cliente

**Oferta institucional proposta:** implantação e formação; licença por rede/escola e escopo contratado; acompanhamento da temporada; relatório de aprendizagem e operação; comunidade de práticas e continuidade. A proposta comercial deve especificar unidades atendidas, participantes elegíveis, formação, suporte, instrumentos e exportações incluídos.

**Escola compra:** coordenação mais simples, materiais aplicáveis, visibilidade de entregas e apoio docente. **Rede compra:** governança consistente, comparação responsável, inclusão e replicação. **Família recebe:** orientação acessível e oportunidades de participação. **Parceiro recebe:** compromisso claro e retorno sobre sua contribuição, sem dados individuais de estudantes.

**Indicadores de sustentabilidade:** custo de implantação por escola; horas de formação e suporte; custo de infraestrutura e IA por escola ativa; margem de contribuição por contrato; renovação; tempo até a primeira entrega validada; carga docente. Preços e metas comerciais devem ser experimentados; não se prometem redução de adoecimento, aumento de produtividade ou retorno financeiro sem evidência específica.

**Fórmula de planejamento:** custo da temporada = implantação + formação + acompanhamento + infraestrutura + IA + materiais + suporte. Custo unitário usa escolas efetivamente atendidas como denominador e explicita despesas compartilhadas. A conclusão de pagamento não prova renovação automática; cobrança recorrente precisa de seu próprio contrato e testes.

## 11. Critérios de avaliação por um comitê

| Área | Pergunta de avaliação | Evidência necessária |
| --- | --- | --- |
| Pedagogia | O estudante explica, aplica e transfere o aprendido? | Produções, reaplicação e rubrica; não apenas acessos |
| Engenharia | A entrega persiste e respeita autorização e versão? | Testes de contrato e jornada; logs correspondentes |
| UX e inclusão | As pessoas concluem tarefas em seu contexto real? | Observação de uso, formatos alternativos e barreiras resolvidas |
| Metodologia | Instrumentos, públicos e comparações são coerentes? | Contrato versionado, limitações e responsável pela revisão |
| Governança | As decisões e exceções são rastreáveis? | Histórico, responsáveis, prazos e critérios de certificação |
| Negócio | O valor entregue cobre o custo de servir? | Custo real da operação, satisfação contextual e renovação |

Não calcular uma nota média que esconda falha crítica de acesso ou integridade. Cada área recebe: atendido com evidência, parcialmente atendido, não atendido ou não avaliado. “Não avaliado” não conta como aprovação.

## 12. Fontes e rastreabilidade

Framework fornecido: páginas 92-94 e 154, perfis; 147-152, cronograma e avaliação; 86, certificação; 123-126, acesso e operação offline; 135-144, avaliação e formação. As divergências são detalhadas no relatório de evolução de 17/09/2026.

Repositório: [commit de referência](https://github.com/minhafelicidadebr/claude-code-educ.felic-junho-2026/commit/696ee75770e90d3384fd9b7c0fed663e396ff6eb). O documento 03 aponta arquivos e achados verificáveis. As cinco ondas, a duração estimada, o protocolo de avaliação, as microcopies e a organização dos manuais são propostas autorais deste pacote.
