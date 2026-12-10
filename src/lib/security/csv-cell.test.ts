import { describe, expect, it } from 'vitest';
import { csvCell } from './csv-cell';

describe('csvCell — CSV sem injeção de fórmula', () => {
  it('neutraliza fórmulas em texto', () => {
    expect(csvCell('=HYPERLINK("x")')).toBe(`"'=HYPERLINK(""x"")"`);
    expect(csvCell('+1')).toBe(`"'+1"`);
    expect(csvCell('-2')).toBe(`"'-2"`);
    expect(csvCell('@SUM(A1)')).toBe(`"'@SUM(A1)"`);
    expect(csvCell('\t=1')).toBe(`"'\t=1"`);
  });

  it('mantém texto comum, escapa aspas e trata vazio', () => {
    expect(csvCell('Maria "Ana"')).toBe('"Maria ""Ana"""');
    expect(csvCell(null)).toBe('""');
    expect(csvCell(undefined)).toBe('""');
  });

  it('número continua número, inclusive negativo', () => {
    expect(csvCell(-2)).toBe('"-2"');
    expect(csvCell(42)).toBe('"42"');
  });
});
