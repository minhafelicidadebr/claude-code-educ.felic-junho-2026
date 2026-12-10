# Mapa de telas: núcleo do piloto e congeladas

9/12/2026. 68 caminhos de rota distintos em `AppRoutes.tsx`: **29 no núcleo**,
**36 congelados** e 3 de sistema (`/login` e `/florescer` redirecionam, `*` é
a página 404). **Congelar** não é remover: a tela continua no ar como
está, mas não recebe funcionalidade nova até o piloto provar o núcleo.
Correção de bug e de segurança segue valendo para todas.

A versão executável deste mapa é `src/config/routeScope.ts`. O teste
`scripts/route-scope.test.ts` falha se uma rota nova entrar sem
classificação, se uma entrada apontar para rota que não existe, ou se as
tabelas abaixo divergirem do código. Ao mudar o escopo, mude os dois.

## Núcleo do piloto (recebe investimento)

| Grupo | Rotas |
| --- | --- |
| Entrada e conta | `/`, `/auth`, `/onboarding`, `/convite/:token`, `/privacidade`, `/meus-dados` |
| Temporada (estudante) | `/dashboard`, `/guia-da-temporada`, `/missoes`, `/checkin`, `/perfil`, `/notificacoes` |
| Mentor | `/turma`, `/loop-semanal`, `/semana-tematica`, `/devolutivas` |
| Gestor | `/painel-impacto`, `/org/dashboard`, `/gestor/convites`, `/setup/escola`, `/setup/lancamento` |
| Diagnóstico | `/diagnosticos`, `/diagnosticos/:id`, `/survey/:token`, `/gestao-psicossocial` |
| Operação mínima | `/admin/usuarios`, `/admin/temporadas`, `/admin/saude`, `/admin/audit-log` |

## Congeladas

| Grupo | Rotas |
| --- | --- |
| Gamificação extra | `/scoreboard`, `/loja`, `/missoes-coletivas` |
| Conteúdo | `/academia/*`, `/praticas`, `/bemestartv`, `/ferramentas/*`, `/educar`, `/eventos` |
| Comunidade e impacto | `/embaixadoria`, `/projetos-ods`, `/vitrine`, `/circulos-restaurativos`, `/familia`, `/mapa-territorial`, `/reciclo` |
| IA conversacional | `/ia-mentora` |
| NR-1 empresa | `/bem-estar-trabalho`, `/nr1-compliance`, `/radar`, `/relatorios` |
| Certificação | `/certificacao`, `/credenciais` |
| Comercial | `/contratar`, `/contratar/sucesso`, `/landing`, `/florescer-os`, `/game` |
| Admin avançado | `/admin/analytics`, `/admin/ai-observatory`, `/admin/billing`, `/admin/fairness`, `/admin/api-keys` |

## Decisões pendentes da dona

- Se o piloto for o pacote **Gestão Psicossocial** em vez do **Escola
  Florescer**, o grupo NR-1 empresa passa a núcleo e Temporada/Mentor passam a
  congeladas.
- `/demo/sua-semana`: pública ou restrita em produção.
