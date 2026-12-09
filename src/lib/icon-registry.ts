import type { ComponentType } from 'react';

/**
 * Leitura de ícone do lucide-react pelo nome (vindo de dados).
 * Uso: `(Lucide as unknown as IconRegistry)[nome] ?? Lucide.Circle`.
 * O `undefined` obriga a tratar nome desconhecido com fallback.
 */
export type IconRegistry = Record<string, ComponentType<{ className?: string }> | undefined>;
