import { describe, expect, it } from "vitest";
import { scanTsx } from "./a11y-scan";

const rules = (src: string) => scanTsx(src).map((f) => f.rule);

describe("a11y-scan — img-sem-alt", () => {
  it("acusa <img> sem alt e aceita alt vazio (imagem decorativa)", () => {
    expect(rules(`<img src="a.png" />`)).toEqual(["img-sem-alt"]);
    expect(rules(`<img src="a.png" alt="" />`)).toEqual([]);
  });
});

describe("a11y-scan — botao-icone-sem-nome", () => {
  it("acusa botão de ícone sem nome acessível", () => {
    expect(rules(`<Button size="icon"><X className="h-4" /></Button>`)).toEqual(["botao-icone-sem-nome"]);
  });
  it("ícone condicional dentro de {…} continua sem nome", () => {
    expect(rules(`<Button size="icon">{a ? <A /> : <B />}</Button>`)).toEqual(["botao-icone-sem-nome"]);
  });
  it("aceita aria-label, title, texto sr-only ou texto dinâmico", () => {
    expect(rules(`<Button size="icon" aria-label="Fechar"><X /></Button>`)).toEqual([]);
    expect(rules(`<Button size="icon" title="Fechar"><X /></Button>`)).toEqual([]);
    expect(rules(`<Button size="icon"><X /><span className="sr-only">Fechar</span></Button>`)).toEqual([]);
    expect(rules(`<Button size="icon">{label}</Button>`)).toEqual([]);
  });
  it("botões que não são de ícone não entram na regra", () => {
    expect(rules(`<Button><X /></Button>`)).toEqual([]);
  });
});

describe("a11y-scan — clique-sem-teclado", () => {
  it("acusa div clicável sem role e teclado", () => {
    expect(rules(`<div onClick={go}>Ir</div>`)).toEqual(["clique-sem-teclado"]);
    expect(rules(`<div role="button" onClick={go}>Ir</div>`)).toEqual(["clique-sem-teclado"]);
  });
  it("aceita role + onKeyDown, backdrop aria-hidden e linha que envolve radio", () => {
    expect(rules(`<div role="button" tabIndex={0} onKeyDown={k} onClick={go}>Ir</div>`)).toEqual([]);
    expect(rules(`<div aria-hidden="true" onClick={close} />`)).toEqual([]);
    expect(rules(`<div onClick={pick}><RadioGroupItem value="a" id="a" /><Label htmlFor="a">A</Label></div>`)).toEqual([]);
  });
});

describe("a11y-scan — campo-sem-rotulo", () => {
  it("acusa campo solto, sem id nem aria-label", () => {
    expect(rules(`<input value={v} />`)).toEqual(["campo-sem-rotulo"]);
    expect(rules(`<Textarea placeholder="Escreva" />`)).toEqual(["campo-sem-rotulo"]);
  });
  it("aceita id (para <Label htmlFor>), aria-label, <label> ancestral e type=hidden", () => {
    expect(rules(`<Input id="nome" />`)).toEqual([]);
    expect(rules(`<input aria-label="Buscar" />`)).toEqual([]);
    expect(rules(`<label>Nome <input /></label>`)).toEqual([]);
    expect(rules(`<FormItem><FormControl><Input /></FormControl></FormItem>`)).toEqual([]);
    expect(rules(`<input type="hidden" name="x" />`)).toEqual([]);
  });
});

it("ignora elementos com spread de props (nome pode vir de fora)", () => {
  expect(rules(`<Button size="icon" {...props}><X /></Button>`)).toEqual([]);
});

it("informa a linha do achado", () => {
  expect(scanTsx(`const a = 1;\n\n<img src="x" />`)).toEqual([{ rule: "img-sem-alt", line: 3 }]);
});
