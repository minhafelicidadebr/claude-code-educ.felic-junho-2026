/**
 * Lê a matriz allow/deny de docs/security/season-delivery-gate-cases.md
 * (fonte única) e monta o roteiro de homologação da temporada.
 *
 * NÃO executa nada e NÃO conecta em banco: só transforma o documento numa
 * folha de resultados para quem rodar os casos em banco ISOLADO, conforme
 * docs/engineering/local-homologation-procedure.md.
 */

/** VERIFICAR = concorrência ou estado final (não é um ALLOW/DENY simples). */
export type Verdict = 'ALLOW' | 'DENY' | 'VERIFICAR';

export interface GateCase {
  id: string;
  group: string;
  prep: string;
  action: string;
  expected: string;
  verdict: Verdict;
  /** Resultado só vale depois da decisão C3 (atribuição docente). */
  dependsOnC3: boolean;
  mechanism: string;
}

export interface Precondition {
  id: string;
  text: string;
}

const CASE_ID = /^[LERGVH]\d+$/;

function cells(line: string): string[] | null {
  if (!line.startsWith('|') || !line.endsWith('|')) return null;
  return line.slice(1, -1).split('|').map(c => c.trim());
}

export function parseGateCases(markdown: string): { preconditions: Precondition[]; cases: GateCase[] } {
  const preconditions: Precondition[] = [];
  const cases: GateCase[] = [];
  let group = '';
  for (const raw of markdown.split('\n')) {
    const line = raw.trim();
    const heading = /^###\s+(.+)$/.exec(line);
    if (heading) { group = heading[1]; continue; }
    const c = cells(line);
    if (!c) continue;
    if (/^P\d+$/.test(c[0]) && c.length >= 2) {
      preconditions.push({ id: c[0], text: c[1] });
      continue;
    }
    if (!CASE_ID.test(c[0]) || c.length !== 5) continue;
    const [id, prep, action, expected, mechanism] = c;
    const verdict: Verdict = /^ALLOW/.test(expected) ? 'ALLOW' : /^DENY/.test(expected) ? 'DENY' : 'VERIFICAR';
    cases.push({
      id, group, prep, action, expected, verdict, mechanism,
      dependsOnC3: /C3/.test(expected) || /C3/.test(prep),
    });
  }
  return { preconditions, cases };
}

const esc = (s: string) => s.replace(/\|/g, '\\|');

/** Folha de resultados em Markdown, pronta para ser preenchida e anexada ao PR de aceite. */
export function buildRoteiro(parsed: ReturnType<typeof parseGateCases>, date: string): string {
  const { preconditions, cases } = parsed;
  const count = (v: Verdict) => cases.filter(c => c.verdict === v).length;
  const c3 = cases.filter(c => c.dependsOnC3).length;
  const out: string[] = [
    `# Roteiro de homologação — entregas da temporada (${date})`,
    '',
    '> Gerado por `scripts/staging/season-gate-roteiro.ts` a partir de',
    '> `docs/security/season-delivery-gate-cases.md`. **Só em banco isolado e descartável.**',
    '> Nunca em produção (Lovable Cloud) nem no banco de staging compartilhado.',
    '',
    `Casos: **${cases.length}** (${count('ALLOW')} ALLOW, ${count('DENY')} DENY, ${count('VERIFICAR')} de concorrência/estado). Dependem da decisão C3: ${c3}.`,
    '',
    '## Regra de leitura',
    '',
    '- Um DENY só passa se **nada mudou** no banco (linhas antes = depois).',
    '- Um ALLOW só passa se a mudança é **exatamente** a esperada.',
    '- Concorrência/estado: repetir ao menos 20 vezes; nunca pode aparecer estado intermediário inválido.',
    '- Caso marcado C3: enquanto a atribuição docente não existir, o esperado é DENY (falha fechado).',
    '',
    '## Pré-condições (bloqueiam a leitura dos resultados)',
    '',
    '| # | Pré-condição | Confirmada? | Evidência |',
    '|---|---|---|---|',
    ...preconditions.map(p => `| ${p.id} | ${esc(p.text)} | ☐ | |`),
  ];
  let current = '';
  for (const c of cases) {
    if (c.group !== current) {
      current = c.group;
      out.push('', `## ${current}`, '', '| # | Preparação | Ação | Esperado | Obtido (HTTP/SQLSTATE) | Linhas antes → depois | Passa? |', '|---|---|---|---|---|---|---|');
    }
    const tag = c.dependsOnC3 ? ' (C3)' : '';
    out.push(`| ${c.id}${tag} | ${esc(c.prep)} | ${esc(c.action)} | ${esc(c.expected)} | | | ☐ |`);
  }
  out.push('', '## Assinaturas', '', '- Executado por: ', '- Banco isolado (ref, criado em, destruído em): ', '- Revisado por: ', '');
  return out.join('\n');
}
