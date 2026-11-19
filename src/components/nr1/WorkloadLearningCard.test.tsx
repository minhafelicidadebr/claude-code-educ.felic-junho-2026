import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { WorkloadLearningCard, WORKLOAD_SOURCE } from './WorkloadLearningCard';
import { toCampaignAggregate } from '@/lib/nr1/copsoq-scoring';

describe('Educar e Transformar sobre carga de trabalho', () => {
  const score = (riskScore: number) => toCampaignAggregate(7, [
    { id: 'quantitative_demands', n: 7, itemCount: 2, riskScore },
  ], [])?.subscales[0];

  it('mantém a prática disponível e reserva a proposta contextual para um sinal elevado', () => {
    const view = render(<WorkloadLearningCard />);
    expect(screen.getByRole('heading', { name: 'Educar' })).toBeVisible();
    expect(screen.queryByRole('heading', { name: 'Transformar' })).not.toBeInTheDocument();
    view.rerender(<WorkloadLearningCard score={score(66)} version="short" />);
    expect(screen.queryByRole('heading', { name: 'Transformar' })).not.toBeInTheDocument();
    view.rerender(<WorkloadLearningCard score={score(67)} version="short" />);
    expect(screen.getByRole('button', { name: 'Baixar proposta para revisão' })).toBeDisabled();
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'records' } });
    expect(screen.getByText(/testar um fluxo único/)).toBeVisible();
    expect(screen.getByRole('button', { name: 'Baixar proposta para revisão' })).toBeDisabled();
    fireEvent.change(screen.getByLabelText('Papel responsável proposto'), { target: { value: 'Direção' } });
    expect(screen.getByRole('button', { name: 'Baixar proposta para revisão' })).toBeEnabled();
    fireEvent.change(screen.getByLabelText('O que a equipe identificou ao revisar a rotina?'), { target: { value: 'staffing' } });
    expect(screen.getByText(/redistribuir tarefas/)).toBeVisible();
  });

  it('explica por que o tema foi escolhido e oferece o capítulo de referência', () => {
    render(<WorkloadLearningCard score={score(75)} version="short" />);
    fireEvent.click(screen.getByRole('radio', { name: 'Reconstituir a semana com docentes e pessoal de apoio.' }));
    expect(screen.getByText(/localizar tarefas repetidas/)).toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: 'Entender esta orientação' }));
    expect(screen.getByRole('dialog', { name: 'Como ligamos o resultado à ação' })).toBeVisible();
    expect(screen.getByRole('link', { name: /Abrir capítulo oficial/ })).toHaveAttribute('href', WORKLOAD_SOURCE);
  });
});
