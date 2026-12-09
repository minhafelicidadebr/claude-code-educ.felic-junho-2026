/**
 * Painel por perfil: renderização sobre dados 100% sintéticos, derivados
 * pela mesma função pura usada em produção (deriveProfilePanel).
 */
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import type { Delivery, DeliveryState, Dependency } from '@/lib/season-delivery/delivery';
import { deriveProfilePanel } from '@/lib/season-delivery/next-action';
import { ProfilePanelCard } from './ProfilePanelCard';

const d = (id: string, state: DeliveryState, extra: Partial<Delivery> = {}): Delivery => ({
  id, stageId: 'S01' as Delivery['stageId'], deliverableId: id, title: `Entrega ${id}`, studentLabel: 'Estudante A',
  required: true, dependsOn: null, state, draft: state === 'disponivel' ? '' : 'texto', feedback: null, rubric: null, history: [],
  ...extra,
});
const dep = (id: string, owner: Dependency['owner']): Dependency => ({ id, label: `Liberar ${id}`, owner, resolved: false });

describe('ProfilePanelCard', () => {
  it('estudante: mostra a ação primária e dispara o callback com ela', () => {
    const panel = deriveProfilePanel('ESTUDANTE', [d('E01', 'ajuste_solicitado', { feedback: 'Cite uma fonte.' }), d('E02', 'aceita')], []);
    const onPrimary = vi.fn();
    render(<ProfilePanelCard panel={panel} onPrimaryAction={onPrimary} />);

    expect(screen.getByRole('heading', { name: 'Ajustar "Entrega E01"' })).toBeTruthy();
    expect(screen.getByText('Cite uma fonte.')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Ajustar entrega' }));
    expect(onPrimary).toHaveBeenCalledWith(expect.objectContaining({ kind: 'ajustar_entrega', deliveryId: 'E01' }));
    expect(screen.getByText('50%')).toBeTruthy();
    expect(screen.queryByText('Fila de revisão')).toBeNull();
  });

  it('estudante aguardando: sem botão, porque não há o que fazer', () => {
    const panel = deriveProfilePanel('ESTUDANTE', [d('E01', 'enviada')], []);
    render(<ProfilePanelCard panel={panel} onPrimaryAction={vi.fn()} />);
    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.getByText('Entregas em revisão')).toBeTruthy();
  });

  it('mentor: mostra fila de revisão e dependências abertas', () => {
    const panel = deriveProfilePanel('PROFESSOR_MENTOR', [d('E01', 'enviada'), d('E02', 'enviada'), d('E03', 'rascunho')], [dep('D1', 'GESTOR_ESCOLAR')]);
    render(<ProfilePanelCard panel={panel} openDependencies={1} onPrimaryAction={vi.fn()} />);
    expect(screen.getByRole('button', { name: 'Revisar agora' })).toBeTruthy();
    expect(screen.getByText('Fila de revisão').nextElementSibling?.textContent).toBe('2');
    expect(screen.getByText('Dependências abertas').nextElementSibling?.textContent).toBe('1');
  });

  it('gestão sem dado: null aparece como indisponível, nunca como zero', () => {
    const panel = deriveProfilePanel('GESTOR_ESCOLAR', [d('E01', 'disponivel', { required: false })], []);
    render(<ProfilePanelCard panel={panel} openDependencies={null} />);
    expect(screen.getByText('Sem entregas obrigatórias')).toBeTruthy();
    expect(screen.getByText('Indisponível')).toBeTruthy();
    expect(screen.queryByRole('progressbar')).toBeNull();
  });

  it('sem entregas: estado vazio explícito', () => {
    const panel = deriveProfilePanel('ESTUDANTE', [], []);
    render(<ProfilePanelCard panel={panel} />);
    expect(screen.getByText('Nenhuma entrega nesta etapa ainda.')).toBeTruthy();
  });
});
