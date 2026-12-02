export type TrickCategory = 'Arithmetic Speed' | 'Algebraic Structure' | 'Higher Math';

export interface MentalTrick {
  id: string;
  name: string;
  category: TrickCategory;
  tagline: string;
  proofLatex: string;
  whyItWorks: string;
  mnemonic: string;
  example: string;
  tolerance?: number;
}

export interface MentalDrill {
  id: string;
  trickId: string;
  trickName: string;
  promptText: string;
  promptLatex: string;
  expectedAnswer: string;
  displayAnswer: string;
  breakdown: string[];
  tolerance: number;
}

export interface MnemonicCard {
  id: string;
  branch: string;
  title: string;
  hook: string;
  formula: string;
  meaning: string;
}

export const MENTAL_TRICKS: MentalTrick[] = [
  {
    id: 'square-ending-5',
    name: 'Squaring Numbers Ending in 5',
    category: 'Arithmetic Speed',
    tagline: 'Square 25, 65, 95, or 115 in one second flat.',
    proofLatex: '(10n + 5)^2 = 100n(n + 1) + 25',
    whyItWorks: 'Expanding (10n + 5)^2 gives 100n^2 + 100n + 25 = 100n(n + 1) + 25, so the hundreds digits are strictly n(n + 1) followed by 25.',
    mnemonic: 'Multiply the leading digits n by (n + 1), then glue 25 onto the tail.',
    example: '75^2 -> 7 x 8 = 56 -> 5625',
  },
  {
    id: 'diff-of-squares',
    name: 'Difference of Squares Multiplication',
    category: 'Algebraic Structure',
    tagline: 'Multiply any symmetric pair around a round midpoint.',
    proofLatex: '(m - d)(m + d) = m^2 - d^2',
    whyItWorks: 'Cross terms +md and -md cancel identically, leaving only two easy squares.',
    mnemonic: 'Spot the midpoint m, square it, then subtract the offset squared.',
    example: '47 x 53 = 50^2 - 3^2 = 2500 - 9 = 2491',
  },
  {
    id: 'multiply-by-11',
    name: 'Multiply by 11 (Split & Sum)',
    category: 'Arithmetic Speed',
    tagline: 'Multiply any two-digit number by 11 without scratch paper.',
    proofLatex: '11(10a + b) = 100a + 10(a + b) + b',
    whyItWorks: 'Multiplying by 11 adds the number to a 10x shifted copy of itself, summing neighboring digits in the middle.',
    mnemonic: 'Split the two digits apart and drop their sum in the middle (carry 1 if >= 10).',
    example: '63 x 11 -> 6 | (6+3) | 3 = 693',
  },
  {
    id: 'multiply-by-99',
    name: 'Multiply by 9 or 99 (Compensation)',
    category: 'Arithmetic Speed',
    tagline: 'Turn messy 9s into one crisp subtraction from a power of 10.',
    proofLatex: '99n = (100 - 1)n = 100n - n',
    whyItWorks: 'Every string of 9s is 1 shy of a clean power of 10, eliminating carrying across all digits.',
    mnemonic: 'Append two zeros (x100), then subtract the original number once.',
    example: '37 x 99 = 3700 - 37 = 3663',
  },
  {
    id: 'multiply-by-5-25',
    name: 'Multiply by 5 & 25 (Halve & Shift)',
    category: 'Arithmetic Speed',
    tagline: 'Replace 5 and 25 with divisions by 2 or 4 plus base-10 shifts.',
    proofLatex: '5n = \\frac{n}{2} \\cdot 10, \\quad 25n = \\frac{n}{4} \\cdot 100',
    whyItWorks: 'In base 10, shifting decimals by 10 or 100 costs zero effort, and halving is much faster than multiplying by 5 or 25.',
    mnemonic: 'For x5 halve and add a zero; for x25 quarter and add two zeros.',
    example: '48 x 25 = (48 / 4) x 100 = 1200',
  },
  {
    id: 'double-and-halve',
    name: 'Doubling & Halving',
    category: 'Algebraic Structure',
    tagline: 'Morph awkward products into instant single-digit multiples.',
    proofLatex: 'a \\cdot b = (2a)\\left(\\frac{b}{2}\\right)',
    whyItWorks: 'Associativity lets you transfer factors of 2 freely between multiplicands without altering the product.',
    mnemonic: 'Double the number ending in 5 and halve the even partner until a zero appears.',
    example: '16 x 35 = 8 x 70 = 560',
  },
  {
    id: 'percent-symmetry',
    name: 'Percentage Symmetry',
    category: 'Algebraic Structure',
    tagline: 'Flip ugly percentages into instant mental fractions.',
    proofLatex: 'x\\% \\text{ of } y = \\frac{xy}{100} = y\\% \\text{ of } x',
    whyItWorks: 'Both expressions compute xy / 100, so you can always assign the % sign to whichever number is friendlier.',
    mnemonic: 'Swap the two numbers whenever the second is 50, 25, 20, or 10.',
    example: '28% of 25 = 25% of 28 = 28 / 4 = 7',
  },
  {
    id: 'left-to-right-comp',
    name: 'Left-to-Right Complementary Arithmetic',
    category: 'Arithmetic Speed',
    tagline: 'Add and subtract cleanly from largest place value down.',
    proofLatex: 'a + (100 - c) = (a + 100) - c',
    whyItWorks: 'Rounding a near-multiple of 10 or 100 removes carry chains and frees working memory.',
    mnemonic: 'Overshoot to the next clean ten/hundred, compute, then pay back the tiny overshoot.',
    example: '247 + 98 = 247 + 100 - 2 = 345',
  },
  {
    id: 'sqrt-linear-approx',
    name: 'Fast Square Root Tangent Approximation',
    category: 'Higher Math',
    tagline: 'Estimate irrational square roots to 2 decimal places in your head.',
    proofLatex: '\\sqrt{a^2 + r} \\approx a + \\frac{r}{2a}',
    whyItWorks: 'First-order Taylor linearization of f(x) = sqrt(x) at a^2 has slope f\'(a^2) = 1 / (2a).',
    mnemonic: 'Nearest square root a, plus remainder divided by twice a.',
    example: 'sqrt(52) approx 7 + 3/14 = 7.214 (actual 7.211)',
    tolerance: 0.06,
  },
  {
    id: 'mod-divisibility',
    name: 'Digit-Sum & Modular Remainder Trick',
    category: 'Algebraic Structure',
    tagline: 'Find remainders mod 9 or test divisibility without long division.',
    proofLatex: '10^k \\equiv 1 \\pmod{9} \\implies N \\equiv \\sum d_i \\pmod{9}',
    whyItWorks: 'Every power of 10 leaves remainder 1 when divided by 9, so casting out 9s preserves exact remainders.',
    mnemonic: 'Cast out 9s: sum digits repeatedly until one digit remains.',
    example: '472 mod 9 -> 4 + 7 + 2 = 13 -> 1 + 3 = 4',
  },
  {
    id: 'rule-of-72',
    name: 'Rule of 72 Doubling Shortcut',
    category: 'Higher Math',
    tagline: 'Compute compound doubling years instantly from any interest rate.',
    proofLatex: '(1 + r)^t = 2 \\implies t = \\frac{\\ln 2}{\\ln(1 + r)} \\approx \\frac{72}{r_{\\%}}',
    whyItWorks: 'ln(2) is 0.693 and discrete annual compounding nudges the numerator near 72, which has abundant integer divisors.',
    mnemonic: 'Divide 72 by the annual percentage rate directly.',
    example: 'At 8% annual return, money doubles in 72 / 8 = 9 years',
  },
  {
    id: 'det-2x2-mental',
    name: '2x2 Determinant & Trace-Det Mental Check',
    category: 'Higher Math',
    tagline: 'Compute area scaling factors and check 2x2 eigenvalues in seconds.',
    proofLatex: '\\det\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix} = ad - bc',
    whyItWorks: 'Signed parallelogram area of column vectors (a, c) and (b, d) equals main diagonal product minus off-diagonal product.',
    mnemonic: 'Down-right product minus up-right product (main minus off).',
    example: 'det([[5, 2], [3, 4]]) = 20 - 6 = 14',
  },
];

export const MNEMONIC_CARDS: MnemonicCard[] = [
  {
    id: 'mn-unit-circle',
    branch: 'Trigonometry',
    title: 'Unit Circle sqrt(0..4)/2 Ladder',
    hook: '0, 30, 45, 60, 90 deg -> sqrt(0)/2, sqrt(1)/2, sqrt(2)/2, sqrt(3)/2, sqrt(4)/2',
    formula: '\\sin\\theta \\in \\left\\{\\frac{\\sqrt{0}}{2},\\frac{\\sqrt{1}}{2},\\frac{\\sqrt{2}}{2},\\frac{\\sqrt{3}}{2},\\frac{\\sqrt{4}}{2}\\right\\}',
    meaning: 'Sine climbs 0 to 4 under the root; cosine runs in reverse 4 down to 0.',
  },
  {
    id: 'mn-astc',
    branch: 'Trigonometry',
    title: 'ASTC Quadrant Signs',
    hook: 'All Students Take Calculus (Q1 -> Q2 -> Q3 -> Q4)',
    formula: '\\text{Q1: All, } \\text{Q2: }\\sin, \\text{Q3: }\\tan, \\text{Q4: }\\cos',
    meaning: 'Names which primary trig functions stay positive in each counterclockwise quadrant.',
  },
  {
    id: 'mn-quotient',
    branch: 'Calculus',
    title: 'Quotient Rule Rhythm',
    hook: 'Low D-High minus High D-Low, over Low squared',
    formula: '\\left(\\frac{H}{L}\\right)\' = \\frac{L H\' - H L\'}{L^2}',
    meaning: 'Locks the subtraction order so you never flip the sign in derivatives of fractions.',
  },
  {
    id: 'mn-liate',
    branch: 'AP Calculus BC',
    title: 'LIATE Integration by Parts Priority',
    hook: 'Logs, Inverse trig, Algebraic, Trig, Exponential',
    formula: '\\int u\\,dv = uv - \\int v\\,du',
    meaning: 'Pick u from the earliest category in LIATE so differentiating simplifies the remaining integral.',
  },
  {
    id: 'mn-asymptotes',
    branch: 'Algebra II',
    title: 'Horizontal Asymptote Test',
    hook: 'BOBO BOTN EATS DC',
    formula: '\\lim_{x\\to\\infty}\\frac{a_n x^n}{b_m x^m}',
    meaning: 'Bigger On Bottom -> 0; Bigger On Top -> None; Exponents Are The Same -> Divide Coefficients.',
  },
  {
    id: 'mn-vieta',
    branch: 'Algebra I',
    title: 'Vieta Instant Root Check',
    hook: 'Sum = -b/a, Product = c/a',
    formula: 'r_1 + r_2 = -\\frac{b}{a}, \\quad r_1 r_2 = \\frac{c}{a}',
    meaning: 'Verify any quadratic factorization or eigenvalue pair in one second without expanding.',
  },
  {
    id: 'mn-2x2-inv',
    branch: 'Linear Algebra',
    title: '2x2 Matrix Inverse Shortcut',
    hook: 'Swap main diagonal, negate off-diagonal, divide by ad - bc',
    formula: 'A^{-1} = \\frac{1}{ad - bc}\\begin{pmatrix} d & -b \\\\ -c & a \\end{pmatrix}',
    meaning: 'Inverts any invertible 2x2 transformation mentally without Gaussian elimination.',
  },
  {
    id: 'mn-empirical',
    branch: 'Statistics & Probability',
    title: '68 - 95 - 99.7 Empirical Rule',
    hook: '1 SD -> 68%, 2 SD -> 95%, 3 SD -> 99.7%',
    formula: 'P(|Z| \\le k) \\approx \\{68\\%, 95\\%, 99.7\\%\\}',
    meaning: 'Estimates Normal percentiles and tail risks mentally (e.g. > +2 SD is ~2.5%).',
  },
  {
    id: 'mn-demorgan',
    branch: 'Discrete Mathematics',
    title: 'De Morgan Negation Rule',
    hook: 'Break the line, change the sign (AND <-> OR)',
    formula: '\\neg(A \\land B) \\equiv \\neg A \\lor \\neg B',
    meaning: 'Prevents off-by-one and inverted boolean logic bugs in proofs and code.',
  },
];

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

export function generateMentalDrill(trickId: string, seed: number = Date.now()): MentalDrill {
  const rng = makeRng(seed);
  const trick = MENTAL_TRICKS.find((t) => t.id === trickId) ?? MENTAL_TRICKS[0];
  const id = `${trick.id}-${seed}`;
  const tolerance = trick.tolerance ?? 1e-3;

  switch (trick.id) {
    case 'square-ending-5': {
      const n = randInt(rng, 2, 11);
      const val = n * 10 + 5;
      const ans = val * val;
      return {
        id,
        trickId: trick.id,
        trickName: trick.name,
        promptText: 'Square mentally using n(n+1) | 25:',
        promptLatex: `${val}^2`,
        expectedAnswer: String(ans),
        displayAnswer: String(ans),
        breakdown: [
          `Take leading digit(s) n = ${n}.`,
          `Compute n(n + 1) = ${n} x ${n + 1} = ${n * (n + 1)}.`,
          `Append 25 to get ${ans}.`,
        ],
        tolerance,
      };
    }

    case 'diff-of-squares': {
      const mid = randInt(rng, 2, 9) * 10;
      const d = randInt(rng, 2, 7);
      const a = mid - d;
      const b = mid + d;
      const ans = mid * mid - d * d;
      return {
        id,
        trickId: trick.id,
        trickName: trick.name,
        promptText: 'Compute mentally via midpoint symmetry:',
        promptLatex: `${a} \\times ${b}`,
        expectedAnswer: String(ans),
        displayAnswer: String(ans),
        breakdown: [
          `Midpoint m = ${mid}, offset d = ${d}.`,
          `Square both: ${mid}^2 = ${mid * mid}, ${d}^2 = ${d * d}.`,
          `Subtract: ${mid * mid} - ${d * d} = ${ans}.`,
        ],
        tolerance,
      };
    }

    case 'multiply-by-11': {
      const a = randInt(rng, 2, 8);
      const b = randInt(rng, 1, 8);
      const num = a * 10 + b;
      const ans = num * 11;
      const sum = a + b;
      return {
        id,
        trickId: trick.id,
        trickName: trick.name,
        promptText: 'Multiply by 11 using Split & Sum:',
        promptLatex: `${num} \\times 11`,
        expectedAnswer: String(ans),
        displayAnswer: String(ans),
        breakdown: [
          `Split digits ${a} and ${b}; sum middle = ${a} + ${b} = ${sum}.`,
          sum >= 10
            ? `Carry 1 into hundreds: (${a} + 1) | ${sum - 10} | ${b} = ${ans}.`
            : `Place ${sum} between ${a} and ${b} to get ${ans}.`,
        ],
        tolerance,
      };
    }

    case 'multiply-by-99': {
      const n = randInt(rng, 12, 89);
      const ans = n * 99;
      return {
        id,
        trickId: trick.id,
        trickName: trick.name,
        promptText: 'Compute using 100n - n compensation:',
        promptLatex: `${n} \\times 99`,
        expectedAnswer: String(ans),
        displayAnswer: String(ans),
        breakdown: [
          `Scale by 100: ${n}00.`,
          `Subtract ${n} once: ${n * 100} - ${n} = ${ans}.`,
        ],
        tolerance,
      };
    }

    case 'multiply-by-5-25': {
      const use25 = randInt(rng, 0, 1) === 1;
      if (use25) {
        const q = randInt(rng, 4, 24);
        const n = q * 4;
        const ans = q * 100;
        return {
          id,
          trickId: trick.id,
          trickName: trick.name,
          promptText: 'Quarter the number and shift by 100:',
          promptLatex: `${n} \\times 25`,
          expectedAnswer: String(ans),
          displayAnswer: String(ans),
          breakdown: [
            `Divide ${n} by 4: ${q}.`,
            `Multiply by 100: ${ans}.`,
          ],
          tolerance,
        };
      }
      const h = randInt(rng, 12, 49);
      const n = h * 2;
      const ans = h * 10;
      return {
        id,
        trickId: trick.id,
        trickName: trick.name,
        promptText: 'Halve the number and shift by 10:',
        promptLatex: `${n} \\times 5`,
        expectedAnswer: String(ans),
        displayAnswer: String(ans),
        breakdown: [
          `Halve ${n} to ${h}.`,
          `Multiply by 10: ${ans}.`,
        ],
        tolerance,
      };
    }

    case 'double-and-halve': {
      const k = randInt(rng, 3, 9);
      const even = k * 2;
      const oddFive = randInt(rng, 1, 4) * 10 + 5;
      const ans = even * oddFive;
      return {
        id,
        trickId: trick.id,
        trickName: trick.name,
        promptText: 'Halve the even factor and double the 5-ending factor:',
        promptLatex: `${even} \\times ${oddFive}`,
        expectedAnswer: String(ans),
        displayAnswer: String(ans),
        breakdown: [
          `Halve ${even} -> ${k} and double ${oddFive} -> ${oddFive * 2}.`,
          `Multiply ${k} x ${oddFive * 2} = ${ans}.`,
        ],
        tolerance,
      };
    }

    case 'percent-symmetry': {
      const flipTo25 = randInt(rng, 0, 1) === 1;
      if (flipTo25) {
        const q = randInt(rng, 3, 21);
        const x = q * 4;
        return {
          id,
          trickId: trick.id,
          trickName: trick.name,
          promptText: 'Flip the percentage mentally:',
          promptLatex: `${x}\\% \\text{ of } 25`,
          expectedAnswer: String(q),
          displayAnswer: String(q),
          breakdown: [
            `Swap: ${x}% of 25 = 25% of ${x}.`,
            `Take one quarter of ${x}: ${x} / 4 = ${q}.`,
          ],
          tolerance,
        };
      }
      const h = randInt(rng, 6, 44);
      const x = h * 2;
      return {
        id,
        trickId: trick.id,
        trickName: trick.name,
        promptText: 'Flip the percentage mentally:',
        promptLatex: `${x}\\% \\text{ of } 50`,
        expectedAnswer: String(h),
        displayAnswer: String(h),
        breakdown: [
          `Swap: ${x}% of 50 = 50% of ${x}.`,
          `Take half of ${x}: ${h}.`,
        ],
        tolerance,
      };
    }

    case 'left-to-right-comp': {
      const base = randInt(rng, 125, 485);
      const overshoot = randInt(rng, 1, 4);
      const addend = 100 - overshoot;
      const ans = base + addend;
      return {
        id,
        trickId: trick.id,
        trickName: trick.name,
        promptText: 'Add by overshooting to 100 and compensating:',
        promptLatex: `${base} + ${addend}`,
        expectedAnswer: String(ans),
        displayAnswer: String(ans),
        breakdown: [
          `Add 100 first: ${base} + 100 = ${base + 100}.`,
          `Subtract the overshoot ${overshoot}: ${base + 100} - ${overshoot} = ${ans}.`,
        ],
        tolerance,
      };
    }

    case 'sqrt-linear-approx': {
      const a = randInt(rng, 4, 11);
      const r = randInt(rng, 1, a - 1);
      const target = a * a + r;
      const approx = a + r / (2 * a);
      const rounded = Number(approx.toFixed(2));
      return {
        id,
        trickId: trick.id,
        trickName: trick.name,
        promptText: 'Estimate to ~2 decimals using a + r/(2a):',
        promptLatex: `\\sqrt{${target}}`,
        expectedAnswer: String(rounded),
        displayAnswer: `${rounded} (exact ${Math.sqrt(target).toFixed(3)})`,
        breakdown: [
          `Nearest square is ${a}^2 = ${a * a}, leaving remainder r = ${r}.`,
          `Compute ${a} + ${r}/(2*${a}) = ${a} + ${r}/${2 * a} approx ${rounded}.`,
        ],
        tolerance: 0.06,
      };
    }

    case 'mod-divisibility': {
      const n = randInt(rng, 211, 987);
      const rem = n % 9;
      const digits = String(n).split('').map(Number);
      const digitSum = digits.reduce((s, d) => s + d, 0);
      return {
        id,
        trickId: trick.id,
        trickName: trick.name,
        promptText: 'Find the remainder modulo 9 by casting out 9s:',
        promptLatex: `${n} \\bmod 9`,
        expectedAnswer: String(rem),
        displayAnswer: String(rem),
        breakdown: [
          `Sum the digits: ${digits.join(' + ')} = ${digitSum}.`,
          `Reduce ${digitSum} mod 9 = ${rem}.`,
        ],
        tolerance,
      };
    }

    case 'rule-of-72': {
      const rates = [3, 4, 6, 8, 9, 12];
      const r = rates[randInt(rng, 0, rates.length - 1)];
      const ans = 72 / r;
      return {
        id,
        trickId: trick.id,
        trickName: trick.name,
        promptText: 'Estimate doubling years using Rule of 72:',
        promptLatex: `r = ${r}\\% \\implies T_{\\text{double}} \\approx ?`,
        expectedAnswer: String(ans),
        displayAnswer: `${ans} years`,
        breakdown: [
          `Use 72 / r directly with r = ${r}.`,
          `72 / ${r} = ${ans} years.`,
        ],
        tolerance,
      };
    }

    default: {
      const a = randInt(rng, 2, 8);
      const b = randInt(rng, 1, 7);
      const c = randInt(rng, 1, 6);
      const d = randInt(rng, 2, 8);
      const det = a * d - b * c;
      return {
        id,
        trickId: trick.id,
        trickName: trick.name,
        promptText: 'Compute ad - bc mentally:',
        promptLatex: `\\det\\begin{pmatrix} ${a} & ${b} \\\\ ${c} & ${d} \\end{pmatrix}`,
        expectedAnswer: String(det),
        displayAnswer: String(det),
        breakdown: [
          `Main diagonal: ${a} x ${d} = ${a * d}.`,
          `Off-diagonal: ${b} x ${c} = ${b * c}.`,
          `Subtract: ${a * d} - ${b * c} = ${det}.`,
        ],
        tolerance,
      };
    }
  }
}
