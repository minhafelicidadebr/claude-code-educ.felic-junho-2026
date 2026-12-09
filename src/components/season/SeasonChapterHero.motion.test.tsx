/** Movimento reduzido: com prefers-reduced-motion, o herói não parte de um deslocamento animado. */
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { SEASON_CHAPTERS } from '@/lib/season-data';
import { SeasonChapterHero } from './SeasonChapterHero';

const original = window.matchMedia;
function mockReduced(reduce: boolean) {
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: reduce && query.includes('prefers-reduced-motion: reduce'),
    media: query, onchange: null,
    addEventListener: vi.fn(), removeEventListener: vi.fn(), addListener: vi.fn(), removeListener: vi.fn(), dispatchEvent: vi.fn(),
  })) as unknown as typeof window.matchMedia;
}
afterEach(() => { window.matchMedia = original; });

const heroRoot = () => screen.getByTestId('season-hero-chapter').closest('div.relative.bg-gradient-to-br') as HTMLElement;

describe('SeasonChapterHero e movimento', () => {
  it('sem preferência, mantém a entrada animada (deslocamento inicial)', () => {
    mockReduced(false);
    render(<SeasonChapterHero chapter={SEASON_CHAPTERS[1]} weekNumber={1} />);
    expect(heroRoot().style.transform).toMatch(/translateY\(20px\)/);
  });

  it('com prefers-reduced-motion, não aplica deslocamento animado', () => {
    mockReduced(true);
    render(<SeasonChapterHero chapter={SEASON_CHAPTERS[1]} weekNumber={1} />);
    expect(heroRoot().style.transform).not.toMatch(/translateY\(20px\)/);
  });
});
