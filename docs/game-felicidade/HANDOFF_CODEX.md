# Checkpoint Codex — Game da Felicidade

Atualizado em **29/10/2026**, consolidado do primeiro pull autorizado às 22:00 (America/Sao_Paulo). Worktree: `C:\Users\FIB2030\claude-code-educ-game-onda1`; branch `feat/game-felicidade-onda1-acesso`; HEAD `696ee75770e90d3384fd9b7c0fed663e396ff6eb`, inalterados. Recebidos e mantidos **82 caminhos (34 modificados, 48 não rastreados), índice limpo**. Nesta tentativa só o checkpoint e o registro da rodada foram atualizados; evidência de pull em diretório ignorado. Sem staging, commit, push, checkout, merge ou deploy; alterações recebidas preservadas.

## Estado consolidado — Bun adquirido, memória bloqueia a continuação

Três leituras Windows com Docker aberto: **2,953 / 3,029 / 3,012 GiB às 21:58:25 / 21:58:28 / 21:58:31**, total 15,788 GiB, via Bun `node:os` nativo. Preflight imediato posterior passou o piso: **3,169 GiB às 21:59:49**, 3,126 GiB ao fim das leituras e **3,149 GiB antes do pull às 22:00:39**. Engine Linux x86_64, Docker 29.6.2, 8 CPUs / limite 7,648 GiB. Referências completas conferidas com proposta/runner, redes sem sobreposição e portas 54480/54481 sem listener/exclusão. As três imagens estavam ausentes antes da obtenção.

**Bun 1.3.14 baixado e verificado**, exclusivamente pela referência autorizada `oven/bun:1.3.14@sha256:e10577f0db68676a7024391c6e5cb4b879ebd17188ab750cf10024a6d700e5c4`; plataforma linux/amd64 e `RepoDigests` confirmados. Artefato local ignorado: `supabase/.temp/onda1-authorized-image-pulls.json`. Nenhum fallback ou outra imagem baixada.

**MEMORY_BLOCKED após Bun: 2,798 GiB às 22:00:52.** O controle imediatamente anterior ao próximo pull interrompeu **antes de PostgreSQL**; Edge também não foi obtido. Não repetir downloads/rodada para procurar PASS. Maiores grupos de working set atuais: vmmemWSL 3,403 GiB, Code 1,811 GiB, Chrome 1,587 GiB, svchost 1,469 GiB, Edge 0,844 GiB e Docker Desktop 0,523 GiB. Somas não garantem recuperação integral. Nenhum processo encerrado, limite alterado ou checker acrescentado. Opção para margem: reduzir abas/janelas Chrome/Edge dispensáveis pela interface; piso continua 3 GiB, margem recomendada 3,5–4 GiB.

**Runtime ainda NOT_RUN:** nenhum container/rede/volume/cluster de rodada criado, sem limpeza necessária. Todos os controles positivos/negativos ainda não executados; sem prova de isolamento, Auth, RLS ou homologação. Sem initdb/SQL/bootstrap/migration/seed, consulta/alteração de Yale ou outros projetos. Bun fica no cache; autorização anterior cobre os dois pulls restantes quando houver memória suficiente e a única rodada ainda pendente após todos os critérios passarem. Não pedir autorização repetida nem trocar versões/digests.

Atualização consolidada por mudança relevante (primeira imagem verificada), conforme pedido. Sem código novo; apenas os dois documentos e artefato ignorado de evidência, com diff/whitespace verificados. Detalhes no [registro da rodada](../engineering/onda1-disposable-egress-round.md).

## Diagnóstico anterior — download autorizado, retido pelo gate de memória

Autorização adicional recebida para download **exclusivo das três referências completas por digest** da proposta; correspondência com `ROUND_PLAN.images` **PASS**, sem trocar versão/digest/imagem. A única rodada segue autorizada e não iniciada. Downloads dependem primeiro de recursos suficientes; nenhum pull/consulta remota foi feito nesta tentativa. Não adicionar checkers ou repetir a rodada enquanto memória falhar.

**MEMORY_BLOCKED com Docker aberto:** Windows nativo via Bun `node:os`, 15,788 GiB totais; **2,667 / 2,684 / 2,707 GiB disponíveis às 21:39:26 / 21:39:29 / 21:39:32**, São Paulo. Última leitura 0,293 GiB abaixo de 3 GiB; disco C: 96,150 GiB disponíveis. Engine Linux x86_64, Docker 29.6.2, 8 CPUs e limite 7,648 GiB. Leitura somente na distribuição `docker-desktop` já em execução: **MemAvailable 6,474 GiB**, MemFree 4,045 GiB, total 7,648 GiB, swap 2 GiB livre. Folga da VM não equivale a RAM disponível no Windows nem libera seu gate; não se iniciou helper/container/distro.

Grupos por soma de working set: `vmmemWSL` 2,956 GiB, Kiro 1,890 GiB/12 processos, Code 1,886 GiB/12, Chrome 1,705 GiB/13, Docker Desktop 0,516 GiB/6. Páginas podem ser compartilhadas; não inferir recuperação integral. **Recomendação:** salvar e fechar normalmente janelas dispensáveis do Kiro, ou reduzir abas/janelas Chrome dispensáveis se Kiro for necessário; manter Docker/WSL/Yale/outros projetos preservados. Buscar 3,5–4 GiB disponíveis no Windows como margem recomendada (piso obrigatório continua 3 GiB), com medição posterior. Nenhum processo encerrado ou limite global alterado.

**RUNTIME_BLOCKED / todos os controles NOT_RUN.** Sem repetir inventário de imagens/rede/portas após falha de memória; cache ausente observado às 21:34 segue histórico. Zero recursos de rodada criados, sem IDs para limpar. Sem initdb/SQL/bootstrap/migration/seed, consulta de containers Yale/alheios ou alterações globais. Isolamento de rede, Auth, RLS e homologação não comprovados. Não houve alteração de código nem checker novo; apenas registro documental e revisão de diff/whitespace, sem suíte/build novos. Detalhes no [registro da rodada](../engineering/onda1-disposable-egress-round.md).

Depois de MEMORY_PASS, a autorização permite obter apenas os três digests aprovados, confirmar cache/digests, repetir todos os pré-requisitos e usar a única execução pendente. O runner continua `--pull=never`, sem obtenção automática ou fallback. Não solicitar novamente as autorizações já recebidas.

## Diagnóstico anterior — engine disponível; memória e cache impedem a rodada

**Engine PASS:** `desktop-linux`, Linux `x86_64`, Docker **29.6.2**, **8 CPUs** e limite de **7,648 GiB** (`8212049920` bytes), por leitura ampliada. Não equivale a memória livre na VM. **MEMORY_BLOCKED no host após inicializar Docker:** Windows nativo via Bun `node:os`, 15,788 GiB totais; disponíveis **1,500 / 1,625 / 1,659 GiB às 21:34:00 / 21:34:03 / 21:34:06**, São Paulo, todas abaixo do piso de 3 GiB. Helper de memória da VM não iniciado. Leitura Windows encontrou `vmmemWSL` com working set 3,899 GiB, sem atribuir esse consumo a containers nem encerrar processos.

**CACHE_BLOCKED:** as três referências exatas aprovadas de Bun/PostgreSQL/Edge retornaram **No such image** em `docker image inspect`. Não inferir ausência de todas as demais versões locais; não houve pull, registry remoto, mudança de imagem ou fallback. As sub-redes propostas não colidem com os IPAM existentes; portas 54480/54481 estão sem listener e fora das exclusões TCP IPv4/IPv6. Disco C: **96,149 GiB disponíveis**. Proposta e runner conferem em contexto, endpoints, sub-redes, digests e confirmação.

**RUNTIME_BLOCKED / NOT_RUN:** todos os controles positivos e negativos continuam NOT_RUN. Runner com `--apply` não chamado; zero containers/redes/volumes/clusters criados nesta tentativa, sem IDs para limpar e nenhuma remoção. Nenhum initdb, SQL, extensão, migration, seed, bootstrap ou acesso remoto executado. Somente IPAM de redes foi consultado, sem inspecionar containers; Yale e demais projetos não consultados nem alterados. Auth, RLS e homologação não aprovados.

Resultado completo no [registro da rodada](../engineering/onda1-disposable-egress-round.md). Próximas condições: ≥3 GiB de RAM disponível com Docker aberto e três referências por digest presentes no cache; repetir preflight completo. A única rodada continua não iniciada e a autorização persiste, **sem autorizar pull**. Não houve alteração de código; somente diff/whitespace documental verificados, sem repetir suíte/build.

## Preflight anterior — autorizado, engine indisponível

Autorização única recebida conforme [plano da rodada](../engineering/onda1-disposable-egress-round.md), condicionada a engine/memória/cache/redes/portas válidos. **RUNTIME_BLOCKED / NOT_RUN:** `docker --context desktop-linux info`, com leitura ampliada, continua falhando porque o pipe `dockerDesktopLinuxEngine` não existe. Desktop/backend não encontrados em execução. Zeros de Docker são inválidos. Não iniciar engine automaticamente; não chamar runner runtime enquanto falhar esse gate.

**MEMORY_PASS no host:** Windows nativo via Bun `node:os`, total **15,788 GiB**; disponíveis **3,690 / 3,666 / 3,657 GiB às 21:25:16 / 21:25:19 / 21:25:22**, São Paulo. Memória após inicialização de Docker e memória da VM continuam **não confirmadas**. Disco C: **96,310 GiB** disponíveis via `DriveInfo`.

Conferência estática proposta/runner: contexto, endpoints, sub-redes, três imagens por digest e confirmação do comando coincidem. Portas 54480/54481 sem listeners TCP em `IPGlobalProperties` e fora das exclusões IPv4/IPv6 do Windows. IPAM Docker e imagens locais por digest **não confirmados**, pois o engine está indisponível. Nenhum serviço remoto foi consultado e nenhum pull foi tentado.

**Controles positivos e negativos: todos NOT_RUN.** Não foram iniciados auxiliar, servidor, PostgreSQL, Edge, initdb ou SQL. Recursos criados nesta tentativa: **zero**, sem IDs para limpar; nenhuma exclusão ou consulta de container alheio/Yale. Não confundir isso com inventário de recursos preexistentes vazio. Não houve alteração de código, portanto não se repetiram suíte/typecheck/build; houve revisão de correspondência, recursos/portas e diff documental.

A única rodada runtime ainda não foi iniciada; a autorização já recebida persiste sem nova pergunta. Próxima ação necessária: disponibilizar engine Docker e repetir todos os pré-requisitos, inclusive RAM após a inicialização, cache dos três digests e IPAM/portas. Se imagem faltar, interromper sem pull. **Nenhuma evidência de isolamento produzida; Auth, RLS e homologação do aplicativo continuam não aprovados.**

## Preparação anterior — configuração concreta, engine indisponível

**MEMORY_PASS:** RAM Windows nativo via Bun `node:os` (`win32`), total 15,788 GiB; disponível **4,691 / 4,811 / 4,816 GiB às 21:16:19 / 21:16:22 / 21:16:25** de 29/10, São Paulo. Disco via `DriveInfo`: **96,317 GiB** disponíveis. Três leituras acima de 3 GiB liberam apenas memória do host. **RUNTIME_BLOCKED:** contexto `desktop-linux` conhecido, mas pipe `dockerDesktopLinuxEngine` ausente mesmo com leitura ampliada; Desktop/backend não encontrados em execução. Zeros de Docker são inválidos; limite/margem da VM e imagens locais desconhecidos. Nenhum engine/serviço foi iniciado. Consultas de containers foram filtradas às duas labels do Game e falharam por indisponibilidade; nenhum container Yale/alheio foi consultado.

Decisões resolvidas autonomamente: [proposta completa da rodada única](../engineering/onda1-disposable-egress-round.md). Endpoint **`http://172.30.92.10:8080`**, em bridge interna separada da testada (`172.30.91.0/24`), acesso host pelo loopback `127.0.0.1:54480`; testemunha na rede do endpoint antes/depois impede interpretar sua indisponibilidade como isolamento. Perfil explícito `docker-local` não libera HTTP privado no perfil público. **Alcance é fronteira de redes Docker, não Internet/DNS/TLS ou homologação do app.**

Digests definidos por leitura de JSON oficial, sem camadas baixadas: Bun 1.3.14 `sha256:e10577f0db68676a7024391c6e5cb4b879ebd17188ab750cf10024a6d700e5c4`; PostgreSQL 15.8.1.060 `sha256:0e2279598bc0224fb5960c3a61eb23270cd60119427f3a7bdec86ba282600dcc`; Edge v1.70.0 `sha256:d5b0545da7826404668c3a53809f217a9c7093526c7036c18e79ddc61e4cbe01`. **Cache não confirmado**, sem pull/fallback. `psql` Windows dispensado pelo uso do binário da imagem via `docker exec` só em ID próprio. Edge terá `index.ts`/imports locais montados como main-service; não é user-worker/API gateway.

Mudanças desta rodada: `disposable-egress-round.ts` (novo módulo de lifecycle), modo `round` em `run-egress-canary.ts`; perfil/correlação em `egress-canary-core.ts`, `host-canary-evidence.ts`, `postgres-egress-probe.ts`, `edge-egress-probe.ts`, `prepare-isolated-docker-network.ts`; cinco novos testes no arquivo existente `runtime-egress-probes.test.ts`. Atualizados checkpoint, procedimento, PR e proposta nova. Reutilizados servidor, probes e avaliadores; sem nova dependência ou alteração de app/config/lock/migration.

Validação: **70 testes em oito arquivos PASS**; reexecução final de 28 casos de runtime/plano/cleanup PASS, typecheck, ESLint direcionado, higiene e diff/whitespace PASS. O dry-run real `bun run scripts/local-bootstrap/run-egress-canary.ts round` imprimiu somente o plano; não acessou Docker/rede nem gerou recursos. Suíte global/build/piso não repetidos. Testes/lint não comprovam lifecycle Docker; comportamento da imagem/pg_net/montagem continua NOT_RUN.

Proposta: **1.664 MiB (~1,63 GiB)** de limites simultâneos dos containers, mais folga host/engine. Mínimos futuros host 3 GiB e VM 2 GiB livres; preflight repete após engine disponível. Round exige confirmação específica, usa apenas imagens em cache, dois networks/IDs exclusivos e limpeza em `finally` por IDs capturados + label exclusiva, com detecção de sobras. Futuro banco seria cluster vazio em tmpfs com somente initdb/CREATE EXTENSION pg_net; **sem migrations, seeds ou bootstrap Auth do Game**. Nada disso executado nesta preparação; Yale preservado sem consulta.

Próxima ação humana confirmada: disponibilizar engine Docker (não foi iniciado pois isso sai da etapa autorizada) e aprovar uma única execução do comando documentado. Não pedir endpoint/digest/certificado/psql ao usuário. Imagem ausente interrompe sem download; eventual obtenção requer decisão posterior. **Homologação BLOCKED / runtime NOT_RUN.** Registros abaixo são históricos; endpoint público/digest ausentes descritos na rodada anterior já foram substituídos por esta configuração local, com os limites acima.

## Rodada anterior — memória liberada, runtime bloqueado

**MEMORY_PASS somente no host; homologação BLOCKED / NOT_RUN.** Fonte válida: `node:os` no Bun nativo `win32`, Windows 10.0.26300; não WSL. RAM total **15,788 GiB**. CIM negado: seus zeros são inválidos. Três amostras em 29/10/2026, horário de São Paulo:

| Horário | RAM disponível | Margem sobre o piso de 3 GiB |
|---|---|---|
| 20:40:55 | 6,263 GiB | 3,263 GiB |
| 20:40:58 | 6,275 GiB | 3,275 GiB |
| 20:41:01 | 6,278 GiB | 3,278 GiB |

Oscilação: **0,014 GiB**. Após validações, às **20:51:39**, **5,974 GiB disponíveis**. Disco C: **88,147 GiB disponíveis**, via `DriveInfo`. O host não informa memória livre dos serviços: **7,65 GiB/8 CPUs** é somente limite histórico do daemon, não reconfirmado. Nenhum Docker/WSL foi executado; memória disponível no runtime e cache de imagens não confirmados. Leitura seletiva de `settings-store.json` não forneceu campos diretos de memória/CPU/engine; `.wslconfig` não encontrado.

**IMPLEMENTED / VERIFIED_STATIC, com testes MOCKED:** arquivos desta rodada em `scripts/local-bootstrap/`:

| Arquivos | Alteração |
|---|---|
| `postgres-egress-probe.ts` (novo) | Runner `psql` fixo em `127.0.0.1:54322/postgres`, ambiente filho restrito e confirmação dupla; controle local/probe externo via `net.http_post`, enqueue e leitura em sessões autocommit separadas, polling limitado e validação de contrato. Não cria extensão/função/tabela nem altera configuração. |
| `edge-egress-probe.ts` (novo) | Handler para projeto Edge descartável, ativado por confirmação em ambiente; endpoint/evidência vêm do ambiente, nunca do request. Reutiliza o núcleo e DNS do runtime quando há hostname. Não instala função no projeto Supabase canônico. |
| `host-canary-evidence.ts` (novo), `run-egress-canary.ts` / `.test.ts` | Evidência compartilhada com nonce, fingerprint e timestamp finito de até dois minutos; runner respeita o ambiente recebido, sem fallback global implícito do caminho montado. |
| `egress-canary-core.ts` / `.test.ts` | Host/controle local agora usam POST `/record?nonce=...`, corpo `{}`, resposta `{recorded:true, nonce}`; mesmo mecanismo dos probes. Cancela corpos HTTP dispensados. DNS, conexão recusada e erro desconhecido não passam. |
| `prepare-isolated-docker-network.ts`, `runtime-egress-probes.test.ts` (novo) | `assessRuntimeCanaries()` integra os adapters ao avaliador, exige runtime correto, mesmo endpoint/nonce, frescor e controle host positivo **depois de ambos os probes**. Pós-controle ausente/falho impede PASS. Estado desconhecido ou controle sem booleano `true` é inconclusivo. |
| `bootstrap-auth.ts` / `.test.ts`, `synthetic-fixtures.ts` / `.test.ts` | UUID reutilizado entre personas é recusado. Trigger já cria perfil/papel padrão: preparador reconcilia perfil por `user_id` sem trocar PK e substitui papéis só dos oito Auth IDs recém-criados; evita perfil duplicado e papel extra `estudante`. |

Qualquer HTTP externo, inclusive 3xx/5xx, dá FAIL. Timeout com hostname fica INCONCLUSIVE: não prova resolução DNS. A prova de bloqueio implementada requer **IP público literal com HTTPS/certificado válido** (Postgres: IPv4), controle local e host positivo antes/depois. No Postgres, `timed_out` isolado não basta; exige mensagem de timeout reconhecida, sem DNS/TLS/refused. Formato diferente fica inconclusivo até validação da versão efetiva. Cleanup apaga apenas respostas próprias já observadas; registra `ownedRequestIds`, `pendingResponseIds` e estado de limpeza. Não cancela filas nem limpa outros recursos. Resposta pendente/cleanup falho impede PASS; alcance externo mantém FAIL. Auth continua não transacional, sem retry/rollback/limpeza automática; falhas exigem inspeção do estado/IDs descartáveis.

Validação: **65/65 testes em oito arquivos**, `bun run test -- scripts/local-bootstrap --maxWorkers=1`. Refinamentos finais revalidados em **36/36** nos testes de runtime/avaliador e **3/3** no runner; recortes sobrepostos, não somar. `bun run typecheck`, ESLint direcionado, `bun run check-env-hygiene` e revisão de whitespace/diff PASS. Primeira rodada detectou dois casos de DOMException entre ambientes de teste e erros de tipagem dos testes, corrigidos/revalidados. Suíte integral/build/piso/matriz de rotas não repetidos: preparação apenas, sem mudança no app/bundling. Avisos preexistentes: optimizeDeps depreciado, conversão CRLF em lock/manifesto e leitura negada do ignore global Git; status/diff funcionaram.

Revisão do acumulado: scanner dos **80 caminhos**, sem ler arquivos reais `.env`, não encontrou literais de alta confiança de chave privada/provedor/JWT. Não comprova rotação ou ausência universal de secrets. Temporários/credenciais continuam ignorados; project-ref remoto ausente e config/seed/portas/pin CLI preservados. Nenhum componente existente foi recriado. `ONDA1_EGRESS_CANARY_URL` e `ONDA1_CANARY_IMAGE` têm **só placeholders documentais**, sem endpoint real/digest definido; cache não consultado. `psql` **ausente do PATH**, por `Get-Command` somente leitura.

**Próxima ação:** obter endpoint que satisfaça o contrato e imagem auxiliar com digest real; preparar `psql` e montagem/imports/ambiente do handler no Edge descartável. Uma etapa runtime futura exige autorização separada, memória/limites imediatos, baseline Yale autorizado e rede restrita aplicada antes da primeira migration. PostgreSQL/Edge, Auth/bootstrap, SQL, migrations, seeds, login, API/RLS e inspeção runtime seguem **NOT_RUN**. Família/parceiro e escopos/policies permanecem pendentes. **Nenhum Docker, serviço, endpoint, banco ou Yale consultado/iniciado; nenhum processo encerrado nesta rodada.**

Contratos consultados sem banco: [pg_net](https://supabase.com/docs/guides/database/extensions/pg_net) e [Edge local](https://supabase.com/docs/guides/functions/development-environment). `changelog.md` não pôde ser obtido pelo navegador; versão/comportamento efetivos continuam pendentes de runtime.

Os registros seguintes são **históricos**; suas métricas e frases de aceite não substituem o estado vigente acima.

## Continuidade e classificação

Recebidos 52 arquivos modificados/não rastreados na continuação anterior, incluindo o trabalho dos Gates 0.7–0.9 e a primeira fatia de acesso. O diff foi revisto sem descartar alterações. A fatia de navegação compartilha a matriz em `src/config/routePermissions.ts`, `src/lib/rbac.ts`, `src/components/routing/AppRoutes.tsx` e `AppRoutes.test.tsx`; nesta retomada foram acrescentados `scripts/local-bootstrap/sanitize.ts`, `prepare-sanitized-history.ts` e `sanitize.test.ts`.

- **IMPLEMENTED / VERIFIED_STATIC:** configuração fail-closed, identidade/vínculo/sessão, convite, salvamento de onboarding e nova consistência de navegação escolar, nos limites abaixo.
- **MOCKED:** respostas de perfil/papel, RPC de convite e persistência nos testes. Não são contas, convites ou entregas reais.
- **DOCUMENTED:** procedimento de homologação, achados de credencial/cron e proposta de PR.
- **PROPOSTO / NÃO RATIFICADO:** contrato da temporada JSON 1.0.0, DM01–DM08, operação comercial e demais jornadas ainda não homologadas. Os seis documentos 00/01/02/03/12/13 foram preservados.
- **NOT_RUN / BLOCKED:** banco local, RLS/API adversarial, replay de migrations, seed, staging, IA paga, pagamentos, restauração, avaliação visual/dispositivos/leitor de tela e piloto real. Nenhuma jornada nova é PROVEN_LOCAL ou PROVEN_STAGING.

Stack instalada já conferida: React 18.3.1, Vite 5.4.19, TypeScript 5.8.3, supabase-js 2.90.1, Vitest 4.1.10; Bun 1.3.14, Node 24.14.0. O alvo declarado Node 20/CI não foi executado nesta máquina. CLI Supabase 2.117.0 fixada, sem atualização ou nova dependência.

## Revisão dos quatro fluxos recebidos

Reexecução: **89 testes em seis arquivos**, com coleta delimitada a seis arquivos de implementação. Artefato local ignorado: `coverage/onda1-review/coverage-final.json`. A cobertura deste recorte **não tem o mesmo denominador** da cobertura global de hooks/lib.

| Fluxo | Evidência reexecutada | Linhas / branches | Lacunas e limite |
|---|---|---|---|
| Configuração de ambiente | `config.test.ts` + `client.test.ts`: ausência/incompatibilidade, loopback/porta, credenciais privadas, build, nove imports de consumidores diretos; zero SDK/fetch nos cenários bloqueados | `config.ts`: **100% / 100%** | Não é firewall, controle de saída do banco ou autorização de servidor |
| Identidade, vínculo e sessão | `useAuth.test.tsx` + `RouteWrappers.test.tsx`: oito papéis, ausência/erro de vínculo, retry, expiração, troca de conta/cache, respostas tardias e callback antigo impedido de escrever | `useAuth.tsx`: **76,61% / 71,23%** | Auth/queries mockadas; não valida JWT, revogação no servidor, atribuição docente ou todas as variantes de login/cadastro |
| Convite | `AcceptInvite.test.tsx`: sessão sem perfil, consulta em loading, resposta inválida/negada, retry, submissão duplicada, troca de conta e espera pela RPC/recarga | `AcceptInvite.tsx`: **93,33% / 75%** | Expiração e consumo são respostas simuladas. Confirmação de email/cadastro, assentos, concorrência e permissões da RPC no banco continuam pendentes |
| Onboarding | `Onboarding.test.tsx`: espera por persistência, erro retornado, escolhas preservadas, retry e ausência de XP presumido | `Onboarding.tsx`: **72,47% / 49,38%** | Exercita percurso de parceiro com consentimento simulado; não homologa todos os perfis, consentimento, menores ou elegibilidade |

Componentes associados: `AccountAccessState.tsx` teve 100% de linhas / 83,33% de branches; `RouteWrappers.tsx`, 75% / 56,06%. Total do recorte: **81,15% de linhas**, sem alteração de pisos. Esses números não significam cobertura integral da jornada ou segurança de dados comprovada.

Achado da revisão: o teste recebido de wrappers passava listas de papéis diretamente ao guard. Ele **não executava AppRoutes** e, isoladamente, não comprovava a ligação das URLs à política. A inspeção do código mostrava as sete rotas guardadas, mas faltava essa prova integrada; a entrega seguinte fecha essa lacuna para o recorte escolar.

## Nova menor entrega O1 — AC01 / H02, sem banco

Fontes: O1 do documento 01; AC01/H02 do documento 03; item A de O1 no documento 12. Escolha: aproveitar o guard existente e compartilhar a elegibilidade já definida no menu. Evitou-se simular isolamento por escola/turma ou redesenhar o modelo de papéis sem banco/contrato.

**Comportamento entregue:**
- O menu já limitava `/turma` a professor, gestor, rede, estudante e líder. A URL antes exigia apenas autenticação/onboarding. Agora família, parceiro e funcionário recebem acesso negado também pela URL, sem montar o conteúdo da página.
- Oito caminhos têm uma fonte compartilhada de papéis: `/turma`, `/diagnosticos`, `/ia-mentora`, `/embaixadoria`, `/projetos-ods`, `/familia`, `/loop-semanal` e `/semana-tematica`. O detalhe `/diagnosticos/:id` usa a mesma política do diagnóstico.
- Os conjuntos existentes do menu foram preservados; não foi inferido que um papel superior pode tudo.
- Políticas desconhecidas e nomes herdados do protótipo, como `constructor`, `__proto__` e `toString`, são negados em `canAccessRoute` e `canPerformAction`, sem erro de execução.
- `SchoolRoutePath` restringe as referências das rotas escolares às chaves registradas. `getRouteRoles` recebe a chave da política; não deduz autorização por IDs, caminho de recurso, escola ou turma.

**Arquivos e prova:**

| Arquivo | Propósito |
|---|---|
| `src/config/routePermissions.ts` | Fonte compartilhada das oito políticas escolares e negação de políticas desconhecidas |
| `src/lib/rbac.ts` | Menu consome essas políticas, preservando os demais itens |
| `src/components/routing/AppRoutes.tsx` | Rotas consomem a mesma fonte; Minha Turma passa de autenticação simples para guard por perfil |
| `src/components/routing/AppRoutes.test.tsx` | Executa rotas e guards reais com conteúdos de página/dependências de dados mockados |

Testes: **72 combinações** (nove URLs × oito perfis) com oráculo explícito dos papéis existentes; comparam menu, função de política e decisão da rota real. Mais quatro casos de política desconhecida. Junto com os sete testes existentes de rbac: **83 PASS**.

**Limites:** AC01 segue parcial fora dessas oito políticas. Ações de servidor/RPC e banco não foram unificadas ou testadas. AC02–AC07, escopo por organização/escola/turma/projeto, publicação/XP e agregação continuam pendentes. Elegibilidade de instrumento não decorre de haver um item no menu. Professor não recebeu poderes novos de gestão ocupacional. `user_roles.single()` continua falhando fechado para papéis múltiplos, sem escolher o mais privilegiado.

## Ambiente local — validação nesta execução

Configuração explícita usada apenas no processo:
`VITE_SUPABASE_TARGET=local`, `VITE_SUPABASE_URL=http://127.0.0.1:54321`, `VITE_SUPABASE_PUBLISHABLE_KEY=synthetic-public-key`.
Existe somente `.env.example`; nenhum `.env.local` foi criado. `supabase/.temp/project-ref` ausente; cache e ambientes locais seguem ignorados. Pin, lockfile, project_id/portas/seed recebidos não foram alterados.

| Cenário executado pelo Vite CLI | Resultado |
|---|---|
| Dev sem alvo explícito | Recusado antes de servir |
| Dev com URL remota e alvo local | Recusado |
| Dev hospedado com modo staging e GAME_BUILD_TARGET=staging | Recusado; a opção de build não libera dev hospedado |
| Build local com URL remota | Recusado antes da compilação |
| Preview com URL remota | Recusado |
| Dev local, host 127.0.0.1:4176, porta estrita | HTML 200 |
| Preview local, host 127.0.0.1:4177, porta estrita | HTML 200 e metadado `local` / 54321 |
| Preview de artefato marcado hospedado | Recusado com exit 1 |

O harness fez somente requisições locais a HTML/metadados, sem executar browser, SDK ou backend. Processos próprios encerrados; metadado de dist restaurado e conferido. Uma asserção textual do harness falhou inicialmente por codificação; foi corrigida para marcador ASCII, sem modificar o guard, e os oito casos passaram. O build exigiu leitura ampliada porque o esbuild resolve a pasta pai.

`VITE_SUPABASE_TARGET` seleciona destino; `VITE_PRODUCT_MODE` controla apresentação/capacidades de produto. Nenhuma flag pública concede autorização no servidor. Builds hospedados futuros continuam exigindo configuração e modo explícitos; nenhum foi executado contra serviços remotos.

## Sanitização do histórico de bootstrap — fatia atual

Inspeção estática das 90 migrations encontrou duas migrations com registros de identidade/perfil/convite embutidos, uma migration posterior com referência literal de email à identidade histórica e um endereço de exemplo em comentário de verificação. Os valores não foram impressos. As transforms usam SHA-256 pinado da fonte; qualquer drift interrompe a preparação. As migrations canônicas não foram editadas.

| Fonte | Preservado na cópia | Descartado/substituído |
|---|---|---|
| `20260529181632_f9e49866-eafb-4194-a78e-4361ac1a58b8.sql` | Slot/versionamento da migration como `SELECT 1` sem efeito | Migration seed integral: `auth.users`, `auth.identities`, `public.profiles` e `public.user_roles` |
| `20260612184146_1d3926af-459e-4ebf-8385-12527a71902a.sql` | Trigger de criação e RPC `public.consume_invite_token` | Seed de perfil/papel/estatística e atualização do convite embutido (`profiles`, `user_roles`, `gamification_stats`, `invite_tokens`) |
| `20260709180000_onda0_security_hardening.sql` | Lógica de hardening | Referências fixas de email em SQL/comentários viram `bootstrap-omitted@example.invalid` |
| `20260725150000_masterplus_onda4_onboarding_state_and_invite_role_guard.sql` | Lógica e exemplos restantes | Um endereço de exemplo em comentário de verificação vira o mesmo endereço reservado `.invalid` |

**Evidência produzida:** `scripts/local-bootstrap/prepare-sanitized-history.ts` criou `supabase/.temp/onda1-sanitized-bootstrap/`, ignorado pelo Git. Contém somente 90 arquivos SQL, `manifest.json` e `STATUS.txt`; não tem `config.toml`, não é projeto Supabase e não foi aplicado. Manifesto: 90 fontes, quatro transforms, 86 migrations byte a byte preservadas e **zero linhas sintéticas**. O placeholder `.invalid` é texto de referência, sem conta ou credencial.

**Testes:** `scripts/local-bootstrap/sanitize.test.ts`: **5 PASS**; cobertura de `sanitize.ts`: **91,52% linhas / 75% branches / 100% funções**. Fixtures com marcadores provam que identidade, senha, papel, perfil e token são removidos; a RPC de convite permanece; uma migration estrutural fora do escopo mantém os mesmos bytes. O teste das fontes reais confirma os hashes pinados, a substituição/omissão dos endereços fixos e a preservação das demais migrations, sem imprimir valores.

O histórico preparado **não contém fixture sintética de usuário/organização/escola/turma**. Não inventei identidade substituta nem contrato de papel. Assim, a sanitização do material histórico é **IMPLEMENTED / VERIFIED_STATIC**, mas o requisito de **bootstrap sintético funcional continua BLOCKED / NOT_RUN**. Também não foram executados teste negativo de egress, CLI, replay ou database.

A matriz de navegação continua registrada como **72 combinações rota × perfil (9 URLs × 8 perfis), mais quatro casos de política desconhecida** em `src/components/routing/AppRoutes.test.tsx`, neste checkpoint e na descrição da PR. A suíte global posterior a esta fatia passou com **554 testes / 174 suítes**. Como orienta `check-test-floor`, o piso subiu de 349/146 para **554/174** e foi validado na reexecução.

## Gates e evidências atuais

| Verificação | Resultado nesta continuação | Alcance |
|---|---|---|
| `bun run typecheck` | **PASS** | Compilação dos projetos referenciados, sem banco |
| `bun run build` | **PASS na continuação anterior**, prebuild/postbuild, 50,22s | Nenhum arquivo do app alterado nesta fatia; artefato local, não deploy |
| Testes dos quatro fluxos com cobertura delimitada | **89 PASS** | Fixtures/mocks; detalhes por arquivo acima |
| Testes AppRoutes + rbac | **83 PASS** | Menu/política/URL, não API/RLS |
| Cobertura global anterior ao sanitizador | **549/549 PASS**, 41 arquivos; linhas hooks/lib **16,51% (707/4280)**, piso 11% preservado | Relatório JSON/LCOV ignorado; scripts/local-bootstrap não pertence ao conjunto hooks/lib |
| `scripts/local-bootstrap/sanitize.test.ts` com cobertura delimitada | **5/5 PASS**; `sanitize.ts`: **91,52% linhas / 75% branches / 100% funções** | Artefato JSON ignorado; transforma histórico, não aplica SQL |
| `bun run check-test-floor` com `VITEST_MAX_WORKERS=1` | **554 testes / 174 suítes PASS**, piso atualizado para 554/174 e revalidado | O gate não reportou regressão nem recomendação adicional |
| `check-env-hygiene`, `check-claims`, `check-migration-parity` | **PASS nesta retomada** | Paridade: 90 migrations; hygiene sem `.env`; claims 0/17. RLS é inspeção de invariantes, não execução de policies/grants/RPCs |
| `check-any`, `check-hex` | **PASS**, 270/277 e 154/170 | Tetos não ampliados |
| ESLint dos três arquivos de sanitização | **0 erros / 0 avisos** | Lint global continua com dívida anterior; não reclassificado como verde |
| `git diff --check` | **PASS** | Revisão do diff; sem limpeza/staging/commit |

**Pré-checagem anterior 8/8:** evidência histórica exclusivamente de higiene, typecheck, sanity-check do typecheck, invariantes RLS estáticos, claims, paridade de nomes/timestamps de migrations, any e hex. Não testa jornada, backend, isolamento entre escolas, efeitos do bootstrap, experiência visual ou prontidão comercial. Não é veredito de release. O agregador `check-release-gate` e seu sanity-check com probes não foram repetidos nesta continuação; os gates pertinentes e testes/build foram executados separadamente, conforme a tabela. Nenhum piso foi reduzido ou allowlist ampliada para fabricar PASS.

## Yale — diferença reconciliada e observação atual

A descrição antiga de Yale ativo não representa o estado observado. **Não há diferença em relação ao último checkpoint verificado:** os mesmos dez IDs/prefixos e label `ctjwyybmlwhynherikqy` foram encontrados em exited. A leitura foi repetida ao fechar: **16 containers totais com os mesmos IDs, labels, estados, saúde e portas**, incluindo as outras stacks. Nenhum start, stop, restart, alteração de rede, volume ou configuração foi executado. Nenhum container do Game presente.

IDs completos observados nesta execução; todos os dez usam o label de projeto acima, sem portas publicadas:

| Serviço | ID observado | Estado | Saúde registrada |
|---|---|---|---|
| db | `f3ec7deb9f1c0c74605c80fc0dd5e26063837bdc28fbf5b0528bb9145643330d` | exited | unhealthy |
| studio | `816db6d36d6993057c9b5f8415cad5ca97fb5d5ad163f19e7603ee1bc148f8cd` | exited | unhealthy |
| pg_meta | `ab82f7048eb834d0af987fa86d2bf84863ac0c8e72ea923f930ea2c2143f1654` | exited | unhealthy |
| edge_runtime | `cb03ec860de97c04d201c543baf24d8e21638d5d5381b487a6df327460bd6edf` | exited | sem healthcheck |
| storage | `d5717ed62bce5ccbe4b61803dec90059581971c53074ecc700fecd9a12ec2ac5` | exited | unhealthy |
| rest | `d5f08fa7dba6178556b92285fcc5f4b42dd9382f4bda51bf4c01c13667360391` | exited | sem healthcheck |
| realtime | `344d736802da9ce294511a7c35bcd0b8580fe18f08cb1ecedd9f5ffc397c0f2c` | exited | unhealthy |
| inbucket | `527b11ce6844dd9f156b7a5db5f536e0b173065fa13184bf8a7d0e1fd04e16d3` | exited | unhealthy |
| auth | `2030e8a938b8fe68d1748c83a8cf4b8271108c74e7f991833e0f40fa4ca54ea0` | exited | unhealthy |
| kong | `ad824a134d028ed7fce877d75ed87263defd75b538c11f738924e8f45b2b8fe0` | exited | unhealthy |

Não atribuir a parada de Yale a esta execução nem interpretar sua saúde histórica como homologação. A leitura Docker exigiu acesso ampliado, portanto a frase recebida na descrição de PR sobre Docker inacessível era uma limitação inicial do sandbox; foi corrigida.

## Homologação local e comercial — BLOCKED

Três condições cumulativas:
1. **Bootstrap sintético:** fixtures determinísticas em memória foram implementadas, mas não formam um bootstrap funcional. Os perfis/papéis usam formas `Insert` geradas, porém `auth.users` e credenciais não existem; atribuições docente, vínculo familiar e parceria são metadados sem tabela confirmada. Não houve replay, autenticação ou RLS.
2. **Isolamento prévio de efeitos externos:** continua não comprovado no Game/DB. O MSW agora demonstra bloqueio de HTTP não mapeado dentro do processo Vitest; não cobre sockets, subprocessos, Deno, `pg_cron`/`net.http_post` ou egress Docker/PostgreSQL. `--network-id` não demonstra bloqueio de saída; desagendar cron depois não elimina a janela. A migration recebida permaneceu intocada e não aplicada.
3. **Memória/limites:** última medida após os testes focados: **2,96 GiB livres**, abaixo do piso de 3 GiB; disco livre: **88,63 GiB**. As leituras desta execução oscilaram entre 2,70 e 3,02 GiB, então memória suficiente não está comprovada para um futuro start. Leitura somente informativa de `docker info --format '{{.MemTotal}} {{.NCPU}}'`: **7,65 GiB / 8 CPUs** no daemon. Não houve listagem/consulta de containers, então baseline/Yale não foram reconfirmados nem alterados. Homologação permanece bloqueada.

Procedimento: `docs/engineering/local-homologation-procedure.md`. Achados/rotação por responsável: `docs/security/credential-exposure-findings.md`. Nenhum start/seed/migration/reset, banco remoto, chamada paga de IA ou cobrança foi executado.

Demonstração restrita a testes sintéticos; persistência, autenticação real, RLS, turmas atribuídas, duas organizações/escolas e API adversarial continuam NOT_RUN. Piloto real, SaaS self-service e disponibilidade geral não liberados. Checkout continua desligado por padrão. Decisões D1/DM01–DM08, governança de dados/menores, responsáveis e operação de suporte/recuperação continuam dependentes de validação humana; solicitação LGPD aberta não equivale a exclusão efetiva.

## Preservação e próxima ação segura

O estado recebido foi mantido; nesta retomada foram criados três scripts de sanitização, ratcheted `scripts/check-test-floor.ts` e atualizados documentos de passagem/procedimento. O artefato local é ignorado por `supabase/.temp/`; não há arquivo real de ambiente, probe de gate, configuração Supabase copiada ou banco preparado. A inspeção da cópia verificou 90 migrations, quatro transformações e 86 preservadas sem alteração. Nenhum container Yale foi consultado ou alterado nesta retomada.

Descrição da PR: [PR_DESCRIPTION.md](PR_DESCRIPTION.md). Próximos critérios: (1) revisar o manifesto e confirmar cobertura do histórico; (2) definir identidade Auth sintética e tabelas/contratos reais para atribuições e vínculos, tornando a fixture bootstrapável sem dados reais; (3) provar isolamento de saída antes de qualquer processo de DB com teste negativo específico; (4) revalidar margem de memória suficiente e limites/baseline no preflight imediato; (5) só depois avaliar homologação local, sob autorização própria. O estado atual continua BLOCKED. Para autorização de dados, ainda mapear atribuições reais de turma/organização e contrato de múltiplos papéis/convite. Não declarar missão → progresso → acompanhamento homologados por guardas de navegação.

Retomada: ler este checkpoint e o diff novo, confirmar ausência de edição concorrente e manter o backend bloqueado. Para verificar código sem banco em PowerShell:

```powershell
$env:VITE_SUPABASE_TARGET='local'
$env:VITE_SUPABASE_URL='http://127.0.0.1:54321'
$env:VITE_SUPABASE_PUBLISHABLE_KEY='synthetic-public-key'
bun run typecheck
```

Não executar `seed:aurora`, `--wipe`, reset, migrations, start ou comandos remotos como atalho. A CLI local permanece 2.117.0; a ajuda de start confirmada anteriormente não comprova bootstrap/isolamento.

## Execução do superprompt — 29/10/2026

- Worktree e branch preservados (`feat/game-felicidade-onda1-acesso`, HEAD `696ee75770e90d3384fd9b7c0fed663e396ff6eb`). O status recebido já tinha 59 caminhos modificados/não rastreados e nenhum staged; o diff recebido foi revisado antes da edição. Não houve descarte, checkout ou alteração de migration canônica.
- `scripts/local-bootstrap/synthetic-fixtures.ts` produz dados estáveis e sintéticos para H01: duas organizações, duas escolas por organização, duas turmas por escola e oito personas, uma por papel. IDs são determinísticos; emails usam `example.invalid`; não há senha/token nem `auth.users`. `profiles` e `user_roles` seguem os tipos `Insert` gerados, mas não podem ser inseridos sem Auth. Relações de atribuição docente, família e parceiro estão marcadas explicitamente como metadados de fixture sem mapeamento confirmado para tabelas. Portanto são entradas de mocks/testes, não seed ou prova de isolamento.
- `scripts/local-bootstrap/synthetic-fixtures.test.ts` comprova cardinalidade, estabilidade, vínculos entre org/escola/turma, oito papéis e ausência de credenciais. `sanitize.test.ts` agora cobre nomes desconhecidos, estruturas de identidade/invite incompletas, email ausente/ambíguo, nomes duplicados e alvos ausentes. Resultado focado: **12 testes PASS** entre sanitização, fixture e egress; `sanitize.ts` em **98,3% linhas / 97,5% branches / 100% funções**. O ramo restante é a recusa defensiva posterior à allowlist.
- `src/test/setup.ts` bloqueia destinos HTTP não cobertos por handlers específicos com resposta 503, registra somente método e origem e falha o teste se a tentativa não for explicitamente consumida/assertada; `src/test/egress-isolation.test.ts` envia um corpo sintético para `mailer.invalid` e comprova interceptação local pelo MSW. Isso valida apenas o harness Node/Vitest e não prova bloqueio de tráfego fora dele.
- Revisão estática de saída encontrou chamadas de frontend analytics/observability via cliente Supabase, funções compartilhadas de IA, Mercado Pago, SRE e cron via `net.http_post`, além de webhook de pagamento. Funções/integrações e entrega SMTP/Auth não foram executadas; a configuração local aponta ao Inbucket/SMTP local. Não foi identificado controle de egress dedicado ao banco nesta fatia.
- Matriz existente preservada: `src/components/routing/AppRoutes.test.tsx` e checkpoint/PR registram **72 combinações rota × perfil (9 URLs × 8 papéis), mais quatro políticas desconhecidas**. A fixture cobre H01 e agora contém uma linha tipada de `class_team_members` para associação genérica de professor à turma; ela não define papel docente nem comprova autorização. H07/H08 seguem metadados sem vínculo Auth confirmado; nada amplia a matriz ou prova RLS.
- Verificações: `bun run typecheck` PASS; ESLint nos seis arquivos de código/teste e em `scripts/check-test-floor.ts` PASS; `git diff --check` PASS; cobertura focada acima PASS. `check-test-floor` passou após elevar o piso de 554/174 para **561 testes / 179 suítes**. Não houve build novo porque Vite/app config não mudou nesta fatia; a evidência anterior de dev/build/preview seguros permanece estática/local, não é egress de DB.
- Preflight final após testes focados: 2,96 GiB livres e 88,63 GiB em disco; medições desta execução oscilaram entre 2,70–3,02 GiB, logo repetir e comprovar margem suficiente imediatamente antes de qualquer start. Limite geral Docker 7,65 GiB / 8 CPUs confirmado por `docker info` somente informativo. Nenhuma listagem/consulta/alteração de containers ou Yale foi feita nesta execução; baseline permanece não confirmado.

**Estado de aceite:** `BLOCKED`. Próximos critérios: (1) contrato de identidade Auth e relações com tabelas confirmadas para produzir bootstrap sintético testável; (2) bloqueio de saída do Game/DB demonstrado antes de qualquer processo, inclusive cron; (3) memória livre ≥3 GiB e limites/baseline Docker confirmados em preflight permitido; (4) só então considerar replay isolado e testes de API/RLS. Sem migration, seed, start, commit, push, merge ou deploy nesta execução.

## Onda seguinte — mapa de vínculos, RLS e egress (29/10/2026)

### Decisão curta

Lentes usadas: integridade relacional, privacidade/RLS e operação/egress. Três caminhos foram comparados: (A) manter todas as relações em mock; (B) promover só os vínculos descritos no schema, mantendo os demais como mock; (C) construir bootstrap Auth/RLS completo agora. Decisão: **B**. C depende de contratos ainda ausentes e de banco/egress/memória, por isso fica bloqueado; A deixaria a associação à turma sem ligação tipada apesar de existir uma tabela para vínculo genérico.

### Mapa estático observado

| Ligação | Evidência canônica | Decisão para a fixture |
|---|---|---|
| organização → escola | `organizations.id`; `school_nodes.org_id` recebe FK para organização em `20260401182526...sql:26` | IDs e `org_id` usados; tipo `Insert` gerado |
| escola/turma | `school_nodes.school_id` é `UNIQUE`; `class_teams` tem `class_id`, `school_id` e `UNIQUE(class_id, school_id)`; não há FK desses textos para escola/perfil | Escola/turma continuam strings sintéticas; integridade é verificada em memória, não pelo banco |
| perfil/papel → Auth | `profiles.user_id` e `user_roles.user_id` referenciam `auth.users`; `profiles.school_id/class_id` não têm FK na migration | Linhas `Insert` tipadas existem, mas não são inseríveis sem Auth |
| usuário → equipe | `class_team_members.team_id` referencia `class_teams.id`; `user_id` não referencia Auth; `role` aceita `member`, `leader`, `ambassador`, `connector` | Fixture contém uma associação `member` de `professor_mentor` à equipe atribuída e nenhuma à equipe vizinha. É vínculo genérico, não papel ou permissão docente |
| usuário → organização | `org_members.org_id` referencia organização, mas `user_id` não referencia Auth e `role` é `text` (default `viewer`); policies usam um conjunto de strings sem contrato completo para oito papéis | `scope.organizationId` fica como metadado; nenhuma linha `org_members` foi fabricada |
| família → estudante | `family_mission_participations` guarda `student_user_id` e `family_member_name`, sem `family_user_id`; policies usam o estudante/admin | Relação familiar segue mock; falta vínculo verificável entre Auth do responsável e estudante |
| parceiro → escola/organização | `territory_partners` guarda escola/dados do parceiro, mas não identidade Auth; `created_by` não referencia Auth. `org_members` não define parceria escolar | Relação de parceria segue mock; falta contrato de ator e revogação por escola/organização |

### Achados de autorização — revisão necessária para multi-inquilino

| Risco | Evidência | Severidade | Critério/correção futura |
|---|---|---|---|
| Leitura escolar sem escopo | `20260308230301...sql:97-112` permite `SELECT USING (true)` para `school_nodes`, `class_teams` e `class_team_members`; linha 119 repete para `collective_missions` | **P1** | Política limitada por vínculo validado no servidor; pgTAP/API deve permitir escopo próprio e negar escola/turma de outra organização, sem alterar dados |
| Família sem vínculo autenticado | `20260309042452...sql:198-214,332-340`: só `student_user_id`, sem identidade familiar | **P1** | Definir relação de responsável e provar negação por padrão antes de fixture H07 executável |
| Parceiro com leitura ampla e sem ator | `20260309042452...sql:217-244,342-350`: entidades por escola, SELECT `true`, gestão por gestor/admin | **P1** | Modelar ator/parceria e revogação; negar outra escola e projeto encerrado |
| Associação de organização não referencial | `20260401182526...sql:12-24`: `org_members.user_id` sem FK Auth e papel textual | **P2** | Confirmar convenção de papel; testar órfão e papel desconhecido como negação |

As policies acima foram apenas lidas; não editei nem executei migrations. A [documentação RLS do Supabase](https://supabase.com/docs/guides/database/postgres/row-level-security) recomenda pgTAP para allow/deny; o [guia de teste Auth local](https://supabase.com/docs/guides/auth/testing-auth-flows) documenta a captura local de emails pela stack de teste.

### Egress efetivamente encontrado

| Origem | Evidência observada | Alcance provado |
|---|---|---|
| Browser → Supabase | Cliente valida alvo/localidade; chamadas de UI usam endpoint de funções derivado do cliente | Testes anteriores provam recusa de alvo remoto; MSW bloqueia HTTP não mapeado só em Vitest |
| Analytics/observabilidade | Analytics/observability UI usa cliente Supabase para dados/RPC | Direcionamento pelo cliente inspecionado, sem firewall de host/DB |
| Edge Functions → HTTP | `_shared/ai-guard.ts`, `mp-create-preference`, `mp-webhook`, `sre-health-check` contêm `fetch` | Presença estática; nenhum endpoint/função executado nesta onda |
| PostgreSQL → HTTP | `20260609234327_sre_cron_scheduler.sql` e `20260709180000_onda0_security_hardening.sql` contêm `net.http_post` | Saída potencial por cron/RPC; desagendamento posterior não prova bloqueio prévio |
| Auth/email | `supabase/config.toml` habilita Inbucket e porta SMTP local | Configuração inspecionada; Auth/email não exercitados |

`supabase/config.toml` não contém configuração de deny-egress, proxy ou rede interna. O ambiente descartável **não está configurado para impedir saída externa**. Próximo gate deve aplicar uma política deny-by-default antes de qualquer migração e demonstrar bloqueio por canário no caminho PostgreSQL e Edge Runtime, mantendo apenas endpoints locais necessários. A janela anterior ao desagendamento de cron também precisa de prova. Nada disso foi iniciado agora.

### Plano futuro de prova Auth/RLS — não executado

1. Após gates de egress e recursos, criar identidades Auth sintéticas por API admin local, com emails `.invalid`; gerar senhas aleatórias somente em runtime, sem persistir em fixtures/logs.
2. Criar relações mínimas depois de validar constraints; usar admin/service role só para setup/teardown. Fazer cada asserção via cliente publishable com JWT/sessão individual; nunca usar service role como prova de autorização.
3. Usar pgTAP (`supabase test db`) para policies por operação e Data API com sessões para provar Auth→JWT→RLS: permitir equipe atribuída, negar equipe/escola/org de fora e confirmar que escrita negada não alterou a linha.
4. H07/H08 não podem ser PASS antes de confirmar relações Auth de família/parceiro; manter NOT_RUN ou testar negação por padrão. Nenhum dado real entra.

### Worktree, classificação e validação

Na entrada havia **62 caminhos sujos (33 modificados, 29 não rastreados), índice limpo**, branch/HEAD inalterados. Todos os 62 foram recebidos e preservados; status/diff foram rechecados. Esta onda alterou conteúdo de dois arquivos de fixture já não rastreados e dos três documentos de passagem; não adicionou/removeu caminhos. Os demais incluem implementação/config/testes recebidos, documentos de execução/temporada, `AGENTS.md` e a migration não aplicada `20260922110404...`, que requer revisão humana e não é condicionada ao ambiente. `.temp/onda1-sanitized-bootstrap` e cobertura seguem ignorados; `.env.local` não existe; `check-env-hygiene` passou. Nenhum arquivo de ambiente real foi aberto ou exibido.

Validação desta onda: `bun run test -- scripts/local-bootstrap/synthetic-fixtures.test.ts` **3 PASS**; `bun run typecheck` **PASS**; ESLint nos dois arquivos de fixture **PASS**; `git diff --check` **PASS**. O total de testes não mudou; suíte integral, matriz de rotas e build não foram repetidos porque o diff desta onda ficou na fixture offline/documentação, sem alteração de app/Vite.

**Aceite: `BLOCKED`.** `class_team_members` fecha somente o vínculo genérico de equipe. Auth executável, associação organizacional com papel, responsável familiar, ator parceiro, policies RLS multi-tenant e deny-egress prévio seguem sem prova. Medição final somente leitura: **2,03 GiB de RAM livre** (abaixo do piso de 3 GiB), **88,63 GiB de disco livre** e limite geral Docker de **7,65 GiB / 8 CPUs** (`docker info --format '{{.MemTotal}} {{.NCPU}}'`). O limite Docker não representa RAM livre do host. Nenhum container foi listado/consultado e Yale não foi consultado nem alterado; baseline não reconfirmado. Nenhum banco, serviço Supabase ou container foi iniciado.

## Execução offline — autorização efetiva e perfil de egress — 29/10/2026

### Matriz estática atual

| Tabela | Operação/papel | Vínculo exigido pela policy atual | Regra observada | Lacuna/risco |
|---|---|---|---|---|
| `school_nodes` | SELECT: autenticado; há policy anon de cadastro | Nenhum | `USING (true)` é intencional para o diretório escolar institucional (mapa/cadastro) | Rever se campos/contrato continuam públicos. Separadamente, `FOR ALL` de gestor/admin verifica papel, mas não escola; escrita entre escolas é P1 se houver grants efetivos |
| `class_teams` | SELECT; gestor/admin escreve | SELECT: escola do `profiles.school_id` ou admin; escrita: gestor da própria escola ou admin, `USING` + `WITH CHECK` | Os `SELECT true` iniciais foram removidos no hardening; a policy `FOR ALL` é escopada por escola | IDs de escola em perfil/equipe são texto sem FK; grants e API não testados |
| `class_team_members` | SELECT; gestor/admin escreve | SELECT: próprio usuário, equipe da escola do perfil ou admin; escrita: gestor da escola da equipe ou admin, `USING` + `WITH CHECK` | Leitura inicial ampla foi substituída por escopo escolar | `user_id` não referencia Auth. O vínculo `member/leader/ambassador/connector` não define papel docente; grants não confirmados |
| `collective_missions` | SELECT, INSERT e UPDATE | SELECT: escola da equipe ou admin; INSERT/UPDATE: membro da equipe; há também UPDATE por mentor/gestor/admin | Policies permissivas combinam por `OR`; a policy UPDATE de membro continua junto da policy de validação | Membro genérico pode satisfazer UPDATE e potencialmente alterar status/validação se houver grant; a policy do mentor não tem predicado explícito de escola. Contrato de transição e API/RLS NOT_RUN |
| `territory_partners` | SELECT autenticado; gestor/admin gerencia | Nenhum para SELECT; gestão exige papel, não escola | `USING (true)` continua expondo campos de contato entre escolas; `FOR ALL` de gestão também não restringe escola | P1 de privacidade/escrita, condicionado aos grants; parceiro não tem identidade Auth confirmada |
| `family_mission_participations` | SELECT/INSERT/UPDATE | Estudante titular; admin no SELECT | Policies usam `student_user_id = auth.uid()`; não há família autenticada | Familiar não tem coluna/identidade de ator; o fluxo atual falha fechado para ele |
| `profiles` | UPDATE pelo titular | `auth.uid() = user_id` | Policy restringe a linha, sem proteção por coluna para `school_id`/`class_id` | Escalada de escopo é possível se o grant permitir alterar essas colunas; grants efetivos e Data API NOT_RUN |
| `organizations` / `org_members` | `organizations.SELECT`: admin ou `org_admin` da própria org; `org_members.SELECT`: titular, `org_admin` da própria org ou admin; escrita de organização por admin | Membership por `org_id`; `org_members.user_id` é UUID sem FK Auth e o papel é texto | `org_members` não tem policy de escrita observada; sua policy de leitura consulta a própria tabela RLS | Possível recursão e contrato incompleto de papel; testar em banco isolado |

Busca estática nas migrations-alvo não encontrou `GRANT`/`REVOKE` explícito dessas tabelas. Conclusões de INSERT/UPDATE são condicionais aos privilégios efetivos não consultados. PostgreSQL combina policies permissivas da mesma operação por [OR](https://www.postgresql.org/docs/current/sql-createpolicy.html); `FOR ALL` também se aplica a SELECT. `effective-rls-policy.ts` reconhece `ALL`, `USING (true)` e ramo top-level `OR` com `TRUE`; é um verificador textual limitado, não parser SQL completo nem prova do estado do banco. `check-rls` passou para três tabelas de tenant, titular de `diagnostic_results`, clamp N≥5 e `is_admin` fail-closed; não cobre esta matriz inteira. `docs/security/onda1-school-policy-proposal.sql` permanece proposta sem execução; `collective_missions` precisa de decisão separada de campos, transições e ator validador.

### Perfil local e canários de egress

- `prepare-isolated-docker-network.ts` prepara, somente quando chamado, uma bridge local com `--internal`, binding padrão de portas em `127.0.0.1`, label Onda 1 e recusa rede existente inválida ou ocupada. O validador de `docker inspect` rejeita rede adicional/modo host, portas fora de loopback, proxy/gateway, privilégio/capacidades de rede e socket Docker.
- `assessEgressCanary()` só dá PASS com endpoint externo controlado alcançável pelo host, controle local alcançável por Postgres e Edge e ambos os probes externos bloqueados. Sucesso externo dá FAIL; ausência de positivo/probe dá INCONCLUSIVE. Os testes usam objetos sintéticos; não executam rede, Docker, Postgres ou Deno. O validador ainda não enumera/inspeciona serviços automaticamente.
- Perfil, CLI com `--network-id`, canários, imagens e containers **NOT_RUN**. A configuração estática não prova que todo serviço Supabase usa somente a rede aprovada. O pull de imagens pelo daemon ocorre fora da rede dos containers e requer imagens já em cache ou saída do host controlada à parte. MSW segue limitado a HTTP no Vitest.
- Nesta execução: **19 testes focados PASS**, suíte global **580 testes / 183 suítes PASS**, piso 580/183; `check-rls`, typecheck, ESLint direcionado, `check-env-hygiene` e `git diff --check` PASS. A matriz de navegação permanece em 72 combinações (9 URLs × 8 papéis) e quatro políticas desconhecidas; não prova RLS. Pré-checagem 8/8 comprova apenas seus controles estáticos listados neste checkpoint.
- Estado Git detalhado: **68 caminhos (34 modificados, 34 não rastreados), índice limpo**; branch `feat/game-felicidade-onda1-acesso`, HEAD `696ee75770e90d3384fd9b7c0fed663e396ff6eb`. Yale não foi consultado nem alterado nesta execução; os IDs/labels/estados da seção Yale são observação histórica, não confirmação atual. Nenhuma migration, seed, SQL, container, banco ou serviço foi executado.

**Aceite segue `BLOCKED`.** Bootstrap/Auth sintético funcional, RLS/grants via API e probes/inspeção runtime de egress permanecem pendentes. A medição após a suíte integral foi **2,63 GiB livres** (piso: 3 GiB). Próxima tarefa sem banco: revisar e especificar canário pré-banco com endpoint controlado/imagem disponível localmente; provar controles positivos, bloqueio externo nos caminhos PostgreSQL/Edge e inspeção de todas as redes/portas/caminhos do host antes de considerar o gate de banco.

## Execução offline — bootstrap Auth e canários executáveis — 29/10/2026

### Entrada e contribuição desta onda

Branch e HEAD preservados: `feat/game-felicidade-onda1-acesso`, `696ee75770e90d3384fd9b7c0fed663e396ff6eb`. A recontagem expandida encontrou **76 caminhos sujos (34 modificados, 42 não rastreados), índice limpo**; o registro recebido informava 68 caminhos (34/34). A diferença é registrada, não reconciliada por descarte: nenhum caminho foi removido, staged ou resetado. Esta onda alterou conteúdo em `scripts/local-bootstrap/synthetic-fixtures.ts`, `synthetic-fixtures.test.ts`, `bootstrap-auth.ts`, `bootstrap-auth.test.ts`, `egress-canary-core.ts` e criou `egress-canary-core.test.ts`, `egress-control-server.ts`/`.test.ts` e `run-egress-canary.ts`/`.test.ts`; este checkpoint, a PR e o procedimento local foram atualizados.

### Preparado, não executado

- Fixture contém duas organizações, quatro escolas, oito turmas e oito personas determinísticas `.invalid`. Vínculos `class_team_members` e missões representam só professor/estudante com membership genérico. Linha familiar não adiciona principal Auth de responsável; parceiro não recebe vínculo autenticado. `materializeAuthBootstrapRows()` substitui IDs template pelos UUIDs efetivamente criados pelo Auth somente para linhas cuja relação está confirmada; metadados mock não autorizam acesso.
- O preparador Auth aceita apenas `VITE_SUPABASE_TARGET=local` com `http://127.0.0.1:54321`, chave `SUPABASE_SERVICE_ROLE_KEY` separada e dupla confirmação `--apply --confirm=game-felicidade-onda1-local`. Confere IDs e chaves determinísticas, perfis/emails e colisões Auth antes de escrita; grava senhas aleatórias/IDs Auth somente em `supabase/.temp/onda1-auth-bootstrap/credentials.json`, ignorado pelo Git, e nunca registra credenciais nos logs. Estado parcial fica `INCOMPLETE`, sem rollback/retry automático. **Não executado**: ainda não há prova de bootstrap, login, grants ou RLS.
- O servidor de controle local tem `/health`, `/record` e `/seen`, nonce sintético com TTL, bind loopback por padrão e bind `0.0.0.0` condicionado à flag de container. O runner host/isolated requer `--apply --confirm=game-felicidade-egress-canary`, usa endpoint HTTPS controlado sem query/credenciais, timeout de 2,5 s e evidência host de até dois minutos. O probe isolado exige host PASS recente, controle local com eco do nonce e DNS resolvendo somente endereços públicos. HTTP externo alcançado é FAIL; timeout/rota inalcançável após controles pode PASS; DNS, `ECONNREFUSED`, endpoint/controle indisponível ou erro não classificado resulta em inconclusivo/controle falho. O resultado é JSON sem valores secretos.
- O canário pronto é do **processo auxiliar mínimo**, não de PostgreSQL nem Edge. `assessEgressCanary()` é somente avaliador puro dos resultados Postgres/Edge. Os probes próprios desses runtimes ainda precisam ser implementados; o contrato de resposta de `pg_net` não foi confirmado. Endpoint público controlado, digest de imagem auxiliar em cache, rede e runtime efetivamente isolados seguem pendentes.

### Validação e lacunas

Validação offline: **41 testes PASS em 7 arquivos** (fixtures, Auth guard, core/servidor/runner de egress, rede isolada e sanitização); `bun run typecheck` PASS com configuração local sintética; ESLint direcionado PASS; `git diff --check` exit 0 (aviso de conversão CRLF preexistente em `bun.lock`/`package.json`). Não foi repetida a suíte completa, build, matriz de rotas, piso de testes ou pré-checagem. A matriz existente continua **72 combinações rota × perfil (9 URLs × 8 papéis), mais quatro políticas desconhecidas**, registrada anteriormente; não foi ampliada e não prova RLS. Pré-checagem 8/8 significa apenas os controles enumerados no registro anterior.

Medição após testes/typecheck: **2,48 GiB de RAM livre**, abaixo do piso ≥3 GiB. Nenhum Docker, Supabase, banco, Auth, endpoint, canário de rede, SQL, migration, seed ou deploy foi iniciado/executado; não houve consulta Yale. Portanto nenhum ID, label, estado ou saúde Yale foi observado nesta execução; registros Yale anteriores permanecem históricos, sem alteração ou reinício. Nenhuma imagem foi verificada, pois isso exigiria Docker.

**Aceite atual: `BLOCKED`.** Bloqueios seguintes: memória suficiente em preflight imediato; baseline Yale atualizado quando autorizado; imagem auxiliar já disponível por digest e endpoint HTTPS controlado; rede interna validada; probes executáveis próprios de Postgres/Edge preparados antes do start; depois inspeção da configuração efetiva e resultados dos probes em runtime; só então bootstrap Auth e testes API/RLS com sessões individuais. A sequência normativa foi atualizada em [local-homologation-procedure.md](../engineering/local-homologation-procedure.md).
