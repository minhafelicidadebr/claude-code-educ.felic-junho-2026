import { lazy } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { Role } from "@/lib/types";
import { getRouteRoles, type SchoolRoutePath } from "@/config/routePermissions";
import {
  LazyRoute, PublicRoute, ProtectedRoute, GuardedRoute, OnboardingRoute,
} from "./RouteWrappers";
import {
  Landing, LandingV2, Auth, Dashboard, SeasonGuide, Missions, Profile, Scoreboard,
  Ferramentas, Diagnosticos, Academia, IAMentora, Loja, CheckIn,
  Onboarding, NotFound, PsychosocialDashboard, BemEstarTV,
  MinhaTurma, Praticas, DashboardMultiNivel, AdminHealth,
  AdminUsers, MissoesColetivas, Embaixadoria, Notificacoes,
  ProjetosODS, VitrinePraticas, EventosComunidade, EscolaDePais,
  MapaTerritorial, LoopSemanal, AdminSeasons, Certificacao,
  Relatorios, SemanaTematica, DevolutivasIA, CirculosRestaurativos,
  Reciclo, Privacidade, BemEstarTrabalho, NR1Compliance,
  AdminBilling, OrgDashboard, SetupEscola, LancamentoEscola, AcceptInvite,
  AdminAnalytics, AdminAIObservatory, AdminAuditLog,
  AdminFairness, AdminApiKeys, MeusDados, MinhasCredenciais,
  Contratar, ContratarSucesso, GestorConvites, SurveyPublicPage, Radar,
} from "@/lib/lazy-pages";

// Demonstração local isolada (dados sintéticos). Em produção, import.meta.env.DEV
// é false e o import dinâmico é eliminado do bundle.
const DemoSuaSemana = import.meta.env.DEV ? lazy(() => import("@/pages/DemoSuaSemana")) : null;

// Helper to reduce boilerplate
const P = ({ children }: { children: React.ReactNode }) => (
  <LazyRoute><ProtectedRoute>{children}</ProtectedRoute></LazyRoute>
);

const G = ({ roles, children }: { roles: Role[]; children: React.ReactNode }) => (
  <LazyRoute><GuardedRoute allowedRoles={roles}>{children}</GuardedRoute></LazyRoute>
);

const GESTAO = [Role.GESTOR_ESCOLAR, Role.ADMIN_REDE] as const;
const GESTAO_PROF = [Role.PROFESSOR_MENTOR, Role.GESTOR_ESCOLAR, Role.ADMIN_REDE] as const;
const ADMIN_ONLY = [Role.ADMIN_REDE] as const;

// The same policy path supplies menu eligibility and direct URL access.
const S = ({ path, children }: { path: SchoolRoutePath; children: React.ReactNode }) => (
  <G roles={getRouteRoles(path)}>{children}</G>
);

const AppRoutes = () => (
  <Routes>
    {/* ── Público ── */}
    <Route path="/" element={<LazyRoute><Landing /></LazyRoute>} />
    <Route path="/landing" element={<LazyRoute><Landing /></LazyRoute>} />
    <Route path="/florescer-os" element={<LazyRoute><LandingV2 /></LazyRoute>} />
    <Route path="/florescer" element={<Navigate to="/florescer-os" replace />} />
    <Route path="/game" element={<LazyRoute><Landing /></LazyRoute>} />
    <Route path="/guia-da-temporada" element={<LazyRoute><SeasonGuide /></LazyRoute>} />
    {/* Demonstração sintética "Sua semana": só existe no build de desenvolvimento. */}
    {import.meta.env.DEV && DemoSuaSemana && (
      <Route path="/demo/sua-semana" element={<LazyRoute><DemoSuaSemana /></LazyRoute>} />
    )}
    <Route path="/auth" element={<LazyRoute><PublicRoute><Auth /></PublicRoute></LazyRoute>} />
    <Route path="/login" element={<Navigate to="/auth" replace />} />
    <Route path="/onboarding" element={<LazyRoute><OnboardingRoute><Onboarding /></OnboardingRoute></LazyRoute>} />
    <Route path="/privacidade" element={<LazyRoute><Privacidade /></LazyRoute>} />
    <Route path="/convite/:token" element={<LazyRoute><AcceptInvite /></LazyRoute>} />
    <Route path="/contratar" element={<LazyRoute><Contratar /></LazyRoute>} />
    <Route path="/contratar/sucesso" element={<LazyRoute><ContratarSucesso /></LazyRoute>} />
    <Route path="/survey/:token" element={<LazyRoute><SurveyPublicPage /></LazyRoute>} />
    <Route path="/radar" element={<LazyRoute><Radar /></LazyRoute>} />

    {/* ── Principal ── */}
    <Route path="/dashboard" element={<P><Dashboard /></P>} />
    <Route path="/missoes" element={<P><Missions /></P>} />
    <Route path="/scoreboard" element={<P><Scoreboard /></P>} />
    <Route path="/loja" element={<P><Loja /></P>} />
    <Route path="/checkin" element={<P><CheckIn /></P>} />
    <Route path="/notificacoes" element={<P><Notificacoes /></P>} />
    <Route path="/perfil" element={<P><Profile /></P>} />

    {/* ── Aprendizagem ── */}
    <Route path="/ferramentas" element={<P><Ferramentas /></P>} />
    <Route path="/ferramentas/:id" element={<P><Ferramentas /></P>} />
    <Route path="/diagnosticos" element={<S path="/diagnosticos"><Diagnosticos /></S>} />
    <Route path="/diagnosticos/:id" element={<S path="/diagnosticos"><Diagnosticos /></S>} />
    <Route path="/educar" element={<P><Academia /></P>} />
    <Route path="/academia" element={<P><Academia /></P>} />
    <Route path="/academia/:courseId" element={<P><Academia /></P>} />
    <Route path="/academia/:courseId/:moduleId" element={<P><Academia /></P>} />
    <Route path="/praticas" element={<P><Praticas /></P>} />
    <Route path="/bemestartv" element={<P><BemEstarTV /></P>} />
    <Route path="/ia-mentora" element={<S path="/ia-mentora"><IAMentora /></S>} />

    {/* ── Comunidade ── */}
    <Route path="/turma" element={<S path="/turma"><MinhaTurma /></S>} />
    <Route path="/missoes-coletivas" element={<P><MissoesColetivas /></P>} />
    <Route path="/embaixadoria" element={<S path="/embaixadoria"><Embaixadoria /></S>} />
    <Route path="/projetos-ods" element={<S path="/projetos-ods"><ProjetosODS /></S>} />
    <Route path="/eventos" element={<P><EventosComunidade /></P>} />
    <Route path="/vitrine" element={<P><VitrinePraticas /></P>} />
    <Route path="/circulos-restaurativos" element={<P><CirculosRestaurativos /></P>} />

    {/* ── Ferramentas extras ── */}
    <Route path="/familia" element={<S path="/familia"><EscolaDePais /></S>} />
    <Route path="/loop-semanal" element={<S path="/loop-semanal"><LoopSemanal /></S>} />
    <Route path="/semana-tematica" element={<S path="/semana-tematica"><SemanaTematica /></S>} />

    {/* ── Corporativo (NR-1) ── */}
    <Route path="/bem-estar-trabalho" element={<G roles={[...GESTAO_PROF]}><BemEstarTrabalho /></G>} />
    <Route path="/nr1-compliance" element={<G roles={[...GESTAO_PROF]}><NR1Compliance /></G>} />

    {/* ── Gestão ── */}
    <Route path="/painel-impacto" element={<G roles={[Role.ESTUDANTE, Role.LIDER_ESTUDANTIL, ...GESTAO_PROF]}><DashboardMultiNivel /></G>} />
    <Route path="/devolutivas" element={<G roles={[...GESTAO_PROF]}><DevolutivasIA /></G>} />
    <Route path="/gestao-psicossocial" element={<G roles={getRouteRoles('/gestao-psicossocial')}><PsychosocialDashboard /></G>} />
    <Route path="/psychosocial-dashboard" element={<G roles={getRouteRoles('/psychosocial-dashboard')}><PsychosocialDashboard /></G>} />
    <Route path="/mapa-territorial" element={<G roles={[...GESTAO]}><MapaTerritorial /></G>} />
    <Route path="/certificacao" element={<G roles={[...GESTAO]}><Certificacao /></G>} />
    <Route path="/relatorios" element={<G roles={[...GESTAO_PROF]}><Relatorios /></G>} />
    <Route path="/reciclo" element={<G roles={[...ADMIN_ONLY]}><Reciclo /></G>} />

    {/* ── Admin ── */}
    <Route path="/admin/temporadas" element={<G roles={[...ADMIN_ONLY]}><AdminSeasons /></G>} />
    <Route path="/admin/usuarios" element={<G roles={[Role.ADMIN_REDE, Role.GESTOR_ESCOLAR]}><AdminUsers /></G>} />
    <Route path="/admin/saude" element={<G roles={[...ADMIN_ONLY]}><AdminHealth /></G>} />
    <Route path="/admin/analytics" element={<G roles={[...ADMIN_ONLY]}><AdminAnalytics /></G>} />
    <Route path="/admin/ai-observatory" element={<G roles={[...ADMIN_ONLY]}><AdminAIObservatory /></G>} />
    <Route path="/admin/audit-log" element={<G roles={[...ADMIN_ONLY]}><AdminAuditLog /></G>} />
    <Route path="/admin/billing" element={<G roles={[Role.GESTOR_ESCOLAR, Role.ADMIN_REDE]}><AdminBilling /></G>} />
    <Route path="/admin/fairness" element={<G roles={[...ADMIN_ONLY]}><AdminFairness /></G>} />
    <Route path="/admin/api-keys" element={<G roles={[Role.GESTOR_ESCOLAR, Role.ADMIN_REDE]}><AdminApiKeys /></G>} />

    {/* ── Cidadania de dados (LGPD + W3C VC) ── */}
    <Route path="/meus-dados" element={<P><MeusDados /></P>} />
    <Route path="/credenciais" element={<P><MinhasCredenciais /></P>} />

    {/* ── SaaS / Rede ── */}
    <Route path="/org/dashboard" element={<G roles={[...ADMIN_ONLY]}><OrgDashboard /></G>} />
    <Route path="/setup/escola" element={<G roles={[Role.GESTOR_ESCOLAR]}><SetupEscola /></G>} />
    <Route path="/setup/lancamento" element={<G roles={[Role.GESTOR_ESCOLAR]}><LancamentoEscola /></G>} />
    <Route path="/gestor/convites" element={<G roles={[Role.GESTOR_ESCOLAR, Role.ADMIN_REDE]}><GestorConvites /></G>} />


    {/* ── 404 ── */}
    <Route path="*" element={<LazyRoute><NotFound /></LazyRoute>} />
  </Routes>
);

export default AppRoutes;
