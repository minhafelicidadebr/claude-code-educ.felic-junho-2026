# Super prompt para completar a cobertura do framework no Game da Felicidade

## Missão

Atue como responsável técnico pela macro-onda de cobertura do framework e do ecossistema. Faça cada perfil localizar sua contribuição ao longo da temporada e identificar quais partes da jornada têm execução comprovada. Entregue em incrementos locais e verificáveis. Use `AGENTS.md`, `CLAUDE.md`, o checkpoint mais recente de `HANDOFF_CODEX.md` e os documentos `00`, `01`, `02`, `03`, `12` e `13` de `execucao-2026-09-18/`.

## Decisão pela árvore ToT

Notas de 0 a 10 estimam o que pode ser entregue neste contexto. Valores altos em custo, risco, complexidade e tempo significam menor esforço, risco, complexidade e tempo. A nota ponderada é uma decisão de engenharia e deve ser revista quando houver evidência de homologação.

| Ramo | Valor 20% | Segurança 18% | Custo 8% | Risco 12% | Tese 14% | Reuso 7% | Complexidade 6% | Escala 5% | Tempo 10% | Nota |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| A Melhorar apenas o cartão das duas semanas | 6 | 9 | 9 | 9 | 6 | 5 | 9 | 5 | 9 | 7,50 |
| B Integrar todas as jornadas persistentes e seus módulos | 9 | 4 | 3 | 4 | 10 | 8 | 3 | 9 | 3 | 6,13 |
| C Cobrir o contrato em consulta e provar os fluxos elegíveis em demo | 8 | 10 | 8 | 9 | 9 | 8 | 8 | 8 | 9 | **8,72** |
| D Esperar a homologação antes de ampliar a cobertura | 2 | 10 | 10 | 7 | 3 | 2 | 10 | 3 | 2 | 5,35 |
| E Integrar uma ferramenta externa de trilhas | 5 | 5 | 4 | 4 | 5 | 5 | 4 | 7 | 4 | 4,74 |
| F Construir um motor genérico para todas as jornadas | 7 | 8 | 4 | 5 | 8 | 10 | 4 | 10 | 4 | 6,72 |

Execute C. O ganho sobre A é a cobertura das contribuições dos oito perfis com uma única fonte de referência. O risco é a pessoa interpretar a consulta como acesso ou atividade disponível. Mitigue esse risco com linguagem explícita e controles que atualizam apenas a leitura. Reavalie B quando H2, isolamento entre escolas e decisões aplicáveis estiverem comprovados. Reavalie F quando duas jornadas operacionais demonstrarem a mesma necessidade que as estruturas existentes não atendem.

## Macro-onda a executar

1. **Cobertura editorial executável localmente.** Projete diretamente do contrato 1.0.0 as 12 etapas de P0 a R0 e as 96 contribuições dos oito perfis. Na demo, dê acesso a uma leitura por perfil com etapa, fase, marco, objetivo e ação. Identifique o material como proposta. Use o catálogo S01/S02 para identificar as seis combinações com atividade na demo. Faça o seletor de consulta independente do perfil que opera as entregas.
2. **Coerência verificável.** Valide ordem e unicidade das etapas, oito chaves de perfil, presença de ação por combinação, marcos e campos de referência. Compare a cobertura de perfis com o Guia e mantenha a paridade textual entre o contrato e o catálogo de execução. Cubra a troca para um perfil de consulta e a preservação da sessão sintética de entrega. Use Bun, typecheck, lint e navegador local com 320 px, texto a 200% e teclado.
3. **Fechamento do ecossistema por fatias.** Use o quadro abaixo para localizar o próximo fluxo que pode ser provado em memória. Antes de cada fatia, procure rotas, componentes e regras existentes. Faça um plano curto e reaproveite o que estiver implementado. Registre por etapa o evento que inicia o fluxo, as entradas, a evidência produzida, quem revisa e o destino que consome a saída. Se houver uma decisão institucional pendente, preserve o recorte em consulta e avance em outra fatia independente. Evite criar simuladores de todas as integrações de uma vez.

| Etapas | Conexão no ecossistema | Prova exigida antes de chamar o fluxo de completo |
|---|---|---|
| P0 e S01–S02 | Preparação, vínculo, pacto, diagnóstico elegível, devolutiva e prioridade | Público correto, alternativa educativa, entrega revisada e prioridade com justificativa |
| S03–S06 | Aprendizagem, prova e intercâmbio de rede. Comece em `/embaixadoria` | Produção revisada, aplicação em outra turma e devolutiva rastreável |
| S07–S09 | Execução e replicação. Comece em `/projetos-ods` e `/vitrine` | Prioridade ligada ao projeto, indicador com comparação e adaptação com origem |
| S10 e R0 | Avaliação, reconhecimento e continuidade. Comece em `/certificacao` | Critério versionado, evidência revisada e plano com responsável e prazo |

Para a primeira fatia após a cobertura, confira S03 e S04 em `02_Caderno_da_Temporada.md` e a O3 em `12_Prompts_de_Execucao.md`. Procure um pacote já iniciado que consiga chegar a revisão e ajuste em memória, com identificador estável e referência à etapa. Prove o retorno ao autor e a retomada do mesmo pacote antes de avançar para a aplicação por outra turma. As rotas acima são pontos de partida observados no código. O aceite de cada integração exige a prova correspondente.

4. **Avanço autônomo e liberação.** Conclua a cobertura e as verificações locais sem pedir decisões de rotina. Para integração real, reúna em uma única pauta a revisão editorial, as decisões metodológicas aplicáveis e as evidências faltantes de H2, T4/T5 e C1/C3/C4/C6. Aplique as restrições de ambiente e Git do projeto. Disponibilidade em demo, integração em ambiente isolado e liberação institucional exigem evidências próprias.

## Critério de conclusão desta rodada

Oito perfis consultam todas as 12 etapas com texto proveniente do contrato. A lista distingue as seis combinações já operáveis na demo. A troca de perfil de leitura preserva a operação sintética em andamento. Os testes comprovam cobertura e coerência entre as fontes. O resultado registra o que foi entregue nesta rodada e quais conexões do ecossistema ainda dependem de implementação, prova ou decisão.
