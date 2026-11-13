import ts from 'typescript';

export const PRODUCTION_REF = 'kyiovirzsjhltxyhwakf';
const GUARDS = new Set(['scripts/lib/assert-non-production.ts', 'scripts/seed-aurora/00-guard.ts', 'scripts/lib/production-ref-policy.ts']);

/** Inspect each occurrence, including uses in an otherwise permitted guard file. */
export function productionRefViolations(path: string, source: string): number[] {
  if (/\.(test|spec)\.tsx?$/.test(path)) return [];
  const file = ts.createSourceFile(path, source, ts.ScriptTarget.Latest, true, path.endsWith('tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const lines = new Set<number>();
  const report = (node: ts.Node) => lines.add(file.getLineAndCharacterOfPosition(node.getStart(file)).line + 1);
  function visit(node: ts.Node) {
    if (ts.isStringLiteralLike(node) && node.text.includes(PRODUCTION_REF)) {
      const parent = node.parent;
      if (!(GUARDS.has(path) && node.text === PRODUCTION_REF && ts.isVariableDeclaration(parent) &&
          ts.isIdentifier(parent.name) && /^PRODUCTION_(PROJECT_)?REF$/.test(parent.name.text))) report(node);
    }
    if (ts.isIdentifier(node) && /^PRODUCTION_(PROJECT_)?REF$/.test(node.text)) {
      const parent = node.parent;
      const declaration = ts.isVariableDeclaration(parent) && parent.name === node;
      const comparison = ts.isBinaryExpression(parent) && [ts.SyntaxKind.EqualsEqualsEqualsToken, ts.SyntaxKind.ExclamationEqualsEqualsToken].includes(parent.operatorToken.kind);
      const includes = ts.isCallExpression(parent) && ts.isPropertyAccessExpression(parent.expression) && parent.expression.name.text === 'includes';
      // Diagnostics may mention the ref; never allow it to construct a destination.
      const diagnostic = ts.isTemplateSpan(parent) && ts.isTemplateExpression(parent.parent) &&
        !/https?:|supabase\.co/.test(parent.parent.getText(file)) &&
        ts.isCallExpression(parent.parent.parent) && ts.isPropertyAccessExpression(parent.parent.parent.expression) && parent.parent.parent.expression.name.text === 'push';
      const errorMessage = ts.isTemplateSpan(parent) && ts.isTemplateExpression(parent.parent) &&
        !/https?:|supabase\.co/.test(parent.parent.getText(file)) &&
        ts.isNewExpression(parent.parent.parent) && parent.parent.parent.expression.getText(file) === 'Error';
      // Concatenated messages inside new Error are checked at their enclosing expression.
      let enclosing: ts.Node = node;
      while (enclosing.parent && (ts.isTemplateSpan(enclosing.parent) || ts.isTemplateExpression(enclosing.parent) || ts.isBinaryExpression(enclosing.parent))) enclosing = enclosing.parent;
      const concatenatedError = ts.isNewExpression(enclosing.parent) && enclosing.parent.expression.getText(file) === 'Error' && !/https?:|supabase\.co/.test(enclosing.getText(file));
      if (!declaration && !comparison && !includes && !diagnostic && !errorMessage && !concatenatedError) report(node);
    }
    ts.forEachChild(node, visit);
  }
  visit(file);
  return [...lines];
}
