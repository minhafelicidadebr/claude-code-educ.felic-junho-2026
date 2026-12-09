import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { http, HttpResponse } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import { mswServer } from '@/test/setup';
import contract from '../../supabase/functions/season-guide/season-contract.json';
import guides from '../../supabase/functions/season-guide/role-guides.json';
import examples from '../../supabase/functions/season-guide/guide-examples.json';
import SeasonGuide from './SeasonGuide';

const auth = vi.hoisted(() => ({ session: null as { access_token: string } | null, isLoading: false }));
vi.mock('@/hooks/useAuth', () => ({ useSupabaseAuth: () => auth }));
vi.mock('@/components/layout/ThemeToggle', () => ({ ThemeToggle: () => <button>Alternar tema</button> }));
const endpoint = 'http://127.0.0.1:54321/functions/v1/season-guide';

describe('Guia da Temporada · percurso', () => {
  it('desbloqueia a partir da vitrine, consulta E04, recupera o foco e preserva a etapa ao trocar de papel', async () => {
    auth.session = null;
    mswServer.use(http.post(endpoint, async ({ request }) => {
      const { action } = await request.json() as { action: string };
      if (action === 'exit') return new HttpResponse(null, { status: 204 });
      return HttpResponse.json({ content: { contract, guides, examples }, access: 'visitor', token: 'a'.repeat(64), expiresIn: 1800 });
    }));
    render(<MemoryRouter initialEntries={['/guia-da-temporada?entrada=inicial&perfil=ESTUDANTE&etapa=S04']}>
      <SeasonGuide />
    </MemoryRouter>);
    expect(screen.queryByText('Produzir para ensinar')).not.toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Senha do guia'), { target: { value: 'fixture-only' } });
    fireEvent.click(screen.getByRole('button', { name: 'Entrar no guia' }));
    const info = await screen.findByRole('button', { name: 'Como preparar a entrega de semana 4' });
    fireEvent.click(info);
    const dialog = await screen.findByRole('dialog');
    fireEvent.click(within(dialog).getByRole('button', { name: 'Próximo quadro' }));
    expect(within(dialog).getByText('2 de 3')).toBeVisible();
    fireEvent.click(within(dialog).getByRole('button', { name: 'Ver resposta comentada' }));
    expect(within(dialog).getByText(/versão revisada indica/)).toBeVisible();
    fireEvent.keyDown(dialog, { key: 'Escape' });
    await waitFor(() => expect(info).toHaveFocus());
    fireEvent.change(screen.getByLabelText('Qual perfil você quer consultar?'), { target: { value: 'FAMILIA' } });
    expect(screen.getAllByText(/testar uma orientação familiar opcional/i).length).toBeGreaterThan(0);
    expect(screen.getByRole('heading', { name: 'Entrega da etapa · E04' })).toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: 'Modo foco' }));
    expect(screen.getByRole('button', { name: 'Modo foco' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.queryByText('Como os perfis colaboram nesta etapa')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Sair do guia' }));
    expect(screen.getByLabelText('Senha do guia')).toBeVisible();
  });

  it('abre pelo dashboard com o perfil devolvido pelo servidor', async () => {
    auth.session = { access_token: 'fixture-auth-token' };
    mswServer.use(http.post(endpoint, ({ request }) =>
      request.headers.get('Authorization') === 'Bearer fixture-auth-token'
        ? HttpResponse.json({ content: { contract, guides, examples }, access: 'institution', role: 'PROFESSOR_MENTOR' })
        : HttpResponse.json({ code: 'access_required' }, { status: 401 }),
    ));
    render(<MemoryRouter initialEntries={[{ pathname: '/guia-da-temporada', state: { from: '/dashboard' } }]}>
      <SeasonGuide />
    </MemoryRouter>);
    expect(await screen.findByRole('heading', { name: 'Sua missão · Professor Mentor' })).toBeVisible();
    expect(screen.getByRole('link', { name: 'Dashboard' })).toHaveAttribute('href', '/dashboard');
    expect(screen.queryByLabelText('Senha do guia')).not.toBeInTheDocument();
  });
});
