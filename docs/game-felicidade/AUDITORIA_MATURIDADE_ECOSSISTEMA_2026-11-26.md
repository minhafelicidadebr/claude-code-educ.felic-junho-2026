# Auditoria de maturidade do Game da Felicidade

26/11/2026 · Worktree Onda 1 · HEAD local `60a8320` com alterações locais. Este parecer cruza produto, experiência, pedagogia, engenharia, segurança, IA e operação. A evidência refere-se à worktree examinada. A equivalência com a versão hospedada depende de reconciliação.

## Parecer executivo

**O ecossistema tem amplitude funcional e uma proposta de valor coerente. A temporada como jornada operacional para os oito perfis ainda está incompleta, e a prontidão SaaS para escolas reais permanece bloqueada.** Além da avaliação humana, faltam integração persistente, comprovação de isolamento por escola e turma, homologação técnica e evidência de operação comercial.

O núcleo diferenciador já pode ser demonstrado com dados sintéticos: planejar a semana, entregar, revisar, adaptar uma prática, comparar medidas e registrar continuidade. O diferencial só se torna capacidade operacional quando essas ações atravessam os módulos reais, preservam a origem da evidência e respeitam atribuições de turma e escola. Hoje a demo tem esse encadeamento em memória e as telas reais têm fluxos próprios.

**Classificação:** M2 para o ecossistema operacional local, com subsistemas em M3 no escopo testado. M1 para prontidão SaaS como conjunto. É defensável apresentar uma demonstração guiada. Um piloto com dados reais exige o fechamento dos bloqueios de autorização e operação.

## Método Touch e qualidade da evidência

Mantive a interpretação adotada na macroonda S10–R0. Cada ramo liga uma pergunta de produto a uma fonte examinável, a um juízo e à prova que pode mudá-lo. Os contratos 00–03, 12 e 13 orientam a leitura. A especificação da demo, a matriz de acessos, o handoff e o código distinguem proposta, implementação e comportamento observado.

**Escala ordinal.** M0 = ausente no recorte. M1 = especificado ou com peças iniciais. M2 = implementado localmente com integração ou verificação parcial. M3 = fluxo delimitado reproduzido com evidência automatizada. M4 = homologado em ambiente isolado com os perfis e cenários operacionais necessários. M5 = operado com métricas, suporte e recuperação comprovados. A classificação descreve o recorte indicado. Um bloqueio de segurança impede usar a média de notas como autorização de lançamento.

| Ramo Touch | Evidência examinada | Julgamento | Prova que eleva a maturidade |
|---|---|---|---|
| Proposta de valor e arquitetura da informação | Caderno, contrato, oito perfis na demo, `AppRoutes.tsx`, `routePermissions.ts` | **M2.** Há mapa de temporada e amplo catálogo de telas. A entrada compartilhada privilegia progresso pessoal e não organiza a operação de todos os papéis. | Cada perfil encontra próxima ação, responsável, prazo e estado no mesmo percurso. Família, funcionário e parceiro têm escopo e linguagem próprios. |
| UX, UI e interação | `Dashboard.tsx`, `DashboardMultiNivel.tsx`, demo e verificações históricas da macroonda | **M2 geral, M3 no recorte sintético.** Há hierarquia, apoio sob demanda e estados de revisão. No painel comum há competição entre XP, check-in, risco, aprendizagem e ações. Alguns KPIs do painel de impacto usam zero como fallback. | Uma ação primária por perfil, vazios distinguindo zero de indisponibilidade e recuperação de erro verificável para cada painel. |
| Responsividade e acessibilidade | Grids adaptativos, casos históricos a 320 px e 200%, foco S10–R0 | **M2 geral, M3 nos casos específicos da demo.** Texto pequeno e animações no painel de impacto merecem verificação. A evidência da demo não se estende aos gráficos, tabelas e formulários reais. | Matriz por rota e perfil a 320/768/1440 px, texto a 200%, teclado, redução de movimento, leitor de tela e alternativas para gráficos. |
| CX e adoção | Rotas de onboarding, convite, guia, contratação, dados pessoais e testes E2E versionados | **M2.** Existem entradas e saídas de jornada. Acompanhamento de ativação, remediação de convites e suporte ficam sem prova operacional nesta rodada. | Percorrer convite até primeira ação e retorno, medir tempo de ativação, recuperação e abandono por perfil em homologação. |
| Engenharia e qualidade de código | TypeScript, React, Bun, CI, Vitest, rotas lazy, testes de estado e calendário, acoplamento a campos sem tipos em certificação e faturamento | **M3 para a base testável.** A suíte cobre comportamento local. Fluxos amplos, chamadas remotas e alguns contratos de dados ainda precisam de verificação ponta a ponta. | Matriz de serviços e rotas, contratos tipados para operações críticas e execução de E2E com dados sintéticos por escola. |
| Segurança e privacidade | Guards de rotas, matriz RBAC, propostas T4/T5, PA1, `.gitignore`, arquivos de configuração e documentação de homologação | **M2, com bloqueio de lançamento.** O controle de navegação existe. A autoridade de acesso depende das políticas efetivas e dos vínculos validados no servidor. | Isolamento com duas escolas e turmas atribuídas, revisão de privilégios e segregação de dados de diagnóstico, dados próprios e agregados. |
| Gamificação | XP, níveis, liga, ranking, streak, check-in, missões, recompensas e fluxo sintético com rubrica | **M2.** As mecânicas existem. `Missions.tsx` guarda o combo diário em `localStorage` com chave baseada na data. Isso deixa a identidade e a consistência do combo entre contas e aparelhos sem garantia nessa camada. | Validar autoria, idempotência e troca de conta; auditar visibilidade de ranking e métricas de adesão voluntária. |
| Embaixadoria, ODS, Vitrine e certificação | Demo encadeada, páginas reais e integrações próprias em `Certificacao.tsx` e `VitrinePraticas.tsx` | **M2 nos módulos e M3 na demo.** A trilha sintética S03–R0 tem revisão e histórico. Vitrine lê práticas e certificação usa RPCs e gravações próprias. O encadeamento persistente entre essas superfícies não foi comprovado. | Percorrer o mesmo ID e versão em submissão, revisão, publicação, aplicação, avaliação, continuidade e eventual certificação. |
| IA e governança | Contrato de IA, Edge Functions, amostras de mentor, diagnóstico, Embaixadoria e assistente público | **M2.** Há integrações e controles implementados em amostras, como limite por plano, roteamento, timeout, trilha de uso e guarda de crise em fluxos selecionados. Não há aqui medição de cobertura e eficácia para toda a frota. | Inventário por função, teste de autorização e escopo, uso permitido de dados, avaliação de saídas, custo, latência, falhas e encaminhamento humano. |
| Infraestrutura, confiabilidade e comercial | CI, workflow de staging descrito como esqueleto, política de ambientes, health, faturamento e funções de cobrança no código | **M1 como SaaS operacional.** Componentes existem. H2/staging não está comprovado, e não há nesta rodada evidência de restauração, isolamento, paridade da versão hospedada ou faturamento completo. | Homologação isolada, contrato de versão e rollback, restauração ensaiada, observabilidade e cobrança em sandbox com reconciliação. |
| Impacto pedagógico e validade de indicadores | Caderno, rubricas e avaliação descritiva S10 | **M2 desenho e instrumentação.** O fluxo representa aplicação revisada e limites da comparação. As medidas sintéticas e os resultados do app não demonstram impacto causal. | Revisão pedagógica, calibragem entre avaliadores, qualidade da medição e piloto com protocolo aprovado. |

## Painéis e oito perfis

`/dashboard` usa o guard compartilhado e aponta para `Dashboard.tsx`. A tela usa estado da temporada, gamificação, últimos diagnósticos e recomendações derivadas no cliente. `/painel-impacto` tem variações por nível e papel. `/gestao-psicossocial` e seu alias acessam agregados e têm estados de carregamento e erro. `/org/dashboard` é uma entrada administrativa. A existência dessas rotas confirma composição local, sem comprovar dados, visibilidade por escola ou ações de ponta a ponta.

| Perfil | Implementado ou localmente observável | Prova faltante para declarar funcionamento |
|---|---|---|
| Estudante | Dashboard comum, missões, turma, painéis elegíveis e atividade S01/S02 na demo. | Resolver semana e próxima missão do aluno real, entregar, recuperar ajuste e verificar XP e privacidade na troca de conta. |
| Líder estudantil | Entradas de turma, Embaixadoria, ODS e impacto. Oficina sintética com submissão e reenvio. | Confirmar criação no grupo autorizado, separação entre submissão e aprovação e encadeamento no módulo real. |
| Professor mentor | Entradas de turma, impacto, devolutivas e painel psicossocial. Revisão na demo. | Provar fila das turmas atribuídas, devolutiva e reenvio. Arbitragem da diferença entre acesso a painel agregado e permissões de ação sobre risco psicossocial. |
| Gestor escolar | Impacto, certificação, relatórios, setup, convites e faturamento. Visão sintética S01/S02. | Ativação de escola, equipe, indicadores agregados, bloqueios e calendário com escopo escolar verificado. |
| Admin rede | Rotas de organização, temporada, usuários, saúde, analytics, auditoria, observatório e fairness. | Provar escopo administrativo, auditoria de papéis e ações, distinção entre escola e rede, recuperação e operações críticas em staging. |
| Família | Rota Família e conteúdo editorial no framework. Diagnósticos e IA Mentora aparecem na política de navegação. | Resolver DM08 e homologar vínculo e elegibilidade. Demonstrar jornada familiar e privacidade das respostas do estudante. |
| Funcionário | Entrada comum e acesso de navegação a diagnósticos pela matriz. Contribuição editorial na demo. | Homologar jornada ocupacional própria, instrumentos elegíveis e segregação de finalidade e dados. |
| Parceiro | Papel tipado e contribuição editorial no framework. | Confirmar provisionamento, vínculo ao projeto, acesso temporal e jornada operacional de contribuição. |

**Resultado da matriz.** A leitura cobriu os oito perfis, as entradas dos painéis e seus guards. Os testes históricos de navegação documentam 72 combinações em nove URLs do recorte. A cobertura editorial da demo documenta 96 contribuições em 12 etapas. A execução autenticada com os oito perfis, dados persistentes e dois tenants continua pendente. A conclusão “todos os perfis funcionando” ainda não tem prova.

## Achados prioritários e critérios de fechamento

| Prioridade | Achado e fonte | Impacto | Fechamento |
|---|---|---|---|
| P0 de liberação | H2 e paridade de ambientes sem comprovação. `environments.md`, HA10, workflow de staging. | Impede verificar o SaaS representativo sem tocar produção. | Staging isolado, configuração de egress anterior à inicialização, versão identificável e execução de testes com dados sintéticos. |
| P0 de liberação | T4/T5 e atribuição docente. Parecer em `DASHBOARD_TEMPORADA_ONDAS.md`, propostas e casos de gate em `docs/security/`. | Compromete a confiança em escopo e autoria de tarefas, entregas e revisões. Evidência estática e histórica. | Vínculos autorizados no servidor, revisão de políticas efetivas e matriz de 63 casos em ambiente isolado, com evidência de escopo e integridade. |
| P1 | PA1 e drift do catálogo de políticas. Handoff e documentação de segurança. | O histórico relata diferença entre políticas de produção e repositório. A revisão atual não repetiu consulta remota. | Reconciliar catálogo efetivo com as migrations em revisão controlada e demonstrar privilégios mínimos para gestão. |
| P1 | Dashboard de entrada compartilhado e atribuição operacional parcial. `Dashboard.tsx`, `AppRoutes.tsx`. | Usuários podem encontrar a superfície certa sem orientação sobre o que fazer em seguida. | Configurar uma jornada por perfil, estado e etapa com navegação útil, escopo validado e testes de ação e recuperação. |
| P1 | Divergências de elegibilidade entre rotas e escopo-alvo da família, e diferença entre rota psicossocial e ação de risco. `routePermissions.ts`, matriz e DM08. | Risco de expectativa incorreta e de ampliação indevida de acesso caso o backend siga os menus. | Decisão de produto explícita, contrato entre menu, URL, ação e servidor, com testes dos casos permitidos e negados. |
| P1 | Certificação e resultados sensíveis com prova operacional incompleta. `Certificacao.tsx`, `PsychosocialDashboard.tsx`, DM05/DM06. | Pode prejudicar interpretação de números e confiança no selo. | Revisão do contrato de agregação, distinção entre zero e indisponível, critérios versionados, trilha de emissão, e prova de retry sem duplicação. |
| P1 | Governança de IA heterogênea ou sem evidência uniforme. `docs/ai/ai-governance-contract.md` e amostras de Edge Functions. | Respostas, custos e decisões de acesso podem variar entre canais. | Checklist por função e execução com respostas sintéticas, incluindo timeout, quota, recusa, revisão humana e registro sem conteúdo sensível. |
| P2 | Combo local por data e várias ações de engajamento no painel comum. `Missions.tsx`, `Dashboard.tsx`. | Risco de estado confuso em aparelho compartilhado e dispersão da próxima ação. | Testes de sessão e conta, efeito de XP repetido, exposição de ranking e tarefa primária por papel. |
| P2 | Acessibilidade e responsividade parcial fora da demo. `DashboardMultiNivel.tsx`, registros da macroonda. | Textos pequenos, gráficos e formulários podem perder legibilidade ou contexto. | Verificação da matriz de dispositivos, teclado, leitor de tela, contraste, foco, zoom e movimento reduzido. |

## Árvore de decisão para consolidar

Notas de 0 a 10. Em custo, risco, complexidade e prazo, 10 é o mais favorável. Estimativas comparativas, sujeitas aos bloqueios acima.

| Caminho | Valor | Segurança | Custo | Risco | Tese | Reuso | Complexidade | Escala | Prazo |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Demonstrar e homologar só o núcleo estudante–mentor–gestor | 8 | 8 | 8 | 8 | 9 | 8 | 8 | 7 | 9 |
| Integrar e liberar todos os módulos de uma vez | 9 | 4 | 3 | 2 | 9 | 6 | 2 | 7 | 3 |
| Expandir somente as simulações | 5 | 9 | 8 | 8 | 7 | 6 | 8 | 3 | 9 |
| Adiar até o fechamento de todas as decisões | 2 | 9 | 6 | 7 | 4 | 3 | 9 | 3 | 2 |
| Adotar serviços gerenciados para operação SaaS onde fizer sentido | 6 | 7 | 5 | 6 | 6 | 7 | 5 | 8 | 6 |
| Construir um motor genérico de jornadas antes do piloto | 5 | 6 | 2 | 4 | 5 | 8 | 2 | 9 | 2 |

Escolha: homologar primeiro o núcleo estudante–mentor–gestor e ampliar por evidência. A demo cobre a tese e permite verificar usabilidade paralelamente. O recorte reduz o número de fluxos simultâneos. A condição para avançar é comprovar o contrato das três jornadas com dois tenants antes de ampliar o acesso.

1. **Onda de fundação:** fechar H2, reconciliar versão hospedada e fonte, revisar escopo e preparar dados sintéticos. Aceite com versão rastreável, isolamentos comprovados e relatório de restauração.
2. **Onda de Dashboard:** ligar a semana operacional à fonte persistente no núcleo de três perfis. Aceite com atribuição, prazo, revisão, vazio, erro, retomada e jornada completa por perfil. Estender a admin e líder após a prova do núcleo.
3. **Onda de ecossistema:** ligar Embaixadoria, ODS, Vitrine e certificação por identidade e evidência. Fechar decisões de família, funcionário e parceiro antes de ampliar seus fluxos.
4. **Onda de SaaS e IA:** homologar cobrança, cancelamento, suporte, métricas, operação e recuperação. Para IA, verificar escopo e entitlement por função, falhas seguras, custos e avaliação de conteúdo com fixtures.
5. **Onda de piloto:** comprovar acessibilidade e CX com pessoas e aparelhos reais, medir eficácia da navegação e calibrar rubricas. Aceite com evidência de adoção, recuperação e proteção do participante.

## Como reproduzir e limites desta auditoria

- `bun run test` e `bun run typecheck` passaram nesta rodada. Foram 756 testes em 67 arquivos. As verificações de navegador da demo estão no [registro S10–R0](MACROONDA_S10_R0.md). Elas cobrem recortes específicos, não os painéis autenticados dos oito perfis.
- Fontes de operação e segurança: [handoff](HANDOFF_CODEX.md), [ondas do Dashboard](DASHBOARD_TEMPORADA_ONDAS.md), [especificação da demo](SUA_SEMANA_ESPECIFICACAO.md), [ambientes](../engineering/environments.md) e [contrato de governança de IA](../ai/ai-governance-contract.md).
- A inspeção deste parecer é transversal e seletiva. Não inclui produção, bancos remotos, migrations executadas, E2E autenticado em staging, auditoria de dependências, revisão linha a linha de todas as funções, comparativo com concorrentes nem avaliação externa. O status desses itens fica como não confirmado. Referências históricas a produção descrevem registros anteriores.
