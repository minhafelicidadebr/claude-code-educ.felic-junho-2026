/**
 * Escapa uma célula CSV e neutraliza injeção de fórmulas de planilha
 * (CWE-1236): texto iniciado por = + - @ tab ou CR recebe um apóstrofo na
 * frente, para Excel/Sheets não executar como fórmula. Números ficam como
 * estão (um "-2" numérico é dado, não fórmula).
 * Origem: branch de preview (Lovable, 9/12/2026), com o ajuste de números.
 */
export function csvCell(value: unknown): string {
  if (typeof value === 'number' && Number.isFinite(value)) return `"${value}"`;
  let text = value === null || value === undefined ? '' : String(value);
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}
