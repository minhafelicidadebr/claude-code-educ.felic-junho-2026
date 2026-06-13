import { defineConfig } from 'vitest/config';
import path from 'path';

export default defineConfig({
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  test: {
    environment: 'node',
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
    coverage: {
      provider: 'v8',
      include: ['src/lib/**'],
      reporter: ['text', 'lcov'],
      // Ratchet: gate de cobertura por arquivo já testado. Ao testar um novo
      // módulo de src/lib, adicione-o aqui — o gate só aperta, nunca afrouxa.
      thresholds: {
        'src/lib/compliance-score.ts': { lines: 95, functions: 100, statements: 95 },
        'src/lib/copsoq-constants.ts': { lines: 90, functions: 90, statements: 90 },
        'src/lib/services/contracts.ts': { lines: 90, functions: 90, statements: 90 },
        'src/lib/flags.ts': { lines: 90, functions: 90, statements: 90 },
        'src/lib/foundation-trail.ts': { lines: 90, functions: 90, statements: 90 },
        'src/lib/billing/entitlementEngine.ts': { lines: 95, functions: 100, statements: 95 },
        'src/lib/billing/quotaPolicy.ts': { lines: 95, functions: 100, statements: 95 },
        'src/lib/nr1/copsoq-scoring.ts': { lines: 90, functions: 90, statements: 90 },
        'src/lib/recommendation/recommendationEngine.ts': { lines: 90, functions: 90, statements: 90 },
        'src/lib/driver-copsoq-nr1-map.ts': { lines: 90, functions: 90, statements: 90 },
        'src/lib/copsoq-playbook-matrix.ts': { lines: 90, functions: 100, statements: 90 },
        'src/lib/nr1/mte-psychosocial-factors-map.ts': { lines: 90, functions: 90, statements: 90 },
        'src/lib/nr1/copsoqPlaybookNr1Matrix.ts': { lines: 90, functions: 100, statements: 90 },
        'src/lib/ai/policyEngine.ts': { lines: 95, functions: 100, statements: 95 },
        'src/lib/ai/promptRegistry.ts': { lines: 90, functions: 100, statements: 90 },
        'src/lib/ai/modelRouter.ts': { lines: 95, functions: 100, statements: 95 },
        'src/lib/ai/usageContract.ts': { lines: 95, functions: 100, statements: 95 },
        'src/lib/diagnostic-access.ts': { lines: 95, functions: 100, statements: 95 },
        'src/lib/rbac.ts': { lines: 90, functions: 100, statements: 90 },
        'src/lib/nr1/actionPlanLifecycle.ts': { lines: 95, functions: 100, statements: 95 },
        'src/lib/compliance-snapshot.ts': { lines: 95, functions: 100, statements: 95 },
        'src/lib/gestao-command-center.ts': { lines: 95, functions: 100, statements: 95 },
        'src/lib/nr1/gro-roadmap.ts': { lines: 95, functions: 100, statements: 95 },
        'src/lib/analytics/groFunnel.ts': { lines: 95, functions: 100, statements: 95 },
        'src/lib/practices-data.ts': { lines: 70, functions: 100, statements: 70 },
      },
    },
  },
});
