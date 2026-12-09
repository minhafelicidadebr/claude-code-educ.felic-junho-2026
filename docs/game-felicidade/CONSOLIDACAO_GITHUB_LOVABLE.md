# Consolidação do Game da Felicidade

Conferência de 19/11/2026. A worktree está em `696ee75`. A `main` do GitHub está em `dfb647ca1beb19afae7d8d67ccae577e4c7fd248`, 39 commits à frente. O editor do Lovable informa esse mesmo SHA. [Commit da main](https://github.com/minhafelicidadebr/claude-code-educ.felic-junho-2026/commit/dfb647ca1beb19afae7d8d67ccae577e4c7fd248)

## O que já chega pelo navegador

O domínio oficial e o endereço padrão do Lovable responderam com HTTP 200. Ambos serviram `index-BNOCfiH_.js` com o mesmo SHA-256 e o mesmo módulo `BemEstarTrabalho-C67KwiE5.js`. Esse módulo contém o quiz `learning-opportunity-1` e o link para a edição 2.0 do Playbook. A conferência verificou os arquivos públicos. A navegação autenticada ainda precisa de validação funcional. [Domínio oficial](https://gamedafelicidade.com.br/) · [Endereço Lovable](https://game-felicidade-fable5.lovable.app/)

O PR #43 permanece em rascunho no SHA `13fe53524985ca60722b8a80e670f22e5b2b0b25`. O CI concluiu com sucesso em testes, typecheck, build e quality gate. A integração depende da homologação da RPC e da migration com dados sintéticos e da revisão do fluxo de coleta e encerramento. [PR #43](https://github.com/minhafelicidadebr/claude-code-educ.felic-junho-2026/pull/43) · [CI #132](https://github.com/minhafelicidadebr/claude-code-educ.felic-junho-2026/actions/runs/44594612290)

### Critério de privacidade adicional do PR #43

A revisão estática encontrou uma segunda RPC legada, `get_nr1_campaign_results(uuid)`, que continua concedida a `authenticated` no histórico. Ela entrega contagens sem a regra de campanha encerrada da nova RPC. A migration do PR revoga o acesso à tabela e à RPC de respostas brutas, mas não altera essa interface de contagens. A busca no frontend e nas funções Edge locais não encontrou consumidores da RPC legada. Ainda é preciso verificar consumidores externos e decidir se ela será desativada ou ajustada para o mesmo contrato de divulgação. Incluir as duas interfaces na homologação e verificar que o acesso pendente durante a coleta e o tratamento de amostras pequenas são coerentes. O estado efetivo das permissões em produção permanece sem verificação.

## Inventário comparado

Os 109 caminhos incluem arquivos modificados e ainda não rastreados na worktree original. A pasta temporária `.release-playbook-review` ficou fora da contagem. A verificação usou hashes Git dos arquivos, com normalização das quebras de linha, e a comparação de branches do GitHub.

| Estado | Caminhos | Encaminhamento |
| --- | ---: | --- |
| Iguais à `main` | 69 | Já incorporados. Incluem login, convites, rotas, testes correspondentes, catálogo do Playbook e a maior parte dos scripts de homologação. |
| Iguais ao PR #43 | 11 | Já propostos. Incluem a migration de agregação, o card de carga de trabalho, partes do fluxo COPSOQ e testes. |
| Iguais à branch de revisão anterior | 3 | `sanitize.ts`, proposta SQL de políticas escolares e migration de desagendamento. Avaliar o sanitizador em conjunto com seu teste no PR #43. Manter a proposta de políticas como documento de revisão e a migration de desagendamento fora da publicação até decidir seu destino. |
| Conteúdo diferente nas referências remotas | 16 | Usar a reconciliação abaixo. |
| Deltas locais | 8 | Três funções de IA e cinco documentos metodológicos. |
| Fora da leitura de conteúdo | 2 | Registro local de segurança e patch antigo do Playbook. |

### Reconciliação das 16 diferenças

- `CampaignResultsDashboard.tsx`, `readinessExport.ts` e `NR1Compliance.tsx` têm o mesmo fluxo local no PR #43, com correções de tipagem e lint. O PR inclui a assinatura nova em `types.ts` preservando os tipos da `main` e eleva o piso de testes para 670 testes e 202 suítes. Promover as versões do PR quando o gate de homologação estiver atendido.
- `BemEstarTrabalho.tsx` tem as melhorias locais e uma correção de tipagem do ícone na `main`.
- `.gitignore`, `package.json`, `bun.lock`, `scripts/check-env-hygiene.ts`, `scripts/check-env.ts`, `vite.config.ts`, `client.ts`, `config.ts` e `config.test.ts` divergem da cópia local antiga. Usar a configuração atual da `main` como base para qualquer integração. Antes de enviar mudanças adicionais de ambiente, revisar os deltas de modo local, build gerenciado e armazenamento de sessão.
- `AGENTS.md` tem versões diferentes. As regras entregues para esta worktree regem esta execução.

### IA do Playbook em revisão no GitHub

O [patch de IA do Playbook](IA_PLAYBOOK_CANDIDATO.patch) preserva os deltas de `ai-mentor`, `maestro-bem-estar-chat` e `wwp-alegria-chat`. Os três blobs de base foram conferidos contra a `main`. O patch passou na aplicação simulada no índice limpo e na aplicação reversa simulada sobre a worktree.

As três funções estão no PR #44, em rascunho. A comparação com a `main` confirmou o escopo e a leitura dos três arquivos no commit `6fe766c` confirmou o conteúdo do patch. O CI passou em build, typecheck, testes com cobertura e quality gate. O lint informativo falhou e o Playwright foi pulado pelo workflow. [PR #44](https://github.com/minhafelicidadebr/claude-code-educ.felic-junho-2026/pull/44) · [CI #133](https://github.com/minhafelicidadebr/claude-code-educ.felic-junho-2026/actions/runs/44602994736)

A AlegrIA passa a aceitar apenas mensagens de usuário e assistente e usa referências escolhidas no servidor. O capítulo de aprendizagem sustenta a orientação desse tema. O índice geral oferece navegação para os outros temas. Os prompts de MaestrIA e IA Mentora orientam o modelo a declarar falta de suporte. O código do navegador atual ainda envia metadados pedagógicos que o novo servidor descarta. O candidato precisa de verificação das funções Edge em ambiente autorizado com conversas sintéticas, incluindo referências, resposta sem fonte pertinente, erro do provedor e fluxo da interface durante streaming. As três mudanças preservadas são instruções e seleção de contexto. A validação de referências na saída do modelo continua pendente.

Verificação local do PR #44 com Bun e dependências simuladas. Passaram 14 verificações executadas nos handlers das três funções. Todas preservaram o fluxo SSE sintético e os status 402/429. A AlegrIA selecionou a fonte de aprendizagem no servidor, ignorou a referência enviada no corpo, usou o índice oficial no tema desconhecido e rejeitou um papel de mensagem fora do contrato. Os prompts de MaestrIA e IA Mentora continham a instrução de restringir afirmações ao suporte disponível. Auth, Supabase, gateway e resposta do modelo real não foram exercitados. Essa etapa valida o contrato de código. A aderência do modelo às fontes e a interface com streaming real requerem homologação.

### Roteiro de homologação do PR #44

O workflow de staging do repositório termina em um placeholder. O projeto publicado do Lovable informa o SHA `dfb647ca` e não tem rascunhos abertos. A consulta ao workspace não confirmou um ambiente separado do Game para o PR #44. Antes das chamadas com dados sintéticos, confirmar o destino do frontend, o projeto das funções Edge e um usuário sintético autorizado. Usar o SHA `6fe766c` como referência desta revisão.

| Caso | Como conferir | Resultado esperado |
| --- | --- | --- |
| Referência específica | Em `/bem-estar-trabalho`, abrir Aprendizagem e pedir à AlegrIA uma primeira atividade para entender as necessidades de formação da equipe. | A resposta distingue a orientação do capítulo da adaptação proposta. A citação, quando exibida, corresponde ao capítulo de Aprendizagem. |
| Evidência insuficiente | Em outro caminho, pedir uma estimativa numérica de efeito para uma intervenção escolar sem informar dados ou estudo específico. | A resposta declara a falta de base para calcular o efeito e pode oferecer um exemplo sem atribuir eficácia. |
| MaestrIA e IA Mentora | Abrir a MaestrIA em `/bem-estar-trabalho` e a IA Mentora em `/ia-mentora`. Pedir orientação para um caso fictício que exija uma fonte específica não fornecida. | Cada resposta distingue sugestões gerais de afirmações sustentadas e evita criar referência. |
| Streaming no navegador | Enviar as mensagens anteriores no desktop e em uma largura móvel estreita. Conferir início, conclusão, interação após a resposta e mensagem de erro quando houver falha controlada. | A resposta chega progressivamente, finaliza uma vez e libera o campo para novo envio. O erro permite retomar o fluxo. |

Registrar versão do frontend e das funções, perfil sintético, navegador, resultado e referência observada. Se o modelo criar uma fonte ou atribuir efeito sem base, preservar a evidência sintética e manter o PR em revisão para corrigir a resposta.

Os cinco documentos locais são o parecer e o prompt de benchmarking NCOPSII, o plano e o prompt COPSOQ–Playbook 2.0 e o registro do release COPSOQ–Lovable. São material para revisão e passagem de bastão. A matriz completa de recomendações por fator continua uma proposta metodológica, com uma primeira implementação de carga de trabalho no PR #43.

## Ordem de integração

1. Revisar o PR #44 e registrar a validação das funções Edge. Revisar os cinco documentos em conjunto com o histórico antes de publicá-los no repositório.
2. Para o PR #43, retomar o [procedimento de homologação](../engineering/local-homologation-procedure.md). O Windows tinha 1,795 GiB de RAM livre nesta conferência, abaixo do piso de 3 GiB. A consulta ao contexto local do Docker também encontrou acesso negado aos metadados. O canário descartável documentado segue autorizado sob seus pré-requisitos. O canário verifica a fronteira de rede prevista. A prova do fluxo Auth/RLS e da RPC exige homologação do aplicativo em etapa própria.
3. Antes de promover o PR #43, validar permissões por organização e papel, ocultação de grupos pequenos, consistência de dimensões, encerramento da coleta, dependências da RPC antiga e compatibilidade entre migração, funções Edge e frontend. Publicar o dashboard quando o backend compatível estiver disponível no ambiente alvo, seguindo a autorização de release e banco.
4. Após as integrações aprovadas, confirmar a revisão no editor Lovable, publicar e conferir no domínio oficial os ativos da nova versão. Em homologação autenticada, confirmar os fluxos de entrada, avaliação, resultados, exportação e aprendizagem com perfis sintéticos.

O `AGENTS.md` desta execução restringe commit, push, checkout, merge, deploy e acesso a bancos remotos. A conferência e o patch foram feitos na worktree preservada.
