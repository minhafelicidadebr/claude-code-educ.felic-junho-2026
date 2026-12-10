/**
 * Tema da instituição (white label) com piso de acessibilidade.
 *
 * Puro: recebe as cores HSL de `tenant_branding` e devolve só as variáveis
 * CSS seguras de aplicar. Uma cor de cliente nunca pode deixar texto
 * ilegível (WCAG AA, 4.5:1):
 * - `--primary`/`--accent`: o texto sobre elas (`--*-foreground`) é escolhido
 *   aqui (branco ou quase-preto, o que contrastar mais); se nenhum chega a
 *   4.5:1, a cor do cliente é descartada e fica a do produto.
 * - `--background`/`--foreground`: só entram juntas e se o par passar.
 * - `--secondary`: entra se for HSL válido (fundo de superfícies, texto usa
 *   `--secondary-foreground` do produto, então exige contraste com ele).
 * Formato inválido é ignorado, nunca lança.
 */
import { contrastRatio, hslToRgb, type Rgb } from '@/lib/pdf/pdf-branding';
import type { TenantBranding } from '@/hooks/useTenantBranding';

export const MIN_TEXT_CONTRAST = 4.5;

/** Mesmos tons de texto do tema do produto (index.css). */
const LIGHT_TEXT = { hsl: '0 0% 100%', rgb: [255, 255, 255] as Rgb };
const DARK_TEXT = { hsl: '222 47% 5%', rgb: hslToRgb('222 47% 5%') as Rgb };
/** --secondary-foreground do produto (modo escuro, o padrão). */
const PRODUCT_SECONDARY_FG: Rgb = hslToRgb('210 40% 98%') as Rgb;

export type TenantThemeColors = Pick<
  TenantBranding,
  'primary_hsl' | 'secondary_hsl' | 'accent_hsl' | 'background_hsl' | 'foreground_hsl'
>;

export interface TenantThemeResult {
  /** Variáveis CSS para aplicar no :root (sem o "hsl()", formato shadcn). */
  vars: Record<string, string>;
  /** Cores do cliente descartadas, com o motivo (para o admin ver). */
  rejected: Array<{ token: string; reason: 'formato' | 'contraste' }>;
}

function bestText(bg: Rgb) {
  const light = contrastRatio(bg, LIGHT_TEXT.rgb);
  const dark = contrastRatio(bg, DARK_TEXT.rgb);
  return light >= dark ? { ...LIGHT_TEXT, ratio: light } : { ...DARK_TEXT, ratio: dark };
}

function normalize(hsl: string): string {
  return hsl.trim().replace(/^hsl\(|\)$/gi, '').replace(/,/g, ' ').replace(/\s+/g, ' ').replace(/deg/i, '');
}

export function buildTenantTheme(colors: TenantThemeColors | null | undefined): TenantThemeResult {
  const vars: Record<string, string> = {};
  const rejected: TenantThemeResult['rejected'] = [];
  if (!colors) return { vars, rejected };

  for (const [token, value] of [['primary', colors.primary_hsl], ['accent', colors.accent_hsl]] as const) {
    if (!value) continue;
    const rgb = hslToRgb(value);
    if (!rgb) { rejected.push({ token, reason: 'formato' }); continue; }
    const text = bestText(rgb);
    if (text.ratio < MIN_TEXT_CONTRAST) { rejected.push({ token, reason: 'contraste' }); continue; }
    vars[`--${token}`] = normalize(value);
    vars[`--${token}-foreground`] = text.hsl;
  }

  if (colors.secondary_hsl) {
    const rgb = hslToRgb(colors.secondary_hsl);
    if (!rgb) rejected.push({ token: 'secondary', reason: 'formato' });
    else if (contrastRatio(rgb, PRODUCT_SECONDARY_FG) < MIN_TEXT_CONTRAST) rejected.push({ token: 'secondary', reason: 'contraste' });
    else vars['--secondary'] = normalize(colors.secondary_hsl);
  }

  if (colors.background_hsl || colors.foreground_hsl) {
    const bg = hslToRgb(colors.background_hsl);
    const fg = hslToRgb(colors.foreground_hsl);
    if (!bg || !fg) rejected.push({ token: 'background', reason: 'formato' });
    else if (contrastRatio(bg, fg) < MIN_TEXT_CONTRAST) rejected.push({ token: 'background', reason: 'contraste' });
    else {
      vars['--background'] = normalize(colors.background_hsl);
      vars['--foreground'] = normalize(colors.foreground_hsl);
    }
  }
  return { vars, rejected };
}
