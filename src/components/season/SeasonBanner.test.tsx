/**
 * Coerência banner × herói do capítulo: ambos leem useActiveSeason (mesma
 * query e mesma resolução). Dados 100% sintéticos; supabase mockado.
 */
import React from 'react';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { Role } from '@/lib/types';
import { buildWeeklyCalendar } from '@/lib/season-calendar';
import type { SeasonRow } from '@/lib/season-state';

const mocks = vi.hoisted(() => ({
  result: { data: [] as unknown[] | null, error: null as unknown },
  role: 'ESTUDANTE' as string,
  calls: 0,
}));

vi.mock('@/integrations/supabase/client', () => {
  const chain: Record<string, unknown> = {};
  for (const m of ['select', 'eq', 'order']) chain[m] = () => chain;
  chain.limit = () => { mocks.calls += 1; return Promise.resolve(mocks.result); };
  return { supabase: { from: () => chain } };
});

vi.mock('@/hooks/useAuth', () => ({
  useSupabaseAuth: () => ({ user: { id: 'u-sint', role: mocks.role } }),
}));

import { SeasonBanner } from './SeasonBanner';
import { describeTiming } from '@/lib/season-state';
import { SeasonChapterHero } from './SeasonChapterHero';
import { SeasonEnvironmentProvider } from '@/hooks/useActiveSeason';
import { useCurrentChapter } from '@/hooks/useCurrentChapter';

const row: SeasonRow = {
  id: 'season-sintetica', name: 'Temporada Sintética', description: null, phase: 'mensurar',
  chapter_number: 7, chapter_title: null, antagonist: null,
  start_date: '2026-03-02', end_date: '2026-05-22', is_active: true,
};

/** Mesmo encadeamento usado em Dashboard.tsx. */
const HeroAsInDashboard = () => {
  const { currentChapter, weekNumber, stage, timing } = useCurrentChapter();
  if (!currentChapter) return null;
  return (
    <SeasonChapterHero
      chapter={currentChapter}
      weekNumber={weekNumber}
      stage={stage}
      timingLabel={timing ? describeTiming(timing) : undefined}
      stageDay={timing?.stageDay}
      stageDays={timing?.stageDays}
    />
  );
};

function renderAt(now: string, opts: { calendar?: boolean } = {}) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const calendar = opts.calendar ? buildWeeklyCalendar('2026-03-02') : null;
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter>
        <SeasonEnvironmentProvider now={() => new Date(`${now}-03:00`)} calendar={calendar}>
          <SeasonBanner variant="compact" />
          <HeroAsInDashboard />
        </SeasonEnvironmentProvider>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

const chapterOf = (el: HTMLElement) => el.textContent?.match(/Capítulo (\d+)/)?.[1];
const stageOf = (el: HTMLElement) => el.textContent?.match(/Etapa (\w+)/)?.[1] ?? null;

beforeEach(() => {
  mocks.result = { data: [row], error: null };
  mocks.role = Role.ESTUDANTE;
  mocks.calls = 0;
});

describe('banner e capítulo coerentes', () => {
  it.each([
    ['2026-03-15T23:59:00', 'S01', '1', /Intervalo · próxima etapa em 16\/03\/2026/],
    ['2026-03-16T00:05:00', 'S02', '2', /Semana 2 de 10/],
  ])('calendário sintético em %s → %s', async (now, stage, chapter, timing) => {
    renderAt(now, { calendar: true });
    const banner = await screen.findByTestId('season-banner-chapter');
    const hero = screen.getByTestId('season-hero-chapter');
    expect(stageOf(banner)).toBe(stage);
    expect(stageOf(hero)).toBe(stage);
    expect(chapterOf(banner)).toBe(chapter);
    expect(chapterOf(hero)).toBe(chapter);
    expect(screen.getByTestId('season-banner-timing').textContent).toMatch(timing);
    expect(screen.getByTestId('season-hero-timing').textContent).toMatch(timing);
    expect(mocks.calls).toBe(1); // uma consulta compartilhada
  });

  it('legado: ambos mostram chapter_number da linha, sem etapa', async () => {
    renderAt('2026-03-16T10:00:00');
    const banner = await screen.findByTestId('season-banner-chapter');
    expect(chapterOf(banner)).toBe('7');
    expect(chapterOf(screen.getByTestId('season-hero-chapter'))).toBe('7');
    expect(stageOf(banner)).toBeNull();
    expect(screen.getByText(/aguardando evidência definida/)).toBeTruthy();
  });
});

describe('estados sem temporada utilizável', () => {
  it('ausência: estudante recebe quem procurar, sem herói nem temporada fictícia', async () => {
    mocks.result = { data: [], error: null };
    renderAt('2026-03-16T10:00:00');
    expect(await screen.findByText('Sem temporada configurada')).toBeTruthy();
    expect(screen.getByText(/coordenação ou a gestão da sua escola/)).toBeTruthy();
    expect(screen.queryByTestId('season-hero-chapter')).toBeNull();
    expect(screen.queryByText(/Brasília Viva/)).toBeNull();
    expect(screen.queryByRole('link', { name: /gestão de temporadas/ })).toBeNull();
  });

  it('ausência: gestor escolar (sem rota de configuração) é orientado à rede', async () => {
    mocks.result = { data: [], error: null };
    mocks.role = Role.GESTOR_ESCOLAR;
    renderAt('2026-03-16T10:00:00');
    expect(await screen.findByText(/administração da rede/)).toBeTruthy();
    expect(screen.queryByRole('link', { name: /gestão de temporadas/ })).toBeNull();
  });

  it('ausência: administrador da rede recebe link autorizado de configuração', async () => {
    mocks.result = { data: [], error: null };
    mocks.role = Role.ADMIN_REDE;
    renderAt('2026-03-16T10:00:00');
    const link = await screen.findByRole('link', { name: 'Abrir gestão de temporadas' });
    expect(link.getAttribute('href')).toBe('/admin/temporadas');
  });

  it('múltiplos ativos: inconsistência sinalizada', async () => {
    mocks.result = { data: [row, { ...row, id: 'dup' }], error: null };
    renderAt('2026-03-16T10:00:00');
    expect(await screen.findByText('Configuração da temporada inconsistente')).toBeTruthy();
  });

  it('erro de consulta: alerta com nova tentativa', async () => {
    mocks.result = { data: null, error: new Error('falha de rede') };
    renderAt('2026-03-16T10:00:00');
    // O hook faz 1 nova tentativa (retry: 1) antes de declarar erro.
    await waitFor(() => expect(screen.getByRole('alert')).toBeTruthy(), { timeout: 5000 });
    expect(mocks.calls).toBe(2);
    expect(screen.getByRole('button', { name: 'Tentar novamente' })).toBeTruthy();
  });

  it('linha inválida: administrador vê os motivos', async () => {
    mocks.result = { data: [{ ...row, chapter_number: 40 }], error: null };
    mocks.role = Role.ADMIN_REDE;
    renderAt('2026-03-16T10:00:00');
    expect(await screen.findByText(/capítulo fora do intervalo/)).toBeTruthy();
  });
});
