/**
 * Marca da instituição nos PDFs (base SaaS, Fase 6).
 *
 * Puro: converte o `tenant_branding` (cores HSL do tema) em cores RGB para
 * o jsPDF, com fallback para a marca-produto quando não há branding ou a
 * cor não garante leitura de texto branco no cabeçalho (WCAG AA, 4.5:1).
 * A marca-produto e o endosso do instituto continuam no rodapé (BRAND).
 */
import { BRAND } from '@/lib/brand';
import type { TenantBranding } from '@/hooks/useTenantBranding';

export type Rgb = [number, number, number];

export interface PdfBranding {
  /** Nome da instituição cliente; null = relatório sem marca de terceiro. */
  institutionName: string | null;
  logoUrl: string | null;
  /** Cor do cabeçalho e dos títulos de seção. */
  primary: Rgb;
  productName: string;
  endorsement: string;
}

/** Verde-petróleo atual dos relatórios NR-1. */
export const DEFAULT_PDF_PRIMARY: Rgb = [15, 118, 110];
export const MIN_HEADER_CONTRAST = 4.5;

/** Aceita "174 72% 40%", "174, 72%, 40%" ou "hsl(174 72% 40%)". */
export function hslToRgb(input: string | null | undefined): Rgb | null {
  if (!input) return null;
  const m = input.trim().match(/^(?:hsl\()?\s*(-?\d+(?:\.\d+)?)(?:deg)?[\s,]+(\d+(?:\.\d+)?)%[\s,]+(\d+(?:\.\d+)?)%\s*\)?$/i);
  if (!m) return null;
  const h = ((Number(m[1]) % 360) + 360) % 360;
  const s = Number(m[2]) / 100;
  const l = Number(m[3]) / 100;
  if (s > 1 || l > 1) return null;
  const k = (n: number) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return [Math.round(f(0) * 255), Math.round(f(8) * 255), Math.round(f(4) * 255)];
}

function relativeLuminance([r, g, b]: Rgb): number {
  const ch = (v: number) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * ch(r) + 0.7152 * ch(g) + 0.0722 * ch(b);
}

/** Razão de contraste WCAG entre duas cores (1 a 21). */
export function contrastRatio(a: Rgb, b: Rgb): number {
  const [hi, lo] = [relativeLuminance(a), relativeLuminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** Razão de contraste WCAG entre a cor e o branco. */
export function contrastWithWhite(rgb: Rgb): number {
  return 1.05 / (relativeLuminance(rgb) + 0.05);
}

export function resolvePdfBranding(
  tenant: Pick<TenantBranding, 'display_name' | 'logo_url' | 'primary_hsl'> | null | undefined,
): PdfBranding {
  const base = { productName: BRAND.name, endorsement: BRAND.institute };
  if (!tenant) return { ...base, institutionName: null, logoUrl: null, primary: DEFAULT_PDF_PRIMARY };

  const rgb = hslToRgb(tenant.primary_hsl);
  const primary = rgb && contrastWithWhite(rgb) >= MIN_HEADER_CONTRAST ? rgb : DEFAULT_PDF_PRIMARY;
  const name = tenant.display_name?.trim() || null;
  return { ...base, institutionName: name, logoUrl: tenant.logo_url || null, primary };
}

/** Aceita "#0f766e" ou "0f766e" (organizations.primary_color guarda HEX). */
export function hexToRgb(input: string | null | undefined): Rgb | null {
  const m = input?.trim().match(/^#?([0-9a-f]{6})$/i);
  if (!m) return null;
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/**
 * Marca da ORGANIZAÇÃO (rede/empresa) nos PDFs de NR-1, que são por
 * organização e não por escola. Mesmo piso de contraste do cabeçalho.
 */
export function resolveOrgPdfBranding(
  org: { name?: string | null; logo_url?: string | null; primary_color?: string | null } | null | undefined,
): PdfBranding {
  const base = { productName: BRAND.name, endorsement: BRAND.institute };
  if (!org) return { ...base, institutionName: null, logoUrl: null, primary: DEFAULT_PDF_PRIMARY };
  const rgb = hexToRgb(org.primary_color);
  const primary = rgb && contrastWithWhite(rgb) >= MIN_HEADER_CONTRAST ? rgb : DEFAULT_PDF_PRIMARY;
  return { ...base, institutionName: org.name?.trim() || null, logoUrl: org.logo_url || null, primary };
}

/** Linha de rodapé: instituição (se houver) · produto · endosso. */
export function pdfEndorsementLine(b: PdfBranding): string {
  return [b.institutionName, b.productName, b.endorsement].filter(Boolean).join(' · ');
}
