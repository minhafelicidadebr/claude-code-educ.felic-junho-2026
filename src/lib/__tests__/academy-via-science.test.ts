/**
 * Contrato Ciência da Felicidade — Academia + VIA (dimensão 9 → 5).
 *
 * Régua honesta por tipo de conteúdo:
 *  - VIDEO e ARTICLE transmitem CONHECIMENTO → fonte científica obrigatória.
 *  - QUIZ afirma fatos → toda questão com explicação precisa de source.
 *  - EXERCISE e REFLECTION são prática vivencial → fonte recomendada, não exigida
 *    (exigir forçaria fabricação de citação — veto do Cientista da Felicidade).
 *
 * VIA é um INSTRUMENTO: fidelidade canônica é testável — Peterson & Seligman
 * (2004) definem exatamente 6 virtudes e 24 forças. Qualquer desvio é corrupção
 * do instrumento, não personalização.
 */
import { describe, it, expect } from 'vitest';
import { ACADEMY_COURSES, type ContentItem } from '@/lib/academy-data';
import { VIA_VIRTUES, VIA_QUESTIONS } from '@/lib/via-data';

const allContents: ContentItem[] = ACADEMY_COURSES.flatMap((c) =>
  c.modules.flatMap((m) => m.contents),
);

describe('[INVARIANTE FELICIDADE-001] Academia — conhecimento exige fonte', () => {
  it('todo VIDEO tem scientificSource (TED/estudo rastreável)', () => {
    const videos = allContents.filter((i) => i.type === 'VIDEO');
    expect(videos.length).toBeGreaterThan(0);
    const semFonte = videos.filter((i) => !i.scientificSource?.trim());
    expect(
      semFonte.map((i) => i.id),
      `VÍDEOs sem fonte: ${semFonte.map((i) => i.id).join(', ')}`,
    ).toEqual([]);
  });

  it('todo ARTICLE tem scientificSource', () => {
    const artigos = allContents.filter((i) => i.type === 'ARTICLE');
    expect(artigos.length).toBeGreaterThan(0);
    const semFonte = artigos.filter((i) => !i.scientificSource?.trim());
    expect(
      semFonte.map((i) => i.id),
      `ARTIGOs sem fonte: ${semFonte.map((i) => i.id).join(', ')}`,
    ).toEqual([]);
  });

  it('toda questão de QUIZ tem explicação não-vazia (ensina, não só avalia)', () => {
    const quizzes = allContents.filter((i) => i.type === 'QUIZ');
    for (const q of quizzes) {
      for (const question of q.quizQuestions ?? []) {
        expect(
          question.explanation.trim().length,
          `Questão ${question.id} sem explicação`,
        ).toBeGreaterThan(10);
      }
    }
  });

  it('RATCHET: cobertura geral de fonte só pode subir (piso atual congelado)', () => {
    // Piso medido em 2026-06-11. Se cair abaixo, alguém removeu fonte ou
    // adicionou conteúdo de conhecimento sem citar — CI vermelho.
    const comFonte = allContents.filter((i) => i.scientificSource?.trim()).length;
    const cobertura = comFonte / allContents.length;
    expect(cobertura, `Cobertura caiu para ${(cobertura * 100).toFixed(0)}%`).toBeGreaterThanOrEqual(0.5);
  });

  it('integridade estrutural: ids únicos e quiz com índice de resposta válido', () => {
    const ids = allContents.map((i) => i.id);
    expect(new Set(ids).size, 'ids de conteúdo duplicados').toBe(ids.length);
    for (const item of allContents) {
      for (const q of item.quizQuestions ?? []) {
        expect(q.correctIndex, `${q.id}: correctIndex fora do range`).toBeGreaterThanOrEqual(0);
        expect(q.correctIndex).toBeLessThan(q.options.length);
        expect(q.options.length, `${q.id}: menos de 2 opções`).toBeGreaterThanOrEqual(2);
      }
    }
  });
});

describe('[INVARIANTE INSTRUMENTO] VIA — fidelidade canônica a Peterson & Seligman (2004)', () => {
  const allStrengths = VIA_VIRTUES.flatMap((v) => v.strengths);

  it('exatamente 6 virtudes', () => {
    expect(VIA_VIRTUES).toHaveLength(6);
  });

  it('exatamente 24 forças de caráter, ids únicos', () => {
    expect(allStrengths).toHaveLength(24);
    expect(new Set(allStrengths.map((s) => s.id)).size).toBe(24);
  });

  it('toda força declara a virtude correta (back-reference íntegra)', () => {
    for (const virtue of VIA_VIRTUES) {
      for (const s of virtue.strengths) {
        expect(s.virtue, `Força "${s.id}" aponta para virtude errada`).toBe(virtue.id);
      }
    }
  });

  it('toda questão referencia força e virtude existentes (sem questão órfã)', () => {
    const strengthIds = new Set(allStrengths.map((s) => s.id));
    const virtueIds = new Set(VIA_VIRTUES.map((v) => v.id));
    for (const q of VIA_QUESTIONS) {
      expect(strengthIds.has(q.strengthId), `Questão ${q.id} referencia força fantasma "${q.strengthId}"`).toBe(true);
      expect(virtueIds.has(q.virtueId), `Questão ${q.id} referencia virtude fantasma "${q.virtueId}"`).toBe(true);
    }
  });

  it('toda força é medida por ao menos uma questão (instrumento sem dimensão cega)', () => {
    const medidas = new Set(VIA_QUESTIONS.map((q) => q.strengthId));
    for (const s of allStrengths) {
      expect(medidas.has(s.id), `Força "${s.id}" sem nenhuma questão — score dela nunca será calculável`).toBe(true);
    }
  });
});
