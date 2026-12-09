/**
 * Catálogo das chaves de entitlement (tabela `plan_features`).
 *
 * Base SaaS (Fase 6): a UI só pode perguntar por chaves que existem no
 * seed do banco. O teste `features.test.ts` compara esta lista com as
 * migrations; chave nova entra aqui E numa migration, no mesmo PR.
 */
export const BOOLEAN_FEATURE_KEYS = [
  'ia_mentora',
  'diagnostics_perma',
  'diagnostics_via',
  'diagnostics_copsoq',
  'nr1_compliance',
  'pdf_reports',
  'white_label',
  'api_access',
] as const;

export const LIMIT_FEATURE_KEYS = ['max_users', 'max_classes', 'max_seasons'] as const;

export type BooleanFeatureKey = (typeof BOOLEAN_FEATURE_KEYS)[number];
export type LimitFeatureKey = (typeof LIMIT_FEATURE_KEYS)[number];
export type FeatureKey = BooleanFeatureKey | LimitFeatureKey;

export interface FeatureEntitlement {
  enabled: boolean;
  limit_value: number | null;
}

export type FeatureMap = Partial<Record<FeatureKey, FeatureEntitlement>>;

/** Fail-closed: chave ausente no plano = desligada. */
export function isFeatureEnabled(features: FeatureMap | null | undefined, key: BooleanFeatureKey): boolean {
  return features?.[key]?.enabled === true;
}

/** Limite do plano; `null` = sem limite cadastrado (não significa ilimitado na cobrança). */
export function featureLimit(features: FeatureMap | null | undefined, key: LimitFeatureKey): number | null {
  const f = features?.[key];
  return f?.enabled ? f.limit_value : null;
}
