import { beforeAll, describe, expect, it, vi } from 'vitest';
import { createGuideVerifier, createSeasonGuideHandler } from './handler';
import contract from './season-contract.json';
import guides from './role-guides.json';
import editorialContract from '../../../docs/game-felicidade/execucao-2026-09-18/13_Contrato_da_Temporada.json';

const origin = 'https://school.fixture.invalid';
const password = 'synthetic-fixture-only';
let verifier: string;
beforeAll(async () => {
  verifier = await createGuideVerifier(password, '9a'.repeat(16));
});

function setup(configured = true) {
  const sessions = new Set<string>();
  const reserveAttempt = vi.fn(async () => 0);
  const institutionalRole = vi.fn(async (token: string) => token === 'fixture-member' ? 'PROFESSOR_MENTOR' : null);
  const handle = createSeasonGuideHandler({
    origins: new Set([origin]), verifier: configured ? verifier : undefined,
    content: { contract, guides }, institutionalRole, reserveAttempt,
    visit: async (action, digest) => {
      if (action === 'issue') { sessions.add(digest); return true; }
      return action === 'exit' ? sessions.delete(digest) : sessions.has(digest);
    },
  });
  const call = (body: object, headers: Record<string, string> = {}) => handle(new Request(`${origin}/season-guide`, {
    method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body),
  }));
  return { call, reserveAttempt, institutionalRole, sessions };
}

describe('Guia da Temporada · contrato e acesso', () => {
  it('entrega 96 orientações para oito papéis e os 12 marcos consecutivos', () => {
    expect(contract).toEqual(editorialContract);
    expect(contract.roles).toHaveLength(8);
    expect(contract.weeks.map(week => week.id)).toEqual(['P0', ...Array.from({ length: 10 }, (_, i) => `S${String(i + 1).padStart(2, '0')}`), 'R0']);
    contract.weeks.forEach((week, index) => {
      expect(week.deliverable_id).toBe(`E${String(index).padStart(2, '0')}`);
      expect(Object.keys(week.actions)).toHaveLength(8);
      for (const role of contract.roles) {
        expect(week.actions[role.key as keyof typeof week.actions]).toBeTruthy();
        expect(guides[role.key as keyof typeof guides].mission).toBeTruthy();
      }
    });
  });

  it('mantém o conteúdo restrito quando não há autorização ou a origem diverge', async () => {
    const { call } = setup();
    const anon = await call({ action: 'open', role: 'ADMIN_REDE' });
    expect(anon.status).toBe(401);
    expect(await anon.json()).toEqual({ code: 'access_required' });
    expect((await call({ action: 'open' }, { Origin: 'https://other.fixture.invalid' })).status).toBe(403);
  });

  it('usa o papel validado no servidor e deixa o visitante fechado sem configuração', async () => {
    const { call } = setup(false);
    const granted = await call({ action: 'open', role: 'ADMIN_REDE' }, { Authorization: 'Bearer fixture-member' });
    expect(granted.headers.get('cache-control')).toContain('no-store');
    expect(await granted.json()).toMatchObject({ access: 'institution', role: 'PROFESSOR_MENTOR' });
    expect((await call({ action: 'unlock', password })).status).toBe(503);
  });

  it('emite sessão para a senha correta, restringe leituras posteriores e remove a sessão na saída', async () => {
    const { call, sessions } = setup();
    expect((await call({ action: 'unlock', password: 'wrong-fixture' })).status).toBe(401);
    const granted = await call({ action: 'unlock', password });
    expect(granted.status).toBe(200);
    const data = await granted.json();
    expect(data).toMatchObject({ access: 'visitor', expiresIn: 1800 });
    expect(sessions.has(data.token)).toBe(false);
    const reader = { 'x-guide-session': data.token };
    expect((await call({ action: 'open' }, reader)).status).toBe(200);
    expect((await call({ action: 'exit' }, reader)).status).toBe(204);
    expect((await call({ action: 'open' }, reader)).status).toBe(401);
  });

  it('respeita o limite distribuído e recusa uma sessão que expirou no armazenamento', async () => {
    const { call, reserveAttempt } = setup();
    reserveAttempt.mockResolvedValue(34);
    const blocked = await call({ action: 'unlock', password });
    expect(blocked.status).toBe(429);
    expect(blocked.headers.get('Retry-After')).toBe('34');
    expect((await call({ action: 'open' }, { 'x-guide-session': '0'.repeat(64) })).status).toBe(401);
  });
});
