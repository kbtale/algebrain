type TokenType = 'number' | 'ident' | 'op' | 'lparen' | 'rparen' | 'comma';

interface Token {
  type: TokenType;
  value: string;
}

const MATH_CONSTANTS: Record<string, number> = {
  pi: Math.PI,
  e: Math.E,
};

const MATH_FUNCTIONS: Record<string, (...args: number[]) => number> = {
  sqrt: (x) => Math.sqrt(x),
  sin: (x) => Math.sin(x),
  cos: (x) => Math.cos(x),
  tan: (x) => Math.tan(x),
  asin: (x) => Math.asin(x),
  acos: (x) => Math.acos(x),
  atan: (x) => Math.atan(x),
  abs: (x) => Math.abs(x),
  ln: (x) => Math.log(x),
  log: (x) => Math.log10(x),
  log2: (x) => Math.log2(x),
  exp: (x) => Math.exp(x),
  floor: (x) => Math.floor(x),
  ceil: (x) => Math.ceil(x),
  round: (x) => Math.round(x),
  pow: (a, b) => Math.pow(a, b),
};

function tokenize(rawInput: string): Token[] {
  const input = rawInput
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .replace(/π/g, 'pi')
    .replace(/\s+/g, '');

  if (!input) {
    throw new Error('Empty expression');
  }

  const tokens: Token[] = [];
  let i = 0;

  while (i < input.length) {
    const ch = input[i];

    if (/[0-9.]/.test(ch)) {
      let numStr = '';
      let dotCount = 0;
      while (i < input.length && /[0-9.]/.test(input[i])) {
        if (input[i] === '.') {
          dotCount += 1;
          if (dotCount > 1) {
            throw new Error('Malformed decimal number');
          }
        }
        numStr += input[i];
        i += 1;
      }
      if (numStr === '.') {
        throw new Error('Malformed decimal point');
      }
      tokens.push({ type: 'number', value: numStr });
      continue;
    }

    if (/[a-zA-Z]/.test(ch)) {
      let ident = '';
      while (i < input.length && /[a-zA-Z0-9]/.test(input[i])) {
        ident += input[i];
        i += 1;
      }
      tokens.push({ type: 'ident', value: ident.toLowerCase() });
      continue;
    }

    if ('+-*/^%'.includes(ch)) {
      tokens.push({ type: 'op', value: ch });
      i += 1;
      continue;
    }

    if (ch === '(') {
      tokens.push({ type: 'lparen', value: '(' });
      i += 1;
      continue;
    }

    if (ch === ')') {
      tokens.push({ type: 'rparen', value: ')' });
      i += 1;
      continue;
    }

    if (ch === ',') {
      tokens.push({ type: 'comma', value: ',' });
      i += 1;
      continue;
    }

    throw new Error(`Unsupported character: ${ch}`);
  }

  return insertImplicitMultiplication(tokens);
}

function insertImplicitMultiplication(tokens: Token[]): Token[] {
  const out: Token[] = [];
  for (let i = 0; i < tokens.length; i += 1) {
    const current = tokens[i];
    out.push(current);
    const next = tokens[i + 1];
    if (!next) continue;

    const currentEndsValue =
      current.type === 'number' ||
      current.type === 'rparen' ||
      (current.type === 'ident' && !(current.value in MATH_FUNCTIONS));

    const nextStartsValue =
      next.type === 'lparen' || next.type === 'ident' || next.type === 'number';

    if (currentEndsValue && nextStartsValue) {
      if (current.type === 'ident' && next.type === 'lparen' && current.value in MATH_FUNCTIONS) {
        continue;
      }
      out.push({ type: 'op', value: '*' });
    }
  }
  return out;
}

export function evaluateMathExpression(
  expression: string,
  variables: Record<string, number> = {},
): number {
  const tokens = tokenize(expression);
  let pos = 0;

  function peek(): Token | undefined {
    return tokens[pos];
  }

  function consume(): Token {
    const tok = tokens[pos];
    if (!tok) {
      throw new Error('Unexpected end of expression');
    }
    pos += 1;
    return tok;
  }

  function parseExpression(): number {
    let left = parseTerm();
    while (peek()?.type === 'op' && (peek()?.value === '+' || peek()?.value === '-')) {
      const op = consume().value;
      const right = parseTerm();
      left = op === '+' ? left + right : left - right;
    }
    return left;
  }

  function parseTerm(): number {
    let left = parseUnary();
    while (
      peek()?.type === 'op' &&
      (peek()?.value === '*' || peek()?.value === '/' || peek()?.value === '%')
    ) {
      const op = consume().value;
      const right = parseUnary();
      if (op === '*') {
        left *= right;
      } else if (op === '/') {
        left /= right;
      } else {
        left %= right;
      }
    }
    return left;
  }

  function parseUnary(): number {
    if (peek()?.type === 'op' && peek()?.value === '+') {
      consume();
      return parseUnary();
    }
    if (peek()?.type === 'op' && peek()?.value === '-') {
      consume();
      return -parseUnary();
    }
    return parsePower();
  }

  function parsePower(): number {
    const base = parsePrimary();
    if (peek()?.type === 'op' && peek()?.value === '^') {
      consume();
      const exponent = parseUnary();
      return Math.pow(base, exponent);
    }
    return base;
  }

  function parsePrimary(): number {
    const tok = peek();
    if (!tok) {
      throw new Error('Unexpected end of expression');
    }

    if (tok.type === 'number') {
      consume();
      return Number(tok.value);
    }

    if (tok.type === 'lparen') {
      consume();
      const val = parseExpression();
      if (peek()?.type !== 'rparen') {
        throw new Error('Missing closing parenthesis');
      }
      consume();
      return val;
    }

    if (tok.type === 'ident') {
      consume();
      const name = tok.value;

      if (name in MATH_FUNCTIONS && peek()?.type === 'lparen') {
        consume();
        const args: number[] = [];
        if (peek()?.type !== 'rparen') {
          args.push(parseExpression());
          while (peek()?.type === 'comma') {
            consume();
            args.push(parseExpression());
          }
        }
        if (peek()?.type !== 'rparen') {
          throw new Error(`Missing closing parenthesis for ${name}`);
        }
        consume();
        return MATH_FUNCTIONS[name](...args);
      }

      if (name in variables) {
        return variables[name];
      }

      if (name in MATH_CONSTANTS) {
        return MATH_CONSTANTS[name];
      }

      throw new Error(`Unknown identifier: ${name}`);
    }

    throw new Error(`Unexpected token: ${tok.value}`);
  }

  const result = parseExpression();
  if (pos !== tokens.length) {
    throw new Error(`Unexpected trailing token: ${tokens[pos].value}`);
  }
  if (!Number.isFinite(result)) {
    throw new Error('Result is not finite');
  }
  return result;
}

export type AnswerKind = 'numeric' | 'symbolic' | 'pair';

function normalizeNumericCandidate(input: string): string {
  return input.trim().replace(/^x\s*=\s*/i, '').replace(/%/g, '/100');
}

export function areAnswersEquivalent(
  userInput: string,
  expected: string,
  kind: AnswerKind = 'numeric',
  tolerance = 1e-3,
): boolean {
  const cleanedUser = userInput.trim();
  const cleanedExpected = expected.trim();
  if (!cleanedUser || !cleanedExpected) {
    return false;
  }

  if (kind === 'pair') {
    const userParts = cleanedUser.split(',').map((s) => s.trim()).filter(Boolean);
    const expParts = cleanedExpected.split(',').map((s) => s.trim()).filter(Boolean);
    if (userParts.length !== expParts.length) {
      return false;
    }
    try {
      const userNums = userParts
        .map((p) => evaluateMathExpression(normalizeNumericCandidate(p)))
        .sort((a, b) => a - b);
      const expNums = expParts
        .map((p) => evaluateMathExpression(normalizeNumericCandidate(p)))
        .sort((a, b) => a - b);
      return userNums.every((val, idx) => Math.abs(val - expNums[idx]) <= tolerance);
    } catch {
      return false;
    }
  }

  if (kind === 'symbolic') {
    const testPoints = [-2.37, -0.83, 1.41, 2.73, 4.19];
    try {
      for (const x of testPoints) {
        const uVal = evaluateMathExpression(cleanedUser, { x });
        const eVal = evaluateMathExpression(cleanedExpected, { x });
        const scale = Math.max(1, Math.abs(eVal));
        if (Math.abs(uVal - eVal) > tolerance * scale) {
          return false;
        }
      }
      return true;
    } catch {
      return false;
    }
  }

  try {
    const uVal = evaluateMathExpression(normalizeNumericCandidate(cleanedUser));
    const eVal = evaluateMathExpression(normalizeNumericCandidate(cleanedExpected));
    const scale = Math.max(1, Math.abs(eVal));
    return Math.abs(uVal - eVal) <= tolerance * scale;
  } catch {
    return false;
  }
}

export function formatExactFraction(value: number, maxDenominator = 1000): string | null {
  if (!Number.isFinite(value)) return null;
  if (Math.abs(value - Math.round(value)) < 1e-9) {
    return String(Math.round(value));
  }

  const sign = value < 0 ? -1 : 1;
  const x = Math.abs(value);

  let h1 = 1;
  let h2 = 0;
  let k1 = 0;
  let k2 = 1;
  let b = x;

  for (let iter = 0; iter < 15; iter += 1) {
    const a = Math.floor(b);
    const h = a * h1 + h2;
    const k = a * k1 + k2;
    if (k > maxDenominator) break;
    h2 = h1;
    h1 = h;
    k2 = k1;
    k1 = k;
    if (Math.abs(x - h1 / k1) < 1e-7) {
      return `${sign < 0 ? '-' : ''}${h1}/${k1}`;
    }
    const frac = b - a;
    if (frac < 1e-10) break;
    b = 1 / frac;
  }

  if (k1 > 0 && Math.abs(x - h1 / k1) < 1e-5) {
    return `${sign < 0 ? '-' : ''}${h1}/${k1}`;
  }
  return null;
}
