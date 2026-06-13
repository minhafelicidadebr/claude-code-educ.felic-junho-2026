/**
 * flags — Feature flags tipadas
 *
 * Regra C7/rollback: toda mudança crítica precisa de caminho de reversão.
 * Flags dão esse caminho sem deploy: desligar a flag restaura o comportamento
 * anterior.
 *
 * Resolução (maior precedência primeiro):
 *   1. localStorage `flag:<nome>` = 'on' | 'off'  (dev/QA por navegador)
 *   2. env `VITE_FLAG_<NOME_EM_CAPS>` = 'true' | 'false'
 *   3. default do registro
 *
 * Registrar toda flag aqui — flag não registrada é erro de compilação.
 */

const FLAG_DEFAULTS = {
  /** Modo Fundação: trilho único de onboarding (check-in → diagnóstico → COPSOQ → NR-1). */
  'foundation-mode': false,
  /** Contratos de serviço em modo 'enforce' (default: report-only). */
  'service-contracts-enforce': false,
  /** Centro de Comando da Gestão no dashboard (Liga das Gestões — COPSOQ/Playbook/NR-1). */
  'gestao-command-center': false,
} as const;

export type FlagName = keyof typeof FLAG_DEFAULTS;

export function isFlagEnabled(name: FlagName): boolean {
  // 1. Override local (dev/QA)
  if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
    const local = window.localStorage.getItem(`flag:${name}`);
    if (local === 'on') return true;
    if (local === 'off') return false;
  }

  // 2. Variável de ambiente do build
  const envKey = `VITE_FLAG_${name.toUpperCase().replace(/-/g, '_')}`;
  const env = (import.meta.env as Record<string, string | undefined>)[envKey];
  if (env === 'true') return true;
  if (env === 'false') return false;

  // 3. Default
  return FLAG_DEFAULTS[name];
}

/** Lista as flags registradas com seu valor resolvido (telas de admin/debug). */
export function listFlags(): Array<{ name: FlagName; enabled: boolean; default: boolean }> {
  return (Object.keys(FLAG_DEFAULTS) as FlagName[]).map((name) => ({
    name,
    enabled: isFlagEnabled(name),
    default: FLAG_DEFAULTS[name],
  }));
}
