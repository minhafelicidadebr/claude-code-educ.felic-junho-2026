import { Role, NavItem } from './types';

export const ROLE_HIERARCHY: Role[] = [
  Role.ADMIN_REDE,
  Role.GESTOR_ESCOLAR,
  Role.PROFESSOR_MENTOR,
  Role.LIDER_ESTUDANTIL,
  Role.ESTUDANTE,
  Role.FAMILIA,
  Role.PARCEIRO,
  Role.FUNCIONARIO
];

export function hasRole(userRole: Role, allowed: Role[] | 'ALL_AUTHED'): boolean {
  if (allowed === 'ALL_AUTHED') return true;
  return allowed.includes(userRole);
}

export interface NavSection {
  title: string;
  items: NavItem[];
}

export const SIDEBAR_SECTIONS: NavSection[] = [
  {
    title: 'Principal',
    items: [
      { label: "Visão Geral", to: "/dashboard", icon: "LayoutGrid", roles: 'ALL_AUTHED' },
      { label: "Check-in Diário", to: "/checkin", icon: "Heart", roles: 'ALL_AUTHED' },
      { label: "Missões da Semana", to: "/missoes", icon: "CalendarCheck", roles: [Role.ESTUDANTE, Role.LIDER_ESTUDANTIL, Role.PROFESSOR_MENTOR, Role.FAMILIA] },
      { label: "Notificações", to: "/notificacoes", icon: "Bell", roles: 'ALL_AUTHED' },
    ],
  },
  {
    title: 'Aprendizagem',
    items: [
      { label: "Diagnósticos", to: "/diagnosticos", icon: "ClipboardList", roles: [Role.ESTUDANTE, Role.LIDER_ESTUDANTIL, Role.PROFESSOR_MENTOR, Role.GESTOR_ESCOLAR, Role.ADMIN_REDE, Role.FAMILIA, Role.FUNCIONARIO] },
      { label: "Academia da Felicidade", to: "/educar", icon: "GraduationCap", roles: [Role.ESTUDANTE, Role.LIDER_ESTUDANTIL, Role.PROFESSOR_MENTOR, Role.GESTOR_ESCOLAR, Role.ADMIN_REDE] },
      { label: "Ferramentas PERMA_V", to: "/ferramentas", icon: "LayoutTemplate", roles: [Role.ESTUDANTE, Role.LIDER_ESTUDANTIL, Role.PROFESSOR_MENTOR, Role.GESTOR_ESCOLAR] },
      { label: "VIA Caráter e Virtudes", to: "/educar#via", icon: "Sparkles", roles: [Role.ESTUDANTE, Role.LIDER_ESTUDANTIL, Role.PROFESSOR_MENTOR, Role.GESTOR_ESCOLAR, Role.ADMIN_REDE] },
      { label: "Bem-Estar TV", to: "/bemestartv", icon: "Tv", roles: [Role.ESTUDANTE, Role.LIDER_ESTUDANTIL, Role.PROFESSOR_MENTOR, Role.GESTOR_ESCOLAR, Role.ADMIN_REDE] },
      { label: "Catálogo de Práticas", to: "/praticas", icon: "Brain", roles: [Role.ESTUDANTE, Role.LIDER_ESTUDANTIL, Role.PROFESSOR_MENTOR, Role.GESTOR_ESCOLAR, Role.ADMIN_REDE] },
    ],
  },
  {
    title: 'Comunidade',
    items: [
      { label: "Minha Turma", to: "/turma", icon: "Users", roles: [Role.PROFESSOR_MENTOR, Role.GESTOR_ESCOLAR, Role.ADMIN_REDE, Role.ESTUDANTE, Role.LIDER_ESTUDANTIL] },
      { label: "Missões Coletivas", to: "/missoes-coletivas", icon: "Target", roles: [Role.ESTUDANTE, Role.LIDER_ESTUDANTIL, Role.PROFESSOR_MENTOR, Role.GESTOR_ESCOLAR, Role.ADMIN_REDE] },
      { label: "Embaixadoria", to: "/embaixadoria", icon: "Award", roles: [Role.ESTUDANTE, Role.LIDER_ESTUDANTIL, Role.PROFESSOR_MENTOR, Role.GESTOR_ESCOLAR, Role.ADMIN_REDE] },
      { label: "Projetos ODS", to: "/projetos-ods", icon: "Globe", roles: [Role.ESTUDANTE, Role.LIDER_ESTUDANTIL, Role.PROFESSOR_MENTOR, Role.GESTOR_ESCOLAR, Role.ADMIN_REDE] },
      { label: "Eventos & Família", to: "/eventos", icon: "Zap", roles: 'ALL_AUTHED' },
      { label: "Vitrine de Práticas", to: "/vitrine", icon: "Lightbulb", roles: 'ALL_AUTHED' },
      { label: "Scoreboard", to: "/scoreboard", icon: "Trophy", roles: 'ALL_AUTHED' },
      { label: "Círculos Restaurativos", to: "/circulos-restaurativos", icon: "Shield", roles: [Role.PROFESSOR_MENTOR, Role.GESTOR_ESCOLAR, Role.ADMIN_REDE, Role.LIDER_ESTUDANTIL] },
    ],
  },
  {
    title: 'Ferramentas',
    items: [
      { label: "IA Mentora", to: "/ia-mentora", icon: "MessageCircle", roles: [Role.ESTUDANTE, Role.LIDER_ESTUDANTIL, Role.PROFESSOR_MENTOR, Role.FAMILIA] },
      { label: "Loja de Recompensas", to: "/loja", icon: "ShoppingBag", roles: 'ALL_AUTHED' },
      { label: "Escola de Pais", to: "/familia", icon: "HeartHandshake", roles: [Role.FAMILIA, Role.PROFESSOR_MENTOR, Role.GESTOR_ESCOLAR, Role.ADMIN_REDE] },
      { label: "Loop Semanal", to: "/loop-semanal", icon: "RefreshCw", roles: [Role.ESTUDANTE, Role.LIDER_ESTUDANTIL, Role.PROFESSOR_MENTOR] },
      { label: "Semana Temática", to: "/semana-tematica", icon: "Calendar", roles: [Role.PROFESSOR_MENTOR, Role.GESTOR_ESCOLAR, Role.ADMIN_REDE, Role.LIDER_ESTUDANTIL] },
    ],
  },
  {
    title: 'Corporativo',
    items: [
      { label: "Bem-Estar no Trabalho", to: "/bem-estar-trabalho", icon: "Sparkles", roles: [Role.PROFESSOR_MENTOR, Role.GESTOR_ESCOLAR, Role.ADMIN_REDE] },
      { label: "NR-1 Riscos Psicossociais", to: "/nr1-compliance", icon: "ShieldCheck", roles: [Role.PROFESSOR_MENTOR, Role.GESTOR_ESCOLAR, Role.ADMIN_REDE] },
    ],
  },
  {
    title: 'Gestão',
    items: [
      { label: "Painel de Impacto", to: "/painel-impacto", icon: "TrendingUp", roles: [Role.ESTUDANTE, Role.LIDER_ESTUDANTIL, Role.PROFESSOR_MENTOR, Role.GESTOR_ESCOLAR, Role.ADMIN_REDE] },
      { label: "Devolutivas da IA", to: "/devolutivas", icon: "Brain", roles: [Role.PROFESSOR_MENTOR, Role.GESTOR_ESCOLAR, Role.ADMIN_REDE] },
      { label: "Gestão Psicossocial", to: "/gestao-psicossocial", icon: "BarChart3", roles: [Role.GESTOR_ESCOLAR, Role.ADMIN_REDE, Role.PROFESSOR_MENTOR] },
      { label: "Mapa Territorial", to: "/mapa-territorial", icon: "Globe", roles: [Role.GESTOR_ESCOLAR, Role.ADMIN_REDE] },
      { label: "Certificação", to: "/certificacao", icon: "Award", roles: [Role.GESTOR_ESCOLAR, Role.ADMIN_REDE] },
      { label: "Relatórios", to: "/relatorios", icon: "FileText", roles: [Role.GESTOR_ESCOLAR, Role.ADMIN_REDE, Role.PROFESSOR_MENTOR] },
      { label: "Reciclo Inter-Temporada", to: "/reciclo", icon: "RotateCcw", roles: [Role.ADMIN_REDE] },
      { label: "Temporadas", to: "/admin/temporadas", icon: "Calendar", roles: [Role.ADMIN_REDE] },
      { label: "Usuários e Papéis", to: "/admin/usuarios", icon: "Users", roles: [Role.ADMIN_REDE, Role.GESTOR_ESCOLAR] },
      { label: "Saúde do Sistema", to: "/admin/saude", icon: "Activity", roles: [Role.ADMIN_REDE] },
      { label: "Product Analytics", to: "/admin/analytics", icon: "BarChart3", roles: [Role.ADMIN_REDE] },
      { label: "IA Observatory", to: "/admin/ai-observatory", icon: "Brain", roles: [Role.ADMIN_REDE] },
      { label: "Trilha de Auditoria", to: "/admin/audit-log", icon: "ScrollText", roles: [Role.ADMIN_REDE] },
      { label: "Plano & Billing", to: "/admin/billing", icon: "CreditCard", roles: [Role.GESTOR_ESCOLAR, Role.ADMIN_REDE] },
      { label: "Dashboard da Rede", to: "/org/dashboard", icon: "Network", roles: [Role.ADMIN_REDE] },
      { label: "Setup da Escola", to: "/setup/escola", icon: "Settings2", roles: [Role.GESTOR_ESCOLAR] },
      { label: "Convites & Assentos", to: "/gestor/convites", icon: "MailPlus", roles: [Role.GESTOR_ESCOLAR, Role.ADMIN_REDE] },
    ],
  },
];

export const SIDEBAR_ITEMS: NavItem[] = SIDEBAR_SECTIONS.flatMap(s => s.items);

export const ROLE_LABELS: Record<Role, string> = {
  [Role.ADMIN_REDE]: 'Administrador da Rede',
  [Role.GESTOR_ESCOLAR]: 'Gestor Escolar',
  [Role.PROFESSOR_MENTOR]: 'Professor Mentor',
  [Role.LIDER_ESTUDANTIL]: 'Líder Estudantil',
  [Role.ESTUDANTE]: 'Estudante',
  [Role.FAMILIA]: 'Família',
  [Role.PARCEIRO]: 'Parceiro',
  [Role.FUNCIONARIO]: 'Funcionário',
};
