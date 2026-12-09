/**
 * Resultado honesto das gravações da ficha de usuário em AdminUsers (PA2/RV4).
 *
 * Com RLS, um UPDATE sem permissão não dá erro: só afeta 0 linhas. Por isso
 * cada gravação usa `.select()` e é classificada pelo número de linhas.
 */

export type WriteOutcome = 'skipped' | 'ok' | 'no_rows' | 'error';

export interface WriteResult {
  error: unknown;
  data: unknown[] | null;
}

export function classifyWrite(result: WriteResult): WriteOutcome {
  if (result.error) return 'error';
  return result.data && result.data.length > 0 ? 'ok' : 'no_rows';
}

export interface SaveSummary {
  /** true só quando tudo o que foi pedido foi gravado. */
  ok: boolean;
  /** true quando alguma parte foi gravada (a lista precisa recarregar). */
  changed: boolean;
  title: string;
  description: string;
  variant?: 'destructive';
}

const PART_LABEL = { profile: 'Dados do perfil', role: 'Papel' } as const;

function describeFailure(part: keyof typeof PART_LABEL, outcome: WriteOutcome): string | null {
  if (outcome === 'error') return `${PART_LABEL[part]}: erro ao gravar.`;
  if (outcome === 'no_rows') return `${PART_LABEL[part]}: não gravado (sem permissão ou registro não encontrado).`;
  return null;
}

export function summarizeSave(profile: WriteOutcome, role: WriteOutcome, name: string): SaveSummary {
  const changed = profile === 'ok' || role === 'ok';
  const failures = [describeFailure('profile', profile), describeFailure('role', role)].filter(
    (m): m is string => m !== null,
  );

  if (failures.length === 0) {
    if (!changed) {
      return { ok: true, changed: false, title: 'Nada para salvar', description: 'Nenhum campo foi alterado.' };
    }
    return { ok: true, changed: true, title: 'Perfil atualizado', description: `${name} foi atualizado.` };
  }

  return {
    ok: false,
    changed,
    title: changed ? 'Atualização parcial' : 'Nada foi gravado',
    description: failures.join(' '),
    variant: 'destructive',
  };
}
