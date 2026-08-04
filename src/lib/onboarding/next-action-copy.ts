// Plano Master Plus, Onda 4 — mapa de copy do Launchpad (LancamentoEscola.tsx).
// Extraído para módulo próprio para poder testar, sem live DB, que toda
// saída possível de get_onboarding_progress().next_action (a lista abaixo
// espelha exatamente o CASE em
// supabase/migrations/20260725150000_..._onboarding_state_and_invite_role_guard.sql)
// tem uma entrada correspondente aqui — se o RPC ganhar um novo passo sem
// isto ser atualizado, o Launchpad cairia num fallback genérico em silêncio.
export const KNOWN_NEXT_ACTIONS = [
  'configurar_identidade',
  'vincular_administrador',
  'importar_ou_convidar_membros',
  'criar_primeira_turma',
  'configurar_primeira_campanha',
  'publicar_primeira_campanha',
  'aguardar_respostas',
  'concluido',
] as const;

export type NextAction = (typeof KNOWN_NEXT_ACTIONS)[number];

export interface NextActionCopy {
  title: string;
  description: string;
  cta: string;
  to: string;
}

export const NEXT_ACTION_COPY: Record<NextAction, NextActionCopy> = {
  configurar_identidade: {
    title: 'Configure a identidade da sua escola',
    description: 'Nome, cidade e (opcionalmente) o código INEP — é o primeiro passo.',
    cta: 'Configurar escola', to: '/setup/escola',
  },
  vincular_administrador: {
    title: 'Vincule o administrador da escola',
    description: 'Confirme o vínculo de gestão para liberar os próximos passos.',
    cta: 'Continuar configuração', to: '/setup/escola',
  },
  importar_ou_convidar_membros: {
    title: 'Traga sua equipe e seus alunos',
    description: 'Convide professores por e-mail ou importe alunos por CSV.',
    cta: 'Convidar ou importar', to: '/setup/escola',
  },
  criar_primeira_turma: {
    title: 'Crie sua primeira turma',
    description: 'Uma turma é o espaço onde os check-ins e missões acontecem.',
    cta: 'Criar turma', to: '/setup/escola',
  },
  configurar_primeira_campanha: {
    title: 'Entre na temporada ativa',
    description: 'Confirme a participação da escola no ciclo atual da plataforma.',
    cta: 'Continuar configuração', to: '/setup/escola',
  },
  publicar_primeira_campanha: {
    title: 'Publique a participação da turma',
    description: 'Falta confirmar a turma na temporada ativa para os check-ins começarem.',
    cta: 'Continuar configuração', to: '/setup/escola',
  },
  aguardar_respostas: {
    title: 'Aguardando as primeiras respostas',
    description: 'Por privacidade, os primeiros resultados agregados só aparecem com 5 ou mais respondentes.',
    cta: 'Ver progresso no painel', to: '/dashboard',
  },
  concluido: {
    title: 'Primeiro resultado disponível!',
    description: 'Sua escola já tem dados suficientes para o primeiro panorama agregado.',
    cta: 'Ver relatórios', to: '/relatorios',
  },
};

export function resolveNextActionCopy(nextAction: string): NextActionCopy {
  return (NEXT_ACTION_COPY as Record<string, NextActionCopy>)[nextAction] ?? NEXT_ACTION_COPY.configurar_identidade;
}
