// Conte?do editorial sint?tico de Sua semana. A paridade do recorte com o contrato ? testada.
import type { SeasonStageId } from '@/lib/season-calendar';
import type { DemoRole, RubricCriterion } from '@/lib/season-delivery/delivery';

export interface StageContent {
  stageId: SeasonStageId;
  deliverableId: string;
  title: string;
  objective: string;
  acceptance: string;
  time: string;
}

export interface Material {
  title: string;
  points: string[];
}

/** Exemplo resolvido mostrado em diálogo: propósito, exemplo, critério de qualidade. */
export interface WorkedExample {
  title: string;
  purpose: string;
  steps: string[];
  quality: string;
}

/** Ajuda sob demanda (proposta): curta no cartão, exemplo em diálogo, material longo no Guia. */
export interface TaskHelp {
  howTo: string[];
  example: WorkedExample;
  evaluation: string[];
}

export type MissionKind = 'pedagogica' | 'recorrente' | 'opcional';
export const MISSION_KIND_LABEL: Record<MissionKind, string> = {
  pedagogica: 'Pedagógica da etapa',
  recorrente: 'Recorrente',
  opcional: 'Opcional',
};

export interface StageMission {
  id: string;
  title: string;
  kind: MissionKind;
  objective: string;
}

/** Retomada de uma ideia da etapa anterior (prática de recuperação; não pontuada, não salva). */
export interface Retrieval {
  fromStage: SeasonStageId;
  prompt: string;
  answer: string;
}

export interface RoleTask {
  stageId: SeasonStageId;
  role: DemoRole;
  /** Ação do contrato proposto, separada da orientação de interface. */
  contractAction: string;
  nextAction: string;
  support: string;
  materials: Material[];
  goodDelivery: string;
  ctaLabel: string;
  help?: TaskHelp;
  missions?: StageMission[];
  retrieval?: Retrieval;
}

const PACTO: Material = {
  title: 'Pacto de participação (leitura de 3 min)',
  points: [
    'Participar é voluntário. Você pode não responder a qualquer pergunta, sem perder pontos.',
    'As respostas da turma aparecem só em conjunto. Ninguém vê o que você respondeu.',
    'Observação descreve o que aconteceu; julgamento dá rótulo a pessoas. Aqui praticamos a observação.',
    'Dúvida ou barreira? Fale com seu professor mentor; você não precisa explicar motivos pessoais.',
  ],
};

const ALTERNATIVA: Material = {
  title: 'Alternativa educativa (para quem não participar da coleta)',
  points: [
    'Leia duas frases curtas e marque qual é observação e qual é julgamento.',
    'Reescreva o julgamento como observação.',
    'Esta atividade vale como sua entrega E01 com o mesmo critério de boa entrega.',
  ],
};

const DEVOLUTIVA: Material = {
  title: 'Devolutiva sintética da turma (agregada)',
  points: [
    'Período: S01 · instrumento de demonstração · 24 de 30 estudantes participaram (sintético).',
    'Tema mais citado: barulho no intervalo dificulta conversar. Segundo: pouca sombra no pátio.',
    'Limitação: grupos com menos participantes não recebem resultado separado.',
    'O resultado descreve a turma; não descreve nenhuma pessoa.',
  ],
};

const EXEMPLO_PRIORIDADE: Material = {
  title: 'Exemplo de prioridade bem justificada',
  points: [
    '“Escolhemos reduzir o barulho no intervalo porque foi o tema mais citado e afeta quase toda a turma.”',
    '“Podemos agir sobre isso: combinar um canto de conversa e testar por duas semanas.”',
    'Repare: cita o dado agregado, explica por que dá para agir e não menciona colegas.',
  ],
};

export const RUBRIC_S02: RubricCriterion[] = [
  { key: 'dado', label: 'Usa o dado agregado' },
  { key: 'acao', label: 'Explica por que dá para agir' },
  { key: 'cuidado', label: 'Não identifica colegas' },
];

export const RUBRIC_S01: RubricCriterion[] = [
  { key: 'pacto', label: 'Explica o pacto com suas palavras' },
  { key: 'observacao', label: 'Diferencia observação de julgamento' },
];

const RUBRICA_BREVE: Material = {
  title: 'Rubrica breve (proposta, níveis 0–3; aceite a partir de 2)',
  points: [
    ...RUBRIC_S02.map(c => c.label),
    '0 = ainda sem evidência · 1 = com apoio · 2 = explica com autonomia · 3 = adapta e justifica.',
  ],
};

const ROTINA: StageMission = { id: 'rotina-check-in-semanal', title: 'Check-in da semana', kind: 'recorrente', objective: 'Rotina comum de 5 min; n?o depende da etapa.' };

interface CatalogStage {
  content: StageContent;
  contract: { objective: string; acceptance: string };
  rubric: RubricCriterion[];
  roles: Record<DemoRole, RoleTask>;
}

export const DEMO_WEEKLY_CATALOG = {
  version: '2026.1-rascunho',
  editorialStatus: 'rascunho',
  source: {
    file: '13_Contrato_da_Temporada.json',
    version: '1.0.0',
    status: 'proposta_nao_implantada',
  },
  stages: {
    S01: {
      content: {
        stageId: 'S01',
        deliverableId: 'E01',
        title: "Enxergar com cuidado",
        objective: 'Distinguir observação de julgamento e entender como as informações serão usadas.',
        acceptance: 'Pacto de participação compreendido e registrado; alternativa educativa para quem não responder.',
        time: '65–80 min de rotina na semana',
      },
      contract: {
        objective: "Distinguir observação de julgamento e compreender como informações serão usadas.",
        acceptance: "Aplicação dos instrumentos elegíveis com versão e finalidade corretas; registro de cobertura agregado, barreiras e pacto. Alternativa educativa para quem não responder.",
      },
      rubric: RUBRIC_S01,
      roles: {
        ESTUDANTE: {
          stageId: 'S01', role: 'ESTUDANTE',
          contractAction: "Conhecer direitos; participar da atividade e responder apenas ao que for elegível e autorizado.",
          nextAction: 'Conhecer seus direitos no pacto e participar só do que for elegível; depois, escrever com suas palavras o que o pacto garante.',
          support: 'Professor mentor da turma (sintético)',
          materials: [PACTO, ALTERNATIVA],
          goodDelivery: 'Explica o pacto com suas palavras e diferencia observação de julgamento.',
          ctaLabel: 'Abrir atividade E01',
          help: {
            howTo: [
              'Leia o pacto (3 min).',
              'Escreva, com suas palavras, uma coisa que o pacto garante.',
              'Escreva uma dúvida. Não precisa contar nada pessoal.',
            ],
            example: {
              title: 'Exemplo: observação ou julgamento?',
              purpose: 'Praticar descrever o que aconteceu sem rotular pessoas. É a base da etapa seguinte.',
              steps: [
                'Julgamento: “A turma é bagunceira.”',
                'Observação: “No intervalo de hoje, ficou difícil ouvir quem estava falando.”',
                'Por que a segunda é melhor: descreve um fato que dá para verificar e não rotula ninguém.',
              ],
              quality: 'Uma boa entrega explica o pacto com suas palavras e traz ao menos uma observação sem julgamento.',
            },
            evaluation: [
              'Seu professor olha dois pontos: se você explica o pacto e se diferencia observação de julgamento.',
              'Níveis 0 a 3; a partir de 2 a entrega é aceita. Abaixo disso, você recebe um retorno para ajustar — sem perder pontos.',
            ],
          },
          missions: [
            { id: 's01-estudante-observar-sem-rotular', title: 'Observar sem rotular', kind: 'pedagogica', objective: 'Reescrever um julgamento como observação (E01).' },
            ROTINA,
            { id: 's01-estudante-conversar-sobre-pacto', title: 'Conversar em casa sobre o pacto', kind: 'opcional', objective: 'Se quiser, conte em casa o que o pacto garante.' },
          ],
        },
        PROFESSOR_MENTOR: {
          stageId: 'S01', role: 'PROFESSOR_MENTOR',
          contractAction: "Explicar finalidade e voluntariedade; facilitar aplicação sem ler respostas íntimas.",
          nextAction: 'Explicar finalidade e voluntariedade; revisar as entregas E01 enviadas.',
          support: 'Gestão escolar (sintética)',
          materials: [PACTO, ALTERNATIVA],
          goodDelivery: 'Retorno que diga o que manter e o que ajustar, sem ler respostas íntimas.',
          ctaLabel: 'Abrir fila de revisão',
          help: {
            howTo: ['Explique finalidade e voluntariedade antes da aplicação.', 'Ofereça a alternativa educativa a quem não participar.', 'Revise as E01 sem ler respostas íntimas.'],
            example: {
              title: 'Exemplo de retorno (F04)',
              purpose: 'Um retorno curto que ajude a ajustar, ligado ao critério.',
              steps: ['Manter: “Você explicou o pacto com suas palavras.”', 'Ajustar: “Sua frase sobre o intervalo ainda é julgamento; descreva o que aconteceu.”', 'Próximo passo: “Reescreva só essa frase e reenvie.”'],
              quality: 'Cita o critério, diz o que manter e o que ajustar, e propõe um próximo passo.',
            },
            evaluation: ['Critério da etapa: pacto compreendido e registrado; alternativa disponível.', 'Aceite com rubrica ≥ 2 em todos os critérios (proposta).'],
          },
          missions: [{ id: 's01-professor-conduzir-pacto', title: 'Conduzir o pacto com a turma', kind: 'pedagogica', objective: 'Finalidade e voluntariedade explicadas (E01).' }, ROTINA],
        },
        GESTOR_ESCOLAR: {
          stageId: 'S01', role: 'GESTOR_ESCOLAR',
          contractAction: "Conduzir lançamento e confirmar apoio para participação acessível.",
          nextAction: 'Conduzir o lançamento e confirmar apoio para participação acessível.',
          support: 'Administração da rede (sintética)',
          materials: [PACTO],
          goodDelivery: 'Cobertura agregada e barreiras registradas; alternativa educativa disponível.',
          ctaLabel: 'Abrir acompanhamento da etapa',
          help: {
            howTo: ['Conduza o lançamento (45 min, evento separado).', 'Confirme apoio para participação acessível.', 'Registre cobertura agregada e barreiras.'],
            example: {
              title: 'Exemplo de registro de barreira (F07)',
              purpose: 'Registrar o que impede a participação sem expor ninguém.',
              steps: ['Barreira: “Turma 7A sem horário livre na quarta.”', 'Adaptação: “Aplicação no segundo bloco de quinta.”', 'Responsável e prazo: “Coordenação · até sex.”'],
              quality: 'Descreve a barreira e a adaptação, sem dados pessoais.',
            },
            evaluation: ['Critério da etapa: cobertura agregada e barreiras registradas; alternativa educativa disponível.'],
          },
          missions: [{ id: 's01-gestor-lancamento-temporada', title: 'Lançamento da temporada', kind: 'pedagogica', objective: 'Evento de 45 min com a escola (E01).' }],
        },
      },
    },
    S02: {
      content: {
        stageId: 'S02',
        deliverableId: 'E02',
        title: "Escolher uma prioridade",
        objective: 'Interpretar um resultado coletivo sem rotular pessoas e escolher um problema sobre o qual agir.',
        acceptance: 'A turma registra uma prioridade e sua justificativa, sem identificar colegas.',
        time: '65–80 min; não aguardar unanimidade',
      },
      contract: {
        objective: "Interpretar um resultado coletivo sem rotular pessoas e escolher um problema sobre o qual agir.",
        acceptance: "Turma registra uma prioridade e sua justificativa; gestão registra decisão e barreiras. Painel indica período, instrumento, cobertura e limitações; grupo insuficiente não recebe escore.",
      },
      rubric: RUBRIC_S02,
      roles: {
        ESTUDANTE: {
          stageId: 'S02', role: 'ESTUDANTE',
          contractAction: "Explicar por que a prioridade faz sentido sem identificar colegas.",
          nextAction: 'Ler a devolutiva e explicar por que a prioridade faz sentido, sem identificar colegas.',
          support: 'Professor mentor da turma (sintético)',
          materials: [DEVOLUTIVA, EXEMPLO_PRIORIDADE, RUBRICA_BREVE],
          goodDelivery: 'Cita o dado agregado, explica por que dá para agir e não menciona colegas.',
          ctaLabel: 'Abrir atividade E02',
          retrieval: {
            fromStage: 'S01',
            prompt: 'Sem olhar o material: qual é a diferença entre observação e julgamento?',
            answer: 'Observação descreve o que aconteceu e pode ser verificada; julgamento põe um rótulo em pessoas ou grupos.',
          },
          help: {
            howTo: [
              'Leia a devolutiva da turma: ela fala do grupo, nunca de uma pessoa.',
              'Escolha a prioridade que a turma pode resolver.',
              'Explique em 2 ou 3 frases: qual dado mostra o problema e por que dá para agir.',
              'Releia e tire qualquer menção a colegas.',
            ],
            example: {
              title: 'Exemplo: prioridade bem justificada',
              purpose: 'Mostrar como ligar um dado da turma a uma ação possível, sem rotular ninguém.',
              steps: [
                'Dado: “Barulho no intervalo foi o tema mais citado.”',
                'Por que dá para agir: “Podemos combinar um canto de conversa e testar por duas semanas.”',
                'Cuidado: não diz quem faz barulho; fala da situação, não de pessoas.',
              ],
              quality: 'Cita o dado agregado, explica por que dá para agir e não menciona colegas.',
            },
            evaluation: [
              'Três critérios: usa o dado agregado; explica por que dá para agir; não identifica colegas.',
              'Níveis 0 a 3 em cada um; a partir de 2 em todos, a entrega é aceita.',
              'Se precisar de ajuste, o professor diz o que manter e o que mudar. Você reenvia a mesma entrega.',
            ],
          },
          missions: [
            { id: 's02-estudante-explicar-prioridade', title: 'Explicar a prioridade da turma', kind: 'pedagogica', objective: 'Justificar a prioridade com o dado, sem citar colegas (E02).' },
            ROTINA,
            { id: 's02-estudante-observar-prioridade', title: 'Observar a prioridade no intervalo', kind: 'opcional', objective: 'Anote uma observação (sem julgamento) sobre o tema escolhido.' },
          ],
        },
        PROFESSOR_MENTOR: {
          stageId: 'S02', role: 'PROFESSOR_MENTOR',
          contractAction: "Ler devolutiva com a turma; distinguir dado, interpretação e decisão.",
          nextAction: 'Ler a devolutiva com a turma; distinguir dado, interpretação e decisão; revisar E02.',
          support: 'Gestão escolar (sintética)',
          materials: [DEVOLUTIVA, RUBRICA_BREVE],
          goodDelivery: 'Aceite conforme a rubrica ou pedido de ajuste com próximo passo claro.',
          ctaLabel: 'Abrir fila de revisão',
          help: {
            howTo: ['Leia a devolutiva com a turma.', 'Separe no quadro: dado · interpretação · decisão.', 'Revise as E02 com a rubrica; peça ajuste com próximo passo claro.'],
            example: {
              title: 'Exemplo: dado, interpretação e decisão',
              purpose: 'Ajudar a turma a não pular do dado para um rótulo.',
              steps: ['Dado: “Barulho no intervalo foi o tema mais citado.”', 'Interpretação: “Está difícil conversar no intervalo.”', 'Decisão: “Vamos testar um canto de conversa por duas semanas.”'],
              quality: 'Cada linha fica no seu lugar; nenhuma fala de uma pessoa.',
            },
            evaluation: ['Rubrica de 3 critérios (dado, ação, cuidado), níveis 0–3; aceite a partir de 2 em todos (proposta).', 'Calibração: compare uma amostra com outro revisor (Caderno §5).'],
          },
          missions: [{ id: 's02-professor-leitura-devolutiva', title: 'Leitura guiada da devolutiva', kind: 'pedagogica', objective: 'Distinguir dado, interpretação e decisão (E02).' }, ROTINA],
        },
        GESTOR_ESCOLAR: {
          stageId: 'S02', role: 'GESTOR_ESCOLAR',
          contractAction: "Realizar primeira reunião da comissão e pactuar prioridades da escola.",
          nextAction: 'Realizar a primeira reunião da comissão e pactuar as prioridades da escola; antes, autorizar a devolutiva agregada.',
          support: 'Administração da rede (sintética)',
          materials: [DEVOLUTIVA],
          goodDelivery: 'Decisão e barreiras registradas; grupo insuficiente não recebe escore.',
          ctaLabel: 'Abrir acompanhamento da etapa',
          help: {
            howTo: ['Autorize a devolutiva agregada.', 'Realize a primeira reunião da comissão.', 'Registre a decisão e as barreiras (F05).'],
            example: {
              title: 'Exemplo de decisão da comissão (F05)',
              purpose: 'Deixar claro o que foi decidido, com base em quê e quais limites.',
              steps: ['Prioridade: “Reduzir barulho no intervalo.”', 'Base: “Tema mais citado; período S01; cobertura 24/30 (sintético).”', 'Limites: “Grupos pequenos sem resultado separado.”'],
              quality: 'Indica período, instrumento, cobertura e limitações; grupo insuficiente não recebe escore.',
            },
            evaluation: ['Critério da etapa: decisão e barreiras registradas; painel indica período, instrumento, cobertura e limitações.'],
          },
          missions: [{ id: 's02-gestor-reuniao-comissao', title: 'Primeira reunião da comissão', kind: 'pedagogica', objective: 'Pactuar as prioridades da escola (E02).' }],
        },
      },
    },
  } satisfies Record<'S01' | 'S02', CatalogStage>,
} as const;

export function getDemoCatalogStage(stage: string): CatalogStage | undefined {
  if (stage === 'S01' || stage === 'S02') return DEMO_WEEKLY_CATALOG.stages[stage];
}
