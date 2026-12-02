import { evaluateMathExpression } from './mathEval';

export type FunctionPointResult =
  | { ok: true; value: number; derivative: number }
  | { ok: false; error: string };

export interface RiemannRectangle {
  xLeft: number;
  width: number;
  height: number;
}

export type RiemannSumResult =
  | { ok: true; area: number; rectangles: RiemannRectangle[] }
  | { ok: false; error: string };

export interface UnitCircleInfo {
  degrees: number;
  radians: number;
  sinValue: number;
  cosValue: number;
  tanValue: number | null;
  radianLatex: string;
  sinExact: string;
  cosExact: string;
  tanExact: string;
  quadrant: string;
}

export interface Matrix2x2Analysis {
  a: number;
  b: number;
  c: number;
  d: number;
  determinant: number;
  trace: number;
  realEigenvalues: [number, number] | null;
  inverse: [[number, number], [number, number]] | null;
}

export type PayoffMatrix2x2 = [[[number, number], [number, number]], [[number, number], [number, number]]];

export interface Game2x2Solution {
  rowBestReplies: [number[], number[]];
  colBestReplies: [number[], number[]];
  pureNash: Array<[number, number]>;
  mixedNash: { pRow0: number; qCol0: number } | null;
}

export function analyzeFunctionAtPoint(expression: string, x0: number): FunctionPointResult {
  try {
    const h = 1e-4;
    const value = evaluateMathExpression(expression, { x: x0 });
    const fPlus = evaluateMathExpression(expression, { x: x0 + h });
    const fMinus = evaluateMathExpression(expression, { x: x0 - h });
    const derivative = (fPlus - fMinus) / (2 * h);
    if (!Number.isFinite(value) || !Number.isFinite(derivative)) {
      return { ok: false, error: 'Undefined at this x value' };
    }
    return { ok: true, value, derivative };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Invalid expression',
    };
  }
}

export function computeRiemannSum(
  expression: string,
  a: number,
  b: number,
  slices: number,
): RiemannSumResult {
  const n = Math.max(1, Math.min(120, Math.round(slices)));
  const low = Math.min(a, b);
  const high = Math.max(a, b);
  const dx = (high - low) / n;
  const rectangles: RiemannRectangle[] = [];
  let area = 0;

  try {
    for (let i = 0; i < n; i += 1) {
      const xLeft = low + i * dx;
      const mid = xLeft + dx / 2;
      const height = evaluateMathExpression(expression, { x: mid });
      rectangles.push({ xLeft, width: dx, height });
      area += height * dx;
    }
    if (a > b) {
      area = -area;
    }
    return { ok: true, area, rectangles };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Invalid expression',
    };
  }
}

export function sampleFunctionPoints(
  expression: string,
  xMin: number,
  xMax: number,
  samples = 180,
): Array<{ x: number; y: number | null }> {
  const out: Array<{ x: number; y: number | null }> = [];
  const step = (xMax - xMin) / samples;
  for (let i = 0; i <= samples; i += 1) {
    const x = xMin + i * step;
    try {
      const y = evaluateMathExpression(expression, { x });
      out.push({ x, y: Number.isFinite(y) && Math.abs(y) < 100 ? y : null });
    } catch {
      out.push({ x, y: null });
    }
  }
  return out;
}

const SPECIAL_ANGLES: Record<
  number,
  { rad: string; sin: string; cos: string; tan: string }
> = {
  0: { rad: '0', sin: '0', cos: '1', tan: '0' },
  30: { rad: '\\frac{\\pi}{6}', sin: '\\frac{1}{2}', cos: '\\frac{\\sqrt{3}}{2}', tan: '\\frac{\\sqrt{3}}{3}' },
  45: { rad: '\\frac{\\pi}{4}', sin: '\\frac{\\sqrt{2}}{2}', cos: '\\frac{\\sqrt{2}}{2}', tan: '1' },
  60: { rad: '\\frac{\\pi}{3}', sin: '\\frac{\\sqrt{3}}{2}', cos: '\\frac{1}{2}', tan: '\\sqrt{3}' },
  90: { rad: '\\frac{\\pi}{2}', sin: '1', cos: '0', tan: '\\text{undef}' },
  120: { rad: '\\frac{2\\pi}{3}', sin: '\\frac{\\sqrt{3}}{2}', cos: '-\\frac{1}{2}', tan: '-\\sqrt{3}' },
  135: { rad: '\\frac{3\\pi}{4}', sin: '\\frac{\\sqrt{2}}{2}', cos: '-\\frac{\\sqrt{2}}{2}', tan: '-1' },
  150: { rad: '\\frac{5\\pi}{6}', sin: '\\frac{1}{2}', cos: '-\\frac{\\sqrt{3}}{2}', tan: '-\\frac{\\sqrt{3}}{3}' },
  180: { rad: '\\pi', sin: '0', cos: '-1', tan: '0' },
  210: { rad: '\\frac{7\\pi}{6}', sin: '-\\frac{1}{2}', cos: '-\\frac{\\sqrt{3}}{2}', tan: '\\frac{\\sqrt{3}}{3}' },
  225: { rad: '\\frac{5\\pi}{4}', sin: '-\\frac{\\sqrt{2}}{2}', cos: '-\\frac{\\sqrt{2}}{2}', tan: '1' },
  240: { rad: '\\frac{4\\pi}{3}', sin: '-\\frac{\\sqrt{3}}{2}', cos: '-\\frac{1}{2}', tan: '\\sqrt{3}' },
  270: { rad: '\\frac{3\\pi}{2}', sin: '-1', cos: '0', tan: '\\text{undef}' },
  300: { rad: '\\frac{5\\pi}{3}', sin: '-\\frac{\\sqrt{3}}{2}', cos: '\\frac{1}{2}', tan: '-\\sqrt{3}' },
  315: { rad: '\\frac{7\\pi}{4}', sin: '-\\frac{\\sqrt{2}}{2}', cos: '\\frac{\\sqrt{2}}{2}', tan: '-1' },
  330: { rad: '\\frac{11\\pi}{6}', sin: '-\\frac{1}{2}', cos: '\\frac{\\sqrt{3}}{2}', tan: '-\\frac{\\sqrt{3}}{3}' },
  360: { rad: '2\\pi', sin: '0', cos: '1', tan: '0' },
};

export function describeUnitCircleAngle(rawDegrees: number): UnitCircleInfo {
  const degrees = ((Math.round(rawDegrees) % 360) + 360) % 360;
  const radians = (degrees * Math.PI) / 180;
  const sinValue = Math.abs(Math.sin(radians)) < 1e-10 ? 0 : Math.sin(radians);
  const cosValue = Math.abs(Math.cos(radians)) < 1e-10 ? 0 : Math.cos(radians);
  const tanValue = Math.abs(cosValue) < 1e-9 ? null : sinValue / cosValue;

  const special = SPECIAL_ANGLES[degrees];
  let quadrant = 'Axis boundary';
  if (degrees > 0 && degrees < 90) quadrant = 'Quadrant I (All positive)';
  else if (degrees > 90 && degrees < 180) quadrant = 'Quadrant II (Sine positive)';
  else if (degrees > 180 && degrees < 270) quadrant = 'Quadrant III (Tangent positive)';
  else if (degrees > 270 && degrees < 360) quadrant = 'Quadrant IV (Cosine positive)';

  return {
    degrees,
    radians,
    sinValue,
    cosValue,
    tanValue,
    radianLatex: special ? special.rad : `${radians.toFixed(2)}\\text{ rad}`,
    sinExact: special ? special.sin : sinValue.toFixed(3),
    cosExact: special ? special.cos : cosValue.toFixed(3),
    tanExact: special ? special.tan : tanValue === null ? '\\text{undef}' : tanValue.toFixed(3),
    quadrant,
  };
}

export function analyzeMatrix2x2(a: number, b: number, c: number, d: number): Matrix2x2Analysis {
  const determinant = a * d - b * c;
  const trace = a + d;
  const disc = trace * trace - 4 * determinant;

  let realEigenvalues: [number, number] | null = null;
  if (disc >= -1e-9) {
    const root = Math.sqrt(Math.max(0, disc));
    const l1 = (trace + root) / 2;
    const l2 = (trace - root) / 2;
    realEigenvalues = [Number(l1.toFixed(4)), Number(l2.toFixed(4))];
  }

  let inverse: [[number, number], [number, number]] | null = null;
  if (Math.abs(determinant) > 1e-9) {
    inverse = [
      [d / determinant, -b / determinant],
      [-c / determinant, a / determinant],
    ];
  }

  return {
    a,
    b,
    c,
    d,
    determinant,
    trace,
    realEigenvalues,
    inverse,
  };
}

export function normalPdf(x: number, mean: number, sd: number): number {
  const safeSd = Math.max(0.1, sd);
  const z = (x - mean) / safeSd;
  return (1 / (safeSd * Math.sqrt(2 * Math.PI))) * Math.exp(-0.5 * z * z);
}

export function normalIntervalProbability(
  mean: number,
  sd: number,
  a: number,
  b: number,
): number {
  const low = Math.min(a, b);
  const high = Math.max(a, b);
  if (high - low < 1e-9) return 0;

  const steps = 160;
  const h = (high - low) / steps;
  let sum = normalPdf(low, mean, sd) + normalPdf(high, mean, sd);
  for (let i = 1; i < steps; i += 1) {
    const coeff = i % 2 === 0 ? 2 : 4;
    sum += coeff * normalPdf(low + i * h, mean, sd);
  }
  return Math.max(0, Math.min(1, (sum * h) / 3));
}

export function solveGame2x2(matrix: PayoffMatrix2x2): Game2x2Solution {
  const rowBestReplies: [number[], number[]] = [[], []];
  for (let col = 0; col < 2; col += 1) {
    const u0 = matrix[0][col][0];
    const u1 = matrix[1][col][0];
    if (u0 >= u1) rowBestReplies[col].push(0);
    if (u1 >= u0) rowBestReplies[col].push(1);
  }

  const colBestReplies: [number[], number[]] = [[], []];
  for (let row = 0; row < 2; row += 1) {
    const v0 = matrix[row][0][1];
    const v1 = matrix[row][1][1];
    if (v0 >= v1) colBestReplies[row].push(0);
    if (v1 >= v0) colBestReplies[row].push(1);
  }

  const pureNash: Array<[number, number]> = [];
  for (let r = 0; r < 2; r += 1) {
    for (let c = 0; c < 2; c += 1) {
      if (rowBestReplies[c].includes(r) && colBestReplies[r].includes(c)) {
        pureNash.push([r, c]);
      }
    }
  }

  const a = matrix[0][0][0];
  const b = matrix[0][1][0];
  const c = matrix[1][0][0];
  const d = matrix[1][1][0];
  const qDen = a - b - c + d;

  const e = matrix[0][0][1];
  const f = matrix[0][1][1];
  const g = matrix[1][0][1];
  const h = matrix[1][1][1];
  const pDen = e - f - g + h;

  let mixedNash: { pRow0: number; qCol0: number } | null = null;
  if (Math.abs(qDen) > 1e-9 && Math.abs(pDen) > 1e-9) {
    const qCol0 = (d - b) / qDen;
    const pRow0 = (h - g) / pDen;
    if (qCol0 > 0 && qCol0 < 1 && pRow0 > 0 && pRow0 < 1) {
      mixedNash = { pRow0, qCol0 };
    }
  }

  return {
    rowBestReplies,
    colBestReplies,
    pureNash,
    mixedNash,
  };
}
