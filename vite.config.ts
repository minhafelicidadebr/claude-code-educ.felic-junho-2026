import { defineConfig, loadEnv, type Plugin } from "vite";
import { readFileSync } from "node:fs";
import { assertBuildTarget, isManagedCloudBuild, isManagedCloudEnvironment, resolveSupabaseConfig } from "./src/integrations/supabase/config";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";
import { VitePWA } from "vite-plugin-pwa";

// https://vitejs.dev/config/
export default defineConfig(({ mode, command }) => {
  const env = { ...loadEnv(mode, process.cwd(), ''), ...process.env };
  if (command === 'build' && isManagedCloudBuild(process.argv)) {
    env.VITE_GAME_HOSTED_BUILD = 'true';
  }
  if (isManagedCloudEnvironment(env) && mode !== 'production') {
    const production = loadEnv('production', process.cwd(), 'VITE_SUPABASE_');
    for (const key of ['VITE_SUPABASE_PROJECT_ID', 'VITE_SUPABASE_URL', 'VITE_SUPABASE_PUBLISHABLE_KEY'] as const) {
      env[key] ??= production[key];
    }
  }
  assertBuildTarget(env, command, mode);
  const config = resolveSupabaseConfig(env);
  const managedCloud = isManagedCloudEnvironment(env);
  return ({
  // The generated client treats DEV as a local-only connection. Hosted previews
  // must use the same client checks as a release, without changing that client.
  define: managedCloud ? {
    'import.meta.env.VITE_GAME_HOSTED_BUILD': JSON.stringify('true'),
    'import.meta.env.DEV': 'false',
    'import.meta.env.VITE_SUPABASE_PROJECT_ID': JSON.stringify(env.VITE_SUPABASE_PROJECT_ID),
    'import.meta.env.VITE_SUPABASE_URL': JSON.stringify(config.url),
    'import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY': JSON.stringify(config.publicKey),
  } : {},
  server: {
    host: "::",
    // 8080 é o padrão (Lovable); PORT permite rodar em porta alternativa
    // quando 8080 já está ocupada (ex.: preview do Claude Code).
    port: Number(process.env.PORT) || 8080,
  },
  plugins: [
    {
      name: 'game-build-target',
      generateBundle() {
        this.emitFile({ type: 'asset', fileName: 'game-build-target.json', source: JSON.stringify({ target: config.target, url: config.url }) });
      },
      configurePreviewServer(server) {
        const metadata = JSON.parse(readFileSync(path.resolve(server.config.root, server.config.build.outDir, 'game-build-target.json'), 'utf8'));
        if (metadata.target !== config.target || metadata.url !== config.url || (!managedCloud && metadata.target !== 'local')) {
          throw new Error('Preview exige artefato construído para o mesmo Supabase local.');
        }
      },
    } satisfies Plugin,
    react(),
    mode === "development" && componentTagger(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["favicon.ico", "robots.txt", "placeholder.svg"],
      workbox: {
        globPatterns: ["**/*.{js,css,html,ico,png,svg,woff2}"],
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024, // 5 MiB
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/.*\.supabase\.co\/storage/,
            handler: "CacheFirst",
            options: {
              cacheName: "supabase-storage",
              expiration: {
                maxEntries: 100,
                maxAgeSeconds: 604800, // 7 days
              },
            },
          },
          {
            urlPattern: /^https:\/\/.*\.supabase\.co\/rest\/v1/,
            handler: "StaleWhileRevalidate",
            options: {
              cacheName: "supabase-api",
              expiration: {
                maxEntries: 50,
                maxAgeSeconds: 300,
              },
            },
          },
          {
            urlPattern: /^https:\/\/.*\.supabase\.co\/storage\/v1\/object\//,
            handler: "NetworkOnly",
            options: {
              backgroundSync: {
                name: "evidence-upload-queue",
                options: { maxRetentionTime: 24 * 60 },
              },
            },
          },
          {
            urlPattern: /^https:\/\/.*\.supabase\.co\/rest\/v1\/(check_ins|missions_completed|evidence_items)/,
            handler: "NetworkOnly",
            options: {
              backgroundSync: {
                name: "data-mutations-queue",
                options: { maxRetentionTime: 24 * 60 },
              },
            },
          },
        ],
      },
      manifest: {
        name: "Game da Felicidade",
        short_name: "Game Felicidade",
        description: "Plataforma gamificada de ciência da felicidade para escolas",
        theme_color: "#0D9488",
        background_color: "#0B0F14",
        display: "standalone",
        start_url: "/",
        icons: [
          { src: "/placeholder.svg", sizes: "192x192", type: "image/svg+xml" },
          { src: "/placeholder.svg", sizes: "512x512", type: "image/svg+xml" },
        ],
      },
    }),
  ].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react': ['react', 'react-dom', 'react-router-dom'],
          'vendor-ui': ['framer-motion'],
          'vendor-data': ['@tanstack/react-query', '@supabase/supabase-js'],
          'vendor-charts': ['recharts'],
          'vendor-form': ['react-hook-form', '@hookform/resolvers', 'zod'],
        },
      },
    },
    chunkSizeWarningLimit: 1000,
  },
  });
});
