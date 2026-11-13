# Game da Felicidade - Prompts de execução e revisão

Versão 1.0 | 18/09/2026 | Português do Brasil

Estes prompts executam o plano em cinco macro-ondas. São portáveis para uma IA de desenvolvimento com acesso ao repositório; não pressupõem Kiro, Lovable ou outro executor. Leia o Prompt Mestre e acrescente apenas a onda ativa. Os documentos deste pacote já existem: a tarefa é implementá-los e mantê-los coerentes, não solicitar que outra IA os escreva novamente do zero.

O pacote é uma proposta técnica e pedagógica. Decisões DM01-DM08 continuam identificadas para ratificação no contrato antes de sua aplicação institucional. Não apresentar um recurso planejado como existente.

## 1. Prompt Mestre de continuidade

```text
Você trabalha no Game da Felicidade, do Instituto Felicidade para Todos.
Repositório único desta tarefa:
https://github.com/minhafelicidadebr/claude-code-educ.felic-junho-2026.git

Objetivo: concluir jornadas de aprendizagem, cooperação e gestão em uma temporada de dez semanas, com acesso correto, registros persistentes, revisão, avaliação e orientação contextual.

Fontes de trabalho:
1. Framework original fornecido pelo responsável, com 156 páginas.
2. 01_Plano_por_Ondas.md.
3. 02_Caderno_da_Temporada.md.
4. 03_Matriz_de_Acessos_e_Homologacao.md.
5. Manuais 04-11 e 13_Contrato_da_Temporada.json.
6. CLAUDE.md, HANDOFF.md e instruções aplicáveis do repositório atual.

Base examinada: 696ee75770e90d3384fd9b7c0fed663e396ff6eb. Primeiro verifique o commit atual e o diff desde essa base. Se houver mudanças, atualize apenas os achados afetados. Não faça uma nova auditoria integral sem necessidade e não copie regras de VitalOS, Olga ou outros projetos.

Aplique comparação estruturada de alternativas: identifique o problema e os critérios; compare até três soluções plausíveis; descarte as que violam acesso, integridade ou escopo; registre decisão resumida e trade-offs. Não exponha raciocínio interno detalhado, não simule consenso de especialistas e não prometa perfeição.

Execute a onda inteira de forma autônoma dentro do escopo autorizado. Faça plano curto, implemente, verifique e prepare a entrega revisável. Não interrompa por decisões reversíveis de implementação nem pergunte a cada arquivo. Respeite decisões institucionais, metodologia, dados reais, publicação, cobrança e operações destrutivas conforme autorização vigente. Prepare tudo o que puder antes de solicitar uma decisão realmente necessária.

Regras técnicas:
- Use branch isolada e preserve alterações existentes do usuário.
- Use Bun e o lockfile do projeto. Não misture npm/yarn/pnpm para instalar dependências.
- Leia scripts atuais antes de executar comandos. Migrations aplicadas são imutáveis; mudanças são forward-only, com justificativa, preflight e rollback operacional seguro.
- Não use o backend de produção como ambiente de teste; resolva configuração de ambiente antes de testes de escrita.
- Não exponha secrets, respostas de questionários ou dados privados em logs, prompts, fixtures ou capturas.
- Menu e guardas do cliente não substituem autorização no servidor.
- Não reabra RPC de respostas brutas ao navegador para corrigir uma falha de consumidor.
- Não altere itens, escala, fatores, elegibilidade, limiares, consentimento ou certificação por aproximação. Registre decisão pendente e implemente interfaces sem ativar contrato não aprovado.
- Não trate tela demonstrativa, teste ignorado, percentual visual ou status local como funcionalidade comprovada.
- Prefira reutilizar estruturas válidas a criar sistema paralelo. Justifique mudanças em rotas, package.json, migrations e edge functions.
- Não implemente predição clínica com frequência de uso; não converta pontos, check-ins ou respostas favoráveis em medida de aprendizagem.

Contrato de uma entrega: objetivo, perfil e vínculo elegíveis, organização/escola/turma/temporada, abertura e prazo, duração, passos, formatos acessíveis, evidência mínima, revisor, rubrica, estado, próxima ação e histórico. O contrato JSON do pacote é fonte de conteúdo; não é migration nem autorização para gravar no banco remoto.

Verificação proporcional ao risco:
- Rode typecheck, testes relevantes e build conforme os scripts atuais; execute gates obrigatórios do projeto.
- Teste autorizações positivas e negativas com identidades sintéticas distintas; simular papel visual de admin não prova isolamento.
- Teste persistência, reenvio, concorrência e recuperação nos fluxos alterados.
- Verifique UX dos estados relevantes e acessibilidade, sem reexecutar testes não afetados indefinidamente.
- Teste não executado deve ser declarado, com causa e consequência.

Ao final, entregue em português:
1. O que agora pode ser feito por cada perfil afetado.
2. Arquivos e migrações alterados, com motivo e risco.
3. Critérios da onda atendidos e evidência por critério.
4. O que permanece parcial, demonstrativo, bloqueado ou não avaliado.
5. Demonstração curta de uma jornada inteira, sem dados reais.
6. Documentos e manuais atualizados na mesma mudança.
7. Próxima ação concreta, sem declarar produção pronta apenas porque o CI passou.

Não faça merge direto na main ou publicação sem a autorização aplicável. Um pacote pronto para revisão é uma entrega completa da implementação autorizada.
```

## 2. Onda O1 - Base confiável e acesso correto

```text
Execute O1 do plano, usando o Prompt Mestre.

Resultado: os oito perfis têm contexto e capacidades explícitos; menus, rotas, ações e dados são coerentes; o ambiente de validação é isolado.

Comece pelos achados AC01-AC07. Confira o estado atual de rbac.ts, AppRoutes.tsx, RouteWrappers.tsx, routePermissions.ts, useAuthorization, useAuth e demo-role. Compare autorização de rota com ação e com o banco. Inspecione os consumidores relevantes antes de mudar contratos.

Entregas:
A. Fonte canônica de capacidades, escopos e elegibilidade, com deny-by-default para ações desconhecidas. Não inferir acesso total a partir de uma hierarquia de papéis.
B. Navegação derivada da capacidade; URL direta e operações remotas respeitam o mesmo contrato. Professor fica limitado a atribuições; gestor à escola; rede à organização autorizada; parceiro ao projeto; família ao vínculo e finalidade explicitamente permitidos.
C. Separação entre participação do trabalhador e gestão ocupacional. FUNCIONARIO precisa participar da campanha elegível sem ganhar acesso à gestão ou às respostas alheias.
D. Correção das policies amplas de tarefas/checkpoints/readiness e embaixadoria. Revisão, publicação e XP não podem ser livremente controlados pelo cliente. Testar mudança de IDs e campos de validação.
E. Ambiente determinado por configuração validada; falha de configuração não pode enviar escrita silenciosamente à produção.
F. Registro das decisões DM01-DM08 com proposta, responsável, status e versão. Implementar flags de capacidade e conteúdo de indisponibilidade até contratos dependentes estarem definidos.

Dados de homologação: duas organizações, duas escolas por organização, duas turmas por escola e oito identidades reais de teste em termos de papel efetivo. Tudo sintético e isolado.

Casos obrigatórios: URL direta, API/RPC direta, troca de org/school/team/season, atribuição docente, tentativa de autoelevação, usuário sem vínculo, sessão expirada, revogação, exportação e respostas de grupos insuficientes. Não aprovar isolamento por inspecionar apenas a UI.

Aceite: ações permitidas funcionam; ações proibidas não alteram dados nem retornam conteúdo indevido; cenários não executados permanecem fora da alegação de prontidão. Preparar D1 com contrato e evidências concretos, mantendo autonomia sobre trabalho reversível independente.
```

## 3. Onda O2 - Temporada e aprendizagem persistente

```text
Execute O2 após os contratos necessários de O1. Use o Prompt Mestre.

Resultado: uma semana inteira funciona de orientação a entrega, feedback e retomada, para os perfis envolvidos.

Reutilize season_tasks, checkpoints e estrutura de evidências após correção de escopo. Antes de criar tabelas, faça mapa das existentes e escolha uma fonte canônica. Não criar mais um motor paralelo de temporada.

Implemente:
1. Definição versionada de atividades e instâncias por turma/temporada; vínculos entre entrega, revisão e rubrica.
2. P0, S01-S10 e R0 conforme contrato; calendário escolar, datas reais, fuso e feriados. Capítulos narrativos não são semanas adicionais.
3. Persistência do LoopSemanal e dos desafios familiares; retomada após logout, refresh e interrupção.
4. Estados: disponível, em andamento, enviada, em revisão, ajuste solicitado, validada, dispensada com justificativa e encerrada. Atraso é calculado; histórico preserva datas e versões.
5. Evidência mínima em formatos equivalentes, com confirmação real de recebimento, fila de revisão e próxima ação.
6. Home por perfil com próximo passo, prazo, entrega esperada e ajuda; instruções dos manuais no contexto certo.
7. Trilha de 12 temas distribuída em S03-S06. Mostrar carga real e não anunciar todo o programa como apenas uma hora semanal.
8. Operação offline somente quando integridade e segregação estiverem comprovadas. Se houver limitação, oferecer fluxo impresso aprovado e reconciliação explícita, sem falsa confirmação.

Requisitos de integridade: idempotência de submissão; versão de evidência; autoria; transições no servidor; revisão sem autoaprovação; conflito simultâneo explícito; dado de uma conta não migra para a fila de outra.

Testes essenciais: refresh não perde tarefa; enviar duas vezes não duplica; correção preserva versão anterior; professor não revisa turma alheia; logout não expõe registro; retorno offline é conciliado uma vez; campo obrigatório e erro de rede são compreensíveis; ampliação de texto preserva ações.

Aceite: executar uma semana sintética completa e demonstrar todas as transições, incluindo ajuste e recuperação. Atualizar manuais de acordo com a interface real e marcar o que ainda depende de O3/O4.
```

## 4. Onda O3 - Cooperação e transformação

```text
Execute O3 usando o Prompt Mestre.

Resultado: a turma produz, outras turmas aplicam, um projeto é executado e a prática pode ser replicada com autoria e resultado.

Reconciliar embaixadoria_content, embaixadoria_assignments, embaixadoria_submissions e prova_rede_progress antes de implementar. Determinar quais contratos serão canônicos e como preservar dados existentes. Não ativar migrations sem observar as regras do ambiente.

Entregas:
- Sorteio auditável e transacional com uma atribuição por turma e cobertura dos temas do catálogo aprovado; testar mais turmas que temas e menos turmas que temas.
- Troca consensual de tema em 48 horas, validada pela coordenação, com cobertura preservada, fuso e indisponibilidade tratados explicitamente.
- Pacote com conteúdo, guia de uma página, desafio de 3-7 dias, evidência, fontes e acessibilidade. Revisão de rascunho separada de publicação.
- Prova de rede: três origens distintas, uma prática aplicada de cada, evidência e revisão. Consumo sem aplicação não conclui. Escola pequena pode participar de intercâmbio entre escolas.
- Projeto ODS completo: ficha, aprovação, tarefas, responsáveis, recursos, execução, medida inicial/final, limitações e ficha de replicação.
- Ação real de replicação na vitrine: origem, autoria, adaptação, contexto, aplicação e resultado. Preservar histórico; download não conta como aplicação.
- Jornada de parceria com oferta, aceite, compromisso, entrega e encerramento, limitada ao projeto vinculado.
- Recompensas por evento validado no servidor, com chave única de concessão e reversão auditada. Não premiar respostas íntimas ou humor; não duplicar XP em reenvio.

Cenários: duas trocas concorrentes, prazo expirado, cancelamento, publicação indevida por estudante, professor sem atribuição, três origens repetidas, evidência recusada, projeto sem medida, parceiro encerrado, replicação sem aplicação e dupla requisição de recompensa.

Aceite: jornada sintética com duas escolas, turma produtora e turmas aplicadoras; pacote publicado com revisão; prova completa; projeto executado; replicação confirmada. Registrar o que é demonstração e o que é persistência real. Não usar documentos manuais como prova de que a automação existe.
```

## 5. Onda O4 - Gestão, avaliação e continuidade

```text
Execute O4 usando o Prompt Mestre.

Resultado: o painel orienta ação com dados corretos, critérios explicáveis e decisões rastreáveis.

Implemente o dicionário M01-M14 do Caderno, com numerador, denominador, período, fonte e limitações. Preserve a separação entre participação, aprendizagem, aplicação e bem-estar. Não misture instrumentos, versões, temporadas ou públicos. Sem dados é não calculável, não zero.

Revisar funções agregadoras, supressão por célula e proteção contra reconstrução. O limiar aplicável depende do contrato aprovado por público/instrumento; n=5 não é regra universal nem garantia absoluta de anonimato. Nunca restaurar acesso do navegador a respostas brutas de campanha.

Integrar certificação a um motor canônico e versionado, utilizado por UI, API e relatório. Conferir divergências do framework antes de fixar critério. Separar submissão, parecer, emissão e eventual revogação. Gestor não aprova automaticamente o selo de sua própria escola. XP não substitui evidência.

Conectar reciclo a tarefas reais, responsáveis e decisões. Substituir estados demonstrativos por dados ou rotulá-los claramente fora da operação. Trilha de auditoria deve refletir eventos reais; não chamar blocos locais de cadeia imutável.

IA: priorizar redação de instruções, explicação de conteúdo autorizado e apoio ao feedback. Usar fontes aprovadas e versão; evitar envio de dados pessoais desnecessários. Toda recomendação para decisão pedagógica ou institucional deve ser revisável. Não afirmar diagnóstico, predição científica ou impacto causal com base em uso do app. Rever componentes de risco e suas mensagens antes de disponibilização.

Avaliar IA com conjunto sintético versionado: correção factual, aderência às fontes, adequação à idade/contexto, clareza, privacidade, resposta a injeção de instruções, ausência de inferência clínica indevida e comportamento sem fonte. Registrar custo e latência medidos; log com custo zero por omissão não prova gratuidade.

Aceite: painel e exportação reproduzem os mesmos fatos; célula insuficiente permanece protegida; regra de certificação explica cada resultado; exemplos com perdas e ausência de melhora não são convertidos em sucesso; IA cita fonte disponível ou reconhece limite.
```

## 6. Onda O5 - Homologação e operação assistida

```text
Execute O5 usando o Prompt Mestre.

Resultado: pessoas dos oito perfis conseguem concluir as tarefas principais, com suporte, acesso equivalente e evidência operacional.

Primeiro faça ensaio sintético da temporada inteira. Um relógio acelerado testa transições, não comprova aprendizagem de dez semanas. Produza relatório H01-H15 com PASSOU, FALHOU, NÃO EXECUTADO ou NÃO APLICÁVEL COM JUSTIFICATIVA.

Verifique 320, 375, 768 e 1280 px; teclado, foco, ampliação de texto, reflow, rótulos e mensagens de erro; leitor de tela nas jornadas essenciais; conectividade intermitente e dispositivo compartilhado. Corrija falhas que bloqueiam entrega, compreensão ou proteção de dados.

Prepare formação de 8h para gestores e 4h para professores conforme os manuais. Para cada perfil, teste se consegue localizar próxima ação, prazo, formato, entrega e apoio. Uma amostra formativa pequena identifica problemas; não a apresente como prova universal de usabilidade.

Preencha datas e contatos institucionais nos materiais de distribuição. Confirme capacidade de revisão e suporte. Não enviar convites reais ou iniciar coleta de dados sem a autorização aplicável ao piloto.

Preparar D2: escopo da temporada, escolas/público, recursos habilitados, contratos, critérios atendidos, falhas remanescentes, plano de apoio e recuperação. A decisão humana deve receber material concreto pronto.

Durante a temporada autorizada, acompanhar M01-M14 com a periodicidade pactuada. Registrar carga real, barreiras e exemplos de aprendizagem. Na S10, preparar D3 com realizado, não realizado, resultados, limites, custos e proposta de continuidade. Não declarar impacto causal a partir de antes/depois simples.
```

## 7. Prompt para revisão interdisciplinar da entrega

```text
Avalie o pacote e as evidências de implementação do Game da Felicidade como uma revisão interdisciplinar estruturada. Não alegue que especialistas reais participaram. Não dê nota alta por linguagem sofisticada, quantidade de páginas ou volume de funcionalidades.

Para cada eixo - pedagogia, metodologia, engenharia, acesso e dados, UX/inclusão, operação e negócio - responda:
1. Qual requisito está sendo avaliado?
2. Qual evidência verificável o sustenta?
3. O que a evidência não permite concluir?
4. Existe contradição entre framework, código, teste, painel e manual?
5. Qual correção mínima e qual critério demonstram resolução?

Use atendido, parcialmente atendido, não atendido e não avaliado. Classifique severidade e explique a consequência para um perfil concreto. Falha crítica de acesso, perda de entrega ou metodologia inválida não pode ser compensada pela média de outros eixos.

Confira especialmente: dez semanas versus capítulos e eventos; 12 temas versus taxonomia técnica; cada turma produtora e aprendiz de três outras; carga docente; acesso do funcionário; privacidade familiar; escopo do parceiro; aprovação e certificação; dados ausentes; grupo insuficiente; distinção entre aprendizagem, participação e bem-estar.

Termine com até cinco ações prioritárias, cada uma com responsável sugerido, dependência, evidência de aceite e consequência se não for feita. Não invente testes executados, credenciais acadêmicas, revisão ética ou validação científica.
```

## 8. Prompt para atualizar os manuais após uma mudança

```text
Atualize apenas os manuais afetados pela mudança implementada.
Fonte: código do commit atual, jornada homologada, contrato da temporada e Caderno.

Para cada perfil, confirme: nome real da ação, contexto permitido, objetivo, passos, prazo, entrega, confirmação, retorno, alternativa acessível e apoio. Compare com menu, rota e servidor. Não escrever instrução para botão que não existe ou não funciona.

Mantenha a estrutura: missão; quatro primeiros passos; acesso e limites; agenda semanal; exemplo aplicado; entrega/revisor; avaliação; dificuldade; contatos. Preserve IDs E00-E11 e S01-S10. Se mudar prazo, carga, tema ou rubrica, atualize a fonte canônica e todos os documentos dependentes.

Use português simples, adequado ao perfil. Não incluir nome de tabela, API, modelo de IA ou detalhe de implementação no fluxo do participante, salvo quando necessário para decidir. Registre versão, data, capacidades habilitadas e alterações relevantes.

Verifique consistência textual e visual dos arquivos finais. Teste compreensão por tarefa: o leitor encontra o que fazer, quando entregar e como pedir ajuda? Se não, simplifique a orientação sem apagar limites importantes.
```

## 9. Registro de conclusão de cada onda

```text
ONDA:
COMMIT E BRANCH:
AMBIENTE:
FUNCIONALIDADE AGORA DISPONÍVEL:
PERFIS E ESCOPOS AFETADOS:
CRITÉRIO DE ACEITE -> EVIDÊNCIA -> RESULTADO:
TESTES NÃO EXECUTADOS E CONSEQUÊNCIA:
DECISÕES METODOLÓGICAS PENDENTES:
MIGRAÇÕES E PROCEDIMENTO DE RECUPERAÇÃO:
MANUAIS ATUALIZADOS:
RISCOS REMANESCENTES:
PRÓXIMA AÇÃO:
```

Não preencher esse registro com “100% pronto” sem enumerar os critérios e suas evidências. A unidade de avanço é uma jornada que passou a funcionar com integridade, e não a quantidade de linhas geradas.
