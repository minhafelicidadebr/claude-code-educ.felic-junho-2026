import { describe, it, expect, afterEach, vi } from 'vitest';
import { renderHook } from '@testing-library/react';
import {
  ProductModeProvider,
  useProductMode,
  assertActionAllowed,
  DemoModeBlockedError,
} from './ProductModeContext';

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('ProductModeContext', () => {
  it('default (sem VITE_PRODUCT_MODE definido) é production — fail-safe', () => {
    vi.stubEnv('VITE_PRODUCT_MODE', '');
    const { result } = renderHook(() => useProductMode(), { wrapper: ProductModeProvider });
    expect(result.current.mode).toBe('production');
    expect(result.current.isProduction).toBe(true);
    expect(result.current.isNonProduction).toBe(false);
  });

  it('resolve demo corretamente', () => {
    vi.stubEnv('VITE_PRODUCT_MODE', 'demo');
    const { result } = renderHook(() => useProductMode(), { wrapper: ProductModeProvider });
    expect(result.current.mode).toBe('demo');
    expect(result.current.isDemo).toBe(true);
    expect(result.current.isNonProduction).toBe(true);
  });

  it('resolve pilot corretamente', () => {
    vi.stubEnv('VITE_PRODUCT_MODE', 'pilot');
    const { result } = renderHook(() => useProductMode(), { wrapper: ProductModeProvider });
    expect(result.current.mode).toBe('pilot');
    expect(result.current.isPilot).toBe(true);
    expect(result.current.isNonProduction).toBe(true);
  });

  it('é case-insensitive e aceita espaços em volta', () => {
    vi.stubEnv('VITE_PRODUCT_MODE', '  DEMO  ');
    const { result } = renderHook(() => useProductMode(), { wrapper: ProductModeProvider });
    expect(result.current.mode).toBe('demo');
  });

  it('valor desconhecido cai em production (fail-safe, nunca quebra)', () => {
    vi.stubEnv('VITE_PRODUCT_MODE', 'algo-invalido');
    const { result } = renderHook(() => useProductMode(), { wrapper: ProductModeProvider });
    expect(result.current.mode).toBe('production');
  });

  it('useProductMode fora do provider lança erro claro', () => {
    expect(() => renderHook(() => useProductMode())).toThrow(/ProductModeProvider/);
  });
});

describe('assertActionAllowed', () => {
  it('bloqueia em modo demo', () => {
    expect(() => assertActionAllowed('demo', 'cobrar cartão')).toThrow(DemoModeBlockedError);
  });

  it('permite em pilot', () => {
    expect(() => assertActionAllowed('pilot', 'cobrar cartão')).not.toThrow();
  });

  it('permite em production', () => {
    expect(() => assertActionAllowed('production', 'cobrar cartão')).not.toThrow();
  });
});
