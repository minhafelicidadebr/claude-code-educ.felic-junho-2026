import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react-swc";
import path from "path";

// Config standalone: não reusa vite.config.ts para não carregar
// lovable-tagger e VitePWA no ambiente de teste. Aliases idênticos.
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./src/test/setup.ts"],
    include: [
      "src/**/*.{test,spec}.{ts,tsx}",
      "scripts/**/*.{test,spec}.ts",
      "supabase/functions/**/*.{test,spec}.ts",
    ],
    coverage: {
      provider: "v8",
      reporter: ["text", "html", "lcov"],
      include: ["src/hooks/**", "src/lib/**"],
      // Bancos de conteúdo estático (sem lógica) inflam o denominador
      // sem valor de teste — mesmo espírito de *-data.ts.
      exclude: [
        "src/lib/**/*-data.ts",
        "src/lib/**/*-bank.ts",
        "src/lib/**/*-catalog.ts",
        "src/lib/**/*-knowledge.ts",
        "src/lib/**/*-dynamics.ts",
        "src/lib/**/*-ptbr.ts",
        "src/lib/**/*-stats.ts",
        "src/lib/types.ts",
      ],
      thresholds: {
        // Meta do Bloco A: 60% em hooks/lib. Piso real hoje: 9,63%
        // de linhas (medido em 2026-07-06). O CI (Fase 4) falha se
        // cair abaixo disto — suba este número a cada PR que adiciona
        // cobertura, nunca o abaixe. Chegar a 60 é um objetivo de
        // vários PRs, não deste commit.
        lines: 9,
      },
    },
  },
});
