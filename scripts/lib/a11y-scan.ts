/**
 * a11y-scan — análise estática (AST do TypeScript) de falhas de
 * acessibilidade que dá para detectar sem renderizar. Não substitui uma
 * auditoria com leitor de tela; pega as regressões mais comuns e baratas:
 *
 * - `img-sem-alt`          <img> sem `alt` (WCAG 1.1.1).
 * - `botao-icone-sem-nome` <Button size="icon"> sem aria-label/title e sem
 *                          texto visível ou `sr-only` (WCAG 4.1.2).
 * - `clique-sem-teclado`   div/span/li/... com onClick sem `role` e sem
 *                          handler de teclado (WCAG 2.1.1). Exceções:
 *                          backdrop aria-hidden e linha que envolve
 *                          radio/checkbox/botão (o controle já tem teclado).
 * - `campo-sem-rotulo`     input/textarea/select (e Input/Textarea do
 *                          shadcn) sem id, aria-label, aria-labelledby e
 *                          fora de <label>/<Label>/<FormControl> (WCAG 1.3.1).
 *
 * Elementos com spread de props ({...props}) são ignorados: o nome pode
 * vir de fora e o falso positivo custaria mais que o ganho.
 * Puro (sem fs): quem lê arquivos é o teste de orçamento.
 */
import ts from "typescript";

export type A11yRule =
  | "img-sem-alt"
  | "botao-icone-sem-nome"
  | "clique-sem-teclado"
  | "campo-sem-rotulo";

export const A11Y_RULES: readonly A11yRule[] = [
  "img-sem-alt",
  "botao-icone-sem-nome",
  "clique-sem-teclado",
  "campo-sem-rotulo",
];

export interface A11yFinding {
  rule: A11yRule;
  line: number;
}

type JsxOpening = ts.JsxOpeningElement | ts.JsxSelfClosingElement;

const NON_INTERACTIVE = new Set(["div", "span", "li", "p", "td", "tr", "section", "article", "img", "svg"]);
const FIELD_TAGS = new Set(["input", "textarea", "select", "Input", "Textarea"]);
const LABEL_ANCESTORS = new Set(["label", "Label", "FormControl", "FormItem"]);
const NAME_ATTRS = ["aria-label", "aria-labelledby", "title"];

function tagName(el: JsxOpening): string {
  return el.tagName.getText();
}

function attrs(el: JsxOpening): ts.JsxAttributes["properties"] {
  return el.attributes.properties;
}

function hasSpread(el: JsxOpening): boolean {
  return attrs(el).some((a) => ts.isJsxSpreadAttribute(a));
}

function attr(el: JsxOpening, name: string): ts.JsxAttribute | undefined {
  return attrs(el).find(
    (a): a is ts.JsxAttribute => ts.isJsxAttribute(a) && a.name.getText() === name,
  );
}

function literalValue(a: ts.JsxAttribute | undefined): string | undefined {
  const init = a?.initializer;
  if (!init) return undefined;
  if (ts.isStringLiteral(init)) return init.text;
  if (ts.isJsxExpression(init) && init.expression && ts.isStringLiteralLike(init.expression)) {
    return init.expression.text;
  }
  return undefined;
}

/** O elemento JSX completo (com filhos) a que esta abertura pertence. */
function elementOf(el: JsxOpening): ts.JsxElement | ts.JsxSelfClosingElement {
  return ts.isJsxOpeningElement(el) ? (el.parent as ts.JsxElement) : el;
}

function containsJsx(node: ts.Node): boolean {
  if (ts.isJsxElement(node) || ts.isJsxSelfClosingElement(node) || ts.isJsxFragment(node)) return true;
  return ts.forEachChild(node, (c) => (containsJsx(c) ? true : undefined)) ?? false;
}

/** Texto visível ou span sr-only em qualquer nível dos filhos. */
function hasTextContent(node: ts.Node): boolean {
  let found = false;
  const visit = (n: ts.Node) => {
    if (found) return;
    if (ts.isJsxText(n) && n.getText().trim() !== "") found = true;
    else if (ts.isJsxExpression(n) && n.expression && !containsJsx(n.expression)) {
      // {variavel} / {t("...")} / {cond ? "a" : "b"}: assume texto.
      found = true;
    } else if ((ts.isJsxOpeningElement(n) || ts.isJsxSelfClosingElement(n))
      && /\bsr-only\b/.test(literalValue(attr(n, "className")) ?? "")) {
      found = true;
    } else ts.forEachChild(n, visit);
  };
  const el = elementOf(ts.isJsxElement(node) ? node.openingElement : (node as JsxOpening));
  if (ts.isJsxElement(el)) el.children.forEach(visit);
  return found;
}

/** Algum descendente é um controle nativo/Radix que já recebe teclado. */
const KEYBOARD_CONTROLS = new Set(["RadioGroupItem", "Checkbox", "Switch", "input", "button", "Button"]);
function wrapsKeyboardControl(el: JsxOpening): boolean {
  const full = elementOf(el);
  if (!ts.isJsxElement(full)) return false;
  let found = false;
  const visit = (n: ts.Node) => {
    if (found) return;
    if ((ts.isJsxOpeningElement(n) || ts.isJsxSelfClosingElement(n)) && KEYBOARD_CONTROLS.has(tagName(n))) found = true;
    else ts.forEachChild(n, visit);
  };
  full.children.forEach(visit);
  return found;
}

function insideLabel(el: JsxOpening): boolean {
  let p: ts.Node | undefined = elementOf(el).parent;
  while (p) {
    if (ts.isJsxElement(p) && LABEL_ANCESTORS.has(tagName(p.openingElement))) return true;
    p = p.parent;
  }
  return false;
}

function check(el: JsxOpening): A11yRule | null {
  const tag = tagName(el);
  if (hasSpread(el)) return null;

  if (tag === "img" && !attr(el, "alt")) return "img-sem-alt";

  if ((tag === "Button" || tag === "button") && literalValue(attr(el, "size")) === "icon") {
    const named = NAME_ATTRS.some((n) => attr(el, n)) || hasTextContent(el);
    if (!named) return "botao-icone-sem-nome";
  }

  // Backdrop decorativo (aria-hidden) fecha modal com clique; o teclado usa Esc no próprio diálogo.
  if (NON_INTERACTIVE.has(tag) && attr(el, "onClick") && !attr(el, "aria-hidden")) {
    const keyboard = attr(el, "onKeyDown") || attr(el, "onKeyUp") || attr(el, "onKeyPress");
    // Linha clicável que envolve um radio/checkbox: o teclado já opera o controle interno.
    if ((!attr(el, "role") || !keyboard) && !wrapsKeyboardControl(el)) return "clique-sem-teclado";
  }

  if (FIELD_TAGS.has(tag)) {
    if (literalValue(attr(el, "type")) === "hidden") return null;
    const labelled = ["id", "aria-label", "aria-labelledby"].some((n) => attr(el, n));
    if (!labelled && !insideLabel(el)) return "campo-sem-rotulo";
  }
  return null;
}

export function scanTsx(source: string, fileName = "x.tsx"): A11yFinding[] {
  const sf = ts.createSourceFile(fileName, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const out: A11yFinding[] = [];
  const visit = (n: ts.Node) => {
    if (ts.isJsxOpeningElement(n) || ts.isJsxSelfClosingElement(n)) {
      const rule = check(n);
      if (rule) out.push({ rule, line: sf.getLineAndCharacterOfPosition(n.getStart()).line + 1 });
    }
    ts.forEachChild(n, visit);
  };
  visit(sf);
  return out;
}
