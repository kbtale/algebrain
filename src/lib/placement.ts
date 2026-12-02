export interface PlacementOption {
  id: string;
  label: string;
  formula?: string;
}

export interface PlacementQuestion {
  id: string;
  topic: string;
  prompt: string;
  formula?: string;
  options: PlacementOption[];
  correctOptionId: string;
  explanation: string;
  tierWeight: number;
}

export interface PlacementResult {
  score: number;
  total: number;
  recommendedBranchSlug: string;
  alternateBranchSlugs: string[];
  summary: string;
}

export const PLACEMENT_QUESTIONS: PlacementQuestion[] = [
  {
    id: 'q1',
    topic: 'Mental Number Sense',
    prompt: 'Compute mentally using the difference of squares shortcut:',
    formula: '47 \\times 53',
    options: [
      { id: 'a', label: '2481' },
      { id: 'b', label: '2491' },
      { id: 'c', label: '2509' },
      { id: 'd', label: '2499' },
    ],
    correctOptionId: 'b',
    explanation: 'Write 47 x 53 as (50 - 3)(50 + 3) = 50^2 - 3^2 = 2500 - 9 = 2491.',
    tierWeight: 1,
  },
  {
    id: 'q2',
    topic: 'Algebra I',
    prompt: 'Using Vieta formulas, what is the sum of the two roots of this quadratic?',
    formula: 'x^2 - 7x + 12 = 0',
    options: [
      { id: 'a', label: '-7' },
      { id: 'b', label: '7' },
      { id: 'c', label: '12' },
      { id: 'd', label: '5' },
    ],
    correctOptionId: 'b',
    explanation: 'For ax^2 + bx + c = 0, the sum of roots is -b/a = 7 (roots are 3 and 4).',
    tierWeight: 2,
  },
  {
    id: 'q3',
    topic: 'Trigonometry',
    prompt: 'What is the exact value on the unit circle?',
    formula: '\\sin\\left(\\frac{\\pi}{3}\\right)',
    options: [
      { id: 'a', label: '1/2', formula: '\\frac{1}{2}' },
      { id: 'b', label: 'sqrt(2)/2', formula: '\\frac{\\sqrt{2}}{2}' },
      { id: 'c', label: 'sqrt(3)/2', formula: '\\frac{\\sqrt{3}}{2}' },
      { id: 'd', label: '1', formula: '1' },
    ],
    correctOptionId: 'c',
    explanation: 'In the sqrt(0..4)/2 ladder for 0, 30, 45, 60, 90 degrees, 60 deg (pi/3) is sqrt(3)/2.',
    tierWeight: 3,
  },
  {
    id: 'q4',
    topic: 'Calculus',
    prompt: 'Differentiate with respect to x:',
    formula: '\\frac{d}{dx}\\left(x^3 + 4x\\right)',
    options: [
      { id: 'a', label: '3x^2 + 4', formula: '3x^2 + 4' },
      { id: 'b', label: '3x^2 + 4x', formula: '3x^2 + 4x' },
      { id: 'c', label: 'x^2 + 4', formula: 'x^2 + 4' },
      { id: 'd', label: '3x^3 + 4', formula: '3x^3 + 4' },
    ],
    correctOptionId: 'a',
    explanation: 'Apply the power rule term by term: d/dx(x^3) = 3x^2 and d/dx(4x) = 4.',
    tierWeight: 4,
  },
  {
    id: 'q5',
    topic: 'Linear Algebra',
    prompt: 'What is the determinant (area scaling factor) of this 2x2 matrix?',
    formula: '\\det\\begin{pmatrix} 3 & 1 \\\\ 2 & 4 \\end{pmatrix}',
    options: [
      { id: 'a', label: '14' },
      { id: 'b', label: '10' },
      { id: 'c', label: '5' },
      { id: 'd', label: '-10' },
    ],
    correctOptionId: 'b',
    explanation: 'For a 2x2 matrix [[a,b],[c,d]], det = ad - bc = (3)(4) - (1)(2) = 12 - 2 = 10.',
    tierWeight: 5,
  },
  {
    id: 'q6',
    topic: 'Probability & Statistics',
    prompt: 'A fair six-sided die pays $6 on a 6 and $0 otherwise. What is the expected value?',
    formula: 'E[X] = \\sum x_i p_i',
    options: [
      { id: 'a', label: '$0.50' },
      { id: 'b', label: '$1.00' },
      { id: 'c', label: '$3.00' },
      { id: 'd', label: '$6.00' },
    ],
    correctOptionId: 'b',
    explanation: 'E[X] = 6 * (1/6) + 0 * (5/6) = $1.00.',
    tierWeight: 5,
  },
];

export function evaluatePlacement(answers: Record<string, string>): PlacementResult {
  const correctIds = new Set(
    PLACEMENT_QUESTIONS.filter((q) => answers[q.id] === q.correctOptionId).map((q) => q.id),
  );
  const score = correctIds.size;
  const total = PLACEMENT_QUESTIONS.length;

  if (score === 0) {
    return {
      score,
      total,
      recommendedBranchSlug: 'fundamentals_of_math',
      alternateBranchSlugs: ['pre_algebra', 'consumer_math'],
      summary:
        'Start with Fundamentals of Math to lock in place value, fraction intuition, and fast mental arithmetic tricks.',
    };
  }

  if (score === 1) {
    return {
      score,
      total,
      recommendedBranchSlug: 'algebra_i',
      alternateBranchSlugs: ['pre_algebra', 'geometry'],
      summary:
        'Your arithmetic instincts are active. Jump into Algebra I to build rock-solid equation and quadratic fluency.',
    };
  }

  if (score === 2) {
    return {
      score,
      total,
      recommendedBranchSlug: 'algebra_ii',
      alternateBranchSlugs: ['geometry', 'trigonometry'],
      summary:
        'You handle quadratics and number sense cleanly. Algebra II or Trigonometry will bridge you into higher functions.',
    };
  }

  if (score === 3) {
    return {
      score,
      total,
      recommendedBranchSlug: 'pre_calculus',
      alternateBranchSlugs: ['trigonometry', 'statistics_and_probability'],
      summary:
        'Strong algebra and trig foundation. Pre-Calculus will sharpen limits, vectors, and analytical speed before Calculus.',
    };
  }

  if (score === 4) {
    return {
      score,
      total,
      recommendedBranchSlug: 'calculus',
      alternateBranchSlugs: ['ap_calculus_ab', 'statistics_and_probability'],
      summary:
        'You are ready for Calculus and rates of change, or Statistics and Probability for data-driven reasoning.',
    };
  }

  if (score === 5) {
    return {
      score,
      total,
      recommendedBranchSlug: 'linear_algebra_with_computer_science_applications',
      alternateBranchSlugs: ['ap_calculus_bc', 'discrete_mathematics'],
      summary:
        'Strong analytical command. Linear Algebra, AP Calculus BC, and Discrete Mathematics will expand your structural toolkit.',
    };
  }

  return {
    score,
    total,
    recommendedBranchSlug: 'multivariable_calculus',
    alternateBranchSlugs: [
      'linear_algebra_with_computer_science_applications',
      'game_theory',
    ],
    summary:
      'Full score across algebra, trig, calculus, matrices, and probability. Dive into Multivariable Calculus, Linear Algebra, or Game Theory.',
  };
}
