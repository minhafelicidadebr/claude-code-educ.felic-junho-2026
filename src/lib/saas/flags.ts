/**
 * Flags da base SaaS (Fase 6). TUDO DESLIGADO até a dona decidir pacotes e
 * marca por instituição. Ligar uma flag é uma mudança de código revisada em
 * PR, de propósito: não há env nem tabela que ligue isso em produção.
 */
export const SAAS_FLAGS = {
  /** Aplica as cores de `tenant_branding` no tema do app (useTenantBranding). */
  tenantTheme: false,
  /** FeatureGate passa a bloquear recurso fora do plano (desligado = tudo liberado, como hoje). */
  planEnforcement: false,
  /** Relatório COPSOQ/NR-1 em PDF com nome e cor da organização (rodapé mantém produto + instituto). */
  pdfBranding: false,
} as const;

export type SaasFlag = keyof typeof SAAS_FLAGS;

export function isSaasFlagOn(flag: SaasFlag, flags: Readonly<Record<SaasFlag, boolean>> = SAAS_FLAGS): boolean {
  return flags[flag] === true;
}
