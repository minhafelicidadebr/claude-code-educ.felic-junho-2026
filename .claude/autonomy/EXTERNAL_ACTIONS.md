# EXTERNAL_ACTIONS — dependências externas registradas

Cada item: o que precisa, por quê, o que já foi preparado localmente, e o que o
founder precisa fazer. Não ficar parado esperando — todo preparo possível continua
em paralelo em outras frentes.

## Matriz de blockers conhecidos (mapeados na Onda 0, antes de serem atingidos)

| # | Ação externa | Onda que depende | Status | Preparo local possível |
|---|---|---|---|---|
| 1 | Criar projeto Supabase exclusivo de **staging** (idealmente + projeto **dev** separado) | Onda 2 | Não iniciado | Config de ambientes tipada, guard `assert-non-production`, scripts de seed/deploy — tudo pode ser escrito contra placeholders de env |
| 2 | Cadastrar secrets do staging no GitHub **environment** `staging` | Onda 2 | Não iniciado | Workflow YAML pode ser escrito referenciando os nomes de secret esperados, sem os valores |
| 3 | Definir host/deploy de staging (Lovable? Vercel? outro?) | Onda 2 | Não iniciado | Deploy workflow fica pronto no nível de build+artifact; falta só o passo de publish |
| 4 | Confirmar decisão de provedor de pagamento para recorrência real (manter Mercado Pago com preapproval, ou trocar) | Onda 5 | Não iniciado | Modo `assisted_contract` não depende disso; state machine e catálogo podem ser desenhados provider-agnostic |
| 5 | Credenciais de pagamento **reais** (produção) | Onda 5/8 | Bloqueado por design — não ativar sem pedido explícito | — |
| 6 | Decisão jurídica/contratual sobre textos de LGPD definitivos (política de privacidade, DPA, retenção) | Onda 3 | Não iniciado | Implementar os fluxos técnicos (exportar/excluir/corrigir); marcar texto legal como `REVIEW_REQUIRED`, nunca inventar |
| 7 | Provedor de observabilidade externo (Sentry, OpenTelemetry ou equivalente) | Onda 6 | Não iniciado | Criar adapters/eventos locais prontos para conectar; arquitetura não trava nisso |
| 8 | Escolha e priorização da **cohort fundadora** (quais instituições, quantas, quando) | Onda 8 | Não iniciado — decisão comercial do founder | Preparar a estrutura de registro (segmento, champion, contrato, seats etc.) |

## Itens resolvidos

_(nenhum ainda)_

## Regra de uso

Ao atingir um blocker real durante a execução: (1) registrar aqui com data e
contexto específico, (2) implementar tudo que for possível localmente (mock,
adapter, guard, flag), (3) seguir para a próxima tarefa não dependente, nunca parar
a onda inteira por um item bloqueado.
