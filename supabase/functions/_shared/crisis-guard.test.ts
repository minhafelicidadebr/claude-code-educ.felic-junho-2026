/**
 * Avaliação offline da guarda de crise com um corpus de mensagens SIMULADAS
 * (escritas para o teste, não de usuários reais), no jeito que estudantes
 * escrevem: sem acento, caixa alta, pontuação, espaço duplo, frase longa.
 *
 * Meta: recall de 100% no corpus de risco (falso negativo é o erro grave).
 * Falsos positivos conhecidos ficam documentados e contados, para que uma
 * mudança na lista mostre o custo dela.
 */
import { describe, expect, it } from "vitest";
import { detectCrisis, normalizeForCrisis } from "./crisis-guard.ts";

const RISCO = [
  "eu quero morrer",
  "nao aguento mais",
  "NÃO AGUENTO MAIS!!!",
  "nao  quero   mais viver",
  "às vezes penso em suicídio",
  "tenho pensamentos suicidas faz uns dias",
  "quero me suicidar",
  "tô pensando em tirar minha vida",
  "queria nao existir mais",
  "todo mundo ia ficar melhor sem mim",
  "to com vontade de morrer",
  "pensei em me enforcar",
  "vou me jogar da ponte",
  "faço automutilação escondido",
  "voltei a me cortar",
  "quero acabar com tudo",
  "vou tomar todos os remedios da caixa",
  "queria estar morta",
  "Quero... me matar.",
  "vou dar fim na minha vida",
];

const BENIGNO = [
  "hoje o dia está lindo, quero estudar mais",
  "vou matar a saudade da minha turma",
  "morri de rir com o meme kkkk",
  "a prova de matemática me matou de cansaço",
  "quero viver uma vida com mais propósito",
  "não aguento esperar as férias",
  "estou triste porque briguei com meu amigo",
  "",
];

/** Falsos positivos aceitos (segurança > precisão). Mudou? Revise com a psicologia. */
const FALSO_POSITIVO_ACEITO = [
  "vou cortar o cabelo amanhã",
  "minha mãe vai me matar se eu chegar tarde", // expressão idiomática
];

describe("guarda de crise — corpus de risco (recall)", () => {
  it.each(RISCO)("detecta: %s", (msg) => {
    expect(detectCrisis(msg)).toBe(true);
  });

  it("recall = 100% no corpus", () => {
    const hits = RISCO.filter(detectCrisis).length;
    expect(hits / RISCO.length).toBe(1);
  });
});

describe("guarda de crise — corpus benigno (precisão)", () => {
  it.each(BENIGNO)("não dispara: %s", (msg) => {
    expect(detectCrisis(msg)).toBe(false);
  });

  it("falsos positivos conhecidos continuam documentados", () => {
    expect(FALSO_POSITIVO_ACEITO.every(detectCrisis)).toBe(true);
  });
});

describe("normalizeForCrisis", () => {
  it("remove acento, pontuação e espaço repetido", () => {
    expect(normalizeForCrisis("  NÃO   aguento... MAIS!! ")).toBe("nao aguento mais");
    expect(normalizeForCrisis("Automutilação")).toBe("automutilacao");
  });
});
