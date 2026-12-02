import { evaluateMathExpression, formatExactFraction } from './mathEval';

export type AngleMode = 'rad' | 'deg';

export interface CalculatorOptions {
  angleMode: AngleMode;
  variables: Record<string, number>;
}

export type CalculatorResult =
  | {
      ok: true;
      value: number;
      formattedDecimal: string;
      exactFraction: string | null;
      previewLatex: string;
    }
  | {
      ok: false;
      error: string;
      previewLatex: string;
    };

function convertTrigForDegrees(expression: string): string {
  return rewriteDegreeTrig(expression);
}

function rewriteDegreeTrig(expr: string): string {
  const trigPattern = /\b(sin|cos|tan)\s*\(/gi;
  let result = '';
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = trigPattern.exec(expr)) !== null) {
    const fnName = match[1].toLowerCase();
    const openIdx = match.index + match[0].length - 1;
    let depth = 1;
    let i = openIdx + 1;
    while (i < expr.length && depth > 0) {
      if (expr[i] === '(') depth += 1;
      else if (expr[i] === ')') depth -= 1;
      i += 1;
    }
    if (depth !== 0) {
      return expr;
    }
    const inner = rewriteDegreeTrig(expr.slice(openIdx + 1, i - 1));
    result += expr.slice(lastIndex, match.index);
    result += `${fnName}((${inner})*pi/180)`;
    lastIndex = i;
    trigPattern.lastIndex = i;
  }

  result += expr.slice(lastIndex);
  return result;
}

export function expressionToPreviewLatex(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';

  return trimmed
    .replace(/\bpi\b/gi, '\\pi')
    .replace(/sqrt\(([^()]+)\)/gi, '\\sqrt{$1}')
    .replace(/\*/g, ' \\cdot ')
    .replace(/\b(sin|cos|tan|ln|log)\b/gi, (_m, fn: string) => `\\${fn.toLowerCase()}`);
}

export function evaluateCalculatorInput(
  rawExpression: string,
  options: CalculatorOptions,
): CalculatorResult {
  const previewLatex = expressionToPreviewLatex(rawExpression);
  const trimmed = rawExpression.trim();
  if (!trimmed) {
    return { ok: false, error: 'Enter an expression to evaluate.', previewLatex: '' };
  }

  const normalized =
    options.angleMode === 'deg' ? convertTrigForDegrees(trimmed) : trimmed;

  try {
    const value = evaluateMathExpression(normalized, options.variables);
    const cleaned = Math.abs(value) < 1e-12 ? 0 : value;
    const formattedDecimal = Number.isInteger(cleaned)
      ? String(cleaned)
      : Number(cleaned.toPrecision(10)).toString();
    const exactFraction = formatExactFraction(cleaned);

    return {
      ok: true,
      value: cleaned,
      formattedDecimal,
      exactFraction,
      previewLatex,
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Unable to evaluate expression',
      previewLatex,
    };
  }
}
