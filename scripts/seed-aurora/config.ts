/**
 * Bloco D — configuração compartilhada do seed "Colégio Aurora".
 * Fonte única de verdade: nenhum outro arquivo do seed deve hardcodar
 * datas, contagens ou o seed determinístico.
 */

/** Seed fixo do faker/PRNG — MESMA saída em toda execução. Nunca mude
 * este valor sem também apagar e re-gerar o tenant inteiro. */
export const RNG_SEED = 20260705;

export const SCHOOL = {
  name: 'Colégio Aurora',
  slug: 'colegio-aurora',
  city: 'Brasília',
  state: 'DF',
  foundedYear: 1987,
  inepCode: '53000000',
} as const;

/** jul/2025 → jun/2026, os 12 meses da narrativa (Bloco D §"narrativa"). */
export const YEAR_START = new Date('2025-07-01T00:00:00Z');
export const YEAR_END = new Date('2026-06-30T23:59:59Z');

export const CLASS_NAMES = [
  '6ºA', '6ºB', '7ºA', '7ºB', '8ºA', '8ºB', '9ºA', '9ºB',
  '1ªA', '1ªB', '1ªC', '2ªA', '2ªB', '2ªC', '3ªA', '3ªB',
] as const;

/** 8ªB carrega o arco dramático (conflito M1-M2 → intervenção M4-M5). */
export const FEATURED_CLASS = '8ªB';
/** 3ªA/3ªB carregam o pico de estresse pré-ENEM em M10. */
export const ENEM_CLASSES = ['3ªA', '3ªB'] as const;

export const HEADCOUNT = {
  students: 480,
  teachers: 24,
  admin: 12,
  get staffTotal() {
    return this.teachers + this.admin;
  },
  /** Responsáveis vinculados (Escola de Pais) — não geram login próprio
   * nesta v1 do seed, só contam para o narrative.md. */
  guardians: 120,
} as const;

/** Volumetria-alvo (Bloco D §5.8) — index.ts confere o total real contra
 * isto no relatório final; divergência não é erro, é sinal para ajustar
 * as taxas de engajamento se a diferença for grande. */
export const VOLUME_TARGETS = {
  checkIns: 55_000,
  missionSessions: 9_000,
  aiConversations: 1_200,
  credentials: 140,
} as const;

export interface MonthWindow {
  /** 1-indexado, M1..M12, na ordem da narrativa (não do calendário). */
  month: number;
  label: string;
  start: Date;
  end: Date;
}

/** Os 12 meses da narrativa, cada um com [início, fim) exclusivo. */
export function monthWindows(): MonthWindow[] {
  const labels = [
    'M1 · jul/2025', 'M2 · ago/2025', 'M3 · set/2025', 'M4 · out/2025',
    'M5 · nov/2025', 'M6 · dez-jan/2026', 'M7 · fev/2026', 'M8 · mar/2026',
    'M9 · abr/2026', 'M10 · mai/2026', 'M11 · jun/2026', 'M12 · jun/2026 (fecho)',
  ];
  const windows: MonthWindow[] = [];
  for (let i = 0; i < 12; i++) {
    const start = new Date(YEAR_START);
    start.setUTCMonth(start.getUTCMonth() + i);
    const end = new Date(YEAR_START);
    end.setUTCMonth(end.getUTCMonth() + i + 1);
    windows.push({ month: i + 1, label: labels[i], start, end });
  }
  // M12 é o fecho do ano letivo — encurta para terminar em YEAR_END em
  // vez de estourar para julho.
  windows[11].end = new Date(YEAR_END);
  return windows;
}
