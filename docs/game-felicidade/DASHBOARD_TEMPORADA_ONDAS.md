# Dashboard sincronizado com a temporada — registro por onda

Iniciado em 21/11/2026. Worktree `feat/game-felicidade-onda1-acesso`, HEAD `696ee75`. Os 102 caminhos locais preexistentes foram preservados. Fontes: contrato `execucao-2026-09-18/13_Contrato_da_Temporada.json` (`status: proposta_nao_implantada`), 02 §1–2, 03 §2–3 e o código citado. Rótulos: **IMPLEMENTADO**, **HARDCODED**, **MOCKADO**, **LOCAL** (estado só no navegador), **PROPOSTO**, **AUSENTE**, **NÃO CONFIRMADO**.

Nenhuma regra do contrato foi tratada como aprovada. As decisões DM01–DM08 continuam pendentes. DM01 (mapeamento etapa↔capítulo), DM05 (limiares de grupo), DM06 (selo) e DM08 (escopo da família/administração) afetam diretamente este trabalho.

## Onda 0 — Auditoria estática (linha de base de código)

A auditoria é **estática**. A linha de base com pessoas, ou seja, o tempo até encontrar a tarefa e a taxa de acerto, **não foi coletada**: não há ambiente autorizado e a homologação está BLOCKED (ver HANDOFF_CODEX).

### Achados transversais

| # | Achado | Evidência | Classe |
|---|---|---|---|
| T1 | **Dois cálculos de semana divergentes.** `useActiveSeason` usa `ceil(dias/7)` com mínimo 1. `useCurrentChapter` usa `differenceInWeeks` (piso, índice 0 = cap. 0). Os dois usam o relógio do navegador, sem fuso da escola e sem relógio injetável. O mesmo dia pode mostrar "semana 2" no banner e "capítulo 1" no herói. | `src/hooks/useActiveSeason.tsx:38-63`, `src/hooks/useCurrentChapter.tsx:37-60` | IMPLEMENTADO (inconsistente) |
| T2 | **Temporada fabricada quando não há temporada ativa.** Sem linha `is_active`, o hook cria "Brasília Viva", capítulo 1, começando *hoje*, com 90 dias. A ausência de configuração nunca aparece como estado próprio. | `useActiveSeason.tsx:76-95` | HARDCODED |
| T3 | **A temporada é global, não por escola.** A tabela `seasons` não tem `school_id`. O select usa `.single()` em `is_active`: duas temporadas ativas causam erro. Não há calendário por escola ou turma, nem feriados, pausa ou fuso. | `20260308230301_…sql:11-24` | AUSENTE |
| T4 | **A política de `season_tasks`/`season_checkpoints` não restringe escola.** "Gestors manage" é `FOR ALL USING has_role(gestor_escolar) OR is_admin`, sem comparar `school_id`. O filtro por escola acontece só no cliente. Um gestor pode, em tese, ler e alterar tarefas de outra escola. Isso confirma o AC04 no código, mas **não foi testado contra banco** (NÃO CONFIRMADO em runtime). Professor tem SELECT sem escopo. Estudante, líder, família, parceiro e funcionário não têm política. | `20260325004857_…sql:25-35,58-67` | Risco de isolamento — **gate** |
| T5 | `useSeasonOperations` não está ligado a nenhuma tela: `SeasonReadinessCard` não é importado em lugar nenhum. As tarefas persistentes da temporada não chegam ao dashboard. | `rg SeasonReadinessCard src` → só o próprio arquivo | IMPLEMENTADO, não exposto |
| T6 | `season_tasks` não tem dependência, materiais, critério de aceite, revisor, estado de revisão nem histórico de prazo. O `status` é texto livre, e "completed" é marcado pelo próprio cliente. | idem | AUSENTE |
| T7 | O Loop Semanal tem 7 passos fixos e o progresso fica em `useState`. Recarregar a página perde tudo, e a página não sabe a semana vigente. | `src/pages/LoopSemanal.tsx:31-200` | LOCAL/MOCKADO |
| T8 | Missões vêm de um catálogo estático com rotação por dia do ano. A conclusão do dia fica em `localStorage`. Não há relação com a etapa da temporada. | `src/pages/Missions.tsx:27-40,448-452` | HARDCODED + LOCAL |
| T9 | O Guia da Temporada tem conteúdo por perfil e etapa servido pela função `season-guide` (8 chaves de perfil em `role-guides.json`). Não sabe a etapa vigente da escola e só é acessado por link genérico no Dashboard. | `SeasonGuideJourney.tsx`, `Dashboard.tsx:546-548` | IMPLEMENTADO (conteúdo); acesso por senha NÃO CONFIRMADO |
| T10 | **Notificações:** a tabela `notifications` tem RLS por `user_id`, INSERT pelo próprio usuário ou admin, realtime no sino, `link_to` opcional e nenhum tipo de evento da temporada. **Não existe tabela de preferências.** Só há a permissão Push do navegador (`usePushNotifications`). Não há deduplicação, horário local nem rechecagem de autorização no destino. | `20260120190543_…sql:158-169,507-518`, `src/hooks/useNotifications.tsx` | IMPLEMENTADO (genérico); preferências AUSENTE |
| T11 | `/dashboard` é a mesma tela para todos os papéis: XP, liga, IFT, risco preditivo, check-in, VIA, leaderboard. Não há "Sua semana", próxima ação, prazo nem denominador. O herói de capítulo mostra progresso **de tempo** (`weekProgress`, dias/7) e `isChapterComplete` vira verdadeiro com 85% do tempo decorrido. Isso mistura tempo decorrido com conclusão. | `src/pages/Dashboard.tsx:522-633`, `useCurrentChapter.tsx:63` | IMPLEMENTADO (não orientado à tarefa) |
| T12 | O papel efetivo vem de `user_roles` via `useAuth`. `admin_rede` pode simular outro papel (`getDemoActiveRole`). `schoolId` vem de `profiles.school_id`. Não há escopo de turma no cliente. | `src/hooks/useAuth.tsx:91-99` | IMPLEMENTADO |

### Matriz por perfil (entrada `/dashboard` para todos)

O que a tela mostra hoje para **todos os perfis**: semana = cálculo T1 sobre a temporada global ou fabricada (T2); tarefa = "Próximos Passos" heurísticos por XP e diagnóstico (`getSmartActions`); CTA para `/checkin`, `/diagnosticos`, `/missoes` e o Guia genérico. Não há prazo, evidência, dependência nem destinatário. Carregamento: spinner. Erro de temporada: `console.error` e seção some. Sem vínculo escolar: tarefas não carregam, sem mensagem. Sem temporada: temporada fabricada.

| Perfil | Rotas próprias relevantes | Permissão de dados da temporada | "O que devo fazer esta semana?" | "Quem aguarda minha entrega?" | Lacunas |
|---|---|---|---|---|---|
| Administrador da Rede | `/admin/temporadas`, `/org/dashboard`, `/painel-impacto` | gerencia `seasons` (global) e tarefas de qualquer escola | Não respondido. Precisa abrir AdminSeasons | Não respondido | Sem visão agregada por escola ou etapa. Escopo de rede sem prova no servidor |
| Gestor Escolar | `/painel-impacto`, `/certificacao`, `/relatorios` | `season_tasks` FOR ALL **sem escopo de escola** (T4) | Não respondido no Dashboard. Tarefas existem no banco, sem tela (T5) | Não respondido | Sem checklist de ativação nem confirmação de calendário |
| Professor Mentor | `/loop-semanal`, `/turma`, `/devolutivas`, `/painel-impacto` | SELECT de tarefas sem escopo | Parcial: Loop Semanal genérico e local (T7) | Não respondido. `/devolutivas` não está ligada à etapa | Sem fila de revisão por etapa |
| Líder Estudantil | `/loop-semanal`, `/turma`, `/embaixadoria` | nenhuma política em `season_tasks` | Parcial: Loop e missões genéricos | Não respondido | Separar submissão de validação (03 §2) |
| Estudante | `/loop-semanal`, `/missoes`, `/painel-impacto` | nenhuma | Parcial: missões diárias rotativas (T8) | Não respondido | Sem entrega da etapa, rascunho, envio nem revisão |
| Família | `/familia` | nenhuma | Não respondido | n/a | Vínculo familiar sem tabela confirmada (HANDOFF). DM08 pendente |
| Parceiro | nenhuma rota dedicada | nenhuma | Não respondido | Não respondido | Jornada ausente (03 §2) |
| Funcionário | `/diagnosticos` | nenhuma | Não respondido | n/a | Jornada ausente (AC02). Separar dos instrumentos dos estudantes |

Mobile/desktop: não medidos nesta onda, porque exigiriam sessão real por perfil. A matriz rota × perfil de 72 combinações já registrada cobre menu e URL, mas não dados.

## Decisão ToT (resumo)

| Caminho | Valor | Rigor | Risco | Custo | Reversível | Nota |
|---|---|---|---|---|---|---|
| A. Melhorar a UI existente | médio | baixo: herda T1/T2 | baixo | baixo | alto | Melhoraria a tela sem corrigir a fonte da semana |
| **B. Camada comum de jornada** | alto | alto | médio | médio | alto se pura e incremental | **Escolhido**, em incrementos |
| C. Protótipo de 2 semanas | médio | médio | baixo | médio | alto | Útil para medir a linha de base. Entra como demo sintética da fatia S01→S02 |
| D. Adiar o que depende de pendências | — | — | — | — | — | **Aplicado** a T4 (policy), notificações, família e parceiro |
| E. Integrar ferramentas existentes | médio | médio | baixo | baixo | alto | Reaproveitar `season_tasks`, sino e Guia. Parte de B |
| F. Motor genérico de fluxos | baixo agora | — | alto | alto | baixo | Descartado: não há 2.º caso de uso comprovado |

**Decisão:** B + E, com D para dependências. Os passos são: resolvedor puro de etapa com relógio injetado → adaptar os hooks atrás dele → fatia S01→S02 para estudante, professor e gestor com dados sintéticos. A hipótese inicial foi mantida sem desvio. **Alternativa descartada mais próxima:** A, que é mais rápida, mas mostraria uma semana errada com visual melhor. **O que mudaria a escolha:** se a escola ratificar um calendário único de rede (DM01) e não precisar de calendário por escola, B fica mais simples e A ganha peso. Se um segundo fluxo (ex.: campanha NR-1) exigir as mesmas etapas e revisões, F volta à mesa.

**Gate:** T4 (isolamento por escola) bloqueia qualquer exibição de `season_tasks` real a novos perfis. A correção exige uma migration nova forward-only, revisão com `supabase-rls-security-definer-auditor` e prova em banco local, que hoje está BLOCKED. Até lá, a fatia usa somente dados sintéticos.

## Onda 1 — Incremento 1: resolvedor comum de etapa (IMPLEMENTADO localmente, não ligado à UI)

- `src/lib/season-calendar.ts`: função pura `resolveSeasonStage(calendar, now)` com os estados `no_config`, `invalid_config`, `not_started`, `active`, `between` (lacuna, feriado, fim de semana), `paused` e `ended`. Usa o fuso da escola (padrão `America/Sao_Paulo`, via `Intl`). Valida datas inexistentes, término anterior ao início, sobreposição, ordem metodológica e fuso inválido. `buildWeeklyCalendar` gera calendário **sintético**. O mapeamento P0→0, S01–S09→1–9, S10→10–11, R0→12 está marcado como **proposta DM01**.
- `src/lib/season-calendar.test.ts`: 12 testes com relógio injetado. Cobrem virada de domingo para segunda em Brasília contra UTC, pausa, replanejamento de S02 e entrada inválida.
- Separação de modelo: o calendário de execução (`SeasonCalendar`, por escola ou turma) fica separado do modelo metodológico (contrato 13). A persistência ainda **não** existe.
- Verificação: `bun x vitest run src/lib/season-calendar.test.ts` 12/12 PASS; `bun run typecheck` PASS (env sintética local); ESLint dos 2 arquivos sem achados. O build e a suíte completa não foram rodados.
- **Risco residual:** nenhum, por enquanto, porque o módulo não é importado por nenhuma tela. Os hooks legados continuam com T1/T2.
- **Condição para avançar:** decidir onde o calendário por escola vive. Opções: (a) nova tabela com escopo de escola e RLS correta, ou (b) colunas em `season_tasks`/`season_checkpoints` após corrigir T4. Antes disso, substituir T2 por um estado "sem temporada configurada" e unificar `useActiveSeason`/`useCurrentChapter` sobre o resolvedor. Essa troca altera o que todos os perfis veem e precisa de aceite do produto. *(Aceite dado em 21/11; ver incremento 2.)*

## Onda 1 — Incremento 2: hooks unificados e estados explícitos (IMPLEMENTADO localmente, 21/11/2026)

Autorizado pela proprietária para integração local. Ficaram fora deste incremento: policies, migrations, Git remoto e publicação. **T1 e T2 estão resolvidos no cliente. T4 continua bloqueador.**

- **Fonte única** em `src/lib/season-state.ts`: `deriveSeasonView` produz `loading`, `none`, `multiple`, `error`, `invalid` ou `ready`.
  - A consulta passou a ser `select … eq(is_active,true) limit(2)`.
  - Antes, `.single()` tratava zero e múltiplos registros pelo mesmo código (PGRST116) e nos dois casos fabricava "Brasília Viva". Agora são estados distintos.
  - A linha é validada: fase, capítulo de 0 a 12, datas, término ≥ início.
- **Regra de compatibilidade do legado (única):** o capítulo é o `chapter_number` gravado pela administração. As datas servem só para tempo decorrido e para a semana do calendário no fuso `America/Sao_Paulo`. Não se deriva capítulo de datas, porque DM01 não foi ratificada.
  - **Calendário operacional:** só entra via `SeasonEnvironmentProvider` (hoje, apenas testes e dados sintéticos). Nesse caso, etapa → capítulo segue DM01 e a semana exibida é a **pedagógica** (S01–S10 = 1–10; P0 e R0 fora da contagem).
  - O escopo continua **global**: `seasons` não tem `school_id`.
- **`useActiveSeason`** usa React Query com chave única `['active-season']`. Banner, herói e demais consumidores compartilham **uma** consulta e **uma** resolução, com relógio injetável. A semana divergente entre banner e capítulo (T1) acabou.
- **`useCurrentChapter`** deriva de `useActiveSeason`. Foram removidos `isChapterComplete` (antes, 85% do tempo contava como "completo"), `weekProgress`, `isNewChapterDay` e `isMidWeekReminder`, que não tinham outros consumidores.
- **Banner:** o novo `SeasonStatusNotice` cobre os estados de ausência, duplicidade, inválido e erro, orientando por papel:
  - administrador da rede (único com rota autorizada `/admin/temporadas`): recebe o link de configuração e os motivos da invalidação;
  - gestor escolar: orientado a procurar a administração da rede;
  - demais perfis: orientados a procurar a coordenação ou gestão da escola;
  - erro: `role="alert"` com "Tentar novamente".
  - O avanço passou a se chamar "Tempo decorrido da temporada", com aviso "mede o calendário, não a conclusão das entregas".
- **Herói do capítulo:** saiu o "HP do antagonista" que caía com o tempo. Entrou o texto de tempo decorrido vindo da mesma resolução do banner, o dia da etapa (com calendário) e a frase "Progresso das entregas: aguardando evidência definida para a etapa". Nenhum valor de conclusão é calculado.
- **Dashboard:** recebeu só o ajuste de props do herói. As alterações concorrentes já existentes (link do Guia) foram preservadas, e os demais cards, independentes da temporada, continuam disponíveis.

**Consumidores verificados**

| Consumidor | Efeito |
|---|---|
| `SeasonBanner` | estados explícitos e tempo decorrido |
| `SeasonChapterHero` (via Dashboard) | mesma etapa, capítulo e tempo do banner |
| `SeasonNarrativeEngine` | já tinha guarda `!season → null`; agora não exibe temporada fictícia |
| `usePhaseProgression` | antes consultava `season_id='default'` com a temporada fabricada; agora não consulta |
| `useSeasonOperations` | idem; continua sem tela e bloqueado por T4 |
| `Certificacao` | antes podia gravar `certification_awards.season_id='default'`; agora mostra o aviso "Temporada ativa não encontrada" |
| Missões | não consomem os hooks; só o CTA do herói leva a `/missoes` |

**Verificação**
- Testes focados: 38/38 PASS, em 4 arquivos:
  - `season-state.test.ts`: ausência, erro, múltiplos, inválido, legado, fora do período, virada S01→S02 em BRT, pausa, calendário inválido, calendário sem linha;
  - `SeasonBanner.test.tsx`: coerência banner × herói em domingo 23:59 e segunda 00:05, legado, orientação por papel, múltiplos, erro com 1 retry e inválido;
  - `season-calendar.test.ts`;
  - `usePhaseProgression.test.tsx`.
- Suíte completa: **58 arquivos / 672 testes PASS**.
- `bun run typecheck` PASS (env sintética local).
- ESLint: arquivos novos sem erros. Restam 5 `no-explicit-any` legados em `Dashboard.tsx:248,434` e avisos `react-refresh` em `useActiveSeason.tsx` (provider + hook no mesmo arquivo).
- **Não executados:** build, visual no navegador (o Dashboard exige sessão Supabase e a homologação está BLOCKED), leitor de tela real, 320 px.

**Demonstração sintética S01→S02** (`buildWeeklyCalendar('2026-03-02')`, BRT):

```
2026-03-04 10:00 | P0 · cap. 0 | Etapa em andamento (fora das semanas pedagógicas) · dia 3/5 | tempo 4%
2026-03-09 08:00 | S01 · cap. 1 | Semana 1 de 10 · dia 1/5 | tempo 10%
2026-03-15 23:59 | S01 · cap. 1 | Intervalo · próxima etapa em 16/03/2026 | tempo 17%
2026-03-16 00:05 | S02 · cap. 2 | Semana 2 de 10 · dia 1/5 | tempo 18%
2026-03-18 10:00 | S02 · cap. 2 | Semana 2 de 10 · dia 3/5 | tempo 21%
```

**Risco residual**
- Em produção, se não houver linha ativa, todos os perfis passam a ver "Sem temporada configurada" no lugar do banner fictício. É a mudança de comportamento pedida.
- O "HP do antagonista" sumiu do herói, o que é uma mudança visual.
- Se houver duas temporadas ativas em produção, isso agora aparece como inconsistência. **Não confirmado** quantas linhas ativas existem hoje.

**Condição para avançar:** a fatia "Sua semana" (Onda 2) com tarefas sintéticas isoladas, sem `season_tasks` real até T4.

## Onda 2 — Fatia "Sua semana" S01→S02 em demonstração isolada (IMPLEMENTADO localmente, 21/11/2026)

Autorizada pela proprietária para dados sintéticos em estudante, professor mentor e gestor escolar. **T4 continua bloqueando** `season_tasks`/`season_checkpoints` reais, e nada desta fatia lê ou grava essas tabelas.

**Isolamento**
- Os dados ficam só em `src/lib/demo/sua-semana/` (ID `demo-*`, rótulos "(sintético)") e em memória: sem persistência e sem `localStorage`.
- A rota `/demo/sua-semana` existe **somente** com `import.meta.env.DEV`. No build de produção, o `lazy` vira `null` e a rota não é registrada.
- A temporada é injetada por `SeasonEnvironmentProvider` (`rows`, `calendar`, `now`). A consulta ao Supabase fica desligada, e o teste prova zero chamadas a `supabase.from`.
- O servidor de demonstração usa `scripts/demo/sua-semana.env`, só com valores públicos sintéticos e Supabase em loopback inexistente. A configuração `felic-demo-sua-semana` está em `.claude/launch.json`. Executa `node --env-file=… node_modules/vite/bin/vite.js` porque o launcher não encontra o Bun no PATH. Não instala nada nem cria lockfile.

**Modelo**
- `delivery.ts`: uma única `transition()` para os três perfis. O fluxo segue 02 §2: disponível → em leitura → rascunho → enviada → em revisão → ajuste solicitado → rascunho… ou aceita.
  - Valida o perfil autorizado para cada ação, o estado de origem, o rascunho e o retorno não vazios, e a rubrica completa com nível ≥ 2 em todos os critérios (R1 adaptada, **proposta**).
  - Valida também a dependência resolvida antes de iniciar, e grava histórico com autor e horário.
- `fixtures.ts`: conteúdo de S01 e S02 do Caderno e do contrato 13.
  - **S01:** pacto de participação em leitura de 3 min e alternativa educativa para quem não participar da coleta.
  - **S02:** devolutiva sintética agregada, exemplo de prioridade bem justificada e rubrica breve de 3 critérios.
  - Turma sintética com 4 estudantes. A Estudante A é interativa; B está em revisão em S01, C aceita e D em rascunho. Calendário seg–sex a partir de 02/03/2026.
- `your-week.ts`: o seletor por perfil traz etapa, intervalo, objetivo, próxima ação, prazo (último dia letivo às 17h, BRT), quem apoia, materiais, critério de boa entrega, tempo estimado, execução, pendências de etapas anteriores, dependências e agregados.
  - Execução = **aceitas / obrigatórias** (null se não há denominador).
  - Prazo vencido mostra "combine nova data", sem penalidade.

**Interface** (`src/components/sua-semana/SuaSemana.tsx`, `src/pages/DemoSuaSemana.tsx`)
- O CTA abre a atividade exata e leva o foco ao título.
- **Estudante:** leitura, rascunho, envio, retorno e reenvio. Quando bloqueado, vê "Aguardando: devolutiva… quem resolve: gestão" e "Enquanto aguarda…".
- **Professor:** fila com S01 e S02, pede ajuste com retorno ou aceita por rubrica.
- **Gestão:** contagem por estado (sem conteúdo das respostas), pendências anteriores, a dependência com quem pode resolver e o botão "Autorizar devolutiva agregada".
- Linha do tempo P0–S03 horizontal no desktop e vertical no mobile, com "etapa atual" em texto e `aria-current`.
- Ícone de informação nomeado ("Sobre o critério de boa entrega") com `aria-expanded`, Esc e fonte citada.
- Estados de carregamento (`aria-busy`, spinner com `motion-reduce`), erro recuperável (`role=alert` com "Tentar novamente") e sem tarefa.

**Ajustes colaterais** (descobertos na verificação)
- `SeasonBanner` compacto passou a empilhar abaixo de `sm`: antes o grupo de tempo vazava 109 px a 320 px.
- `SeasonChapterHero`: as cores fixas `red-300/400` foram trocadas por `destructive`/`foreground`. O contraste do nome do antagonista no tema claro era **1,80:1**; agora é 15,28 (claro) e 18,90 (escuro). O rótulo ficou em 4,62 e 5,23, medido contra o fundo da página; o tom translúcido do cartão reduz um pouco a margem.
- `useActiveSeason`: a opção `rows` desliga a consulta, e a memoização passou a ser por minuto.

**Verificação**
- Testes focados: `sua-semana.test.ts` (11) e `DemoSuaSemana.test.tsx` (6). Cobrem:
  - ciclo completo com ajuste e reaceite pelo mesmo ID;
  - recusas por perfil, estado, campo e rubrica;
  - bloqueio e liberação da dependência;
  - virada domingo 23:59 → segunda 00:05 BRT nos três perfis, com banner, capítulo e Sua semana iguais;
  - pendência de S01 em revisão visível em S02;
  - execução 0/1 → 1/1 para o estudante e 1/4 → 2/4 para o professor;
  - agregados da gestão, prazo, atraso, ausência de temporada, carregamento, erro, sem tarefa e o ícone de informação;
  - zero chamadas ao Supabase.
- **Suíte completa 60 arquivos / 689 testes PASS.** `bun run typecheck` PASS. ESLint sem erros nos arquivos novos ou tocados.
- **Navegador** (preview local `:8081`, dados sintéticos):
  - renderiza sem erros de console;
  - ordem de tabulação: perfil → momento → simulação → reiniciar → info → CTA;
  - Enter no CTA leva o foco a `#atividade-title`; Tab seguinte vai para "Fechar", com anel de foco visível;
  - 320 px: `scrollWidth` = 320 depois da correção do banner;
  - temas claro e escuro conferidos por captura;
  - virada para "S02 · seg 16/03 00:05" mostra S02 em banner, herói e Sua semana, com "Semana 2 de 10".
- **Pendentes de navegador:**
  - leitor de tela real (NVDA/VoiceOver): só a árvore de acessibilidade foi inspecionada;
  - `prefers-reduced-motion` nas animações `framer-motion` antigas do banner e do herói;
  - zoom de 200%;
  - conexão lenta: não se aplica à demo, que é em memória;
  - tablet;
  - contraste do rótulo sobre o cartão translúcido medido com ferramenta dedicada.

**Roteiro reproduzível**
1. Iniciar o preview `felic-demo-sua-semana` (ou `node --env-file=scripts/demo/sua-semana.env node_modules/vite/bin/vite.js`) e abrir `http://localhost:8081/demo/sua-semana`.
2. **S01 · qua 11/03**, Estudante: "Abrir atividade E01" → "Comecei a leitura" → escrever → "Salvar rascunho" → "Enviar ao professor".
3. Professor mentor: "Abrir fila de revisão" → item `demo-E01-estA` → "Iniciar revisão" → escrever o retorno → "Pedir ajuste".
4. Estudante: ver o retorno → reescrever → enviar.
5. Professor: rubrica 2/2 → "Aceitar". A execução vai de 1/4 para 2/4.
6. Momento **Dom 15/03 23:59**: tudo continua em S01 ("Intervalo · próxima etapa em 16/03/2026").
7. Momento **S02 · seg 16/03 00:05**: banner, herói e Sua semana mudam para S02. B (S01, em revisão) continua em "Pendências de etapas anteriores".
8. **S02 · qua 18/03**, Estudante: "Abrir atividade E02" mostra "Aguardando: devolutiva…", "Enquanto aguarda…", a devolutiva, o exemplo e a rubrica.
9. Gestor escolar: "Abrir acompanhamento da etapa" → "Disponível: 4", a dependência e quem resolve → "Autorizar devolutiva agregada".
10. Estudante: E02 liberada ("Comecei a leitura").
11. "Simular estado": Carregando, Erro recuperável → "Tentar novamente", Sem tarefa.
12. "Reiniciar dados sintéticos" restaura o estado inicial.

**Risco residual**
- A rota de demo depende de `import.meta.env.DEV`; um build hospedado em modo `development` a exporia, com dados apenas sintéticos.
- O conteúdo (rubrica, nível de aceite 2, prazo às 17h) é **proposta**, não regra ratificada.
- A troca de cores do herói altera o visual do antagonista em produção (melhoria de contraste).

**Condição para avançar**
- Integrar "Sua semana" ao `/dashboard` real exige um modelo persistente de tarefa e entrega com escopo de escola e turma, e a correção de T4 por migration revisada e testada em banco local (homologação BLOCKED).
- Até lá, o Dashboard real não mostra "Sua semana"; ela existe apenas na demonstração.

## Onda 2 — Fechamento da validação da demo (21/11/2026)

**Problemas confirmados no percurso e corrigidos**

| # | Problema confirmado | Evidência | Correção |
|---|---|---|---|
| V1 | O foco caía em `BODY` depois de "Comecei a leitura", "Enviar", "Iniciar revisão" e "Pedir ajuste" (o botão acionado deixava de existir) | `document.activeElement` no preview | Destino estável por ação: rascunho, linha de estado da entrega, legenda da rubrica, título da fila ou status da dependência |
| V2 | O anúncio era genérico ("Registrado na demonstração."), inserido dinamicamente e perdido quando o item saía da fila | Inspeção das regiões vivas no preview | Região `role=status`/`aria-live=polite` **sempre montada**, com mensagem específica por ação. Erros de validação são anunciados e o foco permanece no botão |
| V3 | O banner e o herói animavam transformações (incluindo loops infinitos) ignorando `prefers-reduced-motion` | Código: `framer-motion` sem `MotionConfig`/hook | `MotionConfig reducedMotion` mais `initial={false}` com o hook existente `useReducedMotion` (SO e painel de acessibilidade). Teste dedicado |
| V4 | O seletor "Momento" da demo ficava truncado no tablet (768 px) | Captura | Grade dos controles passa a ter 3 colunas apenas a partir de `lg` |

**Verificado no preview isolado** (`:8081`, dados sintéticos)
- Percurso completo pelo teclado e pela DOM real: abrir atividade → leitura → rascunho → envio → revisão → aceite. Execução passa de 1/4 para 2/4, e a virada para S02 aparece igual em banner, herói e "Sua semana".
- Foco e anúncio conferidos a cada passo, depois das correções.
- Tablet 768 px: sem excesso horizontal; linha do tempo na horizontal.
- Zoom de 200% simulado como viewport de 640 px CSS (equivalente a 1280 px a 200%): sem excesso horizontal.
  - Observação: `zoom: 2` via CSS **não** simula zoom real, porque não altera os breakpoints. O excesso que ele mostrou não é um problema do zoom real do navegador.
- **Build de produção local** (`bun run build`, env sintética, saída em diretório temporário, `dist/` intocado): exit 0.
  - `/demo/sua-semana`, `DemoSuaSemana`, `demo-E01-estA`, "Demonstração com dados sintéticos" e "Sua semana": **0 ocorrências** no artefato.
  - "Sem temporada configurada" (funcionalidade real) está presente.
  - `game-build-target.json` = local/loopback.
- Testes: suíte completa **61 arquivos / 692 PASS** (inclui novos testes de foco, anúncio e movimento reduzido). Typecheck PASS. ESLint sem erros.

**Pendentes (não verificáveis neste ambiente)**
- Leitor de tela real (NVDA/VoiceOver/TalkBack): não há leitor disponível. Só foram inspecionadas a árvore e as regiões vivas.
- Emulação de `prefers-reduced-motion` no navegador: a ferramenta não emula. A cobertura vem do teste unitário.
- Zoom nativo do navegador: simulado por largura equivalente.
- Leitura em dispositivo físico.

## Vínculos reais, modelos existentes e decisão de arquitetura (21/11/2026, leitura estática)

**Como escola, turma e papel se ligam hoje** (código e migrations; nada foi executado em banco)
- **Papel:** `user_roles` (app_role). O cliente lê o papel efetivo via `useAuth`; `admin_rede` pode simular outro papel só no cliente.
- **Escola:** `profiles.school_id` (texto), lido no servidor por `get_user_school_id()` (SECURITY DEFINER) e usado por **todas** as policies com escopo de escola.
- **Turma:** `profiles.class_id` (uma por perfil). `sync_user_team_membership()` copia isso para `class_team_members` com o papel mapeado (`professor_mentor` → `mentor`).
  - O `CHECK` original de `class_team_members.role` só aceita member/leader/ambassador/connector. Não encontrei migration que o altere, então o vínculo do professor pode estar falhando: **NÃO CONFIRMADO** sem banco.
  - Não existe tabela de atribuição docente distinta.
- **Origem do vínculo:** o onboarding grava `school_id`/`class_id` escolhidos pelo próprio usuário em listas públicas (`src/pages/Onboarding.tsx:269-270`).

**Modelos existentes de tarefa, entrega e revisão**

| Modelo | Serve para | Escopo atual | Lacuna |
|---|---|---|---|
| `season_tasks`/`season_checkpoints` | Tarefa operacional da escola (gestão) | **T4**: FOR ALL por papel, sem escola | Não representa a entrega do estudante |
| `evidence_items` | Entrega individual (`user_id`, `school_id`, `season_id`, `scope_type`/`scope_id`, `status` draft…, `submitted_at`) | SELECT de mentor/gestor por escola (corrigido em 20260709190000); dono lê e grava | Sem turma; UPDATE do dono sem `WITH CHECK` de estado; INSERT sem checar `school_id`/`season_id` |
| `evidence_reviews` | Histórico de decisões (`decision`, `notes`, `rubric_snapshot`, `reviewer_id`) | **INSERT e SELECT por papel, sem escola** | Revisões de qualquer escola visíveis e graváveis |
| `embaixadoria_submissions` | Produto da embaixadoria (R2) | SELECT amplo para mentor/gestor | Outro domínio; não reutilizar para E01/E02 |

**Decisão (ToT resumido)**
- **Escolhido (E, integrar):** usar `evidence_items` + `evidence_reviews` como contrato persistente da entrega. O item tem ID estável entre reenvios, e as revisões ficam em linhas append-only.
- **Descartada mais próxima:** estender `season_tasks`, que mistura tarefa da gestão com entrega individual e herda T4 inteiro.
- **Também descartada:** criar tabela nova `season_deliveries`, que duplicaria um modelo já existente e parcialmente endurecido.
- **O que mudaria a escolha:**
  - se `evidence_items` tiver dados de produção com semântica incompatível (verificar contagem por `scope_type` em banco autorizado);
  - se a pedagogia exigir entrega **coletiva** por turma como unidade, caso em que o identificador passaria a ser da turma.

**Menor contrato persistente proposto** (nada criado; depende do gate abaixo)
- **Identificador:** `evidence_items.id`, criado no primeiro rascunho e mantido em ajuste e reenvio. A chave natural é única: `(user_id, season_id, scope_type='season_delivery', scope_id='S01:E01')`.
- **Estado persistido:**

  | Status | Estado na UI |
  |---|---|
  | `draft` | rascunho |
  | `submitted` | enviada |
  | `in_review` | em revisão |
  | `needs_revision` | ajuste solicitado |
  | `approved` | aceita |

  "Em leitura" e "disponível" são derivados (sem linha, ou linha sem texto) e não são persistidos.
- **Histórico:** cada decisão do professor é uma linha em `evidence_reviews` com `decision` (`in_review`/`needs_revision`/`approved`), `notes` e `rubric_snapshot`. Os envios do estudante usam `submitted_at`; cada reenvio é a revisão seguinte. Se o histórico de envios precisar de auditoria completa, acrescentar um evento append-only (decisão pendente).
- **Turma:** nova coluna `class_team_id` em `evidence_items`, gravada pelo servidor a partir do vínculo confirmado, nunca vinda do cliente.
- **Transições:** somente por RPCs SECURITY DEFINER que reaplicam a **mesma** regra de `delivery.ts` (perfil, estado de origem, campos obrigatórios, rubrica completa). O UPDATE direto de `status` deixa de ser permitido.
- **Progresso após recarregar:** é a leitura de `evidence_items` + `evidence_reviews`. Calendário e etapa continuam vindo de `season-state`.

**Aprovado vs. proposto**
- **Aprovado pela proprietária nesta sessão:**
  - dados sintéticos até o gate de isolamento;
  - T4 como bloqueador;
  - mesmo identificador da entrega nas três vistas;
  - persistência após recarregar;
  - exigência de aprovação dos critérios de isolamento e de demonstração completa antes de dados reais;
  - homologação só pelo procedimento vigente.
- **Proposto, não ratificado:**
  - rubrica breve (critérios, escala 0–3, aceite ≥ 2);
  - prazo no fim do último dia letivo às 17h BRT;
  - liberação da devolutiva de S02 pela gestão como dependência;
  - conteúdo S01/S02 e mapeamento DM01;
  - fuso padrão `America/Sao_Paulo`;
  - limiares de agregação (DM05).

## Parecer revisável — T4 e isolamento da fatia (21/11/2026)

**Policies que afetam a fatia** (leitura estática; comportamento em runtime **não confirmado**)

| Gate | Onde | Achado | Severidade para a fatia |
|---|---|---|---|
| **T5** | `profiles` UPDATE (`20260525150842`), onboarding | O dono atualiza o próprio perfil sem `WITH CHECK` e sem trigger que proteja `school_id`/`class_id`. Todo escopo de escola deriva de `get_user_school_id()`. Um usuário com papel de staff pode, em tese, trocar de escola e passar a ler os dados dela. | **Bloqueador raiz**: invalida qualquer escopo por escola |
| T4a | `season_tasks`/`season_checkpoints` | FOR ALL/SELECT por papel, sem `school_id` | Bloqueia usar esses modelos; a fatia proposta **não** os usa |
| T4b | `evidence_reviews` | INSERT e SELECT por papel, sem escola nem turma | Bloqueador: revisões e notas cruzam escolas |
| T4c | `evidence_items` | UPDATE do dono sem `WITH CHECK` (pode gravar `approved` em si mesmo); INSERT sem validar `school_id`/`season_id`; staff vê a escola inteira, não só as turmas atribuídas | Bloqueador para "professor revisa apenas turmas atribuídas" e para a integridade da aceitação |
| T4d | `class_team_members.role` CHECK × sync com `mentor`/`manager`; `sync_user_team_membership` com EXECUTE para `anon` | Atribuição docente possivelmente inexistente em runtime; função definer exposta a anônimo | Bloqueia o escopo por turma; reduzir privilégio |

**Mudança mínima proposta** (para revisão com `supabase-rls-security-definer-auditor`; **não** é migration e não deve ser executada)
1. **T5:** trigger BEFORE UPDATE em `profiles` que rejeita mudança de `school_id`/`class_id` quando já preenchidos, exceto para `service_role`/admin. Vínculos novos passam a vir de RPC de convite ou atribuição.
   - **Decisão institucional pendente:** o primeiro vínculo continua autodeclarado no onboarding ou passa a exigir convite?
2. **Atribuição docente:** corrigir o `CHECK` de `class_team_members.role` para incluir `mentor`/`manager` (ou criar tabela `class_team_staff`). O professor revisa somente turmas em que é `mentor`.
3. **`evidence_items`:**
   - INSERT só com `school_id = get_user_school_id(auth.uid())` e `season_id` ativo;
   - UPDATE do dono com `WITH CHECK (status IN ('draft','submitted'))` e somente a partir de `draft`/`needs_revision`;
   - nova coluna `class_team_id` preenchida pelo servidor;
   - SELECT de staff restrito à turma (mentor) ou à escola (gestor).
4. **`evidence_reviews`:** revogar o INSERT direto. A inserção passa a ser feita só por RPC `review_season_delivery(evidence_id, decision, notes, rubric)` SECURITY DEFINER, com `search_path = ''`, que verifica mentor da turma do item e aplica a regra de transição. SELECT para o dono do item, o mentor da turma e o gestor da mesma escola.
5. **Gestão:** visão agregada por RPC que devolve contagens por estado da turma/escola do gestor, sem `notes` nem texto, respeitando o limiar DM05 quando aplicável.
6. Revogar o EXECUTE de `anon` em `sync_user_team_membership`.

**Aceite em banco isolado** (executar somente pelo [procedimento de homologação](../engineering/local-homologation-procedure.md), hoje **BLOCKED**)
- **Fixture:** duas escolas sintéticas (A, B), duas turmas por escola e as personas estudante A1/B1, professor mentor de A-turma1, gestor A e gestor B. Tudo `.invalid`, sem dados reais.
- **Permitir:**
  - estudante A1 cria, lê e atualiza o próprio rascunho e envia;
  - mentor A-t1 lê e revisa as entregas de A-t1;
  - gestor A lê agregados de A;
  - a mesma entrega mantém o ID depois de ajuste e reenvio;
  - o estado persiste depois de uma nova sessão.
- **Negar:**
  - A1 lê ou altera entrega de outro estudante;
  - A1 grava `approved`/`in_review` em si mesmo;
  - A1 troca `school_id`/`class_id`;
  - mentor A-t1 lê ou revisa A-t2 ou B;
  - mentor insere revisão direta em `evidence_reviews`;
  - gestor A lê B ou `notes` individuais;
  - `anon` executa RPCs;
  - qualquer perfil usa `season_tasks` de outra escola.
- **Canais testados:** PostgREST direto com o JWT de cada persona (tabela e RPC), não apenas a UI, mais pgTAP para policies e funções.
- **Evidência mínima antes de integrar:** relatório allow/deny por persona × operação × escola; diff das policies efetivas (`scripts/lib/effective-rls-policy.ts`); `check-rls-invariants` verde; revisão humana do parecer.

**Pré-condição para ligar dados reais ao dashboard**
- Aprovação dos critérios acima.
- Demonstração completa no banco isolado: estudante envia, professor revisa, gestão acompanha o marco e o estado persiste na virada S01→S02.
- Até lá, o Dashboard real não mostra "Sua semana".

## Primeiro incremento apto a implementar (sem banco)

**Incremento 3 — porta de repositório da entrega + adaptador em memória**
- **Interface `SeasonDeliveryRepository`:** `list(scope)`, `get(id)`, `saveDraft`, `submit`, `review`.
- **Mapeamento puro** estado da UI ↔ `evidence_items.status` + `evidence_reviews.decision`, com testes de ida e volta.
- **Adaptador em memória** substitui o reducer da demo, preservando o mesmo comportamento.
- **Tipos dos RPCs propostos**, ainda sem implementação Supabase.

Isso permite trocar para o adaptador Supabase sem mudar telas depois que o gate for aprovado. Não exige migration, banco nem autorização externa.

## Incremento 3 — porta do repositório da entrega (IMPLEMENTADO localmente, 21/11/2026)

Autorizado pela proprietária. Não usa banco nem migration e não faz chamadas externas.

**O que existe agora**
- `src/lib/season-delivery/delivery.ts`: a regra única de transição saiu de `demo/` e virou módulo do produto. Os imports da demo foram atualizados.
- `src/lib/season-delivery/persistence.ts`: mapeamento puro entre o estado da UI e `evidence_items.status` + `evidence_reviews.decision`.
  - `toUiDelivery`: lê a linha e as revisões e monta a entrega da UI.
  - `applyAction`: aplica **a mesma** `transition()` e devolve a linha atualizada mais a nova revisão, append-only, somente para decisões do professor.
  - Decisões codificadas (todas **propostas**):
    - a linha é **provisionada** com `status='available'` ao abrir a etapa. O ID existe antes da primeira ação e o denominador "obrigatórias" inclui quem não começou;
    - `draft` sem texto equivale a "em leitura";
    - `class_team_id`, `required` e `depends_on` são colunas propostas;
    - `evidence_items.status` é texto sem `CHECK`, então `available` não exige mudar constraint.
- `src/lib/season-delivery/repository.ts`: porta `SeasonDeliveryRepository` com `list`, `apply`, `listDependencies` e `resolveDependency`, mais `DeliveryActor`.
  - Também tipa os **RPCs propostos** (`season_delivery_start/save_draft/submit`, `review_season_delivery`, `season_delivery_counts`, `authorize_season_dependency`), ainda sem implementação.
  - **10/12/2026:** o tipo foi alinhado ao SQL proposto (`season_delivery_student_action` com `p_expected_status`; `review_season_delivery` com `p_expected_status`). `src/lib/season-delivery/rpc-repository.ts` implementa o adaptador de servidor sobre uma porta injetada (`SeasonDeliveryGateway`), traduz as chaves de erro do SQL em mensagens para a pessoa e redige o conteúdo para a gestão também no cliente. Testado contra um servidor falso com o mesmo ciclo do adaptador em memória. **Não ligado a nenhuma tela, sem migration, sem chamada real ao banco.**
- `src/lib/season-delivery/memory-repository.ts`: adaptador em memória que reproduz a visibilidade **proposta** no parecer:
  - estudante vê só as próprias entregas;
  - professor vê só as turmas em que é mentor, na mesma escola;
  - gestão vê a própria escola **sem conteúdo** (rascunho, retorno, rubrica e histórico removidos);
  - só a gestão da mesma escola resolve a dependência;
  - fora do escopo, a recusa é uniforme ("não encontrada ou fora do seu escopo");
  - devolve cópias, sem expor o armazenamento.
  - **Não substitui RLS:** espelha a regra para que testes e telas usem o mesmo contrato.
- A demo usa o adaptador (`createDemoRepository`), com semente no formato persistido e uma entrega de uma **segunda escola sintética** para provar isolamento. As ações ficaram assíncronas, como serão no Supabase, e o foco espera o destino existir depois da releitura.

**Verificação**
- `season-delivery.test.ts` (10 testes):
  - ida e volta dos 7 estados;
  - revisão append-only só nas decisões do professor;
  - ciclo completo com ajuste e reaceite pelo **mesmo ID**;
  - histórico `em_revisao → ajuste → em_revisao → aceita` preservado depois de uma nova leitura (equivalente a recarregar) pelos três perfis;
  - recusas pela mesma regra;
  - estudante não age sobre a entrega de um colega;
  - professor não vê outra turma nem a escola B;
  - gestão sem conteúdo e sem poder de revisão;
  - gestor da escola B vê só a B;
  - dependência por dono e escola;
  - cópias defensivas.
- Teste da demo convertido para fluxo assíncrono (7 testes).
- **Suíte completa: 62 arquivos / 702 PASS.** Typecheck PASS; ESLint sem erros.
- Navegador (preview `:8081`): o percurso estudante → professor → gestão funcionou pelo adaptador, com foco e anúncios corretos depois das ações assíncronas.
  - A fila do professor não mostra a escola B.
  - A gestão vê só contagens (Aceita 2, Em revisão 1, Rascunho 1).
  - "Reiniciar" restaura a semente.
  - Erros de console observados eram de uma versão de HMR anterior, já corrigida, e não do módulo atual.

**Risco residual**
- "Persistir após recarregar" está provado só **dentro do adaptador em memória** (nova leitura). Recarregar a aba zera a demo, de propósito, sem `localStorage`.
- A persistência real depende do adaptador Supabase, que está bloqueado pelos gates.
- O provisionamento de linhas `available` é decisão **proposta**: alguém (job ou RPC de abertura de etapa) precisa criá-las com escopo verificado.

**Próximo incremento apto (sem banco; precisa de aceite para tocar a área de segurança)**
- **Incremento 4 — pacote de revisão do gate:**
  - rascunho SQL da mudança mínima (T5, T4b–d e RPCs tipados acima) em `docs/security/`, como **proposta não executável**, no padrão de `onda1-school-policy-proposal.sql`;
  - suíte pgTAP/API allow/deny das duas escolas, escrita, mas não executada.
- Assim, quando a homologação for desbloqueada, a prova roda sem retrabalho.
- O adaptador Supabase só começa depois do aceite desse pacote em banco isolado.

## Incremento 4 — pacote de revisão dos gates T5/T4 (ESCRITO, NÃO APLICADO, 21/11/2026)

Autorizado pela proprietária só como preparação revisável. **Nenhum SQL, migration, seed, banco, suíte de banco, teste ou build foi executado.** Nada aqui afirma que as policies são eficazes ou que o isolamento está provado.

**Arquivos**
- [season-delivery-gate-proposal.sql](../security/season-delivery-gate-proposal.sql): proposta SQL marcada **NÃO APLICADA**, em uma transação, dividida em PARTE A (só objetos existentes), PARTE B (objetos novos) e PARTE C (pendências sem SQL).
- [season-delivery-gate-cases.md](../security/season-delivery-gate-cases.md): **63 casos** allow/deny (L12, E16, R16, G8, V8, H3), com fixture de duas escolas sintéticas. Cada caso traz preparação, ação, esperado e mecanismo.

**Contratos confirmados usados** (migrations + `src/integrations/supabase/types.ts`, leitura estática)
- `evidence_items`: `user_id`, `school_id` NULL, `season_id` NULL, `scope_type`, `scope_id`, `title`, `notes`, `status` texto **sem CHECK**, `submitted_at`, `updated_at`.
- `evidence_reviews`: `evidence_id`, `reviewer_id`, `decision`, `notes`, `rubric_snapshot`, `decided_at`.
- `class_teams` (`class_id` e `school_id` em texto, únicos em par).
- `class_team_members` (`role` com CHECK member/leader/ambassador/connector).
- `profiles` (`school_id`/`class_id` em texto).
- `user_roles` (`UNIQUE(user_id, role)`).
- Enum `app_role` com 8 valores.
- `has_role`, `is_admin` (= `admin_rede`) e `get_user_school_id` (todas SECURITY DEFINER).
- `seasons` global com `is_active`.
- `school_nodes.school_id`.

**Classificação das regras**

| Regra | Classe | Onde |
|---|---|---|
| Troca de escola/turma bloqueada depois do primeiro vínculo (exceto admin/servidor) | Proposta sobre contrato confirmado | A1 (trigger) |
| `anon` sem EXECUTE em `sync_user_team_membership` | Proposta sobre contrato confirmado | A2 |
| Sem INSERT/UPDATE/DELETE direto em linhas `season_delivery` | Proposta sobre contrato confirmado (RESTRICTIVE) | A3 |
| Sem INSERT direto em revisões de `season_delivery` | Proposta sobre contrato confirmado | A4 |
| Colunas `class_team_id`, `required`, `depends_on` e a forma obrigatória da linha | **Proposta** (`NOT VALID` até inspeção) | B1–B2 |
| Mesmo ID por (estudante, temporada, etapa:marco) | **Proposta** (índice único parcial) | B2 |
| Tabela de dependências por escola; gestão resolve só na própria escola | **Proposta**; a regra pedagógica não está ratificada | B3, B8 |
| Catálogo de rubrica por etapa (versão) | **Proposta**; o conteúdo da rubrica é proposta | B4 |
| Leitura: dono ou mentor atribuído da mesma escola; gestão e admin sem conteúdo | **Proposta** | B5 |
| Ações do estudante, revisão do professor e contagens da gestão por funções DEFINER com `search_path=''`, `FOR UPDATE`, estado esperado e erros uniformes | **Proposta** | B6, B7, B9 |
| Atribuição docente (professor ↔ turma) | **PENDENTE C3**: a função retorna `false` (falha fechado) | B5/B7 |
| Primeiro vínculo de escola autodeclarado | **PENDENTE C1** (decisão institucional) | — |
| Provisionamento das linhas `available` e roster de "obrigatória" | **PENDENTE C4** | — |
| Limiar de grupo das contagens e agregado da rede | **PENDENTE C5** (DM05/DM08) | — |
| Etapa aberta no servidor (calendário por escola) | **PENDENTE C6** | — |

**Comportamentos de falha segura escritos**
- Ação repetida dá `invalid_transition` ou `already_resolved`.
- Concorrência é tratada com `FOR UPDATE` mais estado esperado: a ação atrasada recebe `stale_state`.
- Transição fora da regra dá `invalid_transition`.
- Item inexistente e item alheio recebem a mesma resposta: `not_found_or_out_of_scope`.
- Sem vínculo de escola: `not_found_or_out_of_scope` ou `no_school_link`.
- Rubrica sem configuração: `rubric_not_configured`.
- Temporada inativa: `season_inactive`.

**Achados novos registrados na leitura**
- A edição de vínculo pelo gestor em `AdminUsers` não tem policy de UPDATE e hoje não grava (caso V6). É pré-existente e foi mantida.
- As revisões de outros `scope_type` continuam amplas (C8, fora da fatia).

**Pendente até o desbloqueio** (nada disso está verificado)
- Eficácia das policies e funções.
- Ownership e `FORCE RLS` (P1).
- Grants efetivos (P2).
- Linhas `season_delivery` existentes (P3).
- Comportamento real das RESTRICTIVE somadas às permissivas existentes.
- Concorrência real.
- Regressões em outros `scope_type`.
- Todos os ALLOW de professor, que dependem de C3.

**Condição para homologação**
1. Revisão humana da proposta com `supabase-rls-security-definer-auditor`.
2. Decisões C1, C3 e C4 (no mínimo uma variante de teste aprovada para C3).
3. Ambiente isolado liberado pelo procedimento: memória, egress, baseline Yale.
4. Execução dos 63 casos por API direta e pgTAP, com relatório allow/deny.
5. Só então: migration canônica (forward-only) e adaptador Supabase.

## Memo de decisão C0/C1/C3/C4 (21/11/2026)

[MEMO_DECISAO_VINCULOS_E_ENTREGAS.md](MEMO_DECISAO_VINCULOS_E_ENTREGAS.md): opções, recomendação, alternativa mais próxima e perguntas para a instituição.

- **C0 (novo, crítico, não confirmado em produção):** `handle_new_user()` (20260320160028) concede o papel enviado no cadastro, e a tela oferece "Administrador" (`admin_rede`). Nenhuma migration posterior restringe isso. **Verificar produção antes de qualquer outra decisão.** Recomendação: cadastro aberto sempre `estudante` sem escola; demais papéis só por convite ou importação.
- **Recomendações:**
  - C1: convite ou importação para todos; o autodeclarado fica pendente, sem escopo;
  - C3: tabela própria de atribuição docente, mantida pela gestão;
  - C4: a gestão abre a etapa por turma e provisiona sem duplicar.
- **Correção:** o guard A1 da proposta bloquearia `redeem_invite_token`. Agora bloqueia só escrita direta da API (`current_user='authenticated'`). Caso V8 acrescentado (63 casos).
- **Condição para homologação, atualizada:** decisão e verificação de **C0** → decisões C1/C3/C4 → revisão da proposta → ambiente isolado → casos.

## Pendências por onda

- **Onda 1 (restante):** modelo de tarefa (perfil e escopo, etapa, prazo, obrigatoriedade, dependência, materiais, critério, estado de revisão com o fluxo de 02 §2), persistência do calendário por escola (depende de T4 e de migration) e histórico de replanejamento.
- **Onda 2:** a demonstração está validada (ver "Fechamento"). Pendentes: leitor de tela real e dispositivo físico. A integração ao Dashboard real depende dos gates T5 e T4a–d e do aceite em banco isolado (BLOCKED). O Incremento 3 (porta e adaptador em memória) está feito. Próximo passo sem banco: Incremento 4 (pacote de revisão do gate).
- **Ondas 3–5:** dependem de T4, do vínculo família/parceiro/funcionário, da tabela de preferências de notificação (AUSENTE) e de homologação desbloqueada. Metas de piloto (≥90% de identificação da próxima ação e −30% no tempo mediano) são **PROPOSTAS** e só valem depois da linha de base medida.

## Estado por perfil, kit e piloto (21/11/2026)

- **Perfis (após incremento 2):** os 8 deixaram de ver temporada fictícia e veem o mesmo capítulo e tempo decorrido no banner e no herói. Sem temporada, cada um recebe orientação adequada ao papel. Nenhum dos 8 tem ainda página inicial orientada à etapa no Dashboard real. Estudante, professor e gestor têm "Sua semana" **somente na demonstração** `/demo/sua-semana` (dev). Estudante, professor e gestor estão elegíveis para a fatia 2 com dados sintéticos. Família, parceiro e funcionário estão bloqueados por vínculo e política.
- **Kit de ativação:** os conteúdos existem como documentos propostos (manuais 04–11, modelos F01–F08). Nenhum está vinculado a uma ação ou versão no app.
- **Piloto:** não iniciado. Nenhum fluxo está pronto para clientes.

## Onda 2 — acessibilidade pendente: movimento reduzido e zoom 200% (23/11/2026)

Verificado na demonstração `/demo/sua-semana` (preview `felic-demo-sua-semana`, dados sintéticos, Supabase em loopback inexistente), nos três perfis.

| Critério | Resultado | Como |
|---|---|---|
| Reflow com zoom de navegador 200% (viewport 640 px) | **PASS**: sem rolagem horizontal; nenhum texto cortado | medição de `scrollWidth` e de elementos fora da tela |
| Texto 200% (fonte raiz dobrada, 1280 px) | **FAIL → corrigido**: 6 tamanhos em `px` em `SeasonBanner` e `SeasonChapterHero` não cresciam (ex.: "Mede o calendário…", "Progresso das entregas…"). Trocados por `rem` equivalentes (`0.625rem`, `0.6875rem`); mesmo tamanho no padrão. Depois: todo texto escala, sem rolagem horizontal nem corte | medição de `font-size` computado |
| Movimento reduzido | **PASS por código, não emulado**: regra global `prefers-reduced-motion` em `index.css` zera animações/transições CSS; as animações JS (framer-motion) dos dois componentes estão sob `MotionConfig reducedMotion="user"`; o spinner tem `motion-reduce:animate-none`. A ferramenta não emula a preferência do sistema; confirmar com a preferência ligada no SO (HA2) | leitura de código + `document.getAnimations()` (2 animações de entrada, 1 iteração, nenhuma em laço) |

Suíte 710/710 PASS e typecheck PASS após a troca. **Ainda pendentes (humanos, HA2):** leitor de tela real, dispositivo físico e movimento reduzido com a preferência do sistema ligada. Fora do escopo da demo: `SeasonNarrativeEngine` e `SeasonReadinessCard` ainda usam `px`.

## Incremento 5 — "Sua semana": ajuda sob demanda, avisos, pausa e retomada (24/11/2026)

Decisão ToT, matriz dos 8 perfis em S02, percurso S01→S02, mapa de integrações, evidências e pacote de revisão: [SUA_SEMANA_ESPECIFICACAO.md](SUA_SEMANA_ESPECIFICACAO.md). Demo apenas (dados sintéticos, rota de desenvolvimento). 726/726 PASS, typecheck PASS, lint limpo. Correções de acessibilidade achadas no navegador: ação principal subiu para a primeira tela no celular; botões longos e banner compacto quebram linha com texto 200%.
