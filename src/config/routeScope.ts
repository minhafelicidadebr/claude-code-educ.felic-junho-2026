/**
 * Escopo do piloto por rota — versão executável de
 * docs/game-felicidade/MAPA_TELAS_PILOTO.md (o teste
 * scripts/route-scope.test.ts garante que código, rotas e doc não divergem).
 *
 * - `nucleo`:    recebe investimento no piloto.
 * - `congelada`: continua no ar como está; só correção de bug/segurança.
 * - `sistema`:   redirecionamento ou fallback, sem tela própria.
 *
 * Chave terminada em `/*` cobre a rota base e todas as filhas.
 */
export type RouteScope = "nucleo" | "congelada" | "sistema";

export interface RouteScopeEntry {
  scope: RouteScope;
  group: string;
}

const g = (scope: RouteScope, group: string, paths: string[]) =>
  paths.map((p) => [p, { scope, group }] as const);

export const ROUTE_SCOPE: Readonly<Record<string, RouteScopeEntry>> = Object.fromEntries([
  ...g("nucleo", "Entrada e conta", ["/", "/auth", "/onboarding", "/convite/:token", "/privacidade", "/meus-dados"]),
  ...g("nucleo", "Temporada (estudante)", ["/dashboard", "/guia-da-temporada", "/missoes", "/checkin", "/perfil", "/notificacoes"]),
  ...g("nucleo", "Mentor", ["/turma", "/loop-semanal", "/semana-tematica", "/devolutivas"]),
  ...g("nucleo", "Gestor", ["/painel-impacto", "/org/dashboard", "/gestor/convites", "/setup/escola", "/setup/lancamento"]),
  ...g("nucleo", "Diagnóstico", ["/diagnosticos", "/diagnosticos/:id", "/survey/:token", "/gestao-psicossocial"]),
  ...g("nucleo", "Operação mínima", ["/admin/usuarios", "/admin/temporadas", "/admin/saude", "/admin/audit-log"]),
  ...g("congelada", "Gamificação extra", ["/scoreboard", "/loja", "/missoes-coletivas"]),
  ...g("congelada", "Conteúdo", ["/academia/*", "/praticas", "/bemestartv", "/ferramentas/*", "/educar", "/eventos"]),
  ...g("congelada", "Comunidade e impacto", ["/embaixadoria", "/projetos-ods", "/vitrine", "/circulos-restaurativos", "/familia", "/mapa-territorial", "/reciclo"]),
  ...g("congelada", "IA conversacional", ["/ia-mentora"]),
  ...g("congelada", "NR-1 empresa", ["/bem-estar-trabalho", "/nr1-compliance", "/radar", "/relatorios"]),
  ...g("congelada", "Certificação", ["/certificacao", "/credenciais"]),
  ...g("congelada", "Comercial", ["/contratar", "/contratar/sucesso", "/landing", "/florescer-os", "/game"]),
  ...g("congelada", "Admin avançado", ["/admin/analytics", "/admin/ai-observatory", "/admin/billing", "/admin/fairness", "/admin/api-keys"]),
  ...g("sistema", "Redirecionamento e fallback", ["/login", "/florescer", "*"]),
]);

/** Classificação de uma rota declarada (ex.: "/academia/:courseId"). */
export function routeScope(path: string): RouteScopeEntry | undefined {
  if (ROUTE_SCOPE[path]) return ROUTE_SCOPE[path];
  const prefix = Object.keys(ROUTE_SCOPE)
    .filter((k) => k.endsWith("/*"))
    .find((k) => path === k.slice(0, -2) || path.startsWith(k.slice(0, -1)));
  return prefix ? ROUTE_SCOPE[prefix] : undefined;
}
