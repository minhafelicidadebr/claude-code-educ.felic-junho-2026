export interface GuideRole {
  key: string;
  label: string;
}

export interface GuideWeek {
  id: string;
  title: string;
  phase: string;
  deliverable_id: string;
  deliverable: string;
  objective: string;
  acceptance: string;
  time: string;
  actions: Record<string, string>;
}

export interface GuideManual {
  manual: string;
  mission: string;
  limits: string;
  contribution: string;
  reviewer: string;
  quality: string;
}

export interface GuideExamples {
  story: { title: string; text: string }[];
  practiceByPhase: Record<string, { situation: string; apply: string }>;
  feedback: string;
}

export interface GuideContent {
  contract: { document_version: string; weeks: GuideWeek[]; roles: GuideRole[] };
  guides: Record<string, GuideManual>;
  examples?: GuideExamples;
}
