import { BRANCHES, type PathwayId } from '../data/branches';
import type { AnswerKind } from './mathEval';

export interface PracticeProblem {
  id: string;
  branchSlug?: string;
  pathway: PathwayId;
  topic: string;
  prompt: string;
  formula: string;
  placeholder: string;
  expectedAnswer: string;
  displayAnswer: string;
  answerKind: AnswerKind;
  hints: [string, string];
  steps: string[];
  mentalNote: string;
}

function makeRng(seed: number): () => number {
  let state = (seed >>> 0) || 1;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

function randInt(rng: () => number, min: number, max: number): number {
  return Math.floor(rng() * (max - min + 1)) + min;
}

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

function problemDiffSquares(rng: () => number, id: string): PracticeProblem {
  const mid = randInt(rng, 2, 9) * 10;
  const d = randInt(rng, 2, 6);
  const a = mid - d;
  const b = mid + d;
  const ans = mid * mid - d * d;
  return {
    id,
    pathway: 'foundations',
    topic: 'Difference of Squares Mental Multiplication',
    prompt: 'Compute this product mentally using midpoint symmetry:',
    formula: `${a} \\times ${b}`,
    placeholder: 'Enter integer answer',
    expectedAnswer: String(ans),
    displayAnswer: String(ans),
    answerKind: 'numeric',
    hints: [
      `Notice both numbers sit symmetrically at distance ${d} from ${mid}.`,
      `Rewrite as (${mid} - ${d})(${mid} + ${d}) = ${mid}^2 - ${d}^2.`,
    ],
    steps: [
      `Spot midpoint ${mid} and offset ${d}.`,
      `Compute ${mid}^2 = ${mid * mid} and ${d}^2 = ${d * d}.`,
      `Subtract: ${mid * mid} - ${d * d} = ${ans}.`,
    ],
    mentalNote: 'Difference of squares turns symmetric two-digit multiplication into one subtraction.',
  };
}

function problemPercentSymmetry(rng: () => number, id: string): PracticeProblem {
  const k = randInt(rng, 3, 19);
  const x = k * 2;
  return {
    id,
    pathway: 'foundations',
    topic: 'Percentage Symmetry',
    prompt: 'Evaluate mentally by flipping the percentage:',
    formula: `${x}\\% \\text{ of } 50`,
    placeholder: 'Enter number',
    expectedAnswer: String(k),
    displayAnswer: String(k),
    answerKind: 'numeric',
    hints: [
      'Remember x% of y equals y% of x because multiplication commutes.',
      `Rewrite ${x}% of 50 as 50% of ${x}.`,
    ],
    steps: [
      `Swap terms: ${x}% of 50 = 50% of ${x}.`,
      `Take half of ${x} to get ${k}.`,
    ],
    mentalNote: 'Always flip percentages whenever the second number is a friendly anchor like 50, 25, or 20.',
  };
}

function problemFractionAdd(rng: () => number, id: string): PracticeProblem {
  const a = randInt(rng, 1, 4);
  const b = randInt(rng, 3, 6);
  const c = randInt(rng, 1, 4);
  const d = randInt(rng, 2, 5);
  const num = a * d + c * b;
  const den = b * d;
  const g = gcd(num, den);
  const sNum = num / g;
  const sDen = den / g;
  const fracStr = sDen === 1 ? String(sNum) : `${sNum}/${sDen}`;
  return {
    id,
    pathway: 'foundations',
    topic: 'Fraction Addition',
    prompt: 'Compute the exact sum (fraction or decimal accepted):',
    formula: `\\frac{${a}}{${b}} + \\frac{${c}}{${d}}`,
    placeholder: 'e.g. 7/6',
    expectedAnswer: fracStr,
    displayAnswer: fracStr,
    answerKind: 'numeric',
    hints: [
      `Use common denominator ${den} by cross-scaling each numerator.`,
      `Compute (${a}*${d} + ${c}*${b}) / (${b}*${d}).`,
    ],
    steps: [
      `Scale fractions over ${den}: ${a * d}/${den} + ${c * b}/${den}.`,
      `Add numerators: ${num}/${den}.`,
      `Simplify by GCD ${g}: ${fracStr}.`,
    ],
    mentalNote: 'Cross-scaling (ad + bc)/(bd) lets you add any two simple fractions in one mental sweep.',
  };
}

function problemHarmonicSpeed(rng: () => number, id: string): PracticeProblem {
  const pairs: Array<[number, number, number]> = [
    [60, 30, 40],
    [60, 20, 30],
    [40, 24, 30],
    [30, 20, 24],
    [45, 30, 36],
  ];
  const [v1, v2, avg] = pairs[randInt(rng, 0, pairs.length - 1)];
  return {
    id,
    pathway: 'stats-decision',
    topic: 'Harmonic Mean Round-Trip Speed',
    prompt: `Drive outbound at ${v1} mph and return the same route at ${v2} mph. Find average speed:`,
    formula: `v_{\\text{avg}} = \\frac{2(${v1})(${v2})}{${v1} + ${v2}}`,
    placeholder: 'Enter mph',
    expectedAnswer: String(avg),
    displayAnswer: `${avg} mph`,
    answerKind: 'numeric',
    hints: [
      'Use the harmonic mean 2*v1*v2 / (v1 + v2), never the simple average.',
      `Compute ${2 * v1 * v2} / ${v1 + v2}.`,
    ],
    steps: [
      `Multiply numerator: 2 * ${v1} * ${v2} = ${2 * v1 * v2}.`,
      `Divide by sum ${v1 + v2}: ${2 * v1 * v2} / ${v1 + v2} = ${avg} mph.`,
    ],
    mentalNote: 'Equal-distance average speed is always slightly below the arithmetic midpoint.',
  };
}

function problemLinearUnwrap(rng: () => number, id: string): PracticeProblem {
  const a = randInt(rng, 2, 7);
  const x = randInt(rng, -6, 9);
  const b = randInt(rng, 2, 15);
  const c = a * x + b;
  return {
    id,
    pathway: 'algebra',
    topic: 'Linear Equation Unwrapping',
    prompt: 'Solve for x mentally by reversing operations:',
    formula: `${a}x + ${b} = ${c}`,
    placeholder: 'Enter x',
    expectedAnswer: String(x),
    displayAnswer: `x = ${x}`,
    answerKind: 'numeric',
    hints: [
      `Undo +${b} first by subtracting ${b} from both sides.`,
      `Then divide ${c - b} by ${a}.`,
    ],
    steps: [
      `Subtract ${b}: ${a}x = ${c - b}.`,
      `Divide by ${a}: x = ${x}.`,
    ],
    mentalNote: 'Read ax + b = c backwards: start at c, subtract b, divide by a.',
  };
}

function problemVietaRoots(rng: () => number, id: string): PracticeProblem {
  const r1 = randInt(rng, -5, 6);
  let r2 = randInt(rng, -4, 7);
  if (r2 === r1) r2 += 2;
  const sum = r1 + r2;
  const prod = r1 * r2;
  const bTerm = sum === 0 ? '' : sum > 0 ? `- ${sum}x` : `+ ${Math.abs(sum)}x`;
  const cTerm = prod === 0 ? '' : prod > 0 ? `+ ${prod}` : `- ${Math.abs(prod)}`;
  return {
    id,
    pathway: 'algebra',
    topic: 'Quadratic Roots via Vieta',
    prompt: 'Find both roots separated by a comma:',
    formula: `x^2 ${bTerm} ${cTerm} = 0`,
    placeholder: 'e.g. 2, 5',
    expectedAnswer: `${r1}, ${r2}`,
    displayAnswer: `${r1}, ${r2}`,
    answerKind: 'pair',
    hints: [
      `By Vieta formulas, the two roots must sum to ${sum} and multiply to ${prod}.`,
      `Check integer factor pairs of ${prod} whose sum equals ${sum}.`,
    ],
    steps: [
      `Vieta conditions: r1 + r2 = ${sum} and r1 * r2 = ${prod}.`,
      `Matching pair: ${r1} and ${r2} (${r1} + ${r2} = ${sum}, ${r1} * ${r2} = ${prod}).`,
    ],
    mentalNote: 'Always verify quadratic roots by checking sum = -b/a and product = c/a.',
  };
}

function problemLogSum(rng: () => number, id: string): PracticeProblem {
  const base = [2, 3, 5][randInt(rng, 0, 2)];
  const exp1 = randInt(rng, 1, 3);
  const exp2 = randInt(rng, 1, 3);
  const val1 = Math.pow(base, exp1);
  const val2 = Math.pow(base, exp2);
  const ans = exp1 + exp2;
  return {
    id,
    pathway: 'algebra',
    topic: 'Logarithm Sum Rule',
    prompt: 'Evaluate the exact logarithmic sum:',
    formula: `\\log_${base}(${val1}) + \\log_${base}(${val2})`,
    placeholder: 'Enter integer',
    expectedAnswer: String(ans),
    displayAnswer: String(ans),
    answerKind: 'numeric',
    hints: [
      `Ask what power of ${base} gives ${val1} and what power gives ${val2}.`,
      `Since ${base}^${exp1} = ${val1} and ${base}^${exp2} = ${val2}, add the exponents.`,
    ],
    steps: [
      `log_${base}(${val1}) = ${exp1} and log_${base}(${val2}) = ${exp2}.`,
      `Add exponents: ${exp1} + ${exp2} = ${ans}.`,
    ],
    mentalNote: 'Logarithms count exponent steps; adding logs adds exponents.',
  };
}

function problemPythagorean(rng: () => number, id: string): PracticeProblem {
  const triples: Array<[number, number, number]> = [
    [3, 4, 5],
    [5, 12, 13],
    [8, 15, 17],
  ];
  const [a, b, c] = triples[randInt(rng, 0, triples.length - 1)];
  const k = randInt(rng, 2, 5);
  return {
    id,
    pathway: 'geometry-trig',
    topic: 'Scaled Pythagorean Triples',
    prompt: 'Find the hypotenuse c mentally by spotting the primitive triple:',
    formula: `a = ${a * k}, \\quad b = ${b * k}, \\quad c = ?`,
    placeholder: 'Enter hypotenuse',
    expectedAnswer: String(c * k),
    displayAnswer: String(c * k),
    answerKind: 'numeric',
    hints: [
      `Divide both legs by their greatest common factor ${k}.`,
      `Recognize the ${a}-${b}-${c} primitive right triangle, then scale ${c} by ${k}.`,
    ],
    steps: [
      `Factor out ${k}: (${a * k}, ${b * k}) = ${k} * (${a}, ${b}).`,
      `Primitive hypotenuse is ${c}; scale back: ${k} * ${c} = ${c * k}.`,
    ],
    mentalNote: 'Dividing out a common factor reveals 3-4-5, 5-12-13, or 8-15-17 without squaring large numbers.',
  };
}

function problemAreaScaling(rng: () => number, id: string): PracticeProblem {
  const k = randInt(rng, 2, 5);
  const baseArea = randInt(rng, 4, 15);
  const ans = baseArea * k * k;
  return {
    id,
    pathway: 'geometry-trig',
    topic: 'Geometry Similarity Area Scaling',
    prompt: `A polygon with area ${baseArea} has every side scaled by factor ${k}. Find the new area:`,
    formula: `A_{\\text{new}} = k^2 \\cdot A_{\\text{old}} = ${k}^2 \\cdot ${baseArea}`,
    placeholder: 'Enter scaled area',
    expectedAnswer: String(ans),
    displayAnswer: String(ans),
    answerKind: 'numeric',
    hints: [
      'Remember linear scaling by k scales 2D area by k^2, not k.',
      `Multiply ${baseArea} by ${k}^2 = ${k * k}.`,
    ],
    steps: [
      `Square the linear scale factor: ${k}^2 = ${k * k}.`,
      `Multiply: ${k * k} * ${baseArea} = ${ans}.`,
    ],
    mentalNote: 'Length scales by k, area by k^2, volume by k^3.',
  };
}

function problemUnitCircle(rng: () => number, id: string): PracticeProblem {
  const angles = [
    { tex: '\\frac{\\pi}{6}', fn: 'sin', ans: '1/2', hint: '30 deg is step 1 in the sqrt(0..4)/2 ladder.' },
    { tex: '\\frac{\\pi}{4}', fn: 'cos', ans: 'sqrt(2)/2', hint: '45 deg has equal legs: sqrt(2)/2.' },
    { tex: '\\frac{\\pi}{3}', fn: 'sin', ans: 'sqrt(3)/2', hint: '60 deg is step 3 in the sqrt(0..4)/2 ladder.' },
    { tex: '\\frac{\\pi}{3}', fn: 'cos', ans: '1/2', hint: 'Cosine runs backwards from sine: cos(60 deg) = 1/2.' },
  ];
  const pick = angles[randInt(rng, 0, angles.length - 1)];
  return {
    id,
    pathway: 'geometry-trig',
    topic: 'Unit Circle Exact Values',
    prompt: 'Evaluate the exact trigonometric value (e.g. 1/2 or sqrt(3)/2):',
    formula: `\\${pick.fn}\\left(${pick.tex}\\right)`,
    placeholder: 'e.g. sqrt(3)/2 or 0.5',
    expectedAnswer: pick.ans,
    displayAnswer: pick.ans,
    answerKind: 'numeric',
    hints: [
      'Use the sqrt(0)/2, sqrt(1)/2, sqrt(2)/2, sqrt(3)/2, sqrt(4)/2 ladder for 0, 30, 45, 60, 90 degrees.',
      pick.hint,
    ],
    steps: [
      `Locate ${pick.tex} in Quadrant I where all trig ratios are positive.`,
      `Read exact coordinate from the special-angle ladder: ${pick.ans}.`,
    ],
    mentalNote: 'Sine climbs sqrt(0..4)/2 from 0 to 90 degrees; cosine counts down from sqrt(4..0)/2.',
  };
}

function problemGeometricSeries(rng: () => number, id: string): PracticeProblem {
  const a = randInt(rng, 2, 12);
  const denom = [2, 3, 4][randInt(rng, 0, 2)];
  const num = a * denom;
  const g = gcd(num, denom - 1);
  const ans = denom - 1 === g ? String(num / g) : `${num / g}/${(denom - 1) / g}`;
  return {
    id,
    pathway: 'geometry-trig',
    topic: 'Infinite Geometric Series',
    prompt: 'Find the exact infinite sum a / (1 - r):',
    formula: `${a} + \\frac{${a}}{${denom}} + \\frac{${a}}{${denom * denom}} + \\cdots`,
    placeholder: 'Enter fraction or integer',
    expectedAnswer: ans,
    displayAnswer: ans,
    answerKind: 'numeric',
    hints: [
      `Identify first term a = ${a} and common ratio r = 1/${denom}.`,
      `Divide ${a} by (1 - 1/${denom}) = ${denom - 1}/${denom}.`,
    ],
    steps: [
      `1 - r = 1 - 1/${denom} = ${denom - 1}/${denom}.`,
      `Divide: ${a} * (${denom}/${denom - 1}) = ${ans}.`,
    ],
    mentalNote: 'Dividing by (1 - 1/k) simply multiplies the first term by k / (k - 1).',
  };
}

function problemPowerDerivative(rng: () => number, id: string): PracticeProblem {
  const a = randInt(rng, 2, 6);
  const n = randInt(rng, 2, 4);
  const b = randInt(rng, 2, 9);
  const expected = `${a * n}*x^${n - 1} + ${b}`;
  const display = `${a * n}x${n - 1 === 1 ? '' : `^${n - 1}`} + ${b}`;
  return {
    id,
    pathway: 'calculus',
    topic: 'Power Rule Differentiation',
    prompt: 'Find the derivative f\'(x) as an expression in x:',
    formula: `f(x) = ${a}x^${n} + ${b}x - 7`,
    placeholder: 'e.g. 6x^2 + 4',
    expectedAnswer: expected,
    displayAnswer: display,
    answerKind: 'symbolic',
    hints: [
      'Apply d/dx(c * x^n) = c * n * x^(n-1) to each term independently.',
      `Multiply ${a} by ${n} and drop the power by 1; the constant -7 differentiates to 0.`,
    ],
    steps: [
      `d/dx(${a}x^${n}) = ${a * n}x^${n - 1}.`,
      `d/dx(${b}x) = ${b} and d/dx(-7) = 0.`,
      `Combine: f'(x) = ${display}.`,
    ],
    mentalNote: 'Bring the exponent down to multiply the front coefficient, then subtract 1 from the exponent.',
  };
}

function problemDefiniteIntegral(rng: () => number, id: string): PracticeProblem {
  const a = randInt(rng, 2, 5);
  const upper = randInt(rng, 2, 4);
  const ans = a * upper * upper * upper;
  return {
    id,
    pathway: 'calculus',
    topic: 'Definite Integral (Fundamental Theorem)',
    prompt: 'Evaluate the exact definite integral:',
    formula: `\\int_0^{${upper}} ${3 * a}x^2\\,dx`,
    placeholder: 'Enter exact value',
    expectedAnswer: String(ans),
    displayAnswer: String(ans),
    answerKind: 'numeric',
    hints: [
      `Find an antiderivative of ${3 * a}x^2 by raising the power to 3 and dividing by 3.`,
      `Evaluate F(${upper}) - F(0) where F(x) = ${a}x^3.`,
    ],
    steps: [
      `Antiderivative: F(x) = ${a}x^3.`,
      `Plug in bounds: ${a}(${upper}^3) - 0 = ${a}(${upper * upper * upper}) = ${ans}.`,
    ],
    mentalNote: 'Integrating c*x^2 yields (c/3)*x^3; spotting multiples of 3 makes polynomial integrals instant.',
  };
}

function problemPartialDerivative(rng: () => number, id: string): PracticeProblem {
  const c1 = randInt(rng, 2, 5);
  const c2 = randInt(rng, 2, 6);
  const xVal = randInt(rng, 1, 4);
  const yVal = randInt(rng, 1, 4);
  const ans = 2 * c1 * xVal * yVal + c2;
  return {
    id,
    pathway: 'calculus',
    topic: 'Multivariable Partial Derivative',
    prompt: `Compute the partial derivative df/dx evaluated at (${xVal}, ${yVal}):`,
    formula: `f(x, y) = ${c1}x^2 y + ${c2}x + 4y^3`,
    placeholder: 'Enter numeric value',
    expectedAnswer: String(ans),
    displayAnswer: String(ans),
    answerKind: 'numeric',
    hints: [
      'Hold y completely constant while differentiating with respect to x (so 4y^3 vanishes).',
      `df/dx = ${2 * c1}xy + ${c2}; now substitute x = ${xVal}, y = ${yVal}.`,
    ],
    steps: [
      `Differentiate wrt x holding y fixed: df/dx = ${2 * c1}xy + ${c2}.`,
      `Evaluate at (${xVal}, ${yVal}): ${2 * c1}(${xVal})(${yVal}) + ${c2} = ${ans}.`,
    ],
    mentalNote: 'Treat every other variable as a frozen numeric constant during a partial derivative.',
  };
}

function problemMatrixDet(rng: () => number, id: string): PracticeProblem {
  const a = randInt(rng, 1, 7);
  const b = randInt(rng, 1, 6);
  const c = randInt(rng, 1, 6);
  const d = randInt(rng, 2, 8);
  const det = a * d - b * c;
  return {
    id,
    pathway: 'linear-cs',
    topic: '2x2 Matrix Determinant',
    prompt: 'Compute the signed area scaling factor (determinant):',
    formula: `\\det\\begin{pmatrix} ${a} & ${b} \\\\ ${c} & ${d} \\end{pmatrix}`,
    placeholder: 'Enter determinant',
    expectedAnswer: String(det),
    displayAnswer: String(det),
    answerKind: 'numeric',
    hints: [
      'Use det([[a, b], [c, d]]) = ad - bc.',
      `Compute (${a} * ${d}) - (${b} * ${c}).`,
    ],
    steps: [
      `Main diagonal product: ${a} * ${d} = ${a * d}.`,
      `Off-diagonal product: ${b} * ${c} = ${b * c}.`,
      `Subtract: ${a * d} - ${b * c} = ${det}.`,
    ],
    mentalNote: 'Main diagonal minus off-diagonal; zero determinant means space collapses onto a line.',
  };
}

function problemDotProduct(rng: () => number, id: string): PracticeProblem {
  const u1 = randInt(rng, -4, 6);
  const u2 = randInt(rng, -4, 6);
  const v1 = randInt(rng, -3, 6);
  const v2 = randInt(rng, -3, 6);
  const dot = u1 * v1 + u2 * v2;
  return {
    id,
    pathway: 'linear-cs',
    topic: 'Linear Algebra Dot Product',
    prompt: 'Compute the Euclidean dot product u . v:',
    formula: `\\vec{u} = (${u1}, ${u2}), \\quad \\vec{v} = (${v1}, ${v2})`,
    placeholder: 'Enter scalar',
    expectedAnswer: String(dot),
    displayAnswer: String(dot),
    answerKind: 'numeric',
    hints: [
      'Multiply matching coordinates and sum the two products.',
      `Compute (${u1})(${v1}) + (${u2})(${v2}).`,
    ],
    steps: [
      `x-term: ${u1} * ${v1} = ${u1 * v1}; y-term: ${u2} * ${v2} = ${u2 * v2}.`,
      `Sum: ${u1 * v1} + ${u2 * v2} = ${dot}.`,
    ],
    mentalNote: 'Zero dot product is an instant test for exact perpendicularity.',
  };
}

function problemCombinations(rng: () => number, id: string): PracticeProblem {
  const n = randInt(rng, 6, 11);
  const k = n - 2;
  const ans = (n * (n - 1)) / 2;
  return {
    id,
    pathway: 'linear-cs',
    topic: 'Combinatorial Symmetry C(n, k)',
    prompt: 'Compute the binomial coefficient mentally using symmetry:',
    formula: `\\binom{${n}}{${k}}`,
    placeholder: 'Enter integer',
    expectedAnswer: String(ans),
    displayAnswer: String(ans),
    answerKind: 'numeric',
    hints: [
      `Use Pascal symmetry: C(${n}, ${k}) = C(${n}, ${n - k}).`,
      `Compute (${n} * ${n - 1}) / 2.`,
    ],
    steps: [
      `Rewrite C(${n}, ${k}) as C(${n}, 2).`,
      `Multiply and halve: (${n} * ${n - 1}) / 2 = ${ans}.`,
    ],
    mentalNote: 'Always replace k with (n - k) when k > n/2 to shrink the mental workload.',
  };
}

function problemModularMath(rng: () => number, id: string): PracticeProblem {
  const m = [5, 7, 9][randInt(rng, 0, 2)];
  const a = randInt(rng, 11, 29);
  const b = randInt(rng, 11, 29);
  const ans = (a * b) % m;
  return {
    id,
    pathway: 'linear-cs',
    topic: 'Modular Arithmetic Product',
    prompt: 'Reduce first, then multiply to find the remainder:',
    formula: `(${a} \\times ${b}) \\bmod ${m}`,
    placeholder: 'Enter remainder',
    expectedAnswer: String(ans),
    displayAnswer: String(ans),
    answerKind: 'numeric',
    hints: [
      `Find ${a} mod ${m} and ${b} mod ${m} separately before multiplying.`,
      `Multiply (${a % m}) * (${b % m}) = ${(a % m) * (b % m)}, then reduce mod ${m}.`,
    ],
    steps: [
      `${a} mod ${m} = ${a % m} and ${b} mod ${m} = ${b % m}.`,
      `(${a % m} * ${b % m}) mod ${m} = ${ans}.`,
    ],
    mentalNote: 'Always reduce operands mod m before multiplying so numbers stay tiny.',
  };
}

function problemRuleOf72(rng: () => number, id: string): PracticeProblem {
  const rates = [4, 6, 8, 9, 12];
  const r = rates[randInt(rng, 0, rates.length - 1)];
  const years = 72 / r;
  return {
    id,
    pathway: 'stats-decision',
    topic: 'Rule of 72 Doubling Time',
    prompt: 'Estimate the years required for an investment to double using the Rule of 72:',
    formula: `r = ${r}\\% \\text{ compounded annually}, \\quad T_{\\text{double}} \\approx \\frac{72}{r}`,
    placeholder: 'Enter years',
    expectedAnswer: String(years),
    displayAnswer: `${years} years`,
    answerKind: 'numeric',
    hints: [
      'Divide 72 directly by the percentage rate (without converting to a decimal).',
      `Compute 72 / ${r}.`,
    ],
    steps: [
      `Take annual rate r = ${r}%.`,
      `Divide 72 / ${r} = ${years} years.`,
    ],
    mentalNote: '72 has divisors 2, 3, 4, 6, 8, 9, 12, making mental compounding estimates effortless.',
  };
}

function problemExpectedValue(rng: () => number, id: string): PracticeProblem {
  const pNum = randInt(rng, 1, 3);
  const pDen = 4;
  const win = randInt(rng, 2, 8) * 4;
  const lose = randInt(rng, 1, 3) * 4;
  const ev = (pNum * win + (pDen - pNum) * -lose) / pDen;
  return {
    id,
    pathway: 'stats-decision',
    topic: 'Expected Value of a Decision',
    prompt: `A game pays +${win} with probability ${pNum}/${pDen} and loses -${lose} otherwise. Find E[X]:`,
    formula: `E[X] = \\frac{${pNum}}{${pDen}}(${win}) + \\frac{${pDen - pNum}}{${pDen}}(-${lose})`,
    placeholder: 'Enter expected value',
    expectedAnswer: String(ev),
    displayAnswer: String(ev),
    answerKind: 'numeric',
    hints: [
      'Multiply each outcome by its probability and sum the signed contributions.',
      `Compute (${pNum}/${pDen})*${win} - (${pDen - pNum}/${pDen})*${lose}.`,
    ],
    steps: [
      `Win term: (${pNum}/${pDen}) * ${win} = ${(pNum * win) / pDen}.`,
      `Loss term: (${pDen - pNum}/${pDen}) * (-${lose}) = ${((pDen - pNum) * -lose) / pDen}.`,
      `Sum: E[X] = ${ev}.`,
    ],
    mentalNote: 'Factor out a common denominator first, weight the numerators, and divide once at the end.',
  };
}

function problemStandardError(rng: () => number, id: string): PracticeProblem {
  const k = randInt(rng, 3, 8);
  const n = k * k;
  const sd = k * randInt(rng, 2, 6);
  const se = sd / k;
  return {
    id,
    pathway: 'stats-decision',
    topic: 'Standard Error of the Sample Mean',
    prompt: `A sample of size n = ${n} has standard deviation s = ${sd}. Find Standard Error:`,
    formula: `\\text{SE}(\\bar{x}) = \\frac{${sd}}{\\sqrt{${n}}}`,
    placeholder: 'Enter SE',
    expectedAnswer: String(se),
    displayAnswer: String(se),
    answerKind: 'numeric',
    hints: [
      `Take the square root of sample size n = ${n} first.`,
      `Divide ${sd} by ${k}.`,
    ],
    steps: [
      `sqrt(${n}) = ${k}.`,
      `SE = ${sd} / ${k} = ${se}.`,
    ],
    mentalNote: 'Quadrupling sample size cuts standard error cleanly in half.',
  };
}

function problemGameTheorySurplus(rng: () => number, id: string): PracticeProblem {
  const val = randInt(rng, 45, 95);
  const rivalBid = val - randInt(rng, 8, 25);
  const surplus = val - rivalBid;
  return {
    id,
    pathway: 'stats-decision',
    topic: 'Game Theory: Vickrey Second-Price Auction',
    prompt: `Your true valuation is $${val} in a second-price auction and the highest rival bid is $${rivalBid}. Under truthful bidding, what is your net surplus?`,
    formula: `\\text{Surplus} = v_i - \\max_{j \\neq i} b_j`,
    placeholder: 'Enter surplus dollars',
    expectedAnswer: String(surplus),
    displayAnswer: `$${surplus}`,
    answerKind: 'numeric',
    hints: [
      'In a Vickrey auction, bidding your true valuation is weakly dominant and you pay the second-highest bid.',
      `Subtract rival bid ${rivalBid} from your valuation ${val}.`,
    ],
    steps: [
      `Bid your true valuation $${val} and win against $${rivalBid}.`,
      `Pay the rival bid $${rivalBid}; net surplus = ${val} - ${rivalBid} = $${surplus}.`,
    ],
    mentalNote: 'Truthful bidding in second-price auctions maximizes surplus without guesswork.',
  };
}

export function generateProblemForPathway(
  pathway: PathwayId,
  seed: number = Date.now(),
): PracticeProblem {
  const rng = makeRng(seed);
  const variant = Math.abs(Math.floor(rng() * 1000));
  const id = `${pathway}-${seed}-${variant}`;

  switch (pathway) {
    case 'foundations':
      return variant % 3 === 0
        ? problemDiffSquares(rng, id)
        : variant % 3 === 1
          ? problemPercentSymmetry(rng, id)
          : problemFractionAdd(rng, id);
    case 'algebra':
      return variant % 3 === 0
        ? problemLinearUnwrap(rng, id)
        : variant % 3 === 1
          ? problemVietaRoots(rng, id)
          : problemLogSum(rng, id);
    case 'geometry-trig':
      return variant % 2 === 0 ? problemPythagorean(rng, id) : problemUnitCircle(rng, id);
    case 'calculus':
      return variant % 2 === 0 ? problemPowerDerivative(rng, id) : problemDefiniteIntegral(rng, id);
    case 'linear-cs':
      return variant % 2 === 0 ? problemMatrixDet(rng, id) : problemCombinations(rng, id);
    case 'stats-decision':
      return variant % 2 === 0 ? problemRuleOf72(rng, id) : problemExpectedValue(rng, id);
  }
}

export function generateProblemForBranch(
  branchSlug: string,
  seed: number = Date.now(),
): PracticeProblem {
  const rng = makeRng(seed);
  const variant = Math.abs(Math.floor(rng() * 1000));
  const id = `${branchSlug}-${seed}-${variant}`;
  const branch = BRANCHES.find((b) => b.slug === branchSlug);

  let problem: PracticeProblem;

  switch (branchSlug) {
    case 'linear_algebra_with_computer_science_applications':
      problem = variant % 2 === 0 ? problemMatrixDet(rng, id) : problemDotProduct(rng, id);
      break;
    case 'discrete_mathematics':
    case 'computer_science_computer_math':
      problem = variant % 2 === 0 ? problemCombinations(rng, id) : problemModularMath(rng, id);
      break;
    case 'game_theory':
      problem = variant % 2 === 0 ? problemGameTheorySurplus(rng, id) : problemExpectedValue(rng, id);
      break;
    case 'financial_literacy':
    case 'consumer_math':
      problem = variant % 2 === 0 ? problemRuleOf72(rng, id) : problemPercentSymmetry(rng, id);
      break;
    case 'statistics_and_probability':
    case 'statistical_reasoning':
    case 'ap_statistics':
    case 'amdm':
      problem = variant % 2 === 0 ? problemStandardError(rng, id) : problemExpectedValue(rng, id);
      break;
    case 'geometry':
      problem = variant % 2 === 0 ? problemPythagorean(rng, id) : problemAreaScaling(rng, id);
      break;
    case 'trigonometry':
      problem = problemUnitCircle(rng, id);
      break;
    case 'pre_calculus':
    case 'ap_precalculus':
      problem = variant % 2 === 0 ? problemGeometricSeries(rng, id) : problemUnitCircle(rng, id);
      break;
    case 'multivariable_calculus':
      problem = problemPartialDerivative(rng, id);
      break;
    case 'calculus':
    case 'ap_calculus_ab':
    case 'ap_calculus_bc':
      problem = variant % 2 === 0 ? problemPowerDerivative(rng, id) : problemDefiniteIntegral(rng, id);
      break;
    case 'math_applications':
    case 'mathematical_modeling':
      problem = variant % 2 === 0 ? problemHarmonicSpeed(rng, id) : problemFractionAdd(rng, id);
      break;
    default:
      problem = generateProblemForPathway(branch?.pathway ?? 'foundations', seed);
      break;
  }

  return {
    ...problem,
    branchSlug,
  };
}
