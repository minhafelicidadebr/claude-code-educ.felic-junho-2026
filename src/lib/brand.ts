/**
 * Identidade de marca — fonte única de verdade (Onda 15).
 *
 * Arquitetura de 3 camadas (decisão do founder, 2026-07-13):
 *  1. Instituto  → endosso institucional (PDFs, credenciais, rodapés)
 *  2. Marca-produto → o app/plataforma, domínio e comunicação geral
 *  3. Módulos    → nomes sérios em contexto compliance/B2B (Radar NR-1 etc.)
 *
 * "Game da Felicidade" substitui as marcas fragmentadas anteriores
 * ("Rede do Bem-Estar", "Florescer OS"). A palavra "florescimento"/
 * "florescer" segue livre como CONCEITO científico (flourishing/PERMA) —
 * não é mais nome de marca.
 */
export const BRAND = {
  /** Marca-produto (camada 2). */
  name: "Game da Felicidade",
  /** Forma curta para PWA/home-screen (iOS trunca nomes longos). */
  shortName: "Game Felicidade",
  /** Tagline institucional para <title>/OG. */
  tagline: "Ciência da Felicidade na Escola",
  /** Endosso institucional (camada 1). */
  institute: "Instituto Felicidade para Todos",
  instituteUrl: "https://www.felicidadeparatodos.com.br",
  /** Domínio canônico de produção. */
  domain: "https://game-da-felicidade.lovable.app",
} as const;
