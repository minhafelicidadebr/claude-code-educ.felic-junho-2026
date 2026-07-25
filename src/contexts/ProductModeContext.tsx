import React, { createContext, useContext, useMemo } from 'react';

/**
 * ProductModeProvider — Plano Master Plus, Onda 1 Frente B.
 *
 * Camada centralizada de modo operacional: demo | pilot | production.
 * Não confundir com o "Modo Demo" de DemoRoleBanner/demo-role.ts (que é
 * um admin visualizando o dashboard como outro papel) — são conceitos
 * independentes. Este provider governa se o AMBIENTE inteiro é uma
 * demonstração comercial, um piloto contratado ou produção real, e
 * qualquer tela/ação que precise se comportar diferente por isso deve
 * consumir daqui, não reimplementar a checagem.
 */
export type ProductMode = 'demo' | 'pilot' | 'production';

const VALID_MODES: ProductMode[] = ['demo', 'pilot', 'production'];

interface ProductModeContextValue {
  mode: ProductMode;
  isDemo: boolean;
  isPilot: boolean;
  isProduction: boolean;
  /** true fora de production — gatilho padrão pra badge/rotulagem. */
  isNonProduction: boolean;
}

const ProductModeContext = createContext<ProductModeContextValue | undefined>(undefined);

function resolveProductMode(): ProductMode {
  const raw = String(import.meta.env.VITE_PRODUCT_MODE ?? 'production').toLowerCase().trim();
  if ((VALID_MODES as string[]).includes(raw)) return raw as ProductMode;
  if (raw !== '') {
    // eslint-disable-next-line no-console
    console.warn(`VITE_PRODUCT_MODE inválido ("${raw}") — usando "production" (fail-safe).`);
  }
  return 'production';
}

export const ProductModeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const value = useMemo<ProductModeContextValue>(() => {
    const mode = resolveProductMode();
    return {
      mode,
      isDemo: mode === 'demo',
      isPilot: mode === 'pilot',
      isProduction: mode === 'production',
      isNonProduction: mode !== 'production',
    };
  }, []);

  return <ProductModeContext.Provider value={value}>{children}</ProductModeContext.Provider>;
};

export function useProductMode(): ProductModeContextValue {
  const ctx = useContext(ProductModeContext);
  if (!ctx) throw new Error('useProductMode deve ser usado dentro de <ProductModeProvider>.');
  return ctx;
}

/** Lançada quando uma ação destrutiva/de cobrança é tentada em modo demo. */
export class DemoModeBlockedError extends Error {
  constructor(action: string) {
    super(`Ação bloqueada em modo demo: "${action}". Ambiente de demonstração não pode gerar efeito real.`);
    this.name = 'DemoModeBlockedError';
  }
}

/**
 * Guarda para ações destrutivas/de cobrança — chamar antes de executar,
 * não depois. Lança DemoModeBlockedError em modo demo; não faz nada em
 * pilot/production (pilot já é tenant real, sob contrato).
 */
export function assertActionAllowed(mode: ProductMode, action: string): void {
  if (mode === 'demo') throw new DemoModeBlockedError(action);
}
