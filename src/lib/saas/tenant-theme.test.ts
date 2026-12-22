import { describe, expect, it } from 'vitest';
import { buildTenantTheme, MIN_TEXT_CONTRAST } from './tenant-theme';
import { isSaasFlagOn, SAAS_FLAGS } from './flags';
import { contrastRatio, hslToRgb } from '@/lib/pdf/pdf-branding';

const base = { primary_hsl: '', secondary_hsl: '', accent_hsl: '', background_hsl: '', foreground_hsl: '' };

describe('SAAS_FLAGS — base SaaS desligada', () => {
  it('tema da instituição nasce desligado', () => {
    expect(SAAS_FLAGS.tenantTheme).toBe(false);
    expect(isSaasFlagOn('tenantTheme')).toBe(false);
    expect(isSaasFlagOn('tenantTheme', { tenantTheme: true, planEnforcement: false, pdfBranding: false })).toBe(true);
    expect(SAAS_FLAGS.planEnforcement).toBe(false);
    expect(SAAS_FLAGS.pdfBranding).toBe(false);
  });
});

describe('buildTenantTheme — cor de cliente nunca deixa texto ilegível', () => {
  it('sem branding, não aplica nada', () => {
    expect(buildTenantTheme(null)).toEqual({ vars: {}, rejected: [] });
    expect(buildTenantTheme(base)).toEqual({ vars: {}, rejected: [] });
  });

  it('primária escura ganha texto branco; clara ganha texto escuro', () => {
    const dark = buildTenantTheme({ ...base, primary_hsl: '174 72% 25%' }).vars;
    expect(dark['--primary']).toBe('174 72% 25%');
    expect(dark['--primary-foreground']).toBe('0 0% 100%');
    const light = buildTenantTheme({ ...base, primary_hsl: '50 100% 60%' }).vars;
    expect(light['--primary-foreground']).toBe('222 47% 5%');
  });

  it('o texto escolhido sempre passa 4.5:1', () => {
    for (let h = 0; h < 360; h += 30) {
      for (const l of [20, 35, 50, 65, 80]) {
        const hsl = `${h} 80% ${l}%`;
        const vars = buildTenantTheme({ ...base, accent_hsl: hsl }).vars;
        if (!vars['--accent']) continue;
        const ratio = contrastRatio(hslToRgb(hsl)!, hslToRgb(vars['--accent-foreground'])!);
        expect(ratio, hsl).toBeGreaterThanOrEqual(MIN_TEXT_CONTRAST);
      }
    }
  });

  it('normaliza formatos aceitos para o formato shadcn ("H S% L%")', () => {
    expect(buildTenantTheme({ ...base, primary_hsl: 'hsl(174, 72%, 25%)' }).vars['--primary']).toBe('174 72% 25%');
  });

  it('formato inválido é descartado com motivo, sem lançar', () => {
    const r = buildTenantTheme({ ...base, primary_hsl: '#0f766e', accent_hsl: 'azul' });
    expect(r.vars).toEqual({});
    expect(r.rejected).toEqual([
      { token: 'primary', reason: 'formato' },
      { token: 'accent', reason: 'formato' },
    ]);
  });

  it('fundo e texto só entram juntos e se o par contrastar', () => {
    const ok = buildTenantTheme({ ...base, background_hsl: '0 0% 100%', foreground_hsl: '222 47% 11%' });
    expect(ok.vars['--background']).toBe('0 0% 100%');
    expect(ok.vars['--foreground']).toBe('222 47% 11%');
    const low = buildTenantTheme({ ...base, background_hsl: '0 0% 100%', foreground_hsl: '0 0% 75%' });
    expect(low.vars).toEqual({});
    expect(low.rejected).toEqual([{ token: 'background', reason: 'contraste' }]);
    const half = buildTenantTheme({ ...base, background_hsl: '0 0% 100%' });
    expect(half.rejected).toEqual([{ token: 'background', reason: 'formato' }]);
  });

  it('secundária clara demais para o texto do produto é descartada', () => {
    expect(buildTenantTheme({ ...base, secondary_hsl: '220 40% 13%' }).vars['--secondary']).toBe('220 40% 13%');
    expect(buildTenantTheme({ ...base, secondary_hsl: '0 0% 90%' }).rejected).toEqual([{ token: 'secondary', reason: 'contraste' }]);
  });
});
