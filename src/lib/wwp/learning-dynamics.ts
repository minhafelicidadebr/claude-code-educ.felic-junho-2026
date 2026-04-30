/**
 * WWP · 9 dinâmicas pedagógicas (D1-D6 core + X1-X3 ultra)
 * Espelha data/learning_dynamics.json v1.1.0
 * Cada driver expõe as 9 dinâmicas (gate G5 de completude)
 */

export type DynamicId =
  | 'D1-QUIZ' | 'D2-FLASH' | 'D3-VIDEOLAB' | 'D4-EVIDENCE'
  | 'D5-PDF-PLAN' | 'D6-PDF-POEM'
  | 'X1-SCENARIO' | 'X2-BUILDER' | 'X3-DEBATE';

export type LearningDynamic = {
  id: DynamicId;
  namePt: string;
  shortPt: string;
  iconName: string;
  /** Princípio de ciência da aprendizagem aplicado */
  pedagogyPt: string;
  /** Estimativa de tempo (min) */
  estMinutes: number;
  /** IFT médio por conclusão (referência ao gamification-economy) */
  rewardHint: number;
  category: 'core' | 'ultra';
};

export const WWP_DYNAMICS: LearningDynamic[] = [
  // ── Core (D1-D6)
  { id: 'D1-QUIZ',     namePt: 'Quiz Adaptativo',        shortPt: '3 níveis · feedback instantâneo',          iconName: 'HelpCircle', pedagogyPt: 'Retrieval Practice + feedback formativo (Roediger & Karpicke).', estMinutes: 5,  rewardHint: 8,  category: 'core' },
  { id: 'D2-FLASH',    namePt: 'Flashcards SM-2',        shortPt: 'Repetição espaçada · flip 3D',             iconName: 'Layers',     pedagogyPt: 'Spaced Repetition (Ebbinghaus, SuperMemo SM-2) — combate curva do esquecimento.', estMinutes: 7,  rewardHint: 6,  category: 'core' },
  { id: 'D3-VIDEOLAB', namePt: 'VideoLab',               shortPt: 'TED + pop-out + quiz + ActionLog',         iconName: 'Video',      pedagogyPt: 'Multimodal Learning (Mayer): pré-pergunta de ativação + pausa-prompt aos 50%.', estMinutes: 12, rewardHint: 10, category: 'core' },
  { id: 'D4-EVIDENCE', namePt: 'Evidence Explorer',      shortPt: 'Filtros · open-access · gate de links',    iconName: 'Search',     pedagogyPt: 'Elaborative Interrogation — explorar o "porquê" das afirmações.', estMinutes: 8,  rewardHint: 4,  category: 'core' },
  { id: 'D5-PDF-PLAN', namePt: 'PDF Trilha 90d',         shortPt: '6 etapas · template IFT · ≥3 páginas',     iconName: 'FileText',   pedagogyPt: 'Implementation Intentions (Gollwitzer) — converter ciência em plano "se-então".', estMinutes: 15, rewardHint: 10, category: 'core' },
  { id: 'D6-PDF-POEM', namePt: 'PDF Poesia Pedagógica',  shortPt: '3 tons · prática reflexiva · ≥2 páginas',  iconName: 'BookOpen',   pedagogyPt: 'Reflective Writing (Bolton) — sentido emerge na escrita autoral.', estMinutes: 10, rewardHint: 10, category: 'core' },
  // ── Ultra (X1-X3)
  { id: 'X1-SCENARIO', namePt: 'Simulador de Decisões',  shortPt: 'Branching scenario · debrief guiado',      iconName: 'GitBranch',  pedagogyPt: 'Productive Failure (Kapur) — errar com debrief consolida modelo mental.', estMinutes: 12, rewardHint: 12, category: 'ultra' },
  { id: 'X2-BUILDER',  namePt: 'Estúdio de Co-design',   shortPt: 'Drag-drop · checks de dependência',        iconName: 'Wrench',     pedagogyPt: 'Constructionism (Papert) — aprender desenhando a intervenção.', estMinutes: 18, rewardHint: 15, category: 'ultra' },
  { id: 'X3-DEBATE',   namePt: 'Arena de Debate Socrático', shortPt: 'Argument mapping · rubrica de qualidade', iconName: 'MessagesSquare', pedagogyPt: 'Argumentation (Toulmin) — claim/evidence/counter ativa pensamento crítico.', estMinutes: 15, rewardHint: 12, category: 'ultra' },
];

export const WWP_DYNAMIC_BY_ID: Record<DynamicId, LearningDynamic> = WWP_DYNAMICS.reduce(
  (acc, d) => ({ ...acc, [d.id]: d }),
  {} as Record<DynamicId, LearningDynamic>,
);
