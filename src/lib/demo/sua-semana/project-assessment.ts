export const CRITERIA_VERSION = 's10-demo-4';

export interface ProjectScope {
  origin: string;
  version: number;
  adaptationId: string;
}

export interface ProjectMeasure {
  value: string;
  period: string;
  source: string;
  indicator: string;
  method: string;
}

export interface ScopedMeasure extends ProjectMeasure {
  scope: ProjectScope;
  stage: 'S07' | 'S09';
}

export function recordAssessment(scope: ProjectScope, criteriaVersion: string, input: {
  application: { revision: number; evidence: string; feedback: string };
  initial?: ScopedMeasure;
  final?: ScopedMeasure;
  limits: string;
}) {
  const copyMeasure = (measure?: ScopedMeasure) => measure && Object.freeze({
    ...measure, scope: Object.freeze({ ...measure.scope }),
  });
  return Object.freeze({
    id: JSON.stringify([scope.origin, scope.version, scope.adaptationId, input.application.revision, criteriaVersion]),
    scope: Object.freeze({ ...scope }),
    criteriaVersion,
    application: Object.freeze({ ...input.application }),
    initial: copyMeasure(input.initial),
    final: copyMeasure(input.final),
    limits: input.limits,
    comparison: compareScopedMeasures(scope, input.initial, input.final),
  });
}

export type RecordedAssessment = ReturnType<typeof recordAssessment>;

export function compareScopedMeasures(scope: ProjectScope, initial: ScopedMeasure | undefined, final: ScopedMeasure | undefined) {
  if (!initial || !final) return 'Evidência insuficiente. Registre as duas observações no projeto.';
  const belongsToProject = (measure: ScopedMeasure) =>
    measure.scope.origin === scope.origin &&
    measure.scope.version === scope.version &&
    measure.scope.adaptationId === scope.adaptationId;
  if (initial.stage !== 'S07' || final.stage !== 'S09' || !belongsToProject(initial) || !belongsToProject(final)) {
    return 'Evidência insuficiente. Os registros não correspondem às etapas e à versão deste projeto.';
  }
  return compareProjectMeasures(initial, final);
}

function parseMeasure(text: string) {
  const match = /^([+-]?\d+(?:[.,]\d+)?)\s*(%)?$/.exec(text.trim());
  if (!match) return null;
  const value = Number(match[1].replace(',', '.'));
  return Number.isFinite(value) ? { value, unit: match[2] ?? '' } : null;
}

export function compareProjectMeasures(initial: ProjectMeasure, final: ProjectMeasure) {
  const baseline = parseMeasure(initial.value);
  const result = parseMeasure(final.value);
  if (!baseline || !result) return 'Evidência insuficiente. Registre duas medidas numéricas.';
  if (baseline.unit !== result.unit) return 'Evidência insuficiente. As unidades registradas são incompatíveis.';
  if (!initial.period.trim() || !final.period.trim()) return 'Evidência insuficiente. Informe os períodos das duas observações.';
  if (!initial.source.trim() || !final.source.trim()) return 'Evidência insuficiente. Informe a fonte de cada medida.';
  const normalize = (text: string) => text.trim().replace(/\s+/g, ' ').toLocaleLowerCase('pt-BR');
  const initialIndicator = normalize(initial.indicator);
  const finalIndicator = normalize(final.indicator);
  if (!initialIndicator || !finalIndicator) return 'Evidência insuficiente. Informe a definição do indicador em cada observação.';
  if (initialIndicator !== finalIndicator) return 'Evidência insuficiente. As definições do indicador divergem.';
  const initialMethod = normalize(initial.method);
  const finalMethod = normalize(final.method);
  if (!initialMethod || !finalMethod) return 'Evidência insuficiente. Informe o método de coleta de cada observação.';
  if (initialMethod !== finalMethod) return 'Evidência insuficiente. Os métodos de coleta divergem.';
  const difference = result.value - baseline.value;
  if (!Number.isFinite(difference)) return 'Evidência insuficiente. A diferença excede o intervalo numérico suportado.';
  return `Diferença descritiva entre medidas declaradas: ${new Intl.NumberFormat('pt-BR', { maximumSignificantDigits: 12 }).format(difference)}${baseline.unit === '%' ? ' ponto(s) percentual(is)' : ' na unidade do indicador'}.`;
}
