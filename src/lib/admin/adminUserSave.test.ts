import { describe, expect, it } from 'vitest';
import { classifyWrite, summarizeSave } from './adminUserSave';

describe('classifyWrite', () => {
  it('erro tem precedência', () => {
    expect(classifyWrite({ error: new Error('x'), data: [{}] })).toBe('error');
  });
  it('0 linhas (RLS negou em silêncio) não é sucesso', () => {
    expect(classifyWrite({ error: null, data: [] })).toBe('no_rows');
    expect(classifyWrite({ error: null, data: null })).toBe('no_rows');
  });
  it('linha afetada é sucesso', () => {
    expect(classifyWrite({ error: null, data: [{ user_id: 'u' }] })).toBe('ok');
  });
});

describe('summarizeSave', () => {
  it('nada alterado', () => {
    const s = summarizeSave('skipped', 'skipped', 'Ana');
    expect(s).toMatchObject({ ok: true, changed: false });
    expect(s.variant).toBeUndefined();
  });

  it('tudo gravado', () => {
    expect(summarizeSave('ok', 'ok', 'Ana')).toMatchObject({ ok: true, changed: true, title: 'Perfil atualizado' });
    expect(summarizeSave('skipped', 'ok', 'Ana')).toMatchObject({ ok: true, changed: true });
  });

  it('perfil de outra pessoa negado pela RLS não mostra sucesso (F4)', () => {
    const s = summarizeSave('no_rows', 'skipped', 'Ana');
    expect(s).toMatchObject({ ok: false, changed: false, title: 'Nada foi gravado', variant: 'destructive' });
    expect(s.description).toContain('Dados do perfil');
  });

  it('papel gravado e perfil negado é parcial e recarrega', () => {
    const s = summarizeSave('no_rows', 'ok', 'Ana');
    expect(s).toMatchObject({ ok: false, changed: true, title: 'Atualização parcial', variant: 'destructive' });
    expect(s.description).not.toContain('Papel');
  });

  it('erro no papel é reportado', () => {
    const s = summarizeSave('ok', 'error', 'Ana');
    expect(s).toMatchObject({ ok: false, changed: true });
    expect(s.description).toContain('Papel: erro ao gravar.');
  });
});
