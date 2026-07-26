/**
 * Validação pura por linha do pipeline de importação CSV (Onda 4,
 * import-members-csv). Sem import de rede/Deno — testável direto no
 * Vitest, diferente da lógica que toca o banco (essa fica na edge
 * function, precisa de staging real pra provar).
 */
export const MAX_ROWS = 500;
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export interface ImportRow {
  name?: string;
  email?: string;
  class_name?: string;
}

export type RowOutcome =
  | 'would_create' | 'created'
  | 'missing_name' | 'invalid_email' | 'duplicate_in_file'
  | 'exists_same_school' | 'exists_other_school' | 'class_not_found'
  | 'seat_limit_reached' | 'error';

export interface RowResult {
  row: number;
  email: string;
  outcome: RowOutcome;
  detail?: string;
}

export interface ValidationContext {
  schoolId: string;
  /** email (lowercase) -> school_id de onde já existe um profile */
  emailToSchool: Map<string, string>;
  /** nome de turma (lowercase) -> class_teams.id */
  classByName: Map<string, string>;
  /** mutado a cada linha — mesmo Set entre chamadas da mesma importação */
  seenInFile: Set<string>;
  mode: 'dry_run' | 'commit';
  /**
   * Assentos disponíveis AGORA (get_school_seat_usage.available) — Onda 5,
   * fecha o gap em que a importação criava contas sem limite nenhum.
   * Mutado a cada linha aprovada (decrementa), mesmo objeto entre
   * chamadas da mesma importação. Use Infinity só em teste, nunca em
   * produção — o valor real sempre vem do servidor.
   */
  remainingSeats: number;
}

/** Decide o outcome de UMA linha — não executa nenhum efeito colateral. */
export function validateImportRow(row: ImportRow, rowNum: number, ctx: ValidationContext): RowResult {
  const email = (row.email ?? '').trim().toLowerCase();
  const name = (row.name ?? '').trim();
  const className = (row.class_name ?? '').trim();

  if (!name) return { row: rowNum, email, outcome: 'missing_name' };
  if (!email || !EMAIL_RE.test(email)) return { row: rowNum, email, outcome: 'invalid_email' };
  if (ctx.seenInFile.has(email)) return { row: rowNum, email, outcome: 'duplicate_in_file' };
  ctx.seenInFile.add(email);

  const existingSchool = ctx.emailToSchool.get(email);
  if (existingSchool === ctx.schoolId) return { row: rowNum, email, outcome: 'exists_same_school' };
  if (existingSchool && existingSchool !== ctx.schoolId) return { row: rowNum, email, outcome: 'exists_other_school' };

  if (className) {
    const classId = ctx.classByName.get(className.toLowerCase());
    if (!classId) return { row: rowNum, email, outcome: 'class_not_found', detail: className };
  }

  if (ctx.remainingSeats <= 0) {
    return { row: rowNum, email, outcome: 'seat_limit_reached' };
  }
  ctx.remainingSeats -= 1;

  return { row: rowNum, email, outcome: ctx.mode === 'dry_run' ? 'would_create' : 'created' };
}

export interface FileValidation {
  ok: boolean;
  error?: 'empty_file' | 'too_many_rows' | 'missing_correlation_id';
  limit?: number;
  received?: number;
}

/** Checagens de arquivo inteiro, antes de processar linha a linha. */
export function validateImportFile(rows: ImportRow[], correlationId: unknown): FileValidation {
  if (!correlationId || typeof correlationId !== 'string') {
    return { ok: false, error: 'missing_correlation_id' };
  }
  if (rows.length === 0) return { ok: false, error: 'empty_file' };
  if (rows.length > MAX_ROWS) return { ok: false, error: 'too_many_rows', limit: MAX_ROWS, received: rows.length };
  return { ok: true };
}

export interface ImportRunSummary {
  results: RowResult[];
  created: number;
  skipped: number;
  failed: number;
}

const SKIPPED_OUTCOMES = new Set<RowOutcome>(['duplicate_in_file', 'exists_same_school', 'exists_other_school', 'seat_limit_reached']);

/**
 * Processa o arquivo inteiro com UM contexto compartilhado — a edge
 * function nunca deve montar o ValidationContext dentro do loop (uma
 * cópia por linha quebraria a mutação de seenInFile/remainingSeats
 * silenciosamente, deixando o limite de assentos sem efeito nenhum).
 * Centralizar aqui é testável no Vitest e evita reintroduzir esse bug.
 */
export function processImportRows(rows: ImportRow[], ctx: ValidationContext): ImportRunSummary {
  const results: RowResult[] = [];
  let created = 0, skipped = 0, failed = 0;

  rows.forEach((row, i) => {
    const decision = validateImportRow(row, i + 1, ctx);
    results.push(decision);
    if (decision.outcome === 'would_create' || decision.outcome === 'created') created++;
    else if (SKIPPED_OUTCOMES.has(decision.outcome)) skipped++;
    else failed++;
  });

  return { results, created, skipped, failed };
}
