# Candidatos a PR para atualizar o dashboard no Lovable

## Decisão da árvore

Dividir por dependência. A revisão de conteúdo do Playbook pode seguir primeiro.
O painel NR-1 depende de verificação do banco. Autenticação e configuração de
ambientes têm impacto em todo o app e precisam de revisões próprias no mesmo
ciclo. Se o Lovable exigir a mudança de ambiente para hospedar o preview,
priorizar essa revisão antes do preview. Integrar tudo junto dificultaria
identificar a origem de uma regressão e recuperar a versão anterior.

HEAD local `696ee75`. A referência local `origin/main` estava em `304df09`,
quatro commits à frente. O GitHub ao vivo e o branch ligado ao Lovable ainda
precisam de confirmação. A comparação com essa referência encontrou mudanças
dos dois lados em `src/integrations/supabase/client.ts` e
`src/integrations/supabase/types.ts`. Revisar semanticamente ambos sobre a
base atual antes de preparar o commit. Preservar os arquivos de origem.

## PR 1 — Corrige conteúdo e referências do Playbook 2.0

Revisão atualizada: o GitHub confirmou a main em
`22fbdc3d86d755995910b6241c747b8d96628ee4`, 34 commits além da referência
local `304df09`. Nenhum dos quatro arquivos deste PR mudou entre essas
bases. O patch seletivo [PLAYBOOK_2_REVIEW.patch](PLAYBOOK_2_REVIEW.patch)
passou em `git apply --check --whitespace=error` sobre os quatro arquivos
extraídos da referência local e na checagem reversa sobre a cópia de trabalho.
São 73 inserções e 14 remoções. Falta validar o build do conjunto sobre o
SHA remoto completo e confirmar a associação do Lovable. A comparação
remota também mostra mudanças em Auth, convites e configuração. Revisar
apenas o que ainda divergir da main antes de propor PRs adicionais.

- Candidato inicial: `src/lib/wwp/{drivers,evidence-catalog,quiz-bank}.ts`
  e `src/pages/BemEstarTrabalho.tsx`.
- Descrição: explica a relação entre os 12 percursos do app e os 18 temas
  oficiais, corrige o quiz e inclui o acesso contextual às fontes.
- Aceite: testar o quiz, o ícone de informação e os links no preview em
  desktop e mobile. Construir essa seleção sobre a base atual e verificar
  a versão isolada. A suíte da cópia completa não prova a seleção.
- Revisar guardas da IA como entrega associada. Agrupar mudanças nas
  funções e seus consumidores apenas depois de verificar a compatibilidade
  de payload e de streaming. O chat generativo ainda não tem validação de
  cada alegação emitida.

## PR 2 — Integra resultados COPSOQ protegidos a Educar e Transformar

- Escopo: componentes, hook, exportadores e testes de NR-1,
  `src/pages/NR1Compliance.tsx`, a ajuda do questionário, o tipo da RPC,
  `supabase/functions/nr1-elias-analysis/index.ts` e a migração
  `20261119152358_nr1_campaign_dimension_aggregates.sql`.
- Descrição: substitui a leitura de respostas brutas por agregados de uma
  campanha encerrada, oferece caso didático e gera uma proposta revisável
  quando a dimensão de carga de trabalho atende ao critério.
- Aceite: em homologação autorizada, validar campanha antiga e nova, coleta
  aberta e encerrada, concorrência no fechamento, dados inválidos, limiar
  de 4/5 sessões elegíveis, supressão de setores, separação entre organizações
  e acesso direto às respostas. Conferir que leitura e exportação concordam.
- A migração cria a RPC e restringe contratos antigos. Antes de atualizar
  qualquer camada, verificar se a versão ainda publicada chama os contratos
  revogados. Se houver dependência, separar as mudanças aditivas da retirada
  dos contratos antigos e revisar a transição. Não usar reabertura de acesso
  a respostas brutas como estratégia de recuperação.

## Atualizações adicionais para o mesmo ciclo

| Grupo | Valor técnico | Evidência para avançar |
|---|---|---|
| Auth, convites, onboarding e rotas | Evitar estados incorretos de acesso e convites inconsistentes | Testes locais verdes. Replicar com identidades sintéticas e verificar a autorização no backend, além da navegação. |
| Configuração Supabase, CI e isolamento local | Reduzir risco de conexão ao ambiente errado | Reconciliar o cliente com a base atual. Confirmar que o alvo explícito de build é fornecido pelo Lovable. O workflow de staging encontrado contém um placeholder de deploy. |
| Scripts e procedimento de homologação | Habilitar prova do banco sem tocar ambientes protegidos | Cumprir o preflight do Gate 0.9 e provar isolamento antes de iniciar serviços. Validar os scripts como entrega de engenharia. |

## Evidência e passagem para publicação

`git diff --check` passou na cópia local. Nesta rodada, 150 testes em sete
arquivos passaram com Bun, cobrindo scoring, card de aprendizagem, rotas,
Auth, convite e configuração. Os 632 testes, typecheck, build e verificação
visual em seis tamanhos pertencem à rodada anterior na cópia completa.

O próximo passo externo é confirmar os SHAs e o branch de integração,
exibir o diff seletivo sobre a base atual e, com autorização aplicável,
abrir o PR em branch de revisão. Para publicar, confirmar primeiro o
preview e a compatibilidade com o backend alvo. Depois do merge e da
publicação autorizados, verificar no link oficial a versão publicada e a
jornada com uma conta de validação. Migração, funções em runtime e dashboard
publicado ainda não foram homologados. O AGENTS.md restringe operações Git
de escrita e deploy nesta execução.
