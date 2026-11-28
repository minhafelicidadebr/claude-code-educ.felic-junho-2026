import { COPSOQ_II_SUBSCALES, type CopsoqIISubscale } from '@/lib/copsoq2-data';

export interface SubscaleScore {
  id: string;
  name: string;
  domain: CopsoqIISubscale['domain'];
  direction: CopsoqIISubscale['direction'];
  riskScore: number;   // 0..100 (higher = worse)
  band: 'low' | 'moderate' | 'high';
  n: number;           // respondents who answered ≥1 item of subscale
  itemCount: number;
}

export interface SectorAggregate {
  sector: string;
  subscales: SubscaleScore[];
  overallRisk: number;
}

export interface CampaignAggregate {
  totalResponses: number;
  overallRisk: number;
  subscales: SubscaleScore[];
  sectors: SectorAggregate[];
  topRisks: SubscaleScore[];
  topResources: SubscaleScore[];
}

const MIN_CELL = 5;

function bandOf(risk: number): SubscaleScore['band'] {
  if (risk >= 67) return 'high';
  if (risk >= 34) return 'moderate';
  return 'low';
}

export type CampaignDimensionCell = Pick<SubscaleScore, 'id' | 'riskScore' | 'n' | 'itemCount'>;

function describeCells(cells: CampaignDimensionCell[]): SubscaleScore[] {
  return cells.flatMap((cell) => {
    if (!Object.prototype.hasOwnProperty.call(COPSOQ_II_SUBSCALES, cell.id) ||
        !Number.isInteger(cell.n) || cell.n < MIN_CELL ||
        !Number.isInteger(cell.itemCount) || cell.itemCount < 1 ||
        !Number.isFinite(cell.riskScore) || cell.riskScore < 0 || cell.riskScore > 100) return [];
    const { name, domain, direction } = COPSOQ_II_SUBSCALES[cell.id];
    return [{ ...cell, name, domain, direction, band: bandOf(cell.riskScore) }];
  });
}

function meanRisk(scores: SubscaleScore[]) {
  return Math.round(scores.reduce((sum, score) => sum + score.riskScore, 0) / scores.length);
}

export function toCampaignAggregate(
  totalResponses: number,
  cells: CampaignDimensionCell[],
  sectorCells: Array<{ sector: string; subscales: CampaignDimensionCell[] }>,
): CampaignAggregate | null {
  if (!Number.isInteger(totalResponses) || totalResponses < MIN_CELL) return null;
  const subscales = describeCells(cells.filter((cell) => cell.n <= totalResponses));
  if (!subscales.length) return null;
  const sectors = sectorCells.flatMap(({ sector, subscales: published }) => {
    const eligible = describeCells(published.filter((cell) => cell.n <= totalResponses));
    return eligible.length ? [{ sector, subscales: eligible, overallRisk: meanRisk(eligible) }] : [];
  }).sort((a, b) => b.overallRisk - a.overallRisk);
  const sorted = [...subscales].sort((a, b) => b.riskScore - a.riskScore);
  return {
    totalResponses,
    overallRisk: meanRisk(subscales),
    subscales,
    sectors,
    topRisks: sorted.filter((s) => s.band !== 'low').slice(0, 5),
    topResources: sorted.slice().reverse().filter((s) => s.direction === 'resource' && s.band === 'low').slice(0, 5),
  };
}

export const RISK_BAND_LABEL: Record<SubscaleScore['band'], string> = {
  low: 'Baixo risco',
  moderate: 'Risco moderado',
  high: 'Risco elevado',
};

export const DOMAIN_LABEL: Record<CopsoqIISubscale['domain'], string> = {
  demands: 'Exigências Laborais',
  organization: 'Organização e Conteúdo',
  social_leadership: 'Relações Sociais e Liderança',
  work_individual: 'Interface Trabalho-Indivíduo',
  values: 'Valores no Trabalho',
  personality: 'Personalidade',
  health: 'Saúde e Bem-Estar',
  offensive: 'Comportamentos Ofensivos',
};
