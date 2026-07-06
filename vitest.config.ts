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
    include: ["src/**/*.{test,spec}.{ts,tsx}"],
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
        // Meta do Bloco A: 60% em hooks. Começa em 0 e sobe por PR
        // conforme a cobertura real cresce — nunca abaixe este número.
        lines: 0,
      },
    },
  },
});
