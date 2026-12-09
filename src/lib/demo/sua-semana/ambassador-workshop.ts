export const PACKAGE_FIELDS = {
  content: 'Conteúdo principal', guide: 'Guia de uma página', challenge: 'Desafio',
  evidence: 'Evidência do teste', sources: 'Fontes e versão', accessible: 'Alternativa acessível',
} as const;

export type PackageDraft = Record<keyof typeof PACKAGE_FIELDS, string> & { days: string };
export type WorkshopRole = 'LIDER_ESTUDANTIL' | 'PROFESSOR_MENTOR';

type Plan = { contribution: string; format: string };
type Return = { keep: string; adjust: string; next: string };
type Revision = { version: number; draft: PackageDraft; feedback?: Return };

type Workshop = {
  id: string;
  theme: string;
  plan: Plan;
} & (
  | { status: 'planning' | 'plan_review'; revisions: [] }
  | { status: 'draft' | 'in_review' | 'adjustment' | 'reviewed'; revisions: Revision[] }
);

type WorkshopAction =
  | { type: 'submit_plan'; plan: Plan }
  | { type: 'approve_plan' }
  | { type: 'submit_package'; draft: PackageDraft }
  | { type: 'request_adjustment'; feedback: Return }
  | { type: 'confirm_review'; checked: boolean };

export function createWorkshop(): Workshop {
  return { id: 'demo-embaixadoria-7a', theme: 'Atenção', plan: { contribution: '', format: '' }, status: 'planning', revisions: [] };
}

export function transitionWorkshop(workshop: Workshop, role: WorkshopRole, action: WorkshopAction):
  { ok: true; workshop: Workshop } | { ok: false; message: string } {
  const accept = (next: Workshop) => ({ ok: true, workshop: next } as const);
  const reject = (message: string) => ({ ok: false, message } as const);

  switch (action.type) {
    case 'submit_plan': {
      if (role !== 'LIDER_ESTUDANTIL' || workshop.status !== 'planning') break;
      const plan = { contribution: action.plan.contribution.trim(), format: action.plan.format.trim() };
      if (!plan.contribution || !plan.format) return reject('Preencha os papéis e o formato do produto.');
      return accept({ ...workshop, status: 'plan_review', plan });
    }
    case 'approve_plan':
      if (role !== 'PROFESSOR_MENTOR' || workshop.status !== 'plan_review') break;
      return accept({ ...workshop, status: 'draft' });
    case 'submit_package': {
      if (role !== 'LIDER_ESTUDANTIL' || (workshop.status !== 'draft' && workshop.status !== 'adjustment')) break;
      if (Object.keys(PACKAGE_FIELDS).some(key => !action.draft[key as keyof typeof PACKAGE_FIELDS].trim())) {
        return reject('Preencha os seis itens do pacote.');
      }
      if (!/^[3-7]$/.test(action.draft.days.trim())) return reject('O desafio precisa durar de 3 a 7 dias.');
      return accept({ ...workshop, status: 'in_review', revisions: [...workshop.revisions, { version: workshop.revisions.length + 1, draft: { ...action.draft } }] });
    }
    case 'request_adjustment': {
      if (role !== 'PROFESSOR_MENTOR' || workshop.status !== 'in_review') break;
      const feedback = { keep: action.feedback.keep.trim(), adjust: action.feedback.adjust.trim(), next: action.feedback.next.trim() };
      if (!feedback.keep || !feedback.adjust || !feedback.next) return reject('Preencha o que manter, o que ajustar e o próximo passo.');
      const revisions = workshop.revisions.map((revision, index) => index === workshop.revisions.length - 1 ? { ...revision, feedback } : revision);
      return accept({ ...workshop, status: 'adjustment', revisions });
    }
    case 'confirm_review':
      if (role !== 'PROFESSOR_MENTOR' || workshop.status !== 'in_review') break;
      if (!action.checked) return reject('Confirme a conferência de clareza, fontes, acesso e segurança.');
      return accept({ ...workshop, status: 'reviewed' });
  }

  return reject('Esta ação está indisponível para o perfil ou para o estado atual.');
}
