# "Sua semana" por perfil: decisão, especificação e pacote de revisão

Iniciado em 24/11/2026. Worktree `feat/game-felicidade-onda1-acesso`. Escopo desta sessão: **especificação local e evolução da demo com dados sintéticos** (rota `/demo/sua-semana`, só em desenvolvimento). Nada lê ou grava banco; o Dashboard real não muda.

Rótulos: **[F]** fato observado no código ou documento; **[P]** proposta (não ratificada); **[D]** depende de decisão institucional (DM01–DM08, C1–C6); **[H]** depende de homologação em banco isolado (H2, BLOCKED).

Fontes: `execucao-2026-09-18/02_Caderno_da_Temporada.md` (§1 calendário, §2 padrão de entrega, §3 roteiro, S01, S02, §5 rubricas), `13_Contrato_da_Temporada.json` (`status: proposta_nao_implantada`; `stages[S02].actions`), `03_Matriz_de_Acessos_e_Homologacao.md` (§2, §4), `01_Plano_por_Ondas.md` (DM01–DM08) e [DASHBOARD_TEMPORADA_ONDAS.md](DASHBOARD_TEMPORADA_ONDAS.md).

## 1. Ponto de partida confirmado

| Item | Situação | Classe |
|---|---|---|
| Resolvedor de etapa único (banner, herói e Sua semana leem a mesma etapa) | `season-calendar.ts` + `season-state.ts`; relógio e fuso injetáveis; suporta `paused` | [F] demonstrado e testado |
| Banner e herói da temporada | Presentes no `/dashboard` real; mostram tempo decorrido, não conclusão | [F] integrado |
| Missões (`Missions.tsx`) | Catálogo estático com rotação por dia do ano; conclusão em `localStorage`; **sem vínculo com a etapa** (T8) | [F] |
| Guia da Temporada (`SeasonGuideJourney`) | Conteúdo por perfil e etapa servido pela função `season-guide`; não sabe a etapa vigente da escola (T9) | [F] integrado; acesso por senha não confirmado |
| Demo `/demo/sua-semana` S01→S02 | Estudante, professor e gestor com ações próprias, fluxo de entrega 02 §2, rubrica, dependência, pendências anteriores, virada de etapa em BRT | [F] **demonstrado** (dados sintéticos) |
| "Sua semana" no `/dashboard` real | Não existe | [H] bloqueado por T4/T5 e modelo persistente |
| Família, parceiro, funcionário, líder, admin | Sem vínculo/policy para tarefas da temporada (03 §2) | [D] DM08, C1, C3 + [H] |

## 2. Decisão ToT

**Pesos** (somam 100; total = Σ nota × peso ÷ 10): clareza da próxima ação **25** (é a pergunta central da missão); valor pedagógico **20** (ciclo recuperar→aplicar→produzir→devolutiva); fidelidade ao framework **15** (Caderno/contrato); acessibilidade **15** (WCAG 2.2 AA é meta); esforço **10** (nota alta = menor esforço); risco de integração **15** (nota alta = menor risco). Segurança e isolamento são **condição de entrada** para dados reais, não peso: nenhum caminho usa dados reais antes de H2.

| Caminho | Clareza | Pedag. | Fidel. | A11y | Esforço | Risco | **Total** |
|---|---|---|---|---|---|---|---|
| A. Ajustar o banner para apontar etapa e guia | 4 | 2 | 5 | 7 | 9 | 9 | **54,5** |
| **B. "Sua semana" como seção comum + conteúdo por perfil** | 9 | 8 | 8 | 8 | 6 | 7 | **79** |
| C. Ampliar só a demo isolada | 8 | 8 | 8 | 8 | 7 | 10* | **82*** |
| D. Começar por calendário, vínculos e persistência | 3 | 3 | 7 | 5 | 2 | 3 | **38** |
| E. Guia da Temporada como superfície principal | 5 | 7 | 8 | 6 | 7 | 6 | **63,5** |
| F. Motor genérico de jornadas / ferramenta externa | 4 | 4 | 4 | 4 | 1 | 2 | **34** |

\* C pontua alto em risco **porque não integra**: sozinha não entrega valor a ninguém fora da demo.

**Escolha:** **B executado por meio de C** — a seção comum (`SuaSemana.tsx`, `your-week.ts`) é o mesmo componente que irá ao Dashboard; nesta fase ela evolui dentro da demo, com o Guia (E) como destino de material longo. Confirma a hipótese inicial.

**Evidências observáveis:**
- A seção já responde etapa, ação, prazo, apoio e critério nos três perfis (roteiro da Onda 2).
- O banner (A) não tem espaço para estado da entrega nem ajuda; mostra tempo decorrido (T11), o que confunde "posição no calendário" com "conclusão".
- D está bloqueado por H2 (sem staging; `ACOES_HUMANAS_PENDENTES.md` HA10).
- O Guia (E) é bom para material longo, mas exige navegar para outra página antes de saber "o que fazer agora".

**Segunda melhor:** E (Guia como superfície principal). **Mudaria a recomendação se** a pesquisa com pessoas mostrar que, com a seção, a taxa de acerto da primeira ação fica abaixo da obtida abrindo o Guia — ou se a instituição decidir não ter tarefas no app até a homologação (aí o Guia vira o único canal).

## 3. Desenho da seção (celular primeiro)

Ordem vertical no celular (uma coluna), que vira grade de 2 colunas a partir de `sm`:

1. **Cabeçalho:** "Sua semana" · etapa (ex.: `S02 · E02`) · perfil · semana pedagógica e datas · objetivo em uma frase.
2. **Faixa de etapas:** anterior · **atual** · próxima, com datas; botão "Ver cronograma completo" abre a lista P0–R0 no próprio cartão.
3. **Avisos da semana** (só quando há): pausa, ajuste solicitado, impedimento/dependência, prazo passado. Cada aviso diz *o que mudou* e *qual ação está disponível*.
4. **Ação principal:** verbo + objetivo, prazo, quem apoia, tempo estimado e botão para o destino exato.
5. **Ajuda sob demanda:** "Como fazer" (expande no cartão), "Ver um exemplo" (diálogo focado), "Como a entrega será avaliada" (expande no cartão). Material longo: link para o Guia.
6. **Missões desta etapa:** lista com rótulo próprio (pedagógica da etapa · recorrente · opcional).
7. **Execução da etapa** (aceitas / obrigatórias) separada da **posição no calendário**.
8. **Pendências de etapas anteriores**, sempre visíveis enquanto existirem.

**Narrativa [P]/[D] DM01:** semana pedagógica (S01–S10), etapa (P0, S01–S10, R0) e capítulo (0–12) aparecem como três rótulos distintos. O herói de capítulo continua dando o sentido narrativo; a seção nunca usa o capítulo como prazo.

**Diálogo de exemplo:** título acessível, propósito, exemplo resolvido, critério de qualidade e botão "Voltar à atividade". Abre só por clique; foco inicial no título; Tab circula dentro; Esc fecha; o foco volta ao botão de origem. Objetivo, prazo e ação principal continuam visíveis na seção atrás do diálogo.

## 4. Os oito perfis em S02 ("Escolher uma prioridade", marco E02)

Ação de cada perfil: `13_Contrato_da_Temporada.json` → `stages[S02].actions` e Caderno S02 [F]. Textos de interface [P].

| Perfil | Texto da ação principal | Botão | Pode ver | Critério de conclusão | Ajuda contextual | Sem vínculo / sem informação | Precisa antes de dados reais |
|---|---|---|---|---|---|---|---|
| **Estudante** (protótipo) | "Leia a devolutiva da turma e explique por que a prioridade faz sentido, sem citar colegas." | Abrir atividade E02 | Própria entrega; devolutiva **agregada**; exemplo; rubrica | E02 aceita pelo professor (rubrica ≥ 2 em dado, ação, cuidado) [P] | Retomada S01 (observação × julgamento); exemplo resolvido; critério | "Seu vínculo com a turma ainda não foi confirmado. Fale com o professor." Sem devolutiva: "Aguardando: devolutiva…" + o que fazer enquanto isso | T4/T5, C1 (vínculo), H2 |
| **Professor mentor** (protótipo) | "Leia a devolutiva com a turma; distinga dado, interpretação e decisão; revise as E02 enviadas." | Abrir fila de revisão | Entregas das **turmas atribuídas**; agregados educacionais | Fila sem pendências da etapa; cada retorno diz o que manter e o que ajustar | Como conduzir a leitura (3 passos); exemplo de retorno; rubrica | Sem turma atribuída: "Nenhuma turma atribuída a você. A gestão faz a atribuição." | **C3** (atribuição docente), T4, H2 |
| **Gestor escolar** (protótipo) | "Autorize a devolutiva agregada e pactue as prioridades da escola na comissão." | Abrir acompanhamento da etapa | Contagens por estado **sem conteúdo**; impedimentos; dependências | Decisão e barreiras registradas (F05); grupo insuficiente sem escore | Pauta da comissão; exemplo de decisão registrada | Sem escola: "Sua conta ainda não está vinculada a uma escola." | T4, D2-B (vínculo gestor), H2 |
| Administrador da rede | "Verifique a qualidade dos agregados e registre as condições para passar de fase, escola por escola." | Ver etapa por escola | Agregados por escola com cobertura e limitações | Condições da passagem registradas por escola | O que é agregado suficiente (DM05) | Sem escolas na rede: estado vazio orientado | DM05, DM08 (menor privilégio), escopo de rede no servidor |
| Admin: **prévia sintética** | Faixa fixa "Prévia sintética — não são dados de pessoas" + seletor de perfil | Ver como [perfil] | Só fixtures sintéticas | — | — | — | Já existe `getDemoActiveRole`; separar visualmente da operação real |
| Líder estudantil | "Organize a escuta da turma e registre a prioridade coletiva." | Abrir registro coletivo | Tarefas da própria turma; retornos coletivos | Prioridade coletiva submetida (não aprova nem pontua) | Roteiro de escuta; exemplo de registro coletivo | Sem turma: igual ao estudante | Separar submissão de validação (03 §2); policy de liderança; C1 |
| Família | "Se quiser, comente uma condição de participação ou convivência que ajude a escola — sem expor intimidade." | Deixar um comentário (opcional) | Materiais familiares e comunicados autorizados; **nada** das respostas do estudante | Participação **opcional**; ausência não afeta o estudante (02 §2) | Linguagem simples: "o que a escola está fazendo nesta semana" | Sem vínculo autorizado: "Seu acesso ainda não foi autorizado pela escola." | **DM08**, tabela de vínculo familiar (inexistente), LGPD de menores |
| Parceiro do território | "Ajuste sua oferta à prioridade que a escola definiu." | Ver compromisso com a escola | Escopo acordado (F06), agenda e retorno agregado | Oferta registrada como compatível com a prioridade | Modelo F06 | Sem compromisso: "Nenhum compromisso ativo com esta escola." | Jornada de parceiro (ausente), escopo por compromisso |
| Funcionário | "Sugira uma melhoria de rotina ou ambiente ligada ao seu trabalho." | Sugerir uma melhoria | Própria participação; devolutivas agregadas autorizadas | Sugestão registrada no canal adequado | Onde a sugestão vai e quem responde | Sem vínculo: estado orientado | AC02 (jornada ocupacional separada), governança ocupacional |

**Critérios de aceite dos cinco não prototipados** (observáveis quando houver dados): a ação principal usa o verbo do contrato; nenhum campo mostra dado individual de outra pessoa; o estado sem vínculo diz quem resolve; a participação opcional (família) nunca aparece como pendência; o admin nunca confunde prévia sintética com dados reais (faixa fixa e cor distinta).

## 5. Percurso de aprendizagem S01→S02

| Momento | O que a interface faz | Princípio | Fonte | O que o protótipo permite avaliar |
|---|---|---|---|---|
| S01 | Pacto + praticar **observação × julgamento** (entrega E01) | Prática com exemplo | Caderno S01 (aprendizagem pretendida) | Se a pessoa encontra a atividade e envia |
| S02, antes de escrever | **Retomada (1 min):** "Sem olhar o material, qual a diferença entre observação e julgamento?" → "Comparar com a resposta" | Prática de recuperação espaçada (retrieval practice; Roediger & Karpicke, 2006) | Caderno S01→S02 (encadeamento das aprendizagens) | Se a pessoa tenta lembrar antes de ver (clique em comparar após escrever) |
| S02 | "Ver um exemplo": prioridade bem justificada, com o porquê de cada parte | Exemplo resolvido (worked example; Sweller, 1985/2006) | Caderno S02 (entrega) | Se o exemplo é aberto e se a entrega segue a estrutura |
| S02 | Escrever a justificativa aplicando a distinção, sem identificar colegas | Transferência para situação nova | Caderno §5 R1 (compreender, aplicar, transferir) | Qualidade pela rubrica (não por cliques) |
| S02, professor | Rubrica por critério + retorno "o que manter / o que ajustar" | Feedback orientado à tarefa (Hattie & Timperley, 2007) | Caderno §5, F04 | Se o retorno cita o critério e gera reenvio |

**Resultados distintos:** *retenção* (a retomada acerta a distinção sem consulta), *transferência* (a E02 aplica a distinção a um dado novo, medido pela rubrica) e *usabilidade* (tempo até achar a ação, acertos, hesitações). A demo **não** mede retenção nem transferência reais; só permite observar o percurso. Nenhuma retomada é pontuada ou salva.

## 6. Mapa de integrações

Cadeia: **temporada e calendário da escola → etapa → objetivo → perfil → tarefa/missão → material → entrega → critério de aceite.**

| Integração | Fonte de verdade proposta | Destino da ação | Permissão necessária | Estado atual | Revisão editorial |
|---|---|---|---|---|---|
| Calendário/etapa | `seasons` + calendário **por escola** (fuso, feriados, pausa) | Faixa de etapas | Gestão define datas | [F] resolvedor pronto; calendário por escola **AUSENTE** (T3) [H] | Coordenação pedagógica (DM01) |
| Conteúdo semanal (objetivo, ação por perfil, ajuda, exemplo) | **Catálogo versionado** `season-content/<versão>/<etapa>.json` derivado do contrato 13 | Seção, Guia e manuais | Leitura por perfil | [F] fixtures da demo; [P] catálogo | Produto + pedagogia; uma correção → todas as superfícies leem a mesma versão |
| Guia da Temporada | Mesmo catálogo (hoje `role-guides.json`) | Link "material completo" | Acesso ao guia | [F] integrado, sem etapa vigente | Mesma equipe editorial |
| Missões | Catálogo com `stageId`, `kind` (pedagógica/recorrente/opcional) | "Missões desta etapa" → `/missoes?etapa=S02` | Estudante/líder | [F] catálogo sem etapa (T8); [P] campo `stageId` | Pedagogia |
| Loop semanal | Rotina comum (§1) do catálogo | `/loop-semanal` com a etapa | Turma | [F] local e genérico (T7) | Pedagogia |
| Entregas e revisão | `evidence_items`/`evidence_reviews` `scope_type=season_delivery` | Atividade, fila, acompanhamento | Dono, professor atribuído, gestão (contagens) | [F] porta + adaptador em memória; [H] proposta T4/T5 (63 casos) | — |
| Avisos (prazo alterado, revisão, impedimento) | Histórico da entrega + histórico de prazo | Seção e, depois, sino | Mesmo escopo da entrega | [F] parcial (dependência); histórico de prazo **AUSENTE** | — |
| Notificações | `notifications` + tabela de preferências (**AUSENTE**) | Sino | Próprio usuário | [F] genérico (T10) | — |

**Corrigir uma vez:** a seção, o Guia e os manuais leem o mesmo identificador `(versão, etapa, perfil)`. Uma correção publica nova versão; as superfícies mostram a versão vigente e registram qual leram. Decisões pendentes que mudam comportamento: DM01 (capítulos ↔ etapas), DM04 (tempo), DM05 (limiar de agregados), DM08 (família/admin).

## 7. Evolução da demo nesta sessão (Incremento 5)

Tudo com dados sintéticos, na rota de desenvolvimento. Nenhuma alteração no `/dashboard` real.

| Arquivo | Mudança |
|---|---|
| `src/lib/demo/sua-semana/fixtures.ts` | Tipos `TaskHelp`, `WorkedExample`, `StageMission` (pedagógica/recorrente/opcional), `Retrieval`; conteúdo de ajuda e missões para as 6 tarefas (S01/S02 × 3 perfis); retomada S01 na E02 do estudante; momento "pausa da escola" |
| `src/lib/demo/sua-semana/your-week.ts` | `paused`, `pedagogicalWeek`, `chapters` (três rótulos distintos), `strip` (anterior/atual/próxima + cronograma), `alerts` via `deriveAlerts()` pura (pausa, ajuste, espera, impedimento, fila, prazo) |
| `src/components/sua-semana/SuaSemana.tsx` | Ordem celular-primeiro: cabeçalho → avisos → **ação principal** (próxima ação, prazo, tempo, botão) → ajuda → faixa de etapas → apoio/critério/execução → missões → pendências. Diálogo de exemplo (Radix: foco no título, Tab preso, Esc, foco volta). Disclosures com `aria-expanded`/`aria-controls`. Retomada não pontuada. Botões de rótulo longo quebram linha |
| `src/pages/DemoSuaSemana.tsx` | Calendário com `paused` quando o momento é de pausa |
| `src/components/season/SeasonBanner.tsx` | Banner compacto: linha do nome quebra (`min-w-0`, `flex-wrap`) — transbordava com texto 200% em 360 px |
| Testes | `sua-semana-incremento5.test.ts` (10) e 6 novos em `DemoSuaSemana.test.tsx` |

## 8. Evidências e validação

**Automatizado:** suíte completa **64 arquivos / 726 testes PASS** (16 novos); `bun run typecheck` PASS; ESLint sem erros nos arquivos tocados.

| Caso | Como foi verificado | Resultado |
|---|---|---|
| Virada da etapa no fuso correto (dom 23:59 → seg 00:05 BRT) | Teste existente nos três perfis | PASS |
| Pendência da etapa anterior visível em S02 | Teste + navegador | PASS |
| Pausa: prazo suspenso, aviso, pendências mantidas | Teste unitário e de tela | PASS |
| Ausência de temporada / fora do período | Teste existente | PASS |
| Erro recuperável ("Tentar novamente") | Teste existente | PASS |
| Cada ação abre seu destino (CTA, aviso → atividade com foco no título) | Teste de tela | PASS |
| Diálogo de exemplo: foco no título, Tab preso, Esc fecha, foco volta ao botão | Teste (jsdom) + **navegador com teclado real** (Enter, Tab ×3, Esc) | PASS. Com o painel oculto, a animação de saída atrasa a volta do foco; o estado fecha no primeiro Esc |
| "Como fazer" / "Como será avaliada" expandem no cartão | Teste | PASS |
| "Missões desta etapa" com rótulos próprios | Teste + navegador | PASS |
| Retomada antes da resposta de referência | Teste + navegador | PASS |
| Celular 320, 360, 375 e 400 px | Navegador: `scrollWidth` = largura | PASS; ação principal na primeira tela no celular (antes ficava abaixo de 6 campos — **corrigido**) |
| Texto 200% (fonte raiz dobrada) em 360 px, com tudo expandido | Navegador | **FAIL → corrigido** (botões `whitespace-nowrap` e banner compacto). Depois: 0 elementos fora da tela |
| Contraste dos textos novos | Navegador, composição dos fundos translúcidos | mínimo **5,04:1** (claro) e **5,55:1** (escuro) |
| Movimento reduzido | Código: regra global + `MotionConfig` no banner/herói; diálogo usa animação CSS coberta pela regra global | PASS por código; **não emulado** |
| Console | Navegador | sem erros |

**Exige pessoa ou dispositivo real (HA2):** leitor de tela (NVDA/VoiceOver/TalkBack), celular físico, preferência "reduzir movimento" do sistema ligada, zoom nativo do navegador (aqui simulado por largura e por fonte raiz).

## 9. Pacote para revisão independente

**Como abrir:** preview `felic-demo-sua-semana` → `http://localhost:8081/demo/sua-semana`. Momentos: S01 qua 11/03; dom 15/03 23:59; S02 seg 16/03 00:05; S02 qua 18/03; S02 qui 19/03 (pausa).

| Perspectiva | O que revisar | Critério de aceite observável |
|---|---|---|
| Pedagogia | Retomada S01 → exemplo resolvido → E02 → devolutiva com rubrica; textos de "Como fazer" e "Como será avaliada" | A sequência recuperar→aplicar→produzir→devolutiva aparece nessa ordem para o estudante; nenhuma retomada é pontuada |
| UX e acessibilidade | Ordem celular-primeiro; diálogo; disclosures; avisos | Ação principal visível sem rolar no celular; diálogo operável só com teclado; nada transborda com texto 200% |
| Narrativa | Semana pedagógica × etapa × capítulo | Três rótulos distintos; capítulo nunca usado como prazo (DM01 pendente) |
| Engenharia | `deriveAlerts` pura; `your-week` sem efeitos; rota só em DEV; nenhuma chamada ao Supabase | Testes passam; build de produção sem a rota (verificado na Onda 2; refazer antes de integrar) |
| Governança | Professor vê só a turma atribuída (C3 pendente); gestão vê contagens sem conteúdo; família/parceiro/funcionário não ligados | Nenhum dado individual de outra pessoa aparece para estudante, gestão ou admin |

**Avaliação com pessoas** (roteiro proposto; metas sem linha de base): pedir a 5–8 pessoas por perfil que (1) digam a etapa atual, (2) encontrem a primeira ação, (3) expliquem o que conta como boa entrega. Registrar tempo até a ação, acerto de cada pergunta e pontos de hesitação. Metas de 01 (≥ 90% de identificação da próxima ação; −30% no tempo mediano) são **propostas** e só valem depois da linha de base com o Dashboard atual.

## 10. Dependências da próxima fase

1. **Staging/H2** (HA10): sem banco isolado, nada de dados reais.
2. **T4/T5** aprovados e provados (63 casos) → adaptador Supabase do `SeasonDeliveryRepository`.
3. **C1** (vínculo de escola), **C3** (atribuição docente), **C4** (provisionamento das entregas), **C6** (calendário por escola).
4. **Catálogo versionado de conteúdo semanal** (seção 6) e campo de etapa nas missões.
5. **DM01, DM05, DM08** antes de capítulos, agregados e família.
6. Então: integrar `SuaSemana` ao `/dashboard` para estudante, professor e gestor, atrás de uma flag, e repetir a verificação desta seção.

## 11. Situação do super prompt (revisão de 24/11/2026)

Legenda: **C** concluído · **VH** pendente de validação humana · **DI** depende de decisão institucional · **BH** bloqueado por homologação/banco · **L** local, feito nesta rodada.

| # | Item do super prompt | Situação |
|---|---|---|
| 1 | Leitura seletiva e ponto de partida (demonstrado × integrado × dependente) | C (§1) |
| 1b | Comparar Caderno × contrato JSON × matriz de acessos, citando seção | **L** (§12) |
| 2 | Decisão ToT com matriz, pesos, 2ª opção e condição de mudança | C (§2) |
| 3a | Semana pedagógica, etapa, datas; faixa anterior/atual/próxima; cronograma sob demanda | C |
| 3b | Uma ação principal com verbo, objetivo, prazo, tempo e botão para o destino | C |
| 3c | Separar posição no calendário de estado da entrega no cartão principal | **L** (estado da própria entrega no cartão) |
| 3d | Missões vinculadas à etapa com rótulos; botão "Missões desta etapa" | C na demo; abrir `/missoes` filtrado = **BH** (catálogo sem etapa) |
| 3e | Narrativa: semana × etapa × capítulo; preparação, pausas e fechamento | C para S01/S02 e pausa; P0, S10 (cap. 10–11) e R0 = **DI** (DM01) |
| 3f | Avisos: revisão solicitada, impedimento, prazo passado | C |
| 3g | Aviso de **mudança de prazo** com motivo | **L** (simulação "Prazo remarcado") |
| 3h | Ajuda: expansão, diálogo, **página do guia para material longo** | expansão e diálogo C; link ao Guia **L** |
| 4a | Protótipo estudante, professor, gestor | C |
| 4b | Especificação dos outros 5 perfis com critérios | C (§4); ligar a dados = **DI** (DM08, C1, C3) + **BH** |
| 5 | Ciclo recuperar → aplicar → produzir → devolutiva | C; devolutiva no formato F04 (manter/ajustar/próximo passo) **L** |
| 6a | Mapa de integrações e "corrigir uma vez" | C (§6) |
| 6b | Fonte versionada do conteúdo semanal | esboço de formato **L** (§13); implantação **DI** (revisão editorial) |
| 7a | Validação: fuso, pendência, pausa, sem temporada, erro, destinos, teclado, texto 200%, tela estreita | C (§8) |
| 7b | Movimento reduzido com a preferência do sistema, leitor de tela, celular físico | **VH** (HA2) |
| 7c | Avaliação com pessoas (tempo, acertos, hesitação) | **VH**; metas sem linha de base |
| 7d | Telas para o pacote de revisão | capturas no navegador da sessão; arquivos de imagem **VH** (gerar no dispositivo de quem revisa) |
| — | Integrar ao `/dashboard` real com dados reais | **BH** (H2, T4/T5) + **DI** (C1, C3, C4, C6) |

## 12. Caderno × contrato JSON × matriz de acessos (o que afeta a experiência)

Fontes: `02_Caderno_da_Temporada.md` (C), `13_Contrato_da_Temporada.json` (J, `status: proposta_nao_implantada`, `weeks` P0–R0, 8 `roles`), `03_Matriz_de_Acessos_e_Homologacao.md` (M).

| Tema | C | J | M | Efeito na seção / decisão adotada na demo |
|---|---|---|---|---|
| Ação por perfil em S02 | §3, quadro S02 | `weeks[S02].actions` | — | **Iguais** (texto conferido). A seção usa o verbo do contrato |
| Objetivo e critério de aceite | S02 "Aprendizagem pretendida" / "Critério de aceitação" | `objective` / `acceptance` | — | Iguais. A demo abrevia o critério para o estudante e cita a fonte no ícone de informação |
| Fluxo da entrega | §2: disponível, em andamento, enviada, em revisão, ajuste solicitado, validada, encerrada; dispensa justificada; pendência de sincronização separada | **ausente** | — | **Divergência de detalhe:** a demo divide "em andamento" em *em leitura* e *rascunho*, usa *aceita* por *validada* e **não tem** *encerrada*, *dispensa justificada* nem *pendência de sincronização*. Registrar no catálogo antes de integrar |
| Rubrica | §5 R1 níveis 0–3 sem limiar; "aceite ≥ 2" aparece em R2 (pacote) | ausente | — | A demo usa **≥ 2 em todos os critérios** em R1 por analogia a R2 → **proposta**, não regra do Caderno |
| Capítulos ↔ etapas | §1: P0 = cap. 0; S01–S09 = 1–9; S10 = 10 e 11; R0 = 12 | ausente (`pedagogical_weeks: 10`) | — | Segue C como proposta DM01 (`STAGE_CHAPTERS`) |
| Prazos | §1: escola define datas, fuso, feriados; entrega no fim do último dia letivo; mudanças preservam motivo e histórico | ausente | — | Demo: 17h BRT do último dia letivo [P]; prazo remarcado com motivo (§11, 3g); histórico persistente **AUSENTE** |
| Recuperação | §2: sem perda humilhante de pontos; sem revelar motivo pessoal | ausente | — | Avisos de ajuste e atraso dizem "sem penalidade"; nenhum campo pede motivo |
| Leitura do professor | — | — | §4: só turmas atribuídas | Demo mostra a turma sintética inteira; atribuição real = **C3** |
| Gestão | §3 "viabilidade" | `GESTOR_ESCOLAR` | §4: agregados elegíveis | Contagens por estado, sem conteúdo |
| Família | S02: comentar condição, sem intimidade; §2: ausência da família não reduz acesso do estudante | `FAMILIA` | §2: menu mostra diagnósticos e IA; §4 alvo: sem acesso automático a respostas | **Divergência código × alvo** (M §2 vs §4). Não ligar antes de **DM08** |
| Líder | S02: organizar escuta | `LIDER_ESTUDANTIL` | §4: submete, não aprova nem pontua | Especificado (§4); separar submissão de validação antes de ligar |
| Funcionário | S02: melhoria ligada ao trabalho | `FUNCIONARIO` | §3 AC02: sem jornada ocupacional | Não ligar antes da jornada separada |
| Ação da demo × contrato | — | `weeks[S01|S02].actions` | — | Conferido em 24/11: **4 de 6 adaptações fiéis** (professor S01/S02, gestor S01, estudante S02 acrescenta "ler a devolutiva"). **2 divergem:** estudante S01 (demo: escrever sobre o pacto; J: conhecer direitos e responder só ao elegível) e gestor S02 (demo: autorizar a devolutiva; J: realizar a primeira reunião da comissão). **Corrigidas na demo em 24/11** (os dois textos agora começam pela ação do contrato). |
| Missões, ajuda, materiais | Modelos F01–F08 (§9) | ausentes | — | O contrato não carrega conteúdo de ajuda nem missões → motivo do catálogo da §13 |

## 13. Esboço da fonte versionada do conteúdo semanal (proposta)

Um arquivo por versão e etapa, derivado do contrato (J) e completado pela equipe editorial. O recorte em demonstração está em `src/lib/demo/sua-semana/weekly-catalog.ts` (ver §15).

```json
{
  "catalog_version": "2026.1-rascunho",
  "source_contract": { "file": "13_Contrato_da_Temporada.json", "document_version": "1.0.0" },
  "review": { "editorial_owner": "pedagogia", "status": "rascunho", "approved_by": null, "approved_at": null },
  "stage": "S02",
  "chapters": [2],
  "objective": "<= weeks[S02].objective>",
  "acceptance": "<= weeks[S02].acceptance>",
  "roles": {
    "ESTUDANTE": {
      "action": "<= weeks[S02].actions.ESTUDANTE>",
      "cta": { "label": "Abrir atividade E02", "destination": "atividade:E02" },
      "help": { "how_to": ["..."], "example": { "title": "...", "purpose": "...", "steps": ["..."], "quality": "..." }, "evaluation": ["..."] },
      "retrieval": { "from_stage": "S01", "prompt": "...", "answer": "..." },
      "missions": [{ "id": "m-s02-prioridade", "kind": "pedagogica", "title": "...", "objective": "..." }],
      "guide_ref": "season-guide:ESTUDANTE:S02"
    }
  }
}
```

**Regras propostas:**
- Campos `action`, `objective` e `acceptance` vêm do contrato e não são reescritos no catálogo; mudança neles exige nova versão do contrato.
- Toda superfície (seção, Guia, manuais) registra `catalog_version` lido; correção = nova versão + revisão editorial.
- Um teste de consistência compara o catálogo com o contrato (mesmo texto de ação por perfil e etapa). Os textos de `nextAction` da demo são adaptações que preservam a ação do contrato (§12); um teste estrito de igualdade exigiria separar o texto do contrato do complemento da demo.

## 14. Rodada de 24/11 (continuação): itens locais concluídos e evidências

| Item (§11) | Arquivo | Evidência |
|---|---|---|
| 3c Estado da entrega no cartão principal (estudante) | `SuaSemana.tsx` | Teste: "Disponível" → "Em leitura" após "Comecei a leitura"; navegador: "Sua entrega E02: Disponível" |
| 3g Prazo remarcado com prazo anterior, motivo e ação | `fixtures.ts` (`DEMO_DEADLINE_CHANGE`), `your-week.ts` (`deadlineChange`, aviso `deadline_changed`), `DemoSuaSemana.tsx` (simulação "Prazo remarcado (S02)") | 3 testes unitários (novo prazo e motivo; outra etapa não é afetada; entre o prazo antigo e o novo não conta como atraso) + teste de tela + navegador |
| 3h Material longo no Guia | `SuaSemana.tsx` (link `/guia-da-temporada`) | Teste do `href`; navegador. Fora da demo o Guia exige login |
| 5 Retorno do professor no formato F04 | `SuaSemana.tsx` (texto de ajuda ligado por `aria-describedby` + modelo "Manter / Ajustar / Próximo passo") | Teste do `aria-describedby` |
| 1b Caderno × contrato × matriz | este documento §12 | Leitura com citação; 2 ações da demo alinhadas ao contrato (`fixtures.ts`, estudante S01 e gestor S02) |
| 6b Formato do catálogo versionado | este documento §13 | Esboço; implantação depende de revisão editorial |

**Validações:** suíte completa **64 arquivos / 732 testes PASS** (6 novos nesta rodada); `bun run typecheck` PASS; ESLint limpo nos arquivos da demo. Navegador (preview local, dados sintéticos): sem erros de console; 360 px com texto 100% e 200% e todas as seções expandidas: 0 elementos fora da tela.

**Bloqueios restantes:** os itens **VH** (leitor de tela, celular físico, "reduzir movimento" do sistema, avaliação com pessoas, imagens para o pacote), **DI** (DM01 para P0/S10/R0; DM05; DM08; C1, C3, C4, C6; revisão editorial do catálogo) e **BH** (H2/staging; T4/T5; integração ao `/dashboard`; missões com etapa no catálogo real).

## 15. Catálogo semanal da demonstração (25/11/2026)

A demo consulta `weekly-catalog.ts` pela etapa resolvida e pelo perfil. A versão `2026.1-rascunho` identifica o recorte S01/S02 para estudante, professor mentor e gestor escolar. A ação, o objetivo e o critério de referência vêm do contrato 1.0.0 e ficam separados dos resumos e instruções sintéticas. O catálogo reúne ajuda, retomada, missões e rubrica. A fila do professor e o repositório em memória consultam a mesma rubrica por etapa. Os dados de simulação, o calendário e os estados das entregas ficam nas fixtures.

**Validação da rodada.** 78 testes passaram no recorte do catálogo, demo, calendário, estado da temporada e repositório de entregas. O recorte inclui paridade textual com o contrato e a virada à meia-noite de Brasília nos três perfis. Typecheck e lint direcionado passaram. Em Chrome automatizado, com servidor local e bloqueio de requisições para fora dele, os três perfis passaram pela transição S01 → S02 com cronograma ampliado a 320 px sem rolagem horizontal. O diálogo de exemplo passou com fonte raiz a 200% em 640 px, abertura pelo teclado e retorno de foco após Escape. Leitor de tela e celular físico permanecem em HA2.

**Retomada do Dashboard.** A integração com dados persistentes depende de H2 e da comprovação de T4/T5 nos 63 casos de isolamento, das decisões de vínculo, atribuição, provisionamento e calendário (C1/C3/C4/C6) e da revisão editorial do catálogo. A demo permanece sintética e restrita à rota de desenvolvimento. A validação do Guia com acesso autorizado e a filtragem das missões reais por etapa seguem separadas.

## 16. Cronograma completo por perfil (25/11/2026)

O cronograma expandido usa a mesma fonte do cartão semanal. Para S01 e S02, exibe o título e a ação do perfil escolhido. As demais etapas exibem as datas previstas. A etapa atual é indicada visualmente e por `aria-current="step"`. Quando a entrega é remarcada, o novo prazo aparece abaixo do intervalo original da etapa. A leitura do cronograma mantém o momento da simulação e o estado da entrega.

O teste de tela percorreu os três perfis e confirmou as ações de S01/S02, a exibição apenas das datas de S03 e a separação entre janela da etapa e prazo remarcado. A verificação em Chrome cobriu as 12 etapas, o destaque da etapa atual e a ausência de rolagem horizontal a 320 px nos três perfis, além do cronograma aberto com fonte a 200% em 640 px.

## 17. Cobertura do framework para oito perfis (25/11/2026)

A demo inclui a consulta “Explorar a temporada por perfil”. As 12 etapas, os marcos E00–E11 e as 96 contribuições vêm diretamente do contrato 1.0.0. Seis combinações correspondem a atividades da demo. O seletor de leitura é independente da operação da atividade e preserva o progresso em memória. O recorte mantém a distinção entre conteúdo proposto, execução sintética e liberação institucional.

Os testes comparam as chaves dos oito perfis com o Guia, validam as 96 contribuições e confirmam que consultar o perfil Família preserva a atividade do estudante. Em Chrome, as 12 etapas carregaram para cada um dos oito perfis a 320 px, sem rolagem horizontal. A consulta também passou com texto a 200% e abertura pelo teclado. O [super prompt da macro-onda](SUPER_PROMPT_MACRO_ONDA_FRAMEWORK.md) reúne a decisão ToT e as evidências exigidas para conectar Embaixadoria, Projetos ODS, Vitrine e Certificação.

## 18. Oficina de Embaixadoria S03 → S04 (25/11/2026)

Na rota `/demo/sua-semana`, abra **Oficina de Embaixadoria · S03 e S04**. O líder estudantil registra papéis e formato para um tema sintético já atribuído. O professor mentor aprova o plano E03 e libera a produção E04. O pacote reúne conteúdo, guia de uma página, desafio de 3 a 7 dias, evidência do teste, fontes e versão e alternativa acessível. O mentor pode pedir ajuste no formato F04. O líder retoma o último conteúdo enviado e a nova submissão mantém o identificador original. O histórico conserva as versões e a devolutiva. A conclusão da revisão exige conferência de clareza, fontes, acesso e segurança.

A oficina usa estado em memória na aba. O tema fixo representa uma atribuição simulada. A revisão usa uma confirmação de demonstração e depende de calibrar a rubrica em uso real. O fluxo existente em `/embaixadoria` continua com sua transição própria de submissão para publicação. A próxima fatia precisa reconciliar os contratos de conteúdo, atribuição, submissão e progresso antes de conectar pacote revisado, publicação e aplicação por outra turma.

**Validação da oficina:** 51 testes passaram nas suítes da demo e da oficina. Typecheck e lint direcionado passaram. Chrome percorreu plano S03, aprovação do mentor, pacote E04, pedido de ajuste, retomada dos campos, reenvio como versão 2 e revisão final. Verificados foco após transições, 320 px durante a edição e texto a 200% em 640 px. A demonstração não persiste entre abas ou sessões, não publica o pacote nem prova autorização ou atribuição real.

## 19. Encadeamento da prova de rede ao próximo ciclo

A prova sintética de três origens aceitas libera o Projeto ODS. A origem, a versão do pacote e a evidência aceita seguem para a ficha. S07 registra prioridade, ação, recursos, responsável, indicador e medida inicial. S08 registra a execução. S09 confronta o resultado com a referência inicial, guarda os limites e propõe uma adaptação. S10 registra a avaliação e R0 fecha com ação, responsável e prazo. O teste de tela percorre essa sequência a partir do plano de Embaixadoria e passou na suíte da demo (19 testes).

**Sequência técnica:** primeiro, dar identidade própria ao projeto e à adaptação e ligar cada evidência à origem e à versão. Em seguida, demonstrar a aplicação da adaptação por outra turma e a revisão pelo mentor. Depois, derivar a avaliação de evidências aceitas e de critérios versionados. O recorte atual guarda medições declaradas e propostas de adaptação em memória. Persistência, aplicação pela turma destinatária e certificação exigem verificações próprias. A integração com dados reais segue as condições da seção 15.

### Replicação após S09

A turma 9B da Escola B recebe na demo uma adaptação identificada a partir do pacote de origem e da sua versão. Registra a aplicação e envia ao mentor simulado. Um pedido de ajuste mantém a evidência disponível para edição e reenvio sob o mesmo identificador. O aceite abre S10, e o parecer fica visível junto à evidência durante a avaliação e a continuidade. Essa exigência de sequência vale para a simulação. A avaliação ainda é descritiva, e persistência e autorização real seguem as condições de integração da seção 15.

## 20. Identificadores de missão no catálogo semanal (26/11/2026)

As missões de S01 e S02 agora têm identificadores estáveis no catálogo, incluindo a missão recorrente compartilhada entre etapas. A interface usa esses identificadores como chaves de renderização; títulos e objetivos permanecem inalterados. O teste do catálogo verifica presença, ausência de duplicatas por perfil/etapa e identidade da missão recorrente. Validação local: 18 testes do recorte passaram e `bun run typecheck` passou. Isso prepara referências futuras para conteúdo versionado; não liga as missões ao catálogo persistente nem libera a integração com o Dashboard.
