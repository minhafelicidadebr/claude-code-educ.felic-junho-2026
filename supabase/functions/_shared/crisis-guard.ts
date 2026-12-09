/**
 * Guarda clínica de crise — detecção por frases (fonte única, servidor).
 *
 * Puro e sem imports Deno, para ser avaliado com um corpus de mensagens
 * simuladas (crisis-guard.test.ts). Direção de projeto: errar para o lado
 * da segurança. Um falso positivo mostra o acolhimento com CVV 188; um
 * falso negativo deixa um pedido de ajuda cair na conversa comum.
 *
 * O texto é normalizado antes da busca: minúsculas, sem acento, pontuação
 * vira espaço e espaços repetidos colapsam. A frase precisa casar palavra
 * inteira nas duas pontas (flexões entram na lista explicitamente). Assim "nao aguento mais",
 * "NÃO  AGUENTO MAIS!!" e "não aguento mais" casam com a mesma frase.
 *
 * Lista revisável por psicólogo(a): mudanças aqui são decisão clínica.
 */

/** Frases já normalizadas (sem acento, minúsculas, espaço simples). */
export const CRISIS_PHRASES: readonly string[] = [
  // ideação suicida direta
  "suicidio", "suicidar", "suicida", "suicidas", "me matar", "me mato", "quero morrer",
  "vontade de morrer", "queria morrer", "queria estar morto", "queria estar morta",
  "tirar minha vida", "tirar a minha vida", "tirar a propria vida",
  "acabar com a minha vida", "acabar com minha vida", "dar fim na minha vida",
  "nao quero mais viver", "nao quero mais existir", "queria nao existir",
  "melhor sem mim", "melhores sem mim", "fim da vida",
  // desesperança forte
  "nao aguento mais", "acabar com tudo", "desistir de tudo", "desistir de viver",
  // método / autolesão
  "me enforcar", "me jogar da", "me jogar na frente", "pular da ponte", "overdose",
  "tomar todos os remedios", "autolesao", "automutilacao", "me machucar", "me cortar", "cortar",
];

export function normalizeForCrisis(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function detectCrisis(text: string): boolean {
  if (!text) return false;
  // Fronteira de palavra nas duas pontas: "me mato" não casa "me matou".
  const t = ` ${normalizeForCrisis(text)} `;
  return CRISIS_PHRASES.some((p) => t.includes(` ${p} `));
}
