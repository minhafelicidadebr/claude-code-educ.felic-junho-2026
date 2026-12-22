import { describe, expect, it } from 'vitest';
import {
  DEFAULT_PDF_PRIMARY,
  contrastWithWhite,
  hexToRgb,
  hslToRgb,
  pdfEndorsementLine,
  resolveOrgPdfBranding,
  resolvePdfBranding,
} from './pdf-branding';

describe('hslToRgb', () => {
  it('converte os formatos usados no tema', () => {
    expect(hslToRgb('0 100% 50%')).toEqual([255, 0, 0]);
    expect(hslToRgb('120, 100%, 25%')).toEqual([0, 128, 0]);
    expect(hslToRgb('hsl(240 100% 50%)')).toEqual([0, 0, 255]);
    expect(hslToRgb('0 0% 100%')).toEqual([255, 255, 255]);
  });

  it('recusa entrada inválida em vez de inventar cor', () => {
    expect(hslToRgb('')).toBeNull();
    expect(hslToRgb(null)).toBeNull();
    expect(hslToRgb('#0f766e')).toBeNull();
    expect(hslToRgb('10 150% 50%')).toBeNull();
  });
});

describe('resolvePdfBranding', () => {
  it('sem branding: marca-produto e cor padrão', () => {
    const b = resolvePdfBranding(null);
    expect(b).toMatchObject({ institutionName: null, logoUrl: null, primary: DEFAULT_PDF_PRIMARY });
    expect(pdfEndorsementLine(b)).toBe('Game da Felicidade · Instituto Felicidade para Todos');
  });

  it('com branding legível: usa a cor e o nome da instituição', () => {
    const b = resolvePdfBranding({ display_name: ' Escola Aurora ', logo_url: 'https://x/logo.png', primary_hsl: '221 83% 40%' });
    expect(b.institutionName).toBe('Escola Aurora');
    expect(b.logoUrl).toBe('https://x/logo.png');
    expect(b.primary).not.toEqual(DEFAULT_PDF_PRIMARY);
    expect(contrastWithWhite(b.primary)).toBeGreaterThanOrEqual(4.5);
    expect(pdfEndorsementLine(b)).toBe('Escola Aurora · Game da Felicidade · Instituto Felicidade para Todos');
  });

  it('cor clara demais para texto branco cai no padrão (WCAG AA)', () => {
    const b = resolvePdfBranding({ display_name: 'Escola Clara', logo_url: null, primary_hsl: '50 100% 70%' });
    expect(b.primary).toEqual(DEFAULT_PDF_PRIMARY);
  });

  it('a cor padrão atende o próprio critério de contraste', () => {
    expect(contrastWithWhite(DEFAULT_PDF_PRIMARY)).toBeGreaterThanOrEqual(4.5);
  });
});

describe('resolveOrgPdfBranding — marca da organização (cor em HEX)', () => {
  it('converte HEX e usa a cor quando o texto branco do cabeçalho é legível', () => {
    expect(hexToRgb('#0f766e')).toEqual([15, 118, 110]);
    expect(hexToRgb('0F766E')).toEqual([15, 118, 110]);
    const b = resolveOrgPdfBranding({ name: ' Rede Viva ', logo_url: null, primary_color: '#1e3a8a' });
    expect(b.institutionName).toBe('Rede Viva');
    expect(b.primary).toEqual([30, 58, 138]);
  });

  it('cor clara demais, inválida ou ausente cai no padrão do produto', () => {
    expect(resolveOrgPdfBranding({ name: 'X', primary_color: '#fde047' }).primary).toEqual(DEFAULT_PDF_PRIMARY);
    expect(resolveOrgPdfBranding({ name: 'X', primary_color: 'roxo' }).primary).toEqual(DEFAULT_PDF_PRIMARY);
    expect(hexToRgb('#abc')).toBeNull();
    expect(resolveOrgPdfBranding(null).institutionName).toBeNull();
  });
});
