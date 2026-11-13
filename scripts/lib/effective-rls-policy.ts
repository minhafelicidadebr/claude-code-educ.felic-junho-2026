export interface RlsPolicyLike {
  action: string;
  body: string;
}

/** PostgreSQL applies a FOR ALL policy to SELECT as well as writes. */
export function policyAppliesToOperation(policy: RlsPolicyLike, operation: string): boolean {
  return policy.action === "ALL" || policy.action === operation;
}

function matchingParen(expression: string, openIndex: number): number {
  let depth = 0;
  let quote: "'" | '"' | null = null;

  for (let index = openIndex; index < expression.length; index += 1) {
    const character = expression[index];
    if (quote) {
      if (character === quote) {
        if (expression[index + 1] === quote) index += 1;
        else quote = null;
      }
      continue;
    }
    if (character === "'" || character === '"') quote = character;
    else if (character === "(") depth += 1;
    else if (character === ")" && --depth === 0) return index;
  }

  return -1;
}

function stripOuterParens(expression: string): string {
  let value = expression.trim();
  while (value.startsWith("(")) {
    const closeIndex = matchingParen(value, 0);
    if (closeIndex !== value.length - 1) break;
    value = value.slice(1, -1).trim();
  }
  return value;
}

function splitTopLevelOr(expression: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let quote: "'" | '"' | null = null;
  let start = 0;

  for (let index = 0; index < expression.length; index += 1) {
    const character = expression[index];
    if (quote) {
      if (character === quote) {
        if (expression[index + 1] === quote) index += 1;
        else quote = null;
      }
      continue;
    }
    if (character === "'" || character === '"') quote = character;
    else if (character === "(") depth += 1;
    else if (character === ")") depth -= 1;
    else if (
      depth === 0 &&
      expression.slice(index, index + 2).toUpperCase() === "OR" &&
      !/[\w]/.test(expression[index - 1] ?? "") &&
      !/[\w]/.test(expression[index + 2] ?? "")
    ) {
      parts.push(expression.slice(start, index).trim());
      start = index + 2;
      index += 1;
    }
  }

  if (parts.length === 0) return [expression.trim()];
  parts.push(expression.slice(start).trim());
  return parts;
}

function hasTrueDisjunct(expression: string): boolean {
  const value = stripOuterParens(expression);
  const terms = splitTopLevelOr(value);
  if (terms.length > 1) return terms.some(hasTrueDisjunct);
  return /^true$/i.test(value);
}

/** Detect an unconditional TRUE branch in the policy's USING expression. */
export function hasUnscopedTrueUsing(policy: RlsPolicyLike): boolean {
  const usingMatch = /\bUSING\s*\(/i.exec(policy.body);
  if (!usingMatch) return false;

  const openIndex = usingMatch.index + usingMatch[0].lastIndexOf("(");
  const closeIndex = matchingParen(policy.body, openIndex);
  if (closeIndex < 0) return true;

  return hasTrueDisjunct(policy.body.slice(openIndex + 1, closeIndex));
}
