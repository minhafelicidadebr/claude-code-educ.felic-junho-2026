import { describe, it, expect } from 'vitest';
import { resolveContratarSubmitAction, buildPilotInterestWhatsAppUrl } from './contratar-checkout';

const BASE_FORM = {
  school_name: 'Escola Teste', admin_name: 'Ana Diretora', admin_email: 'ana@escola.com',
  city: 'Brasília', state: 'DF', inep_code: '53000000',
};

const BASE_PARAMS = {
  planId: 'pro', students: 180, staff: 20, form: BASE_FORM,
  planName: 'Pro', totalSeats: 200, sandbox: false,
};

describe('resolveContratarSubmitAction — Onda 1 Frente C / Onda 2 regressão', () => {
  it('flag ausente/false: NÃO gera ação de checkout Mercado Pago — vai para captação assistida via WhatsApp', () => {
    const action = resolveContratarSubmitAction({ ...BASE_PARAMS, selfServiceEnabled: false });

    expect(action.kind).toBe('whatsapp_interest');
    if (action.kind !== 'whatsapp_interest') throw new Error('unreachable');
    expect(action.url).toContain('https://wa.me/5561933803550');
    expect(action.url).toContain(encodeURIComponent('Escola Teste'));
    expect(action.url).toContain(encodeURIComponent('Pro'));
    // Nenhum objeto de "body" de checkout é produzido neste caminho —
    // não existe nem a possibilidade de invocar mp-create-preference.
    expect(action).not.toHaveProperty('body');
  });

  it('flag true: fluxo legado de checkout Mercado Pago é preservado (mesmo shape de sempre)', () => {
    const action = resolveContratarSubmitAction({ ...BASE_PARAMS, selfServiceEnabled: true, sandbox: true });

    expect(action.kind).toBe('mp_checkout');
    if (action.kind !== 'mp_checkout') throw new Error('unreachable');
    expect(action.body).toEqual({
      plan: 'pro', students: 180, staff: 20, ...BASE_FORM, sandbox: true,
    });
    // Este teste prova apenas a FORMA da ação retornada — é uma função
    // pura, nenhuma chamada de rede/pagamento real acontece aqui.
  });

  it('a URL do WhatsApp nunca é gerada quando o flag está ligado (caminhos são mutuamente exclusivos)', () => {
    const enabled = resolveContratarSubmitAction({ ...BASE_PARAMS, selfServiceEnabled: true });
    expect(enabled.kind).not.toBe('whatsapp_interest');
  });
});

describe('buildPilotInterestWhatsAppUrl', () => {
  it('monta URL válida com os dados do formulário codificados', () => {
    const url = buildPilotInterestWhatsAppUrl({
      schoolName: 'Colégio Sol', adminName: 'João', adminEmail: 'joao@sol.com',
      planName: 'Starter', totalSeats: 55,
    });
    expect(url.startsWith('https://wa.me/5561933803550?text=')).toBe(true);
    const decoded = decodeURIComponent(url.split('?text=')[1]!);
    expect(decoded).toContain('Colégio Sol');
    expect(decoded).toContain('joao@sol.com');
    expect(decoded).toContain('Starter');
    expect(decoded).toContain('55 usuários');
  });
});
