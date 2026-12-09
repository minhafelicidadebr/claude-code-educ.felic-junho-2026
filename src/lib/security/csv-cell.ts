/**
 * Escapa uma célula CSV e neutraliza injeção de fórmulas de planilha
 * (valores iniciados por = + - @ tab ou CR recebem um apóstrofo na frente).
 */
export function csvCell(value: unknown): string {
  let text = value === null || value === undefined ? '' : String(value);
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}
