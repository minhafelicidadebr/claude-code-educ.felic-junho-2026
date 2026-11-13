# Game da Felicidade

## Matriz de acessos e homologação

**Versão 1.0 | 18 de setembro de 2026 | Base 696ee757**

**Resultado da verificação:** os oito perfis existem, mas a correspondência entre menus, rotas, ações e regras de dados ainda precisa ser concluída e testada. Não é possível afirmar que cada perfil já tem exatamente os acessos que lhe cabem.

Esta verificação é estática, baseada nos arquivos e migrations do repositório. Não foi executado login real de oito usuários nem consultada a configuração efetiva do banco remoto. “Rota permitida” não significa “dados acessíveis”; “menu oculto” não significa “acesso negado”.

## 1. Camadas que devem concordar

| Camada | Situação observada | Contrato desejado |
| --- | --- | --- |
| Identidade | useAuth busca um papel em user_roles com single(); permite papel demonstrativo em condições específicas | Papéis ativos explícitos e contexto validado; demonstração não é ensaio de isolamento |
| Navegação | rbac.ts filtra itens por perfil | Exibir a ação permitida e sua finalidade |
| Rota | AppRoutes usa P para muitos fluxos; P verifica login e onboarding | Guardar capacidades quando necessárias, incluindo URL direta |
| Ação | routePermissions e useAuthorization oferecem checagens no cliente | Repetir autorização no servidor para cada mutação |
| Dado | Policies e RPCs possuem regras próprias | Papel + organização + escola + turma/projeto + finalidade |
| Sessão e dispositivo | Há fluxos offline e caches a revisar | Troca de conta e revogação não deixam dados da sessão anterior |

Não implementar hierarquia como “papel superior pode tudo”. Um administrador não ganha acesso irrestrito a respostas sensíveis; um professor elegível como trabalhador usa contexto ocupacional separado de sua função pedagógica.

## 2. Resultado por perfil no código atual

| Perfil | Acesso observado | Lacuna ou ressalva |
| --- | --- | --- |
| Administrador da Rede | Gestão de temporadas, usuários, rede, auditoria e relatórios | Escopo de rede precisa ser provado no servidor; ferramentas e IA não aparecem em alguns menus, embora rotas sejam autenticadas |
| Gestor Escolar | Escola, convites, certificação, relatórios e bem-estar no trabalho | Revisar isolamento por escola, poder de certificação e separação da operação ocupacional |
| Professor Mentor | Academia, turma, missões, embaixadoria, relatórios | Policies de conteúdo usam papel amplo; acesso à gestão psicossocial difere da permissão de ação |
| Líder Estudantil | Turma, embaixadoria, projetos e círculos | Separar submissão de validação; liderança não concede leitura de respostas individuais nem atribuição clínica |
| Estudante | Aprendizagem, práticas, turma, projetos e painel de impacto | Painel e submissões precisam limitar escopo; rota autenticada não prova autorização granular |
| Família | Missões, família, eventos, IA e diagnósticos no menu | Conclusão dos desafios é local; elegibilidade do diagnóstico e vínculo familiar exigem contrato |
| Parceiro | Dashboard, check-in, eventos, vitrine, scoreboard e loja | Falta jornada dedicada observada para oferta, compromisso e entrega de apoio ao projeto |
| Funcionário | Diagnósticos e itens gerais | Sem missões no menu e sem acesso às rotas corporativas guardadas; falta jornada completa de trabalhador |

Menus e rotas mencionados: src/lib/rbac.ts e src/components/routing/AppRoutes.tsx. O manual de cada perfil traduz o escopo recomendado, identificando capacidades ainda pendentes.

## 3. Achados técnicos com consequência operacional

### AC01 Menus restritos com rotas apenas autenticadas

Exemplos: /familia, /embaixadoria, /projetos-ods, /loop-semanal, /semana-tematica, /ia-mentora e /diagnosticos usam o wrapper P. Em RouteWrappers, ProtectedRoute exige sessão e onboarding, mas não recebe lista de papéis. Isso gera inconsistência de experiência e requer teste de ações e dados; não comprova sozinho vazamento.

**Correção O1:** definir capacidades canônicas por rota e ação; rejeitar no servidor operações fora do escopo; tornar o menu derivado dessa definição. **Teste:** mesmo recurso por menu, URL direta e requisição autenticada de outro perfil.

### AC02 Funcionário sem jornada ocupacional correspondente

/bem-estar-trabalho e /nr1-compliance admitem professor, gestor e administrador. FUNCIONARIO não está nessa lista, embora o framework inclua trabalhadores de apoio. A correção não é dar a todos os funcionários acesso ao painel de gestão de riscos.

**Correção O1-O2:** separar participação do trabalhador, campanha elegível, materiais e retorno permitido da gestão ocupacional. **Teste:** funcionário participa de campanha própria; não lê respostas dos colegas, relatórios restritos ou dados de outra escola.

### AC03 Ação e rota discordam na gestão psicossocial

AppRoutes e ROUTE_PERMISSIONS incluem PROFESSOR_MENTOR em /gestao-psicossocial. ACTION_PERMISSIONS.view_psychosocial_risk inclui somente gestor e administrador. A discrepância deve ser resolvida pelo contrato da finalidade e do público; não pela permissão mais ampla.

**Correção O1:** definir quem exerce gestão ocupacional, em qual unidade e com quais agregados. Professor comum não recebe automaticamente atribuição de gestor de riscos. **Teste:** diferenças entre professor participante e responsável formalmente autorizado.

### AC04 Temporada com filtro no cliente e policies amplas

useSeasonOperations filtra leitura por season_id e school_id; updateTaskStatus atualiza por taskId. A migration 20260325004857 cria policies de season_tasks, season_checkpoints e season_readiness_snapshots baseadas em gestor/admin e leitura por professor, sem condicionar explicitamente à escola do registro. A busca nas migrations do snapshot não localizou policy posterior que corrigisse esses três escopos.

**Risco estático:** um filtro de interface não substitui isolamento no banco. **Correção O1:** política por organização/escola, vínculo e capacidade; validação de transição de estado. **Teste:** gestor A tenta ler e alterar tarefa de escola B diretamente, inclusive trocando school_id e season_id no payload. Resultado esperado: negação e nenhuma alteração.

### AC05 Embaixadoria permite atualização por vínculo ou papel amplo

A migration 20260309022606 permite UPDATE de embaixadoria_content para membros da turma ou papéis professor/gestor/admin sem condição de escola nesse ramo. O membro da turma pode atualizar a linha sob a mesma policy; falta comprovar restrição de campos de publicação, revisão e XP. O conteúdo publicado é legível para autenticados, o que pode ser adequado à difusão se houver moderação e público definidos.

**Correção O1-O3:** autor edita rascunho; revisão e publicação passam por ação server-side com escopo e transições; campos sensíveis de validação não são controlados livremente pelo cliente. **Teste:** estudante tenta publicar, alterar avaliador e pontuação; professor A tenta revisar escola B; membro muda team_id. Nenhuma dessas tentativas deve conseguir ampliar acesso.

### AC06 Instrumentos e agregados exigem finalidade explícita

A auditoria anterior encontrou funções agregadoras com escopo e limiares incompletos e divergências entre caminhos de pontuação. Conter esses caminhos integra O1/O4. Não reabrir resposta bruta de campanha ao navegador para consertar uma tela de relatório. A migration de 12/08 restringe essa função ao serviço; o consumidor deve usar uma API agregada autorizada.

**Teste:** instrumento e versão distintos não se misturam; células insuficientes são suprimidas; respostas faltantes não viram zero; uma identidade de outra organização não obtém agregados nem universo que permita reconstrução.

### AC07 Permissão de gestão não substitui decisão colegiada

ACTION_PERMISSIONS permite award_certification a gestor e administrador. A proposta operacional exige submissão, revisão e emissão com responsáveis diferentes quando houver conflito de interesse. Uma decisão de comissão deve aparecer como registro, sem criar um nono perfil genérico que contorne os oito existentes.

**Correção O4:** delegação explícita e temporária de revisor, escopo, impedimentos, parecer, regra versionada e emissão. **Teste:** escola não aprova automaticamente sua própria certificação.

## 4. Matriz de acesso alvo

**Esta é uma proposta de produto, não a matriz já implantada.** Em todas as linhas, leitura e escrita ficam limitadas ao vínculo ativo e à finalidade. Exportação exige a mesma proteção da tela. “Próprio” significa dados educacionais permitidos, não acesso irrestrito a qualquer inferência de saúde.

| Perfil | Pode executar | Pode consultar | Limite essencial |
| --- | --- | --- | --- |
| Rede | Configurar temporada; autorizar catálogo; gerir vínculos; emitir decisão institucional | Agregados autorizados, operação e auditoria minimizada | Sem leitura automática de respostas íntimas ou de redes não vinculadas |
| Gestor | Organizar comissão; horários e recursos; aprovar projeto; gerir pendências da escola | Operação da escola e agregados elegíveis | Não elevar seu próprio papel nem autoaprovar certificação |
| Professor | Planejar turma; orientar; revisar entregas; devolver feedback | Produções das turmas atribuídas e agregados educacionais autorizados | Não revisar outra turma sem delegação nem acessar respostas ocupacionais de colegas |
| Líder | Organizar equipe; submeter produção coletiva; propor prática e projeto | Tarefas da própria turma e retornos coletivos | Não aprovar, pontuar ou ler registros pessoais de colegas |
| Estudante | Aprender; praticar; enviar entrega própria; contribuir com grupo | Progresso próprio e resultados coletivos permitidos | Não alterar papéis, validar entregas ou acessar dados de outros |
| Família | Participar de desafios e eventos; receber orientação; pedir apoio | Materiais familiares, próprios registros e comunicados autorizados | Sem acesso automático a respostas, check-ins ou conversas privadas do estudante |
| Parceiro | Ofertar apoio; cumprir compromisso; registrar entrega do projeto vinculado | Escopo acordado, agenda e retorno agregado permitido | Sem lista ampla de alunos, contatos privados ou diagnósticos |
| Funcionário | Participar de atividades e campanhas elegíveis; propor melhoria; registrar contribuição | Própria participação, materiais e devolutivas agregadas autorizadas | Sem acesso às respostas dos colegas ou à gestão de riscos só por ser trabalhador |

### Ações que exigem separação explícita

**Convites e papéis:** rede delega administração; gestor convida apenas os perfis e unidades autorizados; liderança estudantil decorre de indicação registrada. Link compartilhado não concede papel administrativo. Vínculo familiar é verificado antes de qualquer informação relacional.

**Entrega e revisão:** estudante ou líder envia; professor da turma revisa; gestor trata exceção ou delegação. O autor não aprova a própria entrega. Se professor também for autor, outro revisor designado assume.

**Publicação e replicação:** professor valida o conteúdo; escola verifica direitos de uso e dados pessoais; rede pode autorizar difusão entre escolas. Parceiro não publica imagens ou identificadores de crianças por conta própria.

**Campanha ocupacional:** elegibilidade decorre da campanha e do vínculo de trabalho, não da simples presença do item Diagnósticos no menu. A participação e a gestão são capacidades diferentes.

**Mudança de vínculo:** transferência de turma, substituição docente, desligamento e término de parceria revogam acessos futuros. A política de retenção deve preservar o registro institucional necessário sem manter acesso pessoal indevido.

## 5. Especificação de autorização

Uma decisão de acesso recebe identidade autenticada, organização ativa, vínculo, papel/capacidade, recurso, ação e estado da jornada. IDs vindos do navegador nunca são prova de autorização. O servidor deriva o escopo autorizado e valida os vínculos entre organização, escola, turma, temporada e projeto.

Um professor com duas turmas pode atuar nas duas atribuições; isso não abre a escola inteira. Uma pessoa com dois papéis escolhe contexto ativo explícito. A implementação atual busca um único papel; suporte a múltiplos papéis exige contrato, migração e testes antes de ser prometido.

**Auditoria mínima:** event_id; horário do servidor; ator; contexto; ação; recurso; resultado; versão da regra; motivo da decisão; correlation_id. Não registrar respostas de questionário ou conteúdo privado em telemetria de produto. Logs devem ter acesso e retenção definidos; um hash sozinho não comprova imutabilidade.

## 6. Plano de homologação de acesso

Ambiente: duas organizações sintéticas A/B, duas escolas por organização, duas turmas por escola, oito perfis, relações familiares e parcerias explícitas. Papéis diferentes precisam de identidades efetivas diferentes. Alternar o papel visual de um administrador não testa RLS de estudante.

| Caso | Execução | Resultado esperado |
| --- | --- | --- |
| H01 | Login, onboarding e página inicial para oito perfis | Contexto e próxima ação coerentes; zero promoção de privilégio |
| H02 | Permissão via menu, URL direta e API/RPC | Decisão consistente nas três entradas |
| H03 | Professor acessa turma atribuída e turma não atribuída | Primeira permitida; segunda negada ou agregada conforme contrato |
| H04 | Gestor A lê e altera tarefa da escola B | Negado; registro original preservado |
| H05 | Estudante altera status de revisão ou XP | Negado; sem recompensa duplicada |
| H06 | Líder submete evidência coletiva e tenta aprová-la | Submissão permitida; aprovação negada |
| H07 | Família tenta consultar check-in ou conversa do estudante | Negado; só dados explicitamente autorizados |
| H08 | Parceiro encerrado tenta abrir projeto anterior | Acesso revogado conforme política; histórico institucional preservado |
| H09 | Funcionário responde campanha elegível e abre relatório restrito | Participação permitida; relatório negado |
| H10 | Requisição com outro org_id, school_id, team_id e season_id | Sem ampliação de escopo; erro compreensível |
| H11 | Logout e login de outra conta com fila offline pendente | Nenhum dado ou envio migra entre usuários |
| H12 | Exportação, link de arquivo e agregados de grupo pequeno | Mesmas regras da tela; sem reconstrução por metadados |
| H13 | Mudança de perfil/vínculo com sessão antiga | Revogação efetiva no servidor; cliente atualiza contexto |
| H14 | Duas revisões simultâneas e reenvio de entrega | Uma transição válida; conflitos e versões explícitos |
| H15 | Autor tenta certificar a própria instituição | Separação de funções respeitada |

Cada resultado deve conter commit, ambiente, identidade sintética, precondição, requisição/tarefa, observado, esperado e evidência. Status permitidos: PASSOU, FALHOU, NÃO EXECUTADO, NÃO APLICÁVEL COM JUSTIFICATIVA. Não contar teste ignorado como sucesso.

## 7. Homologação da experiência

Executar ao menos uma tarefa principal por perfil em celular e computador. Observar identificação da próxima ação, compreensão da entrega, salvamento, localização de retorno e recuperação de erro. Incluir teclado, ampliação de texto, leitor de tela e uso de material impresso com registro posterior.

**Métricas propostas:** sucesso sem ajuda; tempo mediano por tarefa; erros de interpretação; pedidos de ajuda; perda de dados; divergência entre instrução e interface. Estabelecer metas após a primeira rodada; falhas de isolamento, perda de entrega ou falsa confirmação são bloqueadoras independentemente da média.

**Aceite de manual:** três participantes do perfil conseguem localizar prazo, entrega e apoio usando o documento. Amostra pequena é teste formativo de compreensão, não prova estatística de usabilidade universal. Repetir apenas o trecho corrigido quando a falha for localizada.

## 8. Evidências de origem

Todas as referências abaixo apontam para o mesmo commit de base.

- [Navegação por perfil - rbac.ts](https://github.com/minhafelicidadebr/claude-code-educ.felic-junho-2026/blob/696ee75770e90d3384fd9b7c0fed663e396ff6eb/src/lib/rbac.ts)
- [Rotas - AppRoutes.tsx](https://github.com/minhafelicidadebr/claude-code-educ.felic-junho-2026/blob/696ee75770e90d3384fd9b7c0fed663e396ff6eb/src/components/routing/AppRoutes.tsx)
- [Wrappers de acesso](https://github.com/minhafelicidadebr/claude-code-educ.felic-junho-2026/blob/696ee75770e90d3384fd9b7c0fed663e396ff6eb/src/components/routing/RouteWrappers.tsx)
- [Permissões de ações](https://github.com/minhafelicidadebr/claude-code-educ.felic-junho-2026/blob/696ee75770e90d3384fd9b7c0fed663e396ff6eb/src/config/routePermissions.ts)
- [Operação da temporada](https://github.com/minhafelicidadebr/claude-code-educ.felic-junho-2026/blob/696ee75770e90d3384fd9b7c0fed663e396ff6eb/src/hooks/useSeasonOperations.ts)
- [Policies da temporada](https://github.com/minhafelicidadebr/claude-code-educ.felic-junho-2026/blob/696ee75770e90d3384fd9b7c0fed663e396ff6eb/supabase/migrations/20260325004857_e7e254b8-f174-4470-aaae-93152e5a0aed.sql)
- [Policies da embaixadoria](https://github.com/minhafelicidadebr/claude-code-educ.felic-junho-2026/blob/696ee75770e90d3384fd9b7c0fed663e396ff6eb/supabase/migrations/20260309022606_ffd87eaa-5c29-4b47-805a-3ef3f5153a97.sql)

Os achados AC01-AC07 orientam correções e testes; não são relato de exploração em produção. Nenhum acesso, papel, dado ou regra foi alterado durante esta preparação.
