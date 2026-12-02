export type PathwayId =
  | 'foundations'
  | 'algebra'
  | 'geometry-trig'
  | 'calculus'
  | 'linear-cs'
  | 'stats-decision';

export interface PathwayInfo {
  id: PathwayId;
  label: string;
  tagline: string;
}

export interface BranchItem {
  id: number;
  slug: string;
  name: string;
  description: string;
  pathway: PathwayId;
  level: 'Foundation' | 'Core' | 'Advanced' | 'Applied';
  formula: string;
  mentalHook: string;
  imageUrl: string;
}

export const PATHWAYS: PathwayInfo[] = [
  {
    id: 'foundations',
    label: 'Foundations',
    tagline: 'Number sense, operations, fractions, and rapid arithmetic structure.',
  },
  {
    id: 'algebra',
    label: 'Algebra & Functions',
    tagline: 'Equations, polynomials, exponents, logarithms, and integrated sequences.',
  },
  {
    id: 'geometry-trig',
    label: 'Geometry & Trig',
    tagline: 'Spatial proofs, transformations, unit circle intuition, and periodic waves.',
  },
  {
    id: 'calculus',
    label: 'Calculus & Analysis',
    tagline: 'Limits, instantaneous rates of change, accumulation, series, and multivariable fields.',
  },
  {
    id: 'linear-cs',
    label: 'Linear & Discrete',
    tagline: 'Vectors, matrices, logic, algorithms, and computational mathematics.',
  },
  {
    id: 'stats-decision',
    label: 'Stats & Decision',
    tagline: 'Probability, statistical inference, game theory, modeling, and finance.',
  },
];

function slugifyBranch(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '');
}

function makeBranch(
  id: number,
  name: string,
  description: string,
  pathway: PathwayId,
  level: BranchItem['level'],
  formula: string,
  mentalHook: string,
): BranchItem {
  const slug = slugifyBranch(name);
  return {
    id,
    slug,
    name,
    description,
    pathway,
    level,
    formula,
    mentalHook,
    imageUrl: `./images/${slug}.webp`,
  };
}

export const BRANCHES: BranchItem[] = [
  makeBranch(
    1,
    'Fundamentals of Math',
    'Focuses on ordering, rounding, and operating on whole numbers, decimals, integers, and fractions, alongside introductions to algebra and geometry.',
    'foundations',
    'Foundation',
    'a(b + c) = ab + ac',
    'Add left-to-right by place value before carrying.',
  ),
  makeBranch(
    2,
    'Pre-Algebra',
    'Explores operations with integers and rational numbers, solving equations, linear inequalities, and foundational geometry and probability.',
    'foundations',
    'Foundation',
    '\\frac{a}{b} + \\frac{c}{d} = \\frac{ad + bc}{bd}',
    'Use doubling-and-halving to simplify mental products.',
  ),
  makeBranch(
    3,
    'Algebra I',
    'The symbolic gateway focusing on linear equations, systems of equations, non-linear dynamics (polynomials), and quadratics.',
    'algebra',
    'Core',
    'x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}',
    'Check roots instantly via Vieta: sum = -b/a, product = c/a.',
  ),
  makeBranch(
    4,
    'Geometry',
    'Focuses on visual logic, spatial reasoning, formal proofs, transformations, congruence, and right triangle trigonometry.',
    'geometry-trig',
    'Core',
    'a^2 + b^2 = c^2',
    'Memorize primitive triples: 3-4-5, 5-12-13, 8-15-17.',
  ),
  makeBranch(
    5,
    'Algebra II',
    'Covers complex systems, advanced modeling, polynomial arithmetic, complex numbers, logarithms, and matrices.',
    'algebra',
    'Core',
    '\\log_b(xy) = \\log_b x + \\log_b y',
    'Logs turn multiplication into addition; think exponent count.',
  ),
  makeBranch(
    6,
    'Mathematics I',
    'Deepens the understanding of linear relationships, contrasts them with exponential phenomena, and introduces properties of congruent figures.',
    'algebra',
    'Core',
    'y = mx + b \\quad \\text{vs} \\quad y = a \\cdot r^x',
    'Linear adds a constant step; exponential multiplies by one.',
  ),
  makeBranch(
    7,
    'Mathematics II',
    'Focuses on quadratic expressions, equations, and functions, alongside complex numbers and probability.',
    'algebra',
    'Core',
    '(a + b)(a - b) = a^2 - b^2',
    'Multiply symmetric pairs mentally: 47 x 53 = 50^2 - 3^2.',
  ),
  makeBranch(
    8,
    'Mathematics III',
    'Applies methods from probability and statistics, expanding into polynomial, rational, and radical functions, and extends trigonometry to general triangles.',
    'algebra',
    'Core',
    '\\frac{\\sin A}{a} = \\frac{\\sin B}{b} = \\frac{\\sin C}{c}',
    'Match opposite angle-side ratios to solve oblique triangles.',
  ),
  makeBranch(
    9,
    'Trigonometry',
    'Bridges algebra and geometry by exploring relationships between triangle sides and angles, circular functions, and periodic functions.',
    'geometry-trig',
    'Core',
    '\\sin^2\\theta + \\cos^2\\theta = 1',
    'Special sines climb as sqrt(0)/2, sqrt(1)/2, sqrt(2)/2, sqrt(3)/2, sqrt(4)/2.',
  ),
  makeBranch(
    10,
    'Pre-Calculus',
    'An analytical synthesis of algebra, geometry, and trigonometry, covering vectors, limits, sequences, and analytic geometry.',
    'geometry-trig',
    'Core',
    'e^{i\\theta} = \\cos\\theta + i\\sin\\theta',
    'Polar form turns complex multiplication into rotating and scaling.',
  ),
  makeBranch(
    11,
    'Enhanced Advanced Algebra & AP Precalculus',
    'A blended approach combining advanced algebraic concepts with advanced pre-calculus preparation.',
    'algebra',
    'Advanced',
    'f(g(x)) = (f \\circ g)(x)',
    'Read composite transformations from the inside function outward.',
  ),
  makeBranch(
    12,
    'AP Precalculus',
    'Standardized, advanced preparation focusing heavily on modeling and functions.',
    'geometry-trig',
    'Advanced',
    'r(\\theta) = a + b\\cos\\theta',
    'Spot function families fast from first vs second differences.',
  ),
  makeBranch(
    13,
    'Calculus',
    'The study of change and accumulation, covering limits, derivatives, and integrals.',
    'calculus',
    'Advanced',
    '\\frac{d}{dx}x^n = n x^{n-1}',
    'Tangent linear approximation: sqrt(a^2 + r) approx a + r/(2a).',
  ),
  makeBranch(
    14,
    'AP Calculus AB',
    'Advanced study of limits, derivatives, integrals, and the fundamental theorem of calculus.',
    'calculus',
    'Advanced',
    '\\int_a^b f\'(x)\\,dx = f(b) - f(a)',
    'Quotient rule: low d-high minus high d-low, over low squared.',
  ),
  makeBranch(
    15,
    'AP Calculus BC',
    'Further advanced calculus extending to parametric equations, polar coordinates, and infinite series.',
    'calculus',
    'Advanced',
    'e^x = \\sum_{n=0}^{\\infty} \\frac{x^n}{n!}',
    'Use LIATE to choose u in integration by parts without guessing.',
  ),
  makeBranch(
    16,
    'Multivariable Calculus',
    'An extension of calculus dealing with functions of multiple variables.',
    'calculus',
    'Advanced',
    '\\nabla f = \\left(\\frac{\\partial f}{\\partial x}, \\frac{\\partial f}{\\partial y}, \\frac{\\partial f}{\\partial z}\\right)',
    'The gradient always points uphill along steepest ascent.',
  ),
  makeBranch(
    17,
    'Statistics and Probability',
    'Deals with uncertainty, data variability, descriptive statistics, and inferential decision-making.',
    'stats-decision',
    'Core',
    'P(A \\mid B) = \\frac{P(B \\mid A)P(A)}{P(B)}',
    'Normal 68-95-99.7 rule estimates tail probabilities in seconds.',
  ),
  makeBranch(
    18,
    'Statistical Reasoning',
    'Focuses on practical applications of statistics and probability.',
    'stats-decision',
    'Applied',
    'z = \\frac{x - \\mu}{\\sigma}',
    'Always convert raw scores into standard-deviation units first.',
  ),
  makeBranch(
    19,
    'AP Statistics',
    'Advanced data collection, probability distributions, hypothesis testing, and regression analysis.',
    'stats-decision',
    'Advanced',
    '\\text{SE}(\\bar{x}) = \\frac{s}{\\sqrt{n}}',
    'Quadrupling sample size cuts standard error exactly in half.',
  ),
  makeBranch(
    20,
    'AMDM',
    'Uses mathematical and statistical methods to analyze and improve decisions in real-world scenarios.',
    'stats-decision',
    'Applied',
    'E[X] = \\sum x_i p_i',
    'Weigh every outcome by probability to compare risky choices.',
  ),
  makeBranch(
    21,
    'Linear Algebra with Computer Science Applications',
    'Focuses on matrices, vectors, and applications specific to computer science.',
    'linear-cs',
    'Advanced',
    'A\\vec{v} = \\lambda\\vec{v}',
    '2x2 inverse: swap main diagonal, negate off-diagonal, divide by ad - bc.',
  ),
  makeBranch(
    22,
    'Discrete Mathematics',
    'Covers logic, algorithms, and discrete structures.',
    'linear-cs',
    'Advanced',
    '\\binom{n}{k} = \\frac{n!}{k!(n-k)!}',
    'Symmetry shortcut: C(n, k) equals C(n, n - k).',
  ),
  makeBranch(
    23,
    'Computer Science / Computer Math',
    'Focuses on logic, algorithms, and computational structures.',
    'linear-cs',
    'Applied',
    '2^{10} = 1024 \\approx 10^3',
    'Estimate powers of 2 fast using 2^10 approx 10^3.',
  ),
  makeBranch(
    24,
    'Mathematical Modeling',
    'Applying mathematics to solve real-world problems in science, finance, and everyday situations.',
    'stats-decision',
    'Applied',
    '\\frac{dP}{dt} = rP\\left(1 - \\frac{P}{K}\\right)',
    'Check dimensional units first to catch formula mistakes early.',
  ),
  makeBranch(
    25,
    'Consumer Math',
    'Practical everyday math skills including budgeting, banking, taxes, and calculating costs for transportation and housing.',
    'foundations',
    'Applied',
    'x\\% \\text{ of } y = y\\% \\text{ of } x',
    'Flip percentages mentally: 16% of 25 equals 25% of 16 = 4.',
  ),
  makeBranch(
    26,
    'Financial Literacy',
    'Focuses on mathematics for personal finance, economics, and real-world decision-making.',
    'stats-decision',
    'Applied',
    'A = P\\left(1 + \\frac{r}{n}\\right)^{nt}',
    'Rule of 72: divide 72 by annual rate % to find doubling years.',
  ),
  makeBranch(
    27,
    'Math Applications',
    'Using math to solve real-world problems.',
    'stats-decision',
    'Applied',
    'd = r \\cdot t',
    'Anchor rough estimates with powers of 10 before exact work.',
  ),
  makeBranch(
    28,
    'Game Theory',
    'The mathematical study of strategic decision-making.',
    'stats-decision',
    'Advanced',
    'u_i(s_i^*, s_{-i}^*) \\ge u_i(s_i, s_{-i}^*)',
    'Eliminate strictly dominated strategies first to shrink any matrix.',
  ),
  makeBranch(
    29,
    'College Readiness Mathematics',
    'Preparation course bridging secondary mathematics with higher education expectations.',
    'foundations',
    'Foundation',
    'f(x) = a(x - h)^2 + k',
    'Complete the square mentally by halving the linear coefficient.',
  ),
];
