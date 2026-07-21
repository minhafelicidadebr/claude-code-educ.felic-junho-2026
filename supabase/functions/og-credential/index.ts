/**
 * og-credential — Bloco E §2. Imagem OG dinâmica para /c/{id}.
 *
 * LIMITAÇÃO DOCUMENTADA (Bloco E permite explicitamente este fallback):
 * gera SVG, não PNG. LinkedIn/Twitter renderizam og:image em PNG/JPEG de
 * forma confiável; SVG tem suporte inconsistente entre crawlers de redes
 * sociais. Runtime Deno não tem satori+resvg prontos sem dependências
 * pesadas — para PNG real, a próxima etapa é rodar satori (layout) +
 * resvg-js ou @napi-rs/canvas num runtime com WASM completo (não testado
 * aqui). Até lá: servir SVG com content-type correto é honesto e
 * funcional para preview no navegador e for alguns crawlers (Slack,
 * Discord aceitam SVG; LinkedIn nem sempre).
 *
 * Cache: max-age 24h + invalidação por ?v=<updated_at>, conforme o bloco.
 */
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = { "Access-Control-Allow-Origin": "*" };

function escapeXml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderSvg(opts: {
  name: string;
  achievementName: string;
  issuerName: string;
  isInstitutional: boolean;
}): string {
  const { name, achievementName, issuerName, isInstitutional } = opts;
  const ribbon = isInstitutional
    ? `<rect x="0" y="590" width="1200" height="40" fill="#C79A3B" />
       <text x="600" y="616" font-family="IBM Plex Mono, monospace" font-size="16" font-weight="600"
         fill="#0E3B2E" text-anchor="middle" letter-spacing="4">ESCOLA QUE FLORESCE™</text>`
    : "";

  return `<svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="medal-glow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#C79A3B" stop-opacity="0.9" />
      <stop offset="100%" stop-color="#7A5B1E" stop-opacity="0.9" />
    </radialGradient>
  </defs>
  <rect width="1200" height="630" fill="#0E3B2E" />
  <circle cx="180" cy="300" r="130" fill="url(#medal-glow)" />
  <circle cx="180" cy="300" r="100" fill="#0E3B2E" />
  <text x="180" y="292" font-family="Fraunces, serif" font-size="22" font-weight="600" fill="#FAF7F0" text-anchor="middle">Florescer</text>
  <text x="180" y="320" font-family="IBM Plex Mono, monospace" font-size="13" fill="#C79A3B" text-anchor="middle" letter-spacing="3">OS</text>

  <text x="380" y="240" font-family="IBM Plex Mono, monospace" font-size="16" font-weight="600" fill="#2E7D5B" letter-spacing="2">CREDENCIAL VERIFICÁVEL</text>
  <text x="380" y="300" font-family="Fraunces, serif" font-size="44" font-weight="600" fill="#FAF7F0">${escapeXml(name)}</text>
  <text x="380" y="350" font-family="Sora, sans-serif" font-size="26" fill="#DCE5DF">${escapeXml(achievementName)}</text>
  <text x="380" y="390" font-family="IBM Plex Mono, monospace" font-size="15" fill="rgba(250,247,240,.6)">Emitido por ${escapeXml(issuerName)}</text>

  ${ribbon}
</svg>`;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  const url = new URL(req.url);
  const credentialId = url.searchParams.get("id");
  if (!credentialId) {
    return new Response("id obrigatório", { status: 400, headers: corsHeaders });
  }

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_PUBLISHABLE_KEY") ?? Deno.env.get("SUPABASE_ANON_KEY")!,
  );

  const { data, error } = await supabase.rpc("get_public_credential", {
    p_credential_id: credentialId,
  });

  const result = data as {
    found: boolean;
    subject_display_name?: string;
    achievement_name?: string;
    issuer_name?: string;
    credential_type?: string;
  };

  if (error || !result?.found) {
    // OG image genérica para credencial inválida/revogada — nunca 500
    // num crawler de rede social, sempre uma imagem, mesmo que neutra.
    const svg = renderSvg({
      name: "Credencial não encontrada",
      achievementName: "Verifique o link em /verificar",
      issuerName: "Game da Felicidade",
      isInstitutional: false,
    });
    return new Response(svg, {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "image/svg+xml", "Cache-Control": "public, max-age=300" },
    });
  }

  const svg = renderSvg({
    name: result.subject_display_name ?? "Titular da credencial",
    achievementName: result.achievement_name ?? "Credencial Game da Felicidade",
    issuerName: result.issuer_name ?? "Game da Felicidade",
    isInstitutional: result.credential_type === "school_certification",
  });

  return new Response(svg, {
    status: 200,
    headers: {
      ...corsHeaders,
      "Content-Type": "image/svg+xml",
      "Cache-Control": "public, max-age=86400",
    },
  });
});
