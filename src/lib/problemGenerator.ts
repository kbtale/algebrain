import type { PathwayId } from '../data/branches';
import type { AnswerKind } from './mathEval';

export interface PracticeProblem {
  id: string;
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

function generateFoundations(rng: () => number, variant: number, id: string): PracticeProblem {
  if (variant % 3 === 0) {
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

  if (variant % 3 === 1) {
    const k = randInt(rng, 3, 19);
    const x = k * 2;
    const y = 50;
    const ans = k;
    return {
      id,
      pathway: 'foundations',
      topic: 'Percentage Symmetry',
      prompt: 'Evaluate mentally by flipping the percentage:',
      formula: `${x}\\% \\text{ of } ${y}`,
      placeholder: 'Enter number',
      expectedAnswer: String(ans),
      displayAnswer: String(ans),
      answerKind: 'numeric',
      hints: [
        'Remember x% of y equals y% of x because multiplication commutes.',
        `Rewrite ${x}% of 50 as 50% of ${x}.`,
      ],
      steps: [
        `Swap terms: ${x}% of 50 = 50% of ${x}.`,
        `Take half of ${x} to get ${ans}.`,
      ],
      mentalNote: 'Always flip percentages whenever the second number is a friendly anchor like 50, 25, or 20.',
    };
  }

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

function generateAlgebra(rng: () => number, variant: number, id: string): PracticeProblem {
  if (variant % 3 === 0) {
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

  if (variant % 3 === 1) {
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

function generateGeometryTrig(rng: () => number, variant: number, id: string): PracticeProblem {
  if (variant % 2 === 0) {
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

function generateCalculus(rng: () => number, variant: number, id: string): PracticeProblem {
  if (variant % 2 === 0) {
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

function generateLinearCs(rng: () => number, variant: number, id: string): PracticeProblem {
  if (variant % 2 === 0) {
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

function generateStatsDecision(rng: () => number, variant: number, id: string): PracticeProblem {
  if (variant % 2 === 0) {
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

export function generateProblemForPathway(
  pathway: PathwayId,
  seed: number = Date.now(),
): PracticeProblem {
  const rng = makeRng(seed);
  const variant = Math.abs(Math.floor(rng() * 1000));
  const id = `${pathway}-${seed}-${variant}`;

  switch (pathway) {
    case 'foundations':
      return generateFoundations(rng, variant, id);
    case 'algebra':
      return generateAlgebra(rng, variant, id);
    case 'geometry-trig':
      return generateGeometryTrig(rng, variant, id);
    case 'calculus':
      return generateCalculus(rng, variant, id);
    case 'linear-cs':
      return generateLinearCs(rng, variant, id);
    case 'stats-decision':
      return generateStatsDecision(rng, variant, id);
  }
}
