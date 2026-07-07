/**
 * PRNG determinístico (mulberry32) + wrapper do faker pt_BR com o mesmo
 * seed. Nunca usar Math.random() em nenhum arquivo do seed — é isso que
 * garante "duas execuções com --wipe produzem contagens idênticas"
 * (critério de aceite do Bloco D).
 */
import { faker } from '@faker-js/faker';
import { RNG_SEED } from './config';

function mulberry32(seed: number) {
  let a = seed;
  return function random(): number {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Cria um gerador determinístico independente por "trilha" (ex.: uma
 * trilha por tipo de dado: pessoas, check-ins, diagnósticos...). Usar
 * trilhas separadas evita que adicionar uma chamada aleatória em um
 * gerador mude a saída de outro gerador não relacionado.
 */
export function makeRng(trackSalt: string) {
  // Hash simples do salt em um inteiro — determinístico, não precisa
  // ser criptográfico, só precisa nunca colidir entre trilhas usadas.
  let hash = RNG_SEED;
  for (let i = 0; i < trackSalt.length; i++) {
    hash = (Math.imul(hash, 31) + trackSalt.charCodeAt(i)) | 0;
  }
  const random = mulberry32(hash);

  return {
    /** [0, 1) */
    next: random,
    /** Inteiro em [min, max], inclusive. */
    int(min: number, max: number): number {
      return Math.floor(random() * (max - min + 1)) + min;
    },
    /** Float em [min, max). */
    float(min: number, max: number): number {
      return random() * (max - min) + min;
    },
    /** true com probabilidade p. */
    chance(p: number): boolean {
      return random() < p;
    },
    /** Amostra normal (Box-Muller), média mu e desvio sigma. */
    normal(mu: number, sigma: number): number {
      const u1 = Math.max(random(), 1e-9);
      const u2 = random();
      const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
      return mu + z * sigma;
    },
    /** Amostra beta(alpha, beta) via razão de duas gammas (Marsaglia-Tsang
     * simplificado para alpha,beta > 1, suficiente para os perfis de
     * engajamento do Bloco D §"regras de geração" item 1). */
    beta(alpha: number, betaParam: number): number {
      const x = gammaSample(random, alpha);
      const y = gammaSample(random, betaParam);
      return x / (x + y);
    },
    /** Escolhe um elemento do array. */
    pick<T>(arr: readonly T[]): T {
      return arr[Math.floor(random() * arr.length)];
    },
    /** Embaralha uma cópia do array (Fisher-Yates). */
    shuffle<T>(arr: readonly T[]): T[] {
      const copy = [...arr];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    },
  };
}

function gammaSample(random: () => number, shape: number): number {
  // Marsaglia-Tsang — válido para shape >= 1; os perfis de engajamento
  // usam shape >= 1.5, então não precisamos do caso shape < 1.
  const d = shape - 1 / 3;
  const c = 1 / Math.sqrt(9 * d);
  for (let i = 0; i < 100; i++) {
    let x: number;
    let v: number;
    do {
      const u1 = random();
      const u2 = random();
      x = Math.sqrt(-2 * Math.log(Math.max(u1, 1e-9))) * Math.cos(2 * Math.PI * u2);
      v = 1 + c * x;
    } while (v <= 0);
    v = v * v * v;
    const u = random();
    if (u < 1 - 0.0331 * x * x * x * x) return d * v;
    if (Math.log(Math.max(u, 1e-9)) < 0.5 * x * x + d * (1 - v + Math.log(v))) return d * v;
  }
  return d; // fallback extremamente improvável
}

/** faker com o MESMO seed — usar só para nomes/textos, nunca para números
 * que entram em fórmulas estatísticas (use makeRng para isso). */
export function seededFaker() {
  faker.seed(RNG_SEED);
  faker.setDefaultRefDate(new Date('2026-07-06'));
  return faker;
}
