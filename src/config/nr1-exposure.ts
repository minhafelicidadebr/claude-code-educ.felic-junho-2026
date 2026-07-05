// ============================================
// NR-1 EXPOSURE CONSTANTS
// Fontes: Ministério do Trabalho e Emprego (MTE) — tabela de multas NR-1 (Portaria MTP 423/2021);
// Turnover setorial docente: PNAD Contínua/IBGE 2024 (~18% a.a.); salário médio docente CLT
// base: R$ 4.800 (dados públicos INEP/Censo Escolar 2024). Estimativas educativas.
// ============================================

export const NR1_FINE_TIERS = [
  { maxEmployees: 25, minFine: 4_500, maxFine: 45_000 },
  { maxEmployees: 100, minFine: 12_000, maxFine: 120_000 },
  { maxEmployees: 500, minFine: 45_000, maxFine: 350_000 },
  { maxEmployees: Infinity, minFine: 120_000, maxFine: 900_000 },
];

export const TURNOVER_ANNUAL_RATE = 0.18; // 18% docentes CLT/ano
export const AVG_MONTHLY_SALARY_BRL = 4800;
export const TURNOVER_COST_MULTIPLIER = 0.4; // 40% do salário anual por substituição

export function estimateFine(employees: number): { min: number; max: number } {
  const tier = NR1_FINE_TIERS.find((t) => employees <= t.maxEmployees)!;
  return { min: tier.minFine, max: tier.maxFine };
}

export function estimateTurnoverCost(employees: number): number {
  const annualSalary = AVG_MONTHLY_SALARY_BRL * 12;
  const churnHeads = Math.max(1, Math.round(employees * TURNOVER_ANNUAL_RATE));
  return Math.round(churnHeads * annualSalary * TURNOVER_COST_MULTIPLIER);
}

export const brl = (n: number) =>
  n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
