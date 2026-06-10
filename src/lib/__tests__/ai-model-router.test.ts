/**
 * Testes do AI Model Router — otimização de custo via roteamento inteligente.
 * Congela a política de custos: plano free nunca usa modelo premium,
 * throttle a 95% de uso, escalation do chatbot após 2 mensagens.
 */
import { describe, it, expect } from 'vitest';
import { selectModel, estimateCostUSD, type AIModelDynamicType } from '@/lib/ai/modelRouter';

describe('selectModel — política de custo por plano', () => {
  it('plano free SEMPRE usa flash-lite, independente do dynamic', () => {
    for (const dt of ['chatbot', 'codesign', 'professor_insight', 'quiz'] as AIModelDynamicType[]) {
      const routing = selectModel(dt, 'free', 0, 10);
      expect(routing.model, `free com ${dt} escapou do flash-lite`).toBe('google/gemini-2.5-flash-lite');
      expect(routing.maxTokens).toBe(512);
    }
  });

  it('throttle a 95% de uso → downgrade para flash-lite mesmo no plano rede', () => {
    const routing = selectModel('codesign', 'rede', 0.95, 5);
    expect(routing.model).toBe('google/gemini-2.5-flash-lite');
  });

  it('94% de uso ainda NÃO sofre throttle (boundary exato em 0.95)', () => {
    const routing = selectModel('codesign', 'rede', 0.94, 5);
    expect(routing.model).not.toBe('google/gemini-2.5-flash-lite');
  });

  it('tarefas leves (quiz, flashcards, poesia, emotion_coach) usam flash', () => {
    for (const dt of ['quiz', 'flashcards', 'poesia', 'emotion_coach'] as AIModelDynamicType[]) {
      expect(selectModel(dt, 'pro', 0, 0).model).toBe('google/gemini-2.5-flash');
    }
  });

  it('chatbot: flash nas 2 primeiras mensagens, pro a partir da 3ª (escalation)', () => {
    expect(selectModel('chatbot', 'pro', 0, 1).model).toBe('google/gemini-2.5-flash');
    expect(selectModel('chatbot', 'pro', 0, 2).model).toBe('google/gemini-2.5-flash');
    expect(selectModel('chatbot', 'pro', 0, 3).model).toBe('google/gemini-2.5-pro');
  });

  it('tarefas complexas (debate, codesign, trilha, diagnostic_chat) usam pro', () => {
    for (const dt of ['debate', 'codesign', 'trilha', 'diagnostic_chat'] as AIModelDynamicType[]) {
      const routing = selectModel(dt, 'pro', 0, 0);
      expect(routing.model).toBe('google/gemini-2.5-pro');
      expect(routing.maxTokens).toBe(1024);
    }
  });

  it('dynamic fora das listas → fallback seguro para flash', () => {
    expect(selectModel('videolab', 'pro', 0, 0).model).toBe('google/gemini-2.5-flash');
  });
});

describe('estimateCostUSD — estimador de custo', () => {
  it('calcula custo proporcional a tokens (por milhão)', () => {
    // flash: input 0.15/M, output 0.6/M
    const cost = estimateCostUSD(1_000_000, 1_000_000, 'google/gemini-2.5-flash');
    expect(cost).toBeCloseTo(0.15 + 0.6, 6);
  });

  it('pro é ~16x mais caro que flash no output (justifica o router)', () => {
    const flashOut = estimateCostUSD(0, 1_000_000, 'google/gemini-2.5-flash');
    const proOut = estimateCostUSD(0, 1_000_000, 'google/gemini-2.5-pro');
    expect(proOut / flashOut).toBeGreaterThan(10);
  });

  it('modelo desconhecido usa taxa do flash (fallback não-zero — nunca subestima custo a zero)', () => {
    const cost = estimateCostUSD(1000, 1000, 'modelo-fantasma');
    expect(cost).toBeGreaterThan(0);
    expect(cost).toBeCloseTo(estimateCostUSD(1000, 1000, 'google/gemini-2.5-flash'), 10);
  });

  it('zero tokens = custo zero', () => {
    expect(estimateCostUSD(0, 0, 'google/gemini-2.5-pro')).toBe(0);
  });
});
