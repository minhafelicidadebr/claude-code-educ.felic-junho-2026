// ============================================
// GAME DA FELICIDADE - TYPE DEFINITIONS
// ============================================

export enum Role {
  ADMIN_REDE = 'ADMIN_REDE',
  GESTOR_ESCOLAR = 'GESTOR_ESCOLAR',
  PROFESSOR_MENTOR = 'PROFESSOR_MENTOR',
  LIDER_ESTUDANTIL = 'LIDER_ESTUDANTIL',
  ESTUDANTE = 'ESTUDANTE',
  FAMILIA = 'FAMILIA',
  PARCEIRO = 'PARCEIRO',
  FUNCIONARIO = 'FUNCIONARIO'
}

export interface User {
  id: string;
  name: string;
  role: Role;
  schoolId?: string;
  classId?: string;
  league?: 'A' | 'B';
  avatarId?: string;
  hasCompletedOnboarding?: boolean;
}

export interface NavItem {
  label: string;
  to: string;
  icon: string;
  roles: Role[] | 'ALL_AUTHED';
}

export interface CheckInEntry {
  date: string;
  mood: number; // 1-5
  energy: number; // 1-5
  note?: string;
}

export interface GamificationStats {
  xp: number;
  streak: number;
  completedMissions: string[];
  badges: string[];
  checkInHistory: CheckInEntry[];
  coins: number;
}

export interface Mission {
  id: string;
  title: string;
  description: string;
  xp: number;
  category: 'DAILY' | 'WEEKLY' | 'SPECIAL';
  permaFactor: 'P' | 'E' | 'R' | 'M' | 'A' | 'V';
  requiresProtocol?: boolean;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  icon?: string;
}

export interface Notification {
  id: string;
  type: 'SUCCESS' | 'INFO' | 'WARNING' | 'MENTOR';
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
  linkTo?: string;
}

export interface Level {
  level: number;
  minXp: number;
  title: string;
  color: string;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  rarity: 'COMMON' | 'RARE' | 'EPIC' | 'LEGENDARY';
  condition: string;
}

export interface DiagnosticResult {
  id: string;
  surveyId: string;
  date: string;
  scores: Record<'P' | 'E' | 'R' | 'M' | 'A' | 'V', number>;
  overallScore: number;
  answers: Record<string, number>;
  timeSpent: number;
}
