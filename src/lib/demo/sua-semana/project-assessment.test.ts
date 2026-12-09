import { describe, expect, it } from 'vitest';
import { compareProjectMeasures, compareScopedMeasures, recordAssessment, type ScopedMeasure } from './project-assessment';

describe('comparação descritiva de S10', () => {
  const definition = { indicator: 'Atividades iniciadas no prazo (%)', method: 'Contagem pelo diário da turma' };
  const initial = { ...definition, value: '0%', period: 'Semana 1', source: 'Registro inicial da turma' };
  const final = { ...definition, value: '12,5%', period: 'Semana 2', source: 'Registro final da turma' };
  const scope = { origin: 'pacote-a', version: 2, adaptationId: 'adaptacao-a' };
  const baseline: ScopedMeasure = { ...initial, scope, stage: 'S07' };
  const result: ScopedMeasure = { ...final, scope, stage: 'S09' };

  it('preserva o parecer registrado quando as regras e conclusões mudam', () => {
    const evidence = { ...result, period: '' };
    const application = { revision: 2, evidence: 'Aplicação descrita', feedback: 'Aceita' };
    const historical = recordAssessment(scope, 'v1', { application, initial: baseline, final: evidence, limits: 'Uma turma' });
    evidence.period = 'Semana 2';
    application.feedback = 'Novo parecer';
    const newer = recordAssessment(scope, 'v2', { application, initial: baseline, final: evidence, limits: 'Uma turma' });
    expect(newer.id).not.toBe(historical.id);
    expect(newer.comparison).toContain('12,5');
    expect(historical.comparison).toContain('Evidência insuficiente');
    expect(historical).toMatchObject({ criteriaVersion: 'v1', final: { period: '' }, application: { feedback: 'Aceita' } });
  });

  it('compara apenas os registros das etapas esperadas no mesmo escopo', () => {
    expect(compareScopedMeasures(scope, baseline, result)).toContain('12,5');
    expect(compareScopedMeasures(scope, baseline, baseline)).toContain('não correspondem');
    for (const other of [
      { ...scope, version: 1 },
      { ...scope, origin: 'pacote-b' },
      { ...scope, adaptationId: 'adaptacao-b' },
    ]) {
      expect(compareScopedMeasures(scope, baseline, { ...result, scope: other })).toContain('não correspondem');
    }
  });

  it('compara percentuais, incluindo zero e vírgula decimal', () => {
    expect(compareProjectMeasures(initial, final)).toContain('12,5 ponto(s) percentual(is)');
  });

  it.each([
    [{ value: 'sem medida' }, 'duas medidas numéricas'],
    [{ value: '12,5' }, 'unidades registradas são incompatíveis'],
    [{ period: ' ' }, 'períodos das duas observações'],
    [{ source: ' ' }, 'fonte de cada medida'],
    [{ indicator: '' }, 'definição do indicador em cada observação'],
    [{ indicator: 'Atividades concluídas no prazo (%)' }, 'definições do indicador divergem'],
    [{ method: '' }, 'método de coleta de cada observação'],
    [{ method: 'Enquete' }, 'métodos de coleta divergem'],
  ])('explica por que o registro final %j é insuficiente', (override, reason) => {
    expect(compareProjectMeasures(initial, { ...final, ...override })).toContain(reason);
  });
});
