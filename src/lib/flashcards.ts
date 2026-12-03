import type { PathwayId } from '../data/branches';

export type FlashcardRating = 'again' | 'hard' | 'good' | 'easy';

export interface FlashcardItem {
  id: string;
  pathway: PathwayId;
  tag: string;
  front: string;
  frontLatex?: string;
  back: string;
  backLatex?: string;
  memoryTip: string;
}

export interface FlashcardReviewState {
  cardId: string;
  repetitions: number;
  intervalDays: number;
  ease: number;
  dueAt: number;
}

export type DeckProgress = Record<string, FlashcardReviewState>;

const DECK_STORAGE_KEY = 'algebrain:flashcards:v1';
const DAY_MS = 24 * 60 * 60 * 1000;

export const FLASHCARD_DECK: FlashcardItem[] = [
  {
    id: 'fc-sq5',
    pathway: 'foundations',
    tag: 'Mental Trick',
    front: 'Fast mental formula for squaring any number ending in 5:',
    frontLatex: '(10n + 5)^2 = ?',
    back: 'Multiply n by (n + 1), then append 25.',
    backLatex: '100n(n + 1) + 25',
    memoryTip: '85^2 -> 8 x 9 = 72 -> 7225.',
  },
  {
    id: 'fc-pct-sym',
    pathway: 'foundations',
    tag: 'Mental Trick',
    front: 'How can you rewrite x% of y to calculate it faster?',
    frontLatex: 'x\\% \\text{ of } y = ?',
    back: 'Swap the two numbers: y% of x.',
    backLatex: 'y\\% \\text{ of } x = \\frac{xy}{100}',
    memoryTip: '16% of 25 equals 25% of 16 = 4.',
  },
  {
    id: 'fc-mul11',
    pathway: 'foundations',
    tag: 'Mental Trick',
    front: 'What is the Split & Sum rule for multiplying a two-digit number ab by 11?',
    frontLatex: '11 \\times (10a + b) = ?',
    back: 'Split a and b apart and insert (a + b) in the middle (carrying 1 if a + b >= 10).',
    backLatex: '100a + 10(a + b) + b',
    memoryTip: '54 x 11 -> 5 | 9 | 4 = 594.',
  },
  {
    id: 'fc-mul25',
    pathway: 'foundations',
    tag: 'Mental Trick',
    front: 'Fastest way to multiply any multiple of 4 by 25 mentally:',
    frontLatex: '25n = ?',
    back: 'Divide n by 4 and multiply by 100.',
    backLatex: '\\frac{n}{4} \\times 100',
    memoryTip: '36 x 25 = 9 x 100 = 900.',
  },
  {
    id: 'fc-div9',
    pathway: 'foundations',
    tag: 'Number Sense',
    front: 'How do you find any integer N modulo 9 without dividing?',
    frontLatex: 'N \\bmod 9',
    back: 'Sum its digits repeatedly (casting out 9s).',
    backLatex: 'N \\equiv \\sum d_i \\pmod{9}',
    memoryTip: 'Because 10^k = 1 mod 9 for every power k.',
  },
  {
    id: 'fc-frac-add',
    pathway: 'foundations',
    tag: 'Fractions',
    front: 'Cross-scaling formula for adding two fractions:',
    frontLatex: '\\frac{a}{b} + \\frac{c}{d} = ?',
    back: 'Cross-multiply numerators over the product of denominators.',
    backLatex: '\\frac{ad + bc}{bd}',
    memoryTip: 'Simplify by the GCD at the end.',
  },
  {
    id: 'fc-diff-sq',
    pathway: 'algebra',
    tag: 'Identity',
    front: 'Factor a difference of squares and explain its mental math use:',
    frontLatex: 'a^2 - b^2 = ?',
    back: 'Factors into conjugate sum and difference; computes symmetric products around midpoint a.',
    backLatex: '(a - b)(a + b)',
    memoryTip: '48 x 52 = 50^2 - 2^2 = 2496.',
  },
  {
    id: 'fc-vieta',
    pathway: 'algebra',
    tag: 'Quadratics',
    front: 'For ax^2 + bx + c = 0, what are the sum and product of roots r1 and r2?',
    frontLatex: 'r_1 + r_2 = ?, \\quad r_1 r_2 = ?',
    back: 'Sum equals -b/a and product equals c/a.',
    backLatex: 'r_1 + r_2 = -\\frac{b}{a}, \\quad r_1 r_2 = \\frac{c}{a}',
    memoryTip: 'Instant 1-second check on every quadratic solution.',
  },
  {
    id: 'fc-vertex',
    pathway: 'algebra',
    tag: 'Quadratics',
    front: 'Where is the x-coordinate of the vertex of f(x) = ax^2 + bx + c?',
    frontLatex: 'x_{\\text{vertex}} = ?',
    back: 'Exactly halfway between the roots at -b / (2a).',
    backLatex: 'x_v = -\\frac{b}{2a}',
    memoryTip: 'It is also where f\'(x) = 2ax + b = 0.',
  },
  {
    id: 'fc-log-prod',
    pathway: 'algebra',
    tag: 'Logarithms',
    front: 'How do logarithms transform products and powers?',
    frontLatex: '\\log_b(xy) = ?, \\quad \\log_b(x^k) = ?',
    back: 'Multiplication becomes addition; exponents drop out front as multipliers.',
    backLatex: '\\log_b x + \\log_b y, \\quad k\\log_b x',
    memoryTip: 'Logs count exponents, so exponent rules apply in reverse.',
  },
  {
    id: 'fc-asymptote',
    pathway: 'algebra',
    tag: 'Mnemonic',
    front: 'What does BOBO BOTN EATS DC tell you for rational functions?',
    back: 'Horizontal asymptote behavior as x -> infinity.',
    backLatex: '\\deg N < \\deg D \\to 0, \\; > \\to \\text{None}, \\; = \\to \\frac{a_n}{b_m}',
    memoryTip: 'Bigger On Bottom 0, Bigger On Top None, Exponents Are The Same Divide Coefficients.',
  },
  {
    id: 'fc-i-powers',
    pathway: 'algebra',
    tag: 'Complex Numbers',
    front: 'How do you evaluate i^n for any integer n instantly?',
    frontLatex: 'i^n = ?',
    back: 'Take n mod 4: remainder 0 -> 1, 1 -> i, 2 -> -1, 3 -> -i.',
    backLatex: 'i^{4k+r} = i^r',
    memoryTip: 'Each factor of i rotates 90 degrees counterclockwise.',
  },
  {
    id: 'fc-sin-ladder',
    pathway: 'geometry-trig',
    tag: 'Unit Circle',
    front: 'State the sqrt(0..4)/2 mnemonic for sin(0, 30, 45, 60, 90 deg):',
    frontLatex: '\\sin(0^\\circ, 30^\\circ, 45^\\circ, 60^\\circ, 90^\\circ)',
    back: 'sqrt(0)/2, sqrt(1)/2, sqrt(2)/2, sqrt(3)/2, sqrt(4)/2.',
    backLatex: '0, \\; \\frac{1}{2}, \\; \\frac{\\sqrt{2}}{2}, \\; \\frac{\\sqrt{3}}{2}, \\; 1',
    memoryTip: 'Cosine walks the exact same ladder in reverse.',
  },
  {
    id: 'fc-astc',
    pathway: 'geometry-trig',
    tag: 'Mnemonic',
    front: 'What does ASTC (All Students Take Calculus) encode on the Unit Circle?',
    back: 'Which trig ratios stay positive in Quadrants I, II, III, and IV.',
    backLatex: '\\text{Q1: All}, \\; \\text{Q2: }\\sin, \\; \\text{Q3: }\\tan, \\; \\text{Q4: }\\cos',
    memoryTip: 'Count counterclockwise starting from top-right Q1.',
  },
  {
    id: 'fc-double-angle',
    pathway: 'geometry-trig',
    tag: 'Identities',
    front: 'Recall the double-angle formulas for sin(2theta) and cos(2theta):',
    frontLatex: '\\sin(2\\theta) = ?, \\quad \\cos(2\\theta) = ?',
    back: '2 sin(theta) cos(theta), and cos^2(theta) - sin^2(theta).',
    backLatex: '\\sin(2\\theta) = 2\\sin\\theta\\cos\\theta, \\quad \\cos(2\\theta) = \\cos^2\\theta - \\sin^2\\theta',
    memoryTip: 'Derived directly from sin(A + B) and cos(A + B) with A = B.',
  },
  {
    id: 'fc-law-cos',
    pathway: 'geometry-trig',
    tag: 'Triangles',
    front: 'State the Law of Cosines for a general triangle:',
    frontLatex: 'c^2 = ?',
    back: 'Pythagorean theorem with a -2ab cos(C) correction term.',
    backLatex: 'c^2 = a^2 + b^2 - 2ab\\cos C',
    memoryTip: 'When C = 90 deg, cos(90) = 0 and it reduces to a^2 + b^2 = c^2.',
  },
  {
    id: 'fc-euler',
    pathway: 'geometry-trig',
    tag: 'Complex Polar',
    front: 'State Euler formula linking exponentials and circular functions:',
    frontLatex: 'e^{i\\theta} = ?',
    back: 'cos(theta) + i sin(theta), representing a unit-circle rotation by theta radians.',
    backLatex: 'e^{i\\theta} = \\cos\\theta + i\\sin\\theta',
    memoryTip: 'Plug in theta = pi to get e^(i*pi) + 1 = 0.',
  },
  {
    id: 'fc-scale-area',
    pathway: 'geometry-trig',
    tag: 'Scaling',
    front: 'If every linear side of a shape scales by k, how do area and volume scale?',
    back: 'Area scales by k^2 and volume scales by k^3.',
    backLatex: 'A \\mapsto k^2 A, \\quad V \\mapsto k^3 V',
    memoryTip: 'A 2x wider pizza has 4x the area.',
  },
  {
    id: 'fc-quotient',
    pathway: 'calculus',
    tag: 'Mnemonic',
    front: 'State the Quotient Rule for differentiating f(x) / g(x):',
    frontLatex: '\\frac{d}{dx}\\left(\\frac{f}{g}\\right) = ?',
    back: 'Low D-High minus High D-Low, over Low squared.',
    backLatex: '\\frac{g f\' - f g\'}{g^2}',
    memoryTip: 'Low starts first and squares in the basement.',
  },
  {
    id: 'fc-chain',
    pathway: 'calculus',
    tag: 'Derivatives',
    front: 'State the Chain Rule for nested functions f(g(x)):',
    frontLatex: '\\frac{d}{dx}f(g(x)) = ?',
    back: 'Derivative of the outer evaluated at the inner, times derivative of the inner.',
    backLatex: 'f\'(g(x)) \\cdot g\'(x)',
    memoryTip: 'Peel from outside in, multiplying linked rates.',
  },
  {
    id: 'fc-sqrt-approx',
    pathway: 'calculus',
    tag: 'Mental Trick',
    front: 'Linear tangent approximation for estimating sqrt(a^2 + r) mentally:',
    frontLatex: '\\sqrt{a^2 + r} \\approx ?',
    back: 'Start at a and add the remainder divided by twice a.',
    backLatex: 'a + \\frac{r}{2a}',
    memoryTip: 'sqrt(52) approx 7 + 3/14 = 7.214 (actual 7.211).',
  },
  {
    id: 'fc-ftc',
    pathway: 'calculus',
    tag: 'Integrals',
    front: 'State the Fundamental Theorem of Calculus (Evaluation Part):',
    frontLatex: '\\int_a^b f\'(x)\\,dx = ?',
    back: 'Accumulated instantaneous change equals net change F(b) - F(a).',
    backLatex: 'f(b) - f(a)',
    memoryTip: 'Antiderivatives turn infinite Riemann sums into one subtraction.',
  },
  {
    id: 'fc-liate',
    pathway: 'calculus',
    tag: 'Mnemonic',
    front: 'What does LIATE tell you when using Integration by Parts?',
    frontLatex: '\\int u\\,dv = uv - \\int v\\,du',
    back: 'Priority order for picking u: Logs, Inverse trig, Algebraic, Trig, Exponential.',
    memoryTip: 'Pick u from the earliest group so du gets simpler.',
  },
  {
    id: 'fc-maclaurin-exp',
    pathway: 'calculus',
    tag: 'Series',
    front: 'Recall the Maclaurin series for e^x:',
    frontLatex: 'e^x = ?',
    back: 'Sum of x^n / n! from n = 0 to infinity.',
    backLatex: '\\sum_{n=0}^{\\infty} \\frac{x^n}{n!} = 1 + x + \\frac{x^2}{2!} + \\frac{x^3}{3!} + \\cdots',
    memoryTip: 'Differentiating term by term reproduces itself identically.',
  },
  {
    id: 'fc-2x2-inv',
    pathway: 'linear-cs',
    tag: 'Linear Algebra',
    front: 'Mental shortcut to invert any 2x2 matrix [[a, b], [c, d]]:',
    frontLatex: '\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}^{-1} = ?',
    back: 'Swap main diagonal, negate off-diagonal, divide by determinant ad - bc.',
    backLatex: '\\frac{1}{ad - bc}\\begin{pmatrix} d & -b \\\\ -c & a \\end{pmatrix}',
    memoryTip: 'If ad - bc = 0, the matrix squashes area to 0 and has no inverse.',
  },
  {
    id: 'fc-eigen-trace',
    pathway: 'linear-cs',
    tag: 'Mental Trick',
    front: 'How can you find 2x2 eigenvalues without expanding det(A - lambda I)?',
    frontLatex: '\\lambda_1 + \\lambda_2 = ?, \\quad \\lambda_1 \\lambda_2 = ?',
    back: 'Eigenvalues sum to the trace (a + d) and multiply to the determinant (ad - bc).',
    backLatex: '\\lambda_1 + \\lambda_2 = \\text{tr}(A), \\quad \\lambda_1\\lambda_2 = \\det(A)',
    memoryTip: 'Just like Vieta formulas for quadratics!',
  },
  {
    id: 'fc-rank-null',
    pathway: 'linear-cs',
    tag: 'Linear Algebra',
    front: 'State the Rank-Nullity Theorem for an m x n matrix A:',
    back: 'Output dimension (rank) plus collapsed dimension (nullity) equals number of columns n.',
    backLatex: '\\text{rank}(A) + \\text{nullity}(A) = n',
    memoryTip: 'Every input dimension either survives into the image or maps to zero.',
  },
  {
    id: 'fc-demorgan',
    pathway: 'linear-cs',
    tag: 'Discrete Math',
    front: 'State De Morgan laws for negating AND / OR statements:',
    frontLatex: '\\neg(A \\land B) \\equiv ?',
    back: 'Break the negation bar and flip AND <-> OR.',
    backLatex: '(\\neg A) \\lor (\\neg B)',
    memoryTip: 'Not (both true) means at least one is false.',
  },
  {
    id: 'fc-comb-sym',
    pathway: 'linear-cs',
    tag: 'Mental Trick',
    front: 'How do you compute C(12, 10) mentally in two seconds?',
    frontLatex: '\\binom{n}{k} = \\binom{n}{?}',
    back: 'Use Pascal symmetry C(n, k) = C(n, n - k), so C(12, 10) = C(12, 2) = 66.',
    backLatex: '\\binom{n}{k} = \\binom{n}{n - k}',
    memoryTip: 'Choosing 10 to include is identical to choosing 2 to leave out.',
  },
  {
    id: 'fc-pow2',
    pathway: 'linear-cs',
    tag: 'CS Math',
    front: 'Key mental bridge between binary powers of 2 and decimal powers of 10:',
    frontLatex: '2^{10} \\approx ?',
    back: '2^10 = 1024 approx 10^3, so 2^20 approx 1 million and 2^30 approx 1 billion.',
    backLatex: '2^{10} = 1024 \\approx 10^3',
    memoryTip: 'Also gives log_2(1,000,000) approx 20 binary search steps.',
  },
  {
    id: 'fc-bayes',
    pathway: 'stats-decision',
    tag: 'Probability',
    front: 'State Bayes Theorem and its mental natural-frequency shortcut:',
    frontLatex: 'P(A \\mid B) = ?',
    back: 'Multiply prior by likelihood and divide by total evidence; mentally count out of 1,000 cases.',
    backLatex: '\\frac{P(B \\mid A)P(A)}{P(B)}',
    memoryTip: 'True positives divided by (true positives + false positives).',
  },
  {
    id: 'fc-empirical',
    pathway: 'stats-decision',
    tag: 'Statistics',
    front: 'What percentages fall within 1, 2, and 3 standard deviations of a Normal mean?',
    back: '68%, 95%, and 99.7% (Empirical Rule).',
    backLatex: '\\pm 1\\sigma: 68\\%, \\; \\pm 2\\sigma: 95\\%, \\; \\pm 3\\sigma: 99.7\\%',
    memoryTip: 'Upper tail past +2 SD is half of 5% = 2.5%.',
  },
  {
    id: 'fc-se',
    pathway: 'stats-decision',
    tag: 'Statistics',
    front: 'How much larger must sample size n be to cut Standard Error in half?',
    frontLatex: '\\text{SE}(\\bar{x}) = \\frac{s}{\\sqrt{n}}',
    back: '4 times larger, because n sits inside a square root.',
    backLatex: '\\frac{s}{\\sqrt{4n}} = \\frac{1}{2}\\cdot\\frac{s}{\\sqrt{n}}',
    memoryTip: 'Precision improves with sqrt(n), not linearly with n.',
  },
  {
    id: 'fc-rule72',
    pathway: 'stats-decision',
    tag: 'Finance',
    front: 'Mental shortcut to estimate compound doubling time at annual rate r%:',
    frontLatex: 'T_{\\text{double}} \\approx ?',
    back: 'Divide 72 by the annual percentage rate r.',
    backLatex: 'T_{\\text{double}} \\approx \\frac{72}{r_{\\%}}',
    memoryTip: 'At 6%, money doubles every 12 years; at 9%, every 8 years.',
  },
  {
    id: 'fc-nash',
    pathway: 'stats-decision',
    tag: 'Game Theory',
    front: 'How do you spot Pure Nash Equilibria fast in a 2x2 payoff matrix?',
    back: 'Underline each player best reply to every opponent move; any cell with two underlines is a Nash Equilibrium.',
    backLatex: 'u_i(s_i^*, s_{-i}^*) \\ge u_i(s_i, s_{-i}^*)',
    memoryTip: 'Neither player can improve by unilaterally switching.',
  },
  {
    id: 'fc-harmonic-speed',
    pathway: 'stats-decision',
    tag: 'Applied Math',
    front: 'What is the average speed for a round trip at speeds v1 and v2?',
    frontLatex: 'v_{\\text{avg}} = ?',
    back: 'The harmonic mean 2*v1*v2 / (v1 + v2), always below the arithmetic average.',
    backLatex: '\\frac{2 v_1 v_2}{v_1 + v_2}',
    memoryTip: '60 mph out and 30 mph back averages 40 mph, not 45 mph.',
  },
];

export function createEmptyDeckProgress(): DeckProgress {
  return {};
}

export function loadDeckProgress(): DeckProgress {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(DECK_STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as DeckProgress;
  } catch {
    return {};
  }
}

export function saveDeckProgress(progress: DeckProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(DECK_STORAGE_KEY, JSON.stringify(progress));
  } catch {
    return;
  }
}

export function rateFlashcard(
  progress: DeckProgress,
  cardId: string,
  rating: FlashcardRating,
  now: number = Date.now(),
): DeckProgress {
  const prev = progress[cardId] ?? {
    cardId,
    repetitions: 0,
    intervalDays: 0,
    ease: 2.5,
    dueAt: now,
  };

  let repetitions = prev.repetitions;
  let ease = prev.ease;
  let intervalDays: number;

  if (rating === 'again') {
    repetitions = 0;
    intervalDays = 1;
    ease = Math.max(1.3, ease - 0.2);
  } else if (rating === 'hard') {
    repetitions = Math.max(1, repetitions + 1);
    intervalDays = repetitions === 1 ? 1 : Math.max(2, Math.round(prev.intervalDays * 1.2));
    ease = Math.max(1.3, ease - 0.15);
  } else if (rating === 'good') {
    repetitions += 1;
    if (repetitions === 1) intervalDays = 1;
    else if (repetitions === 2) intervalDays = 3;
    else intervalDays = Math.round(prev.intervalDays * ease);
  } else {
    repetitions += 1;
    ease = Math.min(3.2, ease + 0.15);
    if (repetitions === 1) intervalDays = 4;
    else intervalDays = Math.max(4, Math.round(prev.intervalDays * ease * 1.3));
  }

  return {
    ...progress,
    [cardId]: {
      cardId,
      repetitions,
      intervalDays,
      ease: Number(ease.toFixed(2)),
      dueAt: now + intervalDays * DAY_MS,
    },
  };
}

export function getDueFlashcards(
  cards: FlashcardItem[],
  progress: DeckProgress,
  now: number = Date.now(),
): FlashcardItem[] {
  return cards.filter((card) => {
    const state = progress[card.id];
    if (!state) return true;
    return state.dueAt <= now;
  });
}
