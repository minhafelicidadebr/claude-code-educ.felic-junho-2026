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

export const SIDEBAR_ITEMS: NavItem[] = [
  { 
    label: "Visão Geral", 
    to: "/dashboard", 
    icon: "LayoutGrid", 
    roles: 'ALL_AUTHED' 
  },
  {
    label: "Check-in Diário",
    to: "/checkin",
    icon: "Heart",
    roles: 'ALL_AUTHED'
  },
  { 
    label: "Diagnósticos", 
    to: "/diagnosticos", 
    icon: "ClipboardList", 
    roles: [Role.ESTUDANTE, Role.LIDER_ESTUDANTIL, Role.PROFESSOR_MENTOR, Role.GESTOR_ESCOLAR, Role.ADMIN_REDE] 
  },
  {
    label: "Minha Turma",
    to: "/turma",
    icon: "Users",
    roles: [Role.PROFESSOR_MENTOR, Role.GESTOR_ESCOLAR, Role.ADMIN_REDE, Role.ESTUDANTE, Role.LIDER_ESTUDANTIL]
  },
  { 
    label: "Missões da Semana", 
    to: "/missoes", 
    icon: "CalendarCheck", 
    roles: [Role.ESTUDANTE, Role.LIDER_ESTUDANTIL, Role.PROFESSOR_MENTOR, Role.FAMILIA] 
  },
{
    label: "Academia da Felicidade",
    to: "/educar",
    icon: "GraduationCap",
    roles: [Role.ESTUDANTE, Role.LIDER_ESTUDANTIL, Role.PROFESSOR_MENTOR, Role.GESTOR_ESCOLAR, Role.ADMIN_REDE]
  },
  {
    label: "Bem-Estar TV",
    to: "/bemestartv",
    icon: "Tv",
    roles: [Role.ESTUDANTE, Role.LIDER_ESTUDANTIL, Role.PROFESSOR_MENTOR, Role.GESTOR_ESCOLAR, Role.ADMIN_REDE]
  },
  {
    label: "Catálogo de Práticas",
    to: "/praticas",
    icon: "Brain",
    roles: [Role.ESTUDANTE, Role.LIDER_ESTUDANTIL, Role.PROFESSOR_MENTOR, Role.GESTOR_ESCOLAR, Role.ADMIN_REDE]
  },
  {
    label: "Ferramentas PERMA",
    to: "/ferramentas",
    icon: "LayoutTemplate",
    roles: [Role.ESTUDANTE, Role.LIDER_ESTUDANTIL, Role.PROFESSOR_MENTOR, Role.GESTOR_ESCOLAR]
  },
  {
    label: "Escola de Pais",
    to: "/familia",
    icon: "HeartHandshake",
    roles: [Role.FAMILIA]
  },
  {
    label: "Notificações",
    to: "/notificacoes",
    icon: "Bell",
    roles: 'ALL_AUTHED'
  },
  { 
    label: "Loja de Recompensas", 
    to: "/loja", 
    icon: "ShoppingBag", 
    roles: 'ALL_AUTHED' 
  },
  { 
    label: "Scoreboard", 
    to: "/scoreboard", 
    icon: "Trophy", 
    roles: 'ALL_AUTHED' 
  },
  { 
    label: "IA Mentora", 
    to: "/ia-mentora", 
    icon: "MessageCircle", 
    roles: [Role.ESTUDANTE, Role.LIDER_ESTUDANTIL, Role.PROFESSOR_MENTOR, Role.FAMILIA] 
  },
  {
    label: "Painel de Impacto",
    to: "/painel-impacto",
    icon: "TrendingUp",
    roles: [Role.ESTUDANTE, Role.LIDER_ESTUDANTIL, Role.PROFESSOR_MENTOR, Role.GESTOR_ESCOLAR, Role.ADMIN_REDE]
  },
  {
    label: "Gestão Psicossocial",
    to: "/gestao-psicossocial",
    icon: "BarChart3",
    roles: [Role.GESTOR_ESCOLAR, Role.ADMIN_REDE, Role.PROFESSOR_MENTOR]
  },
];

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
