import { lazy } from 'react';

// ═══════════════════════════════════════════════
// LAZY IMPORTS — Code Splitting por Categoria
// Cada página gera seu próprio chunk no build
// ═══════════════════════════════════════════════

// PRINCIPAL
export const Dashboard = lazy(() => import("@/pages/Dashboard"));
export const SeasonGuide = lazy(() => import("@/pages/SeasonGuide"));
export const CheckIn = lazy(() => import("@/pages/CheckIn"));
export const Missions = lazy(() => import("@/pages/Missions"));
export const Notificacoes = lazy(() => import("@/pages/Notificacoes"));

// APRENDIZAGEM
export const Diagnosticos = lazy(() => import("@/pages/Diagnosticos"));
export const Academia = lazy(() => import("@/pages/Academia"));
export const BemEstarTV = lazy(() => import("@/pages/BemEstarTV"));
export const Praticas = lazy(() => import("@/pages/Praticas"));
export const Ferramentas = lazy(() => import("@/pages/Ferramentas"));

// COMUNIDADE
export const MinhaTurma = lazy(() => import("@/pages/MinhaTurma"));
export const MissoesColetivas = lazy(() => import("@/pages/MissoesColetivas"));
export const Embaixadoria = lazy(() => import("@/pages/Embaixadoria"));
export const ProjetosODS = lazy(() => import("@/pages/ProjetosODS"));
export const EventosComunidade = lazy(() => import("@/pages/EventosComunidade"));
export const VitrinePraticas = lazy(() => import("@/pages/VitrinePraticas"));
export const Scoreboard = lazy(() => import("@/pages/Scoreboard"));
export const CirculosRestaurativos = lazy(() => import("@/pages/CirculosRestaurativos"));

// FERRAMENTAS
export const IAMentora = lazy(() => import("@/pages/IAMentora"));
export const Loja = lazy(() => import("@/pages/Loja"));
export const EscolaDePais = lazy(() => import("@/pages/EscolaDePais"));
export const LoopSemanal = lazy(() => import("@/pages/LoopSemanal"));
export const SemanaTematica = lazy(() => import("@/pages/SemanaTematica"));

// GESTÃO
export const DashboardMultiNivel = lazy(() => import("@/pages/DashboardMultiNivel"));
export const DevolutivasIA = lazy(() => import("@/pages/DevolutivasIA"));
export const PsychosocialDashboard = lazy(() => import("@/pages/PsychosocialDashboard"));
export const MapaTerritorial = lazy(() => import("@/pages/MapaTerritorial"));
export const Certificacao = lazy(() => import("@/pages/Certificacao"));
export const Relatorios = lazy(() => import("@/pages/Relatorios"));
export const Reciclo = lazy(() => import("@/pages/Reciclo"));
export const AdminSeasons = lazy(() => import("@/pages/AdminSeasons"));
export const AdminUsers = lazy(() => import("@/pages/AdminUsers"));
export const AdminHealth = lazy(() => import("@/pages/AdminHealth"));
export const AdminAnalytics = lazy(() => import("@/pages/AdminAnalytics"));
export const AdminAIObservatory = lazy(() => import("@/pages/AdminAIObservatory"));
export const AdminAuditLog = lazy(() => import("@/pages/AdminAuditLog"));

// CORPORATIVO (NR-1 + Bem-Estar no Trabalho)
export const BemEstarTrabalho = lazy(() => import("@/pages/BemEstarTrabalho"));
export const NR1Compliance = lazy(() => import("@/pages/NR1Compliance"));
export const SurveyPublicPage = lazy(() => import("@/pages/SurveyPublicPage"));

// SAAS
export const AdminBilling = lazy(() => import("@/pages/AdminBilling"));
export const OrgDashboard = lazy(() => import("@/pages/OrgDashboard"));
export const SetupEscola = lazy(() => import("@/pages/SetupEscola"));
export const LancamentoEscola = lazy(() => import("@/pages/LancamentoEscola"));
export const AcceptInvite = lazy(() => import("@/pages/AcceptInvite"));

// AUTENTICAÇÃO & ONBOARDING
export const Auth = lazy(() => import("@/pages/Auth"));
export const Onboarding = lazy(() => import("@/pages/Onboarding"));
export const Profile = lazy(() => import("@/pages/Profile"));
export const Landing = lazy(() => import("@/pages/Landing"));
export const LandingV2 = lazy(() => import("@/pages/LandingV2"));
export const Radar = lazy(() => import("@/pages/Radar"));
export const NotFound = lazy(() => import("@/pages/NotFound"));

// PRIVACIDADE (P08 - LGPD)
export const Privacidade = lazy(() => import("@/pages/Privacidade"));

// SPRINTS 7, 16, 17, 18 — Enterprise & Compliance UIs
export const AdminFairness = lazy(() => import("@/pages/AdminFairness"));
export const AdminApiKeys = lazy(() => import("@/pages/AdminApiKeys"));
export const MeusDados = lazy(() => import("@/pages/MeusDados"));
export const MinhasCredenciais = lazy(() => import("@/pages/MinhasCredenciais"));

// SaaS contracting (público)
export const Contratar = lazy(() => import("@/pages/Contratar"));
export const ContratarSucesso = lazy(() => import("@/pages/ContratarSucesso"));
export const GestorConvites = lazy(() => import("@/pages/GestorConvites"));
