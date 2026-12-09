import { describe, expect, it } from 'vitest';
import { errorMessage } from './errors';

describe('errorMessage', () => {
  it('lê Error, string e objeto com message', () => {
    expect(errorMessage(new Error('falhou'))).toBe('falhou');
    expect(errorMessage('texto')).toBe('texto');
    expect(errorMessage({ message: 'do supabase', code: '42501' })).toBe('do supabase');
  });
  it('usa o fallback quando não há mensagem', () => {
    expect(errorMessage(null)).toBe('Erro inesperado.');
    expect(errorMessage({ code: 1 }, 'Outro')).toBe('Outro');
    expect(errorMessage(new Error(''), 'Vazio')).toBe('Vazio');
  });
});
