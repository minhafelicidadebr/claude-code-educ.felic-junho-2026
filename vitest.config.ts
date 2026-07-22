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
      // Edge functions (Deno) importam supabase-js via esm.sh — Node/Vitest só
      // resolve file:/data:, nunca https:. Redireciona pro pacote já instalado
      // (mesma família 2.x) só para o ambiente de teste; o runtime Deno real
      // continua usando o import esm.sh original, intocado.
      "https://esm.sh/@supabase/supabase-js@2.49.4": "@supabase/supabase-js",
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
        // Meta do Bloco A: 60% em hooks/lib. Piso real: 11,36% de linhas
        // (medido em 2026-07-11, Onda 6 — subiu de 9,63% com os testes de
        // vc-crypto). O CI falha se cair abaixo disto — suba a cada PR que
        // adiciona cobertura, nunca abaixe. 60 é objetivo de vários PRs.
        lines: 11,
      },
    },
  },
});
