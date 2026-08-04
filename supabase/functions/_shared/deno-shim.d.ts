// Plano Master Plus, Onda 6 — declaração mínima do global `Deno` para o
// gate de typecheck (tsconfig.edge.json).
//
// Não é um polyfill nem substitui @types/deno: só declara a superfície
// REALMENTE usada pelos módulos de `_shared/` (hoje apenas
// `Deno.env.get`, em ai-guard.ts). O runtime real continua sendo o Deno
// das edge functions, intocado — isto existe só para o `tsc` conseguir
// checar esses arquivos em vez de ignorá-los em silêncio.
//
// Se um módulo de `_shared/` precisar de mais superfície do Deno,
// adicione aqui explicitamente — nunca troque por `declare const Deno:
// any`, que devolveria o gate ao estado de "passa sem verificar".
declare const Deno: {
  env: {
    get(key: string): string | undefined;
  };
};
