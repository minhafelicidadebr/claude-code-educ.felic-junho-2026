/**
 * Demonstração "Sua semana" — integração com dados sintéticos.
 * Prova: banner, capítulo e Sua semana mudam juntos na virada S01→S02;
 * o mesmo ID de entrega circula entre estudante, professor e gestão;
 * nenhuma consulta de temporada ao Supabase.
 */
import React from 'react';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';

const mocks = vi.hoisted(() => ({ fromCalls: 0 }));

vi.mock('@/integrations/supabase/client', () => ({
  supabase: { from: () => { mocks.fromCalls += 1; throw new Error('demo não deve consultar Supabase'); } },
}));
vi.mock('@/hooks/useAuth', () => ({ useSupabaseAuth: () => ({ user: null }) }));

import DemoSuaSemana from './DemoSuaSemana';

/** O repositório é assíncrono (como será o Supabase): drena promessas pendentes. */
const flush = () => act(async () => { await new Promise(r => setTimeout(r, 0)); });
const click = async (el: HTMLElement) => { fireEvent.click(el); await flush(); };
const change = async (el: HTMLElement, value: string) => { fireEvent.change(el, { target: { value } }); await flush(); };

async function renderDemo() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const utils = render(
    <QueryClientProvider client={client}>
      <MemoryRouter><DemoSuaSemana /></MemoryRouter>
    </QueryClientProvider>,
  );
  await flush();
  return utils;
}

const stageIn = (testId: string) => screen.getByTestId(testId).textContent?.match(/Etapa (S\d{2}|P0|R0)/)?.[1];
const setMoment = async (label: RegExp) => {
  const select = screen.getByLabelText(/Momento/);
  const option = within(select).getByRole('option', { name: label }) as HTMLOptionElement;
  await change(select, option.value);
};
const setRole = (name: string) => click(screen.getByRole('radio', { name }));

beforeEach(() => { mocks.fromCalls = 0; });

describe('DemoSuaSemana', () => {
  it('identifica a demonstração e não consulta o Supabase para temporada', async () => {
    await renderDemo();
    expect(screen.getByText(/Demonstração com dados sintéticos/)).toBeTruthy();
    expect(mocks.fromCalls).toBe(0);
  });

  it('consulta a jornada da família e preserva a atividade iniciada pelo estudante', async () => {
    await renderDemo();
    await click(screen.getByRole('button', { name: 'Abrir atividade E01' }));
    await click(screen.getByRole('button', { name: 'Comecei a leitura' }));
    const details = screen.getByText('Explorar a temporada por perfil').closest('details')!;
    details.open = true;
    const preview = within(screen.getByRole('region', { name: 'Consulta ao framework da temporada' }));
    const steps = within(preview.getByRole('list', { name: 'Etapas do framework por perfil' }));
    expect(steps.getAllByText('Atividade disponível na demo')).toHaveLength(2);
    await change(preview.getByLabelText('Perfil para consulta'), 'FAMILIA');
    expect(steps.getAllByRole('listitem')).toHaveLength(12);
    expect(steps.getByText(/Comentar uma condição de participação ou convivência/)).toBeTruthy();
    expect(steps.queryByText('Atividade disponível na demo')).toBeNull();
    expect(steps.queryByRole('button')).toBeNull();
    expect(screen.getByRole('radio', { name: 'Estudante' })).toHaveProperty('checked', true);
    expect(screen.getByTestId('estado-entrega').textContent).toMatch(/Em leitura/);
  });

  it.each([false, true])('leva o mesmo pacote de S03 a R0 após revisão e reenvio (medidas comparáveis: %s)', async (comparable) => {
    await renderDemo();
    screen.getByText('Oficina de Embaixadoria · S03 e S04').closest('details')!.open = true;
    const workshop = within(screen.getByRole('region', { name: 'Oficina de Embaixadoria' }));
    const fill = (label: string, value: string) => change(workshop.getByLabelText(label), value);
    const action = (name: string) => click(workshop.getByRole('button', { name }));
    const role = (value: string) => fill('Perfil na oficina', value);
    await fill('Papéis da turma', 'Dupla escreve; turma testa');
    await fill('Formato do produto', 'Cartão de prática');
    await action('Enviar plano ao mentor');
    await role('PROFESSOR_MENTOR');
    await action('Aprovar plano e abrir S04');
    await role('LIDER_ESTUDANTIL');
    for (const label of ['Conteúdo principal', 'Guia de uma página', 'Desafio', 'Evidência do teste', 'Fontes e versão', 'Alternativa acessível']) {
      await fill(label, `Texto sintético de ${label}`);
    }
    await fill('Duração do desafio (3 a 7 dias)', '4');
    await action('Enviar pacote para revisão');
    await role('PROFESSOR_MENTOR');
    await fill('Manter', 'A prática curta');
    await fill('Ajustar', 'O guia');
    await fill('Próximo passo', 'Incluir como começar');
    await action('Solicitar ajuste');
    await role('LIDER_ESTUDANTIL');
    const feedback = workshop.getByRole('heading', { name: 'Devolutiva para a próxima versão' }).parentElement!;
    expect(feedback.textContent).toContain('Incluir como começar');
    expect(workshop.getByLabelText('Guia de uma página')).toHaveProperty('value', 'Texto sintético de Guia de uma página');
    await fill('Guia de uma página', 'Comece com um minuto de observação');
    await action('Reenviar pacote ajustado');
    await role('PROFESSOR_MENTOR');
    await click(workshop.getByRole('checkbox', { name: /Conferi clareza/ }));
    await action('Concluir revisão');
    expect(workshop.getByRole('heading', { name: /S04 · E04 · Pacote revisado/ })).toBeTruthy();
    expect(document.activeElement).toBe(workshop.getByRole('heading', { name: /Pacote revisado/ }));
    expect(workshop.getByText('demo-embaixadoria-7a · versão 2')).toBeTruthy();
    workshop.getByText('Histórico do pacote').closest('details')!.open = true;
    expect(within(workshop.getByRole('list', { name: 'Versões enviadas' })).getByText('Versão 1')).toBeTruthy();
    expect(workshop.queryByRole('button', { name: /publicar/i })).toBeNull();
    const exchange = within(screen.getByRole('region', { name: 'Intercâmbio e prova de rede' }));
    await click(exchange.getByRole('button', { name: 'Compartilhar pacote na simulação' }));
    const practices = exchange.getAllByRole('article').map(article => within(article));
    const evidenceLabel = 'Como a turma aplicou esta prática e o que observou?';
    const exchangeRole = (value: string) => change(exchange.getByLabelText('Perfil no intercâmbio'), value);
    expect(practices[2].queryByLabelText(evidenceLabel)).toBeNull();
    for (const practice of practices) {
      await change(practice.getByLabelText(evidenceLabel), 'A turma aplicou a prática e registrou um exemplo fictício.');
      await click(practice.getByRole('button', { name: 'Enviar evidência' }));
      expect(exchange.queryByText('Prova de rede concluída')).toBeNull();
      await exchangeRole('mentor');
      await change(practice.getByLabelText('Devolutiva do mentor'), 'O relato descreve a aplicação.');
      await click(practice.getByRole('button', { name: 'Aceitar aplicação' }));
      await exchangeRole('turma');
      expect(practice.queryByRole('button', { name: 'Enviar evidência' })).toBeNull();
    }
    expect(exchange.getByText('Prova de rede concluída')).toBeTruthy();
    expect(practices[2].getByText('Comece com um minuto de observação')).toBeTruthy();
    const project = within(screen.getByRole('region', { name: 'Projeto ODS e continuidade' }));
    const record = async (fields: Record<string, string>, button: string) => {
      for (const [label, value] of Object.entries(fields)) await change(project.getByLabelText(label), value);
      await click(project.getByRole('button', { name: button }));
    };
    const indicator = 'Atividades iniciadas no prazo (%)';
    const method = 'Contagem pelo diário da turma';
    await record({ 'Prioridade da turma': 'Atenção no início das aulas', 'Ação e recursos': 'Pausa guiada, sem material', 'Responsável': 'Turma 8A', 'Indicador e unidade': indicator, 'Medida inicial': '50%', ...(comparable ? {
      'Período da medida inicial (opcional)': 'Semana 1',
      'Fonte da medida inicial (opcional)': 'Diário inicial',
      'Método de coleta (opcional)': method,
    } : {}) }, 'Registrar plano');
    await record({ 'O que foi feito e qual é a evidência?': 'Pausa aplicada por uma semana; registro da turma.' }, 'Registrar execução');
    expect(project.getByText(/Referência inicial: 50%/)).toBeTruthy();
    await record({ 'Medida final no mesmo indicador': '70%', 'Limites da comparação': 'Uma semana em uma turma', 'Adaptação proposta para outra turma': 'Usar instruções impressas', ...(comparable ? {
      'Período da medida final (opcional)': 'Semana 2',
      'Fonte da medida final (opcional)': 'Diário final',
      'Definição e unidade do indicador observado (opcional)': indicator,
      'Método de coleta (opcional)': method,
    } : {}) }, 'Registrar resultado');
    const replication = within(project.getByRole('region', { name: 'Replicação da prática' }));
    expect(replication.getByText('demo-embaixadoria-7a-v2-ods-adaptacao-9b')).toBeTruthy();
    expect(project.queryByRole('button', { name: 'Registrar avaliação' })).toBeNull();
    await record({ 'Como a turma aplicou a adaptação?': 'A turma 9B testou as instruções impressas.' }, 'Enviar aplicação');
    await change(replication.getByLabelText('Perfil na replicação'), 'mentor');
    await record({ 'Parecer sobre a aplicação': 'Registre a duração.' }, 'Solicitar ajuste da aplicação');
    await change(replication.getByLabelText('Perfil na replicação'), 'turma');
    expect(replication.getByLabelText('Como a turma aplicou a adaptação?')).toHaveProperty('value', 'A turma 9B testou as instruções impressas.');
    await record({ 'Como a turma aplicou a adaptação?': 'A turma 9B testou as instruções por cinco dias.' }, 'Enviar aplicação');
    await change(replication.getByLabelText('Perfil na replicação'), 'mentor');
    await record({ 'Parecer sobre a aplicação': 'Aplicação e duração registradas.' }, 'Validar aplicação');
    expect(replication.getByText('Aplicação validada')).toBeTruthy();
    expect(replication.getByText('Revisão 1 · ajuste solicitado')).toBeTruthy();
    expect(project.getByText(/Aplicação revisada.*revisão 2/)).toBeTruthy();
    const finding = comparable ? 'Diferença descritiva entre medidas declaradas: 20 ponto(s) percentual(is).' : 'Evidência insuficiente. Informe os períodos das duas observações.';
    expect(project.getByText(finding)).toBeTruthy();
    await record({ 'O que as evidências sustentam e o que ainda falta?': 'Melhora observada; falta repetir.' }, 'Registrar avaliação');
    expect(document.activeElement?.textContent).toBe('R0 · Preparar a continuidade');
    await record({ 'Próxima ação': 'Repetir a observação', 'Responsável pelo próximo ciclo': 'Mentor', 'Prazo para a próxima ação': '2026-06-01' }, 'Registrar continuidade');
    expect(project.getByText('Plano de continuidade registrado na simulação')).toBeTruthy();
    const continuation = project.getByText(/S10.*s10-demo-4.*Mudança no indicador/);
    expect(continuation.textContent).toContain(finding);
    expect(continuation.getAttribute('data-assessment-id')).toBe(project.getByText('Critérios s10-demo-4').parentElement?.getAttribute('data-assessment-id'));
    expect(mocks.fromCalls).toBe(0);
  });

  it('banner, capítulo e Sua semana mudam juntos na virada em Brasília', async () => {
    await renderDemo();
    await setMoment(/Dom 15\/03 23:59/);
    expect([stageIn('season-banner-chapter'), stageIn('season-hero-chapter'), stageIn('sua-semana-stage')]).toEqual(['S01', 'S01', 'S01']);
    await setMoment(/S02 · seg 16\/03 00:05/);
    expect([stageIn('season-banner-chapter'), stageIn('season-hero-chapter'), stageIn('sua-semana-stage')]).toEqual(['S02', 'S02', 'S02']);
    expect(screen.getByTestId('season-banner-timing').textContent).toMatch('Semana 2 de 10');
  });

  it('mesma entrega: estudante envia, professor pede ajuste, estudante vê retorno, professor aceita', async () => {
    await renderDemo();
    await click(screen.getByRole('button', { name: 'Abrir atividade E01' }));
    expect(document.activeElement?.id).toBe('atividade-title');
    await click(screen.getByRole('button', { name: 'Comecei a leitura' }));
    await change(screen.getByLabelText('Seu rascunho'), 'O pacto garante que participar é voluntário.');
    await click(screen.getByRole('button', { name: 'Salvar rascunho' }));
    await click(screen.getByRole('button', { name: 'Enviar ao professor' }));
    expect(screen.getByTestId('atividade-estudante').textContent).toMatch(/demo-E01-estA.*Enviada/);

    await setRole('Professor mentor');
    await click(screen.getByRole('button', { name: 'Abrir fila de revisão' }));
    const queue = screen.getByTestId('fila-professor');
    const item = within(queue).getByText(/Estudante A/).closest('li')!;
    expect(item.textContent).toContain('demo-E01-estA');
    await click(within(item).getByRole('button', { name: 'Iniciar revisão' }));
    await change(within(item).getByLabelText('Retorno para ajuste'), 'Inclua um exemplo de observação.');
    await click(within(item).getByRole('button', { name: 'Pedir ajuste' }));

    await setRole('Estudante');
    await click(screen.getByRole('button', { name: 'Abrir atividade E01' }));
    expect(screen.getByText(/Inclua um exemplo de observação/)).toBeTruthy();
    await change(screen.getByLabelText('Seu rascunho'), 'Observação: o pátio estava cheio.');
    await click(screen.getByRole('button', { name: 'Salvar rascunho' }));
    await click(screen.getByRole('button', { name: 'Enviar ao professor' }));

    await setRole('Professor mentor');
    await click(screen.getByRole('button', { name: 'Abrir fila de revisão' }));
    const item2 = within(screen.getByTestId('fila-professor')).getByText(/Estudante A/).closest('li')!;
    await click(within(item2).getByRole('button', { name: 'Iniciar revisão' }));
    const selects = within(item2).getAllByRole('combobox');
    for (const s of selects) await change(s, '2');
    await click(within(item2).getByRole('button', { name: 'Aceitar' }));
    expect(screen.getByTestId('execucao').textContent).toMatch('2 de 4 entregas obrigatórias aceitas');

    await setRole('Estudante');
    expect(screen.getByTestId('execucao').textContent).toMatch('1 de 1 entrega obrigatória aceita');
  });

  it('S02: estudante aguarda devolutiva; gestão autoriza e a entrega é liberada', async () => {
    await renderDemo();
    await setMoment(/S02 · qua 18\/03/);
    await click(screen.getByRole('button', { name: 'Abrir atividade E02' }));
    expect(screen.getByText(/Aguardando:/)).toBeTruthy();
    expect(screen.getByText(/Enquanto aguarda/)).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Comecei a leitura' })).toBeNull();
    expect(screen.getByText(/Exemplo de prioridade bem justificada/)).toBeTruthy();

    await setRole('Gestor escolar');
    await click(screen.getByRole('button', { name: 'Abrir acompanhamento da etapa' }));
    expect(screen.getByTestId('vista-gestao').textContent).toMatch(/Disponível: 4/);
    await click(screen.getByRole('button', { name: 'Autorizar devolutiva agregada' }));

    await setRole('Estudante');
    await click(screen.getByRole('button', { name: 'Abrir atividade E02' }));
    expect(screen.getByRole('button', { name: 'Comecei a leitura' })).toBeTruthy();
  });

  it('foco previsível e anúncios específicos em cada mudança de estado', async () => {
    await renderDemo();
    const anuncio = () => screen.getByTestId('anuncio').textContent;
    await click(screen.getByRole('button', { name: 'Abrir atividade E01' }));
    await click(screen.getByRole('button', { name: 'Comecei a leitura' }));
    expect(document.activeElement?.id).toBe('rascunho-demo-E01-estA');
    expect(anuncio()).toBe('Leitura iniciada. Escreva seu rascunho.');
    await change(screen.getByLabelText('Seu rascunho'), 'Texto.');
    await click(screen.getByRole('button', { name: 'Salvar rascunho' }));
    expect(anuncio()).toMatch('Rascunho salvo');
    await click(screen.getByRole('button', { name: 'Enviar ao professor' }));
    expect(document.activeElement?.id).toBe('estado-demo-E01-estA');
    expect(anuncio()).toMatch('Entrega enviada ao professor');

    await setRole('Professor mentor');
    await click(screen.getByRole('button', { name: 'Abrir fila de revisão' }));
    const item = within(screen.getByTestId('fila-professor')).getByText(/Estudante A/).closest('li')!;
    await click(within(item).getByRole('button', { name: 'Iniciar revisão' }));
    expect(document.activeElement?.id).toBe('rubrica-demo-E01-estA');
    await change(within(item).getByLabelText('Retorno para ajuste'), 'Inclua um exemplo.');
    await click(within(item).getByRole('button', { name: 'Pedir ajuste' }));
    expect(document.activeElement?.id).toBe('fila-titulo');
    expect(anuncio()).toMatch('Ajuste solicitado a Estudante A');
    // erro de validação é anunciado e o foco não salta
    const itemB = within(screen.getByTestId('fila-professor')).getByText(/Estudante B/).closest('li')!;
    const aceitar = within(itemB).getByRole('button', { name: 'Aceitar' });
    aceitar.focus();
    await click(aceitar);
    expect(anuncio()).toMatch('Avalie todos');
    expect(document.activeElement).toBe(aceitar);
  });

  it('estados de carregamento, erro recuperável e sem tarefa', async () => {
    await renderDemo();
    const sim = screen.getByLabelText(/Simular estado/);
    await change(sim, 'loading');
    expect(screen.getByText(/Carregando suas tarefas/)).toBeTruthy();
    await change(sim, 'empty');
    expect(screen.getByText(/Não há tarefa definida/)).toBeTruthy();
    await change(sim, 'error');
    expect(screen.getByRole('alert').textContent).toMatch(/Não foi possível carregar/);
    await click(screen.getByRole('button', { name: 'Tentar novamente' }));
    expect(screen.getByTestId('sua-semana')).toBeTruthy();
  });

  it('ícone de informação tem nome acessível e abre explicação com fonte', async () => {
    await renderDemo();
    const info = screen.getByRole('button', { name: 'Sobre o critério de boa entrega' });
    await click(info);
    expect(info.getAttribute('aria-expanded')).toBe('true');
    expect(screen.getByText(/Fonte: Caderno da Temporada/)).toBeTruthy();
  });
});

describe('DemoSuaSemana — incremento 5 (ajuda, missões, retomada, pausa)', () => {
  it('"Ver um exemplo" abre diálogo com foco no título, fecha com Esc e devolve o foco', async () => {
    await renderDemo();
    const trigger = screen.getByRole('button', { name: 'Ver um exemplo' });
    trigger.focus();
    await click(trigger);
    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByRole('heading', { name: /observação ou julgamento/ })).toBe(document.activeElement);
    expect(within(dialog).getByText(/O que torna a entrega boa/)).toBeTruthy();
    expect(within(dialog).getByRole('button', { name: 'Voltar à atividade' })).toBeTruthy();
    fireEvent.keyDown(dialog, { key: 'Escape' });
    await flush();
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(trigger);
    expect(screen.getByRole('button', { name: 'Abrir atividade E01' })).toBeTruthy();
  });

  it('"Como fazer" e "Como a entrega será avaliada" expandem no próprio cartão', async () => {
    await renderDemo();
    const how = screen.getByRole('button', { name: 'Como fazer' });
    expect(how.getAttribute('aria-expanded')).toBe('false');
    await click(how);
    expect(how.getAttribute('aria-expanded')).toBe('true');
    expect(screen.getByText('Leia o pacto (3 min).')).toBeTruthy();
    await click(screen.getByRole('button', { name: 'Como a entrega será avaliada' }));
    expect(screen.getByText(/a partir de 2 a entrega é aceita/)).toBeTruthy();
  });

  it('"Missões desta etapa" lista missões com rótulo próprio', async () => {
    await renderDemo();
    await click(screen.getByRole('button', { name: /Missões desta etapa/ }));
    const list = screen.getByRole('list', { name: 'Missões da etapa S01' });
    expect(within(list).getByText('Pedagógica da etapa')).toBeTruthy();
    expect(within(list).getByText('Recorrente')).toBeTruthy();
    expect(within(list).getByText('Opcional')).toBeTruthy();
  });

  it('em S02, o estudante faz a retomada de S01 antes de ver a resposta', async () => {
    await renderDemo();
    await setMoment(/S02 · qua 18\/03/);
    await click(screen.getByRole('button', { name: 'Abrir atividade E02' }));
    const box = screen.getByTestId('retomada');
    expect(within(box).queryByText(/Resposta de referência/)).toBeNull();
    await change(within(box).getByLabelText(/diferença entre observação e julgamento/), 'Observação descreve.');
    await click(within(box).getByRole('button', { name: 'Comparar com a resposta' }));
    expect(within(box).getByText(/Resposta de referência/)).toBeTruthy();
  });

  it('aviso de espera abre a atividade e leva o foco ao título', async () => {
    await renderDemo();
    await setMoment(/S02 · qua 18\/03/);
    await click(within(screen.getByTestId('avisos')).getByRole('button', { name: 'O que fazer enquanto isso' }));
    expect(document.activeElement?.id).toBe('atividade-title');
  });

  it('cartão principal separa estado da entrega da posição no calendário', async () => {
    await renderDemo();
    expect(screen.getByTestId('estado-entrega').textContent).toMatch(/Sua entrega E01:\s*Disponível/);
    await click(screen.getByRole('button', { name: 'Abrir atividade E01' }));
    await click(screen.getByRole('button', { name: 'Comecei a leitura' }));
    expect(screen.getByTestId('estado-entrega').textContent).toMatch(/Em leitura/);
  });

  it('prazo remarcado: aviso com prazo anterior, motivo e ação', async () => {
    await renderDemo();
    await setMoment(/S02 · qua 18\/03/);
    await change(screen.getByLabelText(/Simular estado/), 'deadline');
    const avisos = screen.getByTestId('avisos');
    expect(within(avisos).getByText('Prazo remarcado: agora seg. 23/03 às 17h')).toBeTruthy();
    expect(within(avisos).getByText(/Antes: sex\. 20\/03 às 17h\. Motivo:/)).toBeTruthy();
    expect(screen.getByText(/Prazo: seg\. 23\/03 às 17h/)).toBeTruthy();
    await click(screen.getByRole('button', { name: 'Ver cronograma completo' }));
    const schedule = screen.getByRole('list', { name: 'Cronograma completo da temporada' });
    const current = within(schedule).getByRole('listitem', { current: 'step' });
    expect(current.textContent).toContain('16/03 a 20/03');
    expect(current.textContent).toContain('Prazo remarcado para seg. 23/03 às 17h');
  });

  it('cronograma troca as ações de S01 e S02 com o perfil e mantém S03 como data prevista', async () => {
    await renderDemo();
    const readSchedule = async () => {
      const button = screen.getByRole('button', { name: /cronograma completo/ });
      if (button.getAttribute('aria-expanded') === 'false') await click(button);
      const schedule = within(screen.getByRole('list', { name: 'Cronograma completo da temporada' }));
      return ['S01', 'S02', 'S03'].map(stage => schedule.getByText(new RegExp(`^${stage}`)).closest('li')!);
    };

    for (const [role, s01, s02] of [
      ['Estudante', /Conhecer direitos/, /Explicar por que a prioridade/],
      ['Professor mentor', /Explicar finalidade e voluntariedade/, /Ler devolutiva com a turma/],
      ['Gestor escolar', /Conduzir lançamento/, /Realizar primeira reunião da comissão/],
    ] as const) {
      await setRole(role);
      const [first, second, third] = await readSchedule();
      expect(first.textContent).toMatch(s01);
      expect(second.textContent).toMatch(s02);
      expect(third.textContent).toBe('S0323/03 a 27/03');
      expect(within(third).queryByRole('button')).toBeNull();
    }
  });

  it('material longo aponta para o Guia; retorno do professor segue o modelo F04', async () => {
    await renderDemo();
    expect(screen.getByRole('link', { name: 'Material completo no Guia da Temporada' }).getAttribute('href')).toBe('/guia-da-temporada');
    await setRole('Professor mentor');
    await click(screen.getByRole('button', { name: 'Abrir fila de revisão' }));
    const item = within(screen.getByTestId('fila-professor')).getByText(/Estudante B/).closest('li')!;
    const fb = within(item as HTMLElement).getByLabelText('Retorno para ajuste');
    expect(document.getElementById(fb.getAttribute('aria-describedby')!)?.textContent).toMatch(/o que manter · o que ajustar · próximo passo/);
  });

  it('pausa: prazo suspenso, aviso de pausa e cronograma completo sob demanda', async () => {
    await renderDemo();
    await setMoment(/pausa da escola/);
    expect(within(screen.getByTestId('avisos')).getByText('Temporada pausada pela escola')).toBeTruthy();
    expect(screen.getByText(/Prazo suspenso durante a pausa/)).toBeTruthy();
    await click(screen.getByRole('button', { name: 'Ver cronograma completo' }));
    expect(screen.getByRole('list', { name: 'Cronograma completo da temporada' })).toBeTruthy();
  });
});
