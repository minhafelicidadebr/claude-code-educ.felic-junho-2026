# Super prompt de continuidade do cronograma de jornadas por perfil

## 1. Missão

Continue a implementação de **Sua semana** no Game da Felicidade. A meta no `/dashboard` é que cada pessoa elegível identifique a etapa vigente, a próxima ação do seu perfil, o prazo, o estado da entrega e onde buscar ajuda. Desenvolva primeiro a fatia **S01 → S02 para estudante, professor mentor e gestor escolar**, seguindo o desenho e as decisões do super prompt anterior.

O checkpoint de 24/11/2026 registra essa fatia em `/demo/sua-semana`, com dados sintéticos, adaptador em memória e 732 testes aprovados naquela rodada. O catálogo semanal versionado é uma proposta. Comece conferindo o estado atual da worktree e preserve as mudanças recebidas.

## 2. Fontes e decisões

1. Siga `AGENTS.md`, `CLAUDE.md` e o trecho mais recente de [HANDOFF_CODEX.md](HANDOFF_CODEX.md). Use Bun e respeite as condições de homologação e as restrições sobre operações Git, banco e deploy.
2. Use [SUA_SEMANA_ESPECIFICACAO.md](SUA_SEMANA_ESPECIFICACAO.md), especialmente §§ 4, 6 e 10–14, como registro do super prompt anterior e das evidências do Incremento 5. Use [DASHBOARD_TEMPORADA_ONDAS.md](DASHBOARD_TEMPORADA_ONDAS.md) para confirmar a arquitetura e os bloqueios. Preserve a camada comum de jornada escolhida na análise ToT. Reabra a decisão apenas se o código ou uma regra ratificada alterar uma premissa.
3. Consulte os contratos `00`, `01`, `02`, `03`, `12` e `13` em `execucao-2026-09-18/`. Use o Caderno e o contrato JSON para conferir a intenção pedagógica e a Matriz de Acessos para conferir elegibilidade. Em caso de divergência, registre fonte, trecho e impacto. Preserve como proposta aquilo que aguarda decisão editorial ou institucional.
4. Antes de editar, apresente um plano curto com os arquivos a reutilizar, o recorte a entregar e o critério de aceite. Inspecione primeiro `season-calendar.ts`, `season-state.ts`, `SuaSemana.tsx`, `your-week.ts`, `fixtures.ts` e `SeasonDeliveryRepository`. Depois do plano, execute a fatia autorizada.

## 3. Próximo incremento com dados sintéticos

- Consolide o conteúdo de S01 e S02 em um catálogo de demonstração tipado e versionado, com referência ao contrato e estado editorial de rascunho. Mantenha a ação, o objetivo e o critério do contrato distinguíveis do texto de apoio da interface. Alimente a demo com esse catálogo e migre os conteúdos equivalentes da fixture para evitar duas fontes. Reaproveite os seletores e o repositório em memória.
- Preserve a ação principal na primeira tela do celular. Mostre etapa, datas, prazo e estado da entrega. Use a faixa anterior, atual e próxima para abrir o cronograma completo no mesmo contexto. Distingua semana pedagógica, etapa, capítulo e tempo decorrido. Trate pausa, intervalo, ausência de temporada ou vínculo e falha de consulta como estados próprios. Mantenha P0, S10 e R0 sujeitos às decisões de calendário. Explicite as datas e horários de simulação como sintéticos.
- Preserve a retomada S01 → S02, a ajuda sob demanda, a remarcação com motivo e o retorno F04 com “Manter”, “Ajustar” e “Próximo passo”. Ofereça ações apenas quando o destino existir para aquele perfil e etapa. Mantenha o Guia como referência de leitura e trate o filtro real de missões por etapa como dependência do catálogo de missões.
- Confira os três percursos em S02. Estudante encontra a própria atividade e o critério de entrega. Professor encontra a revisão da turma atribuída e a orientação de devolutiva. Gestor encontra a ação da comissão e o acompanhamento agregado. Use a matriz dos oito perfis para documentar a expansão. Mantenha os cinco perfis restantes na especificação até que as regras próprias de vínculo e acesso sejam aprovadas.

## 4. Integração com o Dashboard

Confira as evidências de H2, T4/T5, dos 63 casos de isolamento entre duas escolas e das decisões C1, C3, C4 e C6 no handoff. Considere também as decisões metodológicas aplicáveis ao calendário, aos agregados e ao acesso. Enquanto houver pendências, entregue o avanço local na demo e registre a condição exata para retomar a integração.

Com os pré-requisitos comprovados e autorização de execução, integre `SuaSemana` ao `/dashboard` com uma flag desligada por padrão para a primeira fatia. Derive perfil e vínculo do contexto autenticado e exija autorização no servidor para cada leitura ou ação. Use a porta `SeasonDeliveryRepository` para a persistência conforme o desenho aprovado. Confira também URL direta e ausência de vínculo. O seletor de perfil pertence à prévia sintética. Preserve o resguardo de segredos, as restrições ao ambiente remoto e o procedimento de isolamento da worktree.

## 5. Aceite e entrega

- Demonstre S01 → S02 para cada um dos três perfis. Confira a ação e o critério contra o contrato e verifique os casos de pausa, prazo remarcado, pendência anterior, erro, ausência de temporada e virada de etapa no fuso do calendário.
- Confira os destinos e a navegação por teclado, o retorno de foco, a leitura a 200% e o layout em 320 px. Registre leitor de tela, celular físico e preferência de movimento reduzido com a evidência disponível. Use HA2 para os itens que precisarem de revisão humana.
- Rode com Bun a menor verificação relevante e o typecheck. Se houver alteração de roteamento ou fronteira da demo, confirme no build que a rota sintética fica restrita ao desenvolvimento.
- Entregue arquivos alterados, resumo do diff, testes e resultados, riscos e próximos passos. Registre o que foi implementado, documentado, simulado, fixado no código, proposto, ainda não confirmado ou contraditório. Para cada integração pendente, indique a condição de retomada e a evidência exigida.
