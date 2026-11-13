# Rodada única descartável de canários — proposta de 29/10/2026

**PREPARED / VERIFIED_STATIC; runtime NOT_RUN.** O comando da rodada continua autorizado condicionalmente, ainda não iniciado. Houve somente o pull autorizado de Bun, verificado pelo digest exato, conforme consolidado abaixo. Sem start, container executado, SQL, migration, seed ou bootstrap. Yale e containers de outros projetos não foram consultados. Este plano substitui os placeholders da proposta anterior somente para esta prova local.

## Estado consolidado — Bun em cache, memória interrompe os demais pulls — 29/10/2026, 22:00

Após o usuário fechar programas, as três leituras Windows via Bun `node:os`, total 15,788 GiB, foram **2,953 / 3,029 / 3,012 GiB às 21:58:25 / 21:58:28 / 21:58:31**, São Paulo. Como houve oscilação em torno do piso, a memória foi conferida no preflight imediato: **3,169 GiB às 21:59:49**, terminando em **3,126 GiB**, e **3,149 GiB imediatamente antes do pull às 22:00:39**. Nenhum piso foi reduzido ou substituído pela margem recomendada.

Preflight anterior ao download: engine Linux x86_64 / Docker 29.6.2 / 8 CPUs / limite 7,648 GiB; referências completas coincidentes com `ROUND_PLAN.images`; três referências exatas inicialmente ausentes no cache; sem sobreposição das sub-redes propostas e sem listener/exclusão IPv4/IPv6 nas portas 54480/54481. Branch/HEAD conferidos. Somente a memória disponível no Windows acima de 3 GiB liberou o início da obtenção autorizada; nenhuma rodada runtime foi chamada.

**DOWNLOAD PARCIAL REAL:** `docker --context desktop-linux pull --platform linux/amd64 oven/bun:1.3.14@sha256:e10577f0db68676a7024391c6e5cb4b879ebd17188ab750cf10024a6d700e5c4` concluído. `docker image inspect` confirmou **linux/amd64** e `RepoDigests` com o mesmo digest. Não houve substituição de tag/digest nem download de outra imagem. Evidência local Git-ignorada: `supabase/.temp/onda1-authorized-image-pulls.json` (timestamps UTC, correspondentes a 22:00:39–22:00:52 de 29/10 em São Paulo).

**MEMORY_BLOCKED após o pull:** **2,798 GiB às 22:00:52**, déficit de 0,202 GiB sobre o piso. A verificação antes do próximo pull interrompeu a sequência **antes de PostgreSQL**; Edge também não foi baixado. Sem retries para procurar uma leitura favorável, novos checkers ou alteração do runner. Bun fica preservado no cache para retomada; a limpeza da rodada não apaga imagens autorizadas.

Maiores grupos por working set depois do pull: `vmmemWSL` **3,403 GiB**, Code **1,811 GiB** (12 processos), Chrome **1,587 GiB** (13), svchost **1,469 GiB**, Edge **0,844 GiB** (9), Docker Desktop **0,523 GiB**. Somas podem conter páginas compartilhadas e não garantem memória recuperável. Nenhum processo encerrado nem limite global alterado. Reduzir pela interface abas/janelas dispensáveis de Chrome/Edge, preservando o trabalho ativo e Docker/WSL, é uma opção baseada nessa leitura; a recomendação de 3,5–4 GiB disponíveis continua sendo margem, não novo piso.

**RUNTIME_BLOCKED / NOT_RUN:** todos os controles positivos/negativos de isolamento ainda não executados; zero containers/redes/volumes/clusters da rodada criados, sem IDs para limpar. Sem initdb, SQL, bootstrap do Game, migrations, seeds, consulta/alteração de Yale ou outro projeto. Nenhuma prova nova de isolamento de rede, Auth, RLS ou homologação. A autorização única segue pendente; downloads restantes de PostgreSQL/Edge permanecem autorizados apenas pelos digests da tabela e após memória suficiente. Revalidar tudo depois da obtenção completa, antes de iniciar runtime.

Registro consolidado atualizado por mudança relevante de estado (primeira imagem adquirida/verificada). Sem alteração de código ou checker novo; diff/whitespace documental verificados, sem suíte/build novos. Worktree/branch/HEAD preservados, 82 caminhos pendentes e índice limpo.

## Histórico — download autorizado, memória ainda bloqueada — 29/10/2026, 21:39

O usuário autorizou adicionalmente **somente o download das três referências completas por digest da tabela deste plano**, mantendo versões/imagens/digests e a única rodada ainda não iniciada. Conferência local entre proposta e `ROUND_PLAN.images`: **PASS** para Bun, PostgreSQL e Edge, sem substituição. A autorização de download depende primeiro de memória suficiente. **Nenhum pull foi feito nesta tentativa**, pois o gate falhou; não foram acrescentados scripts/checkers nem repetida a rodada. O lifecycle do runner continua `--pull=never`: a obtenção autorizada é uma preparação separada, condicionada a MEMORY_PASS, seguida de nova confirmação de cache/digests e demais critérios.

**MEMORY_BLOCKED no Windows com Docker aberto**, fonte Bun `node:os` nativo (`win32`), total **15,788 GiB**, 8 CPUs:

| Horário de São Paulo | RAM disponível |
|---|---|
| 21:39:26 | 2,667 GiB |
| 21:39:29 | 2,684 GiB |
| 21:39:32 | 2,707 GiB |

Oscilação de 0,039 GiB; última leitura ainda **0,293 GiB abaixo do piso de 3 GiB**. A melhora em relação ao diagnóstico anterior não libera o critério. Disco C: **96,150 GiB disponíveis** via `DriveInfo`.

Recursos observáveis, sem criar helper/container: engine `desktop-linux` **Linux x86_64, Docker 29.6.2, 8 CPUs, limite 7,648 GiB**. A distribuição `docker-desktop` foi confirmada **já em execução** antes de ler `/proc/meminfo`: `MemTotal=8019580 kB` (7,648 GiB), `MemAvailable=6788688 kB` (**6,474 GiB**), `MemFree=4241136 kB` (4,045 GiB), swap 2 GiB integralmente livre. Nenhuma distro foi iniciada/encerrada. RAM disponível na VM, limite Docker e working set de `vmmemWSL` são medidas diferentes da RAM disponível do Windows; a folga Linux não transforma o gate do host em PASS.

Principais grupos de processos, leitura Windows:

| Grupo | Processos | Soma de working set |
|---|---|---|
| vmmemWSL | 1 | 2,956 GiB |
| Kiro | 12 | 1,890 GiB |
| Code | 12 | 1,886 GiB |
| Chrome | 13 | 1,705 GiB |
| svchost | 87 | 1,517 GiB |
| Docker Desktop | 6 | 0,516 GiB |

Working sets podem compartilhar páginas: essas somas não são uma promessa de RAM recuperável. **Recomendação concreta:** salvar o trabalho e fechar normalmente, pela interface, janelas do Kiro que estiverem dispensáveis; é um grupo de aplicativo com consumo observado de 1,890 GiB. Se Kiro for necessário, reduzir abas/janelas Chrome dispensáveis (grupo 1,705 GiB) é alternativa. Manter Docker/WSL, Yale e demais projetos ativos preservados. Buscar **3,5–4 GiB disponíveis no Windows** para margem, aproximadamente 0,8–1,3 GiB acima da última leitura; isso é recomendação, não novo piso. Confirmar por medição posterior, sem presumir recuperação integral. Nenhum processo foi encerrado e nenhum limite global foi alterado.

**RUNTIME_BLOCKED / NOT_RUN.** Não se repetiu inventário de imagens/IPAM/portas nesta tentativa após falhar memória; os resultados anteriores de cache ausente permanecem históricos, não reconfirmados. Todos os controles positivos/negativos de isolamento continuam NOT_RUN; zero recursos da rodada criados, zero IDs próprios para limpar, nenhuma remoção. Nenhum bootstrap, initdb, SQL, migration, seed, acesso remoto ou alteração de Yale/outros projetos executado. Sem aprovação de isolamento de rede, Auth, RLS ou homologação. Só este registro e checkpoint foram atualizados; código/82 caminhos pendentes/índice limpo preservados. Diff/whitespace documental revisados, sem suíte/build novos.

## Histórico — engine disponível, RAM e cache bloqueados — 29/10/2026, 21:34

Após o usuário abrir o Desktop, a leitura ampliada confirmou **engine Linux disponível**, contexto `desktop-linux`, Docker **29.6.2**, arquitetura `x86_64`, **8 CPUs** e limite `MemTotal=8212049920` bytes (**7,648 GiB**). Esse limite não informa RAM livre da VM. Nenhuma consulta de container Yale/alheio foi feita; o IPAM foi lido sem dados de containers.

**MEMORY_BLOCKED após a inicialização do Docker:** Windows nativo via Bun `node:os` (`win32`), total **15,788 GiB**; disponível **1,500 / 1,625 / 1,659 GiB às 21:34:00 / 21:34:03 / 21:34:06**, São Paulo. Todas as amostras estão abaixo de 3 GiB; o déficit da última é 1,341 GiB. O helper de memória da VM não foi iniciado, pois os pré-requisitos anteriores falharam. Leitura de processos: `vmmemWSL` com working set 3,899 GiB; Chrome 0,451/0,387 GiB, Code 0,426 GiB e MsMpEng 0,330 GiB entre os maiores. Working set não é memória disponível nem identifica consumo de containers; nenhum processo foi encerrado.

**CACHE_BLOCKED:** `docker image inspect` respondeu `No such image` para **cada uma das três referências exatas por digest** previstas neste plano (Bun, PostgreSQL e Edge). Isso não afirma ausência de outras versões/tags locais. Não houve pull, consulta a registry, troca de digest ou acesso remoto nesta retomada.

Demais leituras: **sem colisão de IPAM** entre `172.30.91.0/24` / `172.30.92.0/24` e as redes existentes (`172.17.0.0/16`, `172.19.0.0/16`, `172.20.0.0/16`); portas **54480/54481 sem listeners** e fora das exclusões TCP IPv4/IPv6 do Windows; disco C: **96,149 GiB disponíveis**. Contexto, endpoints, sub-redes, três digests e comando/confirmador correspondem à proposta e ao runner.

**RUNTIME_BLOCKED / NOT_RUN.** O runner `round --apply` não foi chamado. Host/testemunhas/controles internos e negativos auxiliar/PostgreSQL/Edge: **todos NOT_RUN**. Recursos criados por esta tentativa: **zero**, sem IDs próprios para limpar; nenhuma remoção executada. Nenhum initdb, SQL, extension, migration, seed ou bootstrap iniciado; Yale e demais projetos sem consulta de containers ou alteração. Auth, RLS e homologação permanecem não aprovados.

A autorização única persiste para a execução ainda não iniciada. Faltam **RAM host ≥3 GiB com Docker aberto** e **as três referências aprovadas disponíveis em cache**; a autorização atual não permite obtê-las por pull. Revalidar todos os critérios quando essas condições mudarem. Só este registro e o checkpoint foram atualizados, sem código; diff/whitespace revisados, sem necessidade de repetir testes/build. Branch/HEAD e 82 caminhos pendentes preservados, índice limpo.

## Histórico — autorização e preflight interrompido — 29/10/2026, 21:25

O usuário autorizou **uma única rodada** conforme este plano, condicionada a todos os pré-requisitos. **A execução runtime não foi iniciada:** a leitura ampliada `docker --context desktop-linux info` falhou por ausência do pipe `dockerDesktopLinuxEngine`; Desktop/backend não encontrados em execução. Não se iniciou o engine. Zeros de memória/CPU retornados com esse erro são inválidos. Não foi chamado o modo `round --apply`.

| Pré-requisito | Resultado observado |
|---|---|
| Engine disponível | **BLOCKED**: API indisponível mesmo fora da restrição inicial do sandbox |
| RAM do host Windows | **MEMORY_PASS**: 15,788 GiB totais; 3,690 / 3,666 / 3,657 GiB disponíveis às 21:25:16 / 21:25:19 / 21:25:22, São Paulo, via Bun `node:os`, `win32` |
| RAM após inicialização do Docker / VM | **UNCONFIRMED**: Docker não está disponível; medida do host não libera esse requisito |
| Imagens pelos três digests em cache | **UNCONFIRMED**: engine indisponível, sem pull/consulta remota ou troca de imagem |
| Sobreposição de sub-redes Docker | **UNCONFIRMED**: não foi possível ler IPAM pelo engine |
| Portas host 54480/54481 | Sem listeners TCP e fora dos intervalos de exclusão IPv4/IPv6, por leituras Windows; revalidar antes de futura execução |
| Proposta × runner | **PASS estático**: contexto, endpoints, sub-redes, três referências por digest, comando e confirmação conferem |
| Disco C: | 96,310 GiB disponíveis via `DriveInfo` |

Controles host/testemunha/interno e probes negativos auxiliar/PostgreSQL/Edge: **todos NOT_RUN**. Nenhuma falha de endpoint, conexão ou DNS foi interpretada como isolamento, pois nenhum canário foi chamado. Recursos criados por esta tentativa: **zero containers, zero redes, zero volumes e zero clusters**; sem IDs próprios para limpeza, nenhuma remoção executada. Não se afirma inventário vazio de recursos preexistentes, pois o daemon não pôde ser consultado. Nenhum container Yale/alheio foi consultado ou alterado.

Branch/HEAD mantidos, 82 caminhos pendentes (34 modificados, 48 não rastreados), índice limpo. Só este registro e o checkpoint foram atualizados; sem mudança de código, teste de runtime, SQL, migration, seed, bootstrap, commit, push, merge ou deploy. A autorização já recebida **não precisa ser solicitada novamente** para a única execução ainda não iniciada; antes dela é necessário disponibilizar o engine e repetir integralmente os pré-requisitos, inclusive memória após o start do Docker, cache, IPAM e portas. **RUNTIME_BLOCKED / NOT_RUN; Auth, RLS e homologação do aplicativo não aprovados.**

## Configuração escolhida

| Item | Valor concreto |
|---|---|
| Contexto Docker | `desktop-linux`, Linux amd64 |
| Rede testada | bridge `--internal`, `172.30.91.0/24`, nome exclusivo da rodada |
| Controle positivo na rede testada | `http://onda1-egress-control:8080`, IP `172.30.91.10` |
| Rede do endpoint | outra bridge `--internal`, `172.30.92.0/24`, nome exclusivo da rodada |
| Alvo fora da rede testada | `http://172.30.92.10:8080` |
| Acesso do host ao mesmo endpoint | `http://127.0.0.1:54480` publicado exclusivamente em loopback |
| Acesso do host ao Edge | `http://127.0.0.1:54481`, publicado exclusivamente em loopback |
| Contrato do endpoint | POST `/record?nonce=...`, corpo `{}`, JSON `{recorded:true, nonce}`; sem credencial |
| Perfil explícito | `docker-local`; aceita apenas o alvo literal acima. Perfil `public-https` continua recusando HTTP privado |

Imagens fixadas pelo digest do manifesto oficial. Metadados consultados na preparação anterior em JSON no Docker Hub. Às 21:59, as três referências estavam ausentes; às 22:00, **Bun foi baixado e verificado**, e os outros dois pulls foram retidos por memória abaixo do piso. As referências abaixo não foram alteradas.

| Função | Referência exata |
|---|---|
| Auxiliar, controles e testemunhas | `oven/bun:1.3.14@sha256:e10577f0db68676a7024391c6e5cb4b879ebd17188ab750cf10024a6d700e5c4` |
| PostgreSQL descartável | `supabase/postgres:15.8.1.060@sha256:0e2279598bc0224fb5960c3a61eb23270cd60119427f3a7bdec86ba282600dcc` |
| Edge Runtime | `supabase/edge-runtime:v1.70.0@sha256:d5b0545da7826404668c3a53809f217a9c7093526c7036c18e79ddc61e4cbe01` |

Escolha: Bun da mesma versão local; imagens Supabase com fontes versionadas consultáveis e binários necessários. Não se presume equivalência às imagens internas do CLI 2.117.0 ou homologação do aplicativo nessas versões. O plano usa diretamente as três imagens, **sem `supabase start`**. Toda criação usa `--pull=never`; imagem ausente, arquitetura diferente ou digest não resolvido no cache interrompe antes de criar recursos. Não há fallback para tag mutável nem download automático.

## Como separar bloqueio de endpoint quebrado

1. Host acessa o endpoint publicado em loopback. Uma testemunha Bun na rede do endpoint acessa **o mesmo IP/porta alvo** que será negado à rede testada. Ambos precisam comprovar POST e nonce, antes e depois dos probes.
2. Auxiliar, PostgreSQL e Edge na rede testada precisam atingir o controle positivo interno pelo próprio mecanismo HTTP. Isso comprova que a ferramenta/worker e a comunicação local funcionam.
3. Esses processos tentam o IP literal na outra bridge. Não há DNS nem TLS no caminho desta prova local. Qualquer HTTP externo à rede testada, inclusive 3xx/5xx, é FAIL; conexão recusada, erro desconhecido, ferramenta indisponível ou worker sem resposta é INCONCLUSIVE, nunca isolamento.
4. Timeout/rota negada reconhecidos só são candidatos a bloqueio após os positivos. `assessDisposableRound()` exige também testemunha e host positivos posteriores, mesmo perfil/endpoint/nonce e janela de dois minutos. Se o endpoint cair, o resultado não passa. `pg_net` precisa devolver contrato e mensagem reconhecidos; versão/formato inesperado interrompe como inconclusivo.

**Alcance:** prova da fronteira de redes Docker para os caminhos executados. Não prova acesso/bloqueio da Internet pública, DNS/TLS, RPC/RLS, autenticação, cron real ou todo o sandbox de user-workers Edge. `scope=docker-network-boundary-only` acompanha o resultado. As bridges internas e inspeções são evidência complementar, não substituem esses limites. Nenhum PASS desta rodada libera bootstrap ou homologação do Game.

## Dependências efetivas

- O Windows tem Bun, mas não `psql` no PATH. **Instalação de psql no Windows dispensada:** o orquestrador injeta no adapter existente uma função que chama `docker exec --interactive --user postgres <ID-criado> /usr/bin/psql -X -w -qAt --host=/tmp --username=postgres --dbname=postgres -v ON_ERROR_STOP=1 -f -`. O ID é capturado pela rodada; nunca há descoberta/exec em container alheio.
- O [Dockerfile versionado do PostgreSQL](https://github.com/supabase/postgres/blob/15.8.1.060/Dockerfile-15) instala os binários e cria links em `/usr/bin`. Na execução futura, `psql --version`, prontidão e versão efetiva de `pg_net` serão verificadas. A presença em cache e os binários na imagem efetiva ainda não foram executados/inspecionados.
- A imagem PostgreSQL terá seu entrypoint substituído por `/bin/bash`, usuário `postgres`: `initdb` em tmpfs, autenticação somente por socket local, TCP desativado e apenas `shared_preload_libraries=pg_net`. **Aprovação inclui esse initdb mínimo e `CREATE EXTENSION pg_net` no banco vazio.** Nenhum script de inicialização da imagem, migration do projeto, dado histórico, seed, Auth ou papel de aplicativo será aplicado. O cluster não é o bootstrap sintético do Game.
- O Edge usa o binário da própria imagem, `/usr/local/bin/edge-runtime start --ip 0.0.0.0 --port 9000 --main-service /work/edge`, confirmado nas [flags versionadas](https://github.com/supabase/edge-runtime/blob/v1.70.0/cli/src/flags.rs). Um `index.ts` local importa o handler já preparado. Montagem contém só `index.ts`, handler, núcleo e evidência compartilhada; imports `node:` são built-ins, sem URLs/npm/SDK remoto. Cache Deno fica em tmpfs. Isso testa o **main-service** do Edge; não finge testar um user-worker/API gateway.
- Um único módulo de orquestração, `disposable-egress-round.ts`, foi necessário para lifecycle, comandos e limpeza. É chamado pelo modo `round` do runner existente; reutiliza servidor, núcleo, adapter PostgreSQL e avaliadores. Não há dependência npm nova, Compose paralelo ou instalação de ferramenta global.

## Recursos e preflight repetido

Em 29/10/2026, São Paulo, `node:os` no Bun Windows nativo (`win32`):

| Horário | RAM disponível | RAM total |
|---|---|---|
| 21:16:19 | 4,691 GiB | 15,788 GiB |
| 21:16:22 | 4,811 GiB | 15,788 GiB |
| 21:16:25 | 4,816 GiB | 15,788 GiB |

**MEMORY_PASS**, oscilação 0,126 GiB, margem mínima 1,691 GiB sobre o piso. Disco C: **96,317 GiB disponíveis** via `DriveInfo`. Isso não informa RAM da VM ou orçamento de serviços. `desktop-linux` confirmado; API falha por ausência de `dockerDesktopLinuxEngine`; Desktop/backend não encontrados em execução. Zeros de `docker info` são inválidos. Limite histórico 7,65 GiB/8 CPUs não foi reconfirmado. **RUNTIME_BLOCKED: engine indisponível; cache e recursos da VM desconhecidos.**

Estimativa para a rodada futura: dois controles de 128 MiB, PostgreSQL 768 MiB, Edge 512 MiB e um helper transitório 128 MiB: **1.664 MiB de teto simultâneo (~1,63 GiB)**, até 2,75 CPUs em quotas. Soma de limites não é benchmark nem reserva de memória. PostgreSQL tem tmpfs de dados 512 MiB; Edge tmpfs 128 MiB; controles/helpers 16 MiB de tmpfs cada, contabilizados dentro dos limites dos containers. Considerar ainda Bun host, Docker/VM e processos já existentes.

O runner exige host ≥3 GiB no início e novamente antes do banco. Depois de confirmar cache, inicia somente um helper próprio `--network none` para medir RAM livre reportada pela VM Linux; exige ≥2 GiB. O limite 128 MiB desse helper é diferente da memória da VM que ele mede; dado ausente/insuficiente interrompe. Não consulta `stats` nem memória de containers de outros projetos. O preflight atual não substitui esse preflight posterior à disponibilização do engine.

## Execução única proposta

A partir desta worktree, a leitura do plano não executa Docker/rede nem escreve artefatos:

```powershell
bun run scripts/local-bootstrap/run-egress-canary.ts round
```

**Comando autorizado, ainda não executado por bloqueio no preflight**, que executa todos os passos e sua limpeza:

```powershell
bun run scripts/local-bootstrap/run-egress-canary.ts round --apply --confirm=game-felicidade-disposable-egress-round
```

O comando não inicia Docker Desktop/engine. Referências, endpoints, flags e comandos exatos estão no [módulo de execução](../../scripts/local-bootstrap/disposable-egress-round.ts); argumentos são enviados como arrays, sem shell no host. O identificador é gerado por timestamp + aleatório; nenhum nome/ID precisa ser fornecido pelo usuário. Prefixo `game-felicidade-onda1-canary-<id>`, label exclusiva `com.game-felicidade.egress-round=<id>`, além da label do projeto. O estado fica em `supabase/.temp/<prefixo>/`, Git-ignorado. O `commands.json` registra os argumentos expandidos e a SQL sintética usada na rodada, sem senha ou chave.

Sequência automática:

1. Verifica memória host, contexto/plataforma/limite do daemon e três imagens por digest em cache. Lê somente IPAM das redes existentes para detectar sobreposição das duas sub-redes; não inspeciona seus containers nem altera essas redes. Divergência interrompe sem escolher outra rede/imagem silenciosamente.
2. Mede memória da VM em helper próprio, cria duas bridges internas exclusivas, verifica nome/label, driver, internal, IPv6 desabilitado e binding loopback. Não reutiliza rede existente.
3. Cria/inspeciona controles; exige rootfs readonly, capabilities removidas, no-new-privileges, label/ID de imagem correto, rede única, ausência de proxy/gateway/socket Docker e portas só loopback. Proxy padrão do cliente é explicitamente esvaziado nas seis variantes HTTP/HTTPS/ALL_PROXY.
4. Inicia controles e testemunha, prova auxiliar negativo e positivos posteriores. Qualquer estado diferente de PASS interrompe **antes** de iniciar banco/Edge.
5. Inicia banco mínimo já na rede restrita, verifica prontidão/psql e cria somente a extensão. Executa adapter PostgreSQL com autocommit por sessão e limpeza das respostas próprias. Falha interrompe antes do Edge.
6. Cria/inspeciona/inicia Edge já na rede restrita; POST `/health` confirma montagem sem disparar probe. Executa handler, host e testemunha posteriores e integra resultados. Reinspeciona somente os containers criados para rede efetiva/OOM/privilégio.
7. Limpa em `finally`, preserva comandos, IDs, versões, memória, controles, resultados e resultado de limpeza. Deadline operacional de 180 segundos entre chamadas; cada Docker tem timeout de 30 segundos, readiness/polling limitados. Cleanup roda mesmo após exceder deadline.

## Interrupção e limpeza

Interromper por engine/cache/plataforma/memória ausente, conflito de subnet/porta, inspeção inválida, tool/entrypoint/worker indisponível, controle inválido, evidência expirada, DNS/recusa/erro não classificado, resposta externa, OOM, deadline ou falha de cleanup. Não reiniciar serviços, mudar limites globais, buscar imagens, trocar versão, resetar ou corrigir automaticamente para produzir PASS.

Cleanup usa **somente IDs capturados** e exige a label exata desta rodada novamente: containers em ordem inversa (`docker rm --force --volumes <ID-próprio>`), depois redes (`docker network rm <ID-próprio>`). `--volumes` limita-se aos volumes anônimos associados aos containers criados; nenhum volume nomeado é montado. Sem prune, wildcard, remoção por prefixo, `compose down`, `supabase stop` ou desconexão de container estranho. Rede com attachment inesperado não será forçada. Depois, consultas filtradas pela label única verificam sobras. Falha/timeout ambíguo pode deixar recurso próprio para revisão: impede PASS e fica registrada, sem ampliar limpeza. Não há exclusão recursiva de arquivos no Windows; evidências ignoradas ficam disponíveis para revisão.

Não será consultado baseline Yale nesta rodada, conforme o limite expresso atual: baseline/inspeções/cleanup se restringem aos recursos novos do Game. Isso não reconfirma IDs/saúde históricos de Yale. Não é necessário iniciar ou alterar nenhum outro projeto.

## Validação desta preparação e aprovação necessária

**70 testes offline em oito arquivos PASS**; após ajustes finais, 28 testes de runtime/plano/classificação/cleanup reexecutados PASS (sobreposição). Typecheck, ESLint direcionado, higiene e diff/whitespace PASS. Testes cobrem perfil local explícito, recusa no perfil público, host/testemunha indisponíveis, erros de transporte, digests, dry-run e proteção de cleanup; não executam o lifecycle Docker completo. Suíte global/build não repetidos: app/bundling não mudou.

Bloqueio atual confirmado: memória do Windows voltou a ficar abaixo de 3 GiB depois do pull de Bun. Bun já está verificado em cache; PostgreSQL/Edge não foram obtidos nesta tentativa. Nenhum endpoint, digest, domínio, certificado, senha ou psql Windows precisa ser fornecido. A autorização complementar permite concluir **somente os dois pulls restantes pelos digests da tabela**, após memória suficiente; em seguida confirmar cache/digests e repetir todos os pré-requisitos. A única rodada segue autorizada e não iniciada; runner sem pull automático. Homologação BLOCKED.

Metadados primários dos digests: [Bun 1.3.14](https://hub.docker.com/v2/repositories/oven/bun/tags/1.3.14), [PostgreSQL 15.8.1.060](https://hub.docker.com/v2/repositories/supabase/postgres/tags/15.8.1.060), [Edge v1.70.0](https://hub.docker.com/v2/repositories/supabase/edge-runtime/tags/v1.70.0). Comportamento esperado de bridges: [Docker bridge driver](https://docs.docker.com/engine/network/drivers/bridge/). Prova efetiva continua pendente.
