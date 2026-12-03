export interface ConceptCheck {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ChallengeExample {
  prompt: string;
  steps: string[];
  answer: string;
}

export interface SectionDeepContent {
  deepExplanation: string[];
  commonPitfalls: string[];
  conceptCheck: ConceptCheck;
  challengeExample: ChallengeExample;
}

export interface BaseLessonSection {
  id: string;
  title: string;
  summary: string;
  formula: string;
  intuition: string;
  mentalTrick: string;
  workedExamplePrompt: string;
  workedSteps: string[];
  workedAnswer: string;
}

export interface EnrichedLessonSection extends BaseLessonSection, SectionDeepContent {}

export interface EnrichedChapter {
  id: string;
  title: string;
  description: string;
  sections: EnrichedLessonSection[];
}

function fullSec(
  id: string,
  title: string,
  summary: string,
  formula: string,
  intuition: string,
  mentalTrick: string,
  workedExamplePrompt: string,
  workedSteps: string[],
  workedAnswer: string,
  deep: SectionDeepContent,
): EnrichedLessonSection {
  return {
    id,
    title,
    summary,
    formula,
    intuition,
    mentalTrick,
    workedExamplePrompt,
    workedSteps,
    workedAnswer,
    ...deep,
  };
}

export const EXTRA_CORE_CHAPTERS: Record<string, EnrichedChapter[]> = {
  fundamentals_of_math: [
    {
      id: 'fom-ch3',
      title: 'Order of Operations, Estimation & Number Sense',
      description: 'Structure multi-step arithmetic cleanly and verify results in seconds with bounds.',
      sections: [
        fullSec(
          'fom-3-1',
          'Grouping Hierarchy & Left-to-Right Tie Breaking',
          'Evaluate nested expressions unambiguously without falling for common precedence traps.',
          'a - b + c = (a - b) + c \\neq a - (b + c)',
          'Multiplication and division share equal rank, just as addition and subtraction do. Evaluating equal-rank pairs strictly left to right prevents sign flips.',
          'Think of subtraction as adding a negative and division as multiplying by a reciprocal so every term can be reordered safely.',
          'Evaluate 24 / 6 * 2 - 5 + 3.',
          [
            'Equal-rank division and multiplication run left to right: 24 / 6 = 4, then 4 * 2 = 8.',
            'Equal-rank subtraction and addition run left to right: 8 - 5 = 3, then 3 + 3 = 6.',
          ],
          '6',
          {
            deepExplanation: [
              'Many arithmetic mistakes happen because students treat acronyms like PEMDAS as six separate levels instead of four tiers: Grouping, Exponents, Multiplication/Division (left to right), and Addition/Subtraction (left to right).',
              'Once you rewrite a - b as a + (-b) and a / b as a * (1/b), every operation inside a tier becomes commutative and associative, which lets you rearrange terms mentally to build friendly sums and products.',
            ],
            commonPitfalls: [
              'Evaluating 24 / 6 * 2 as 24 / 12 = 2 by forcing multiplication ahead of division.',
              'Grouping 8 - 5 + 3 as 8 - (5 + 3) = 0 instead of applying the minus sign only to 5.',
            ],
            conceptCheck: {
              question: 'What is the exact value of 36 / 3 * 2?',
              options: ['6', '24', '18', '12'],
              correctIndex: 1,
              explanation: 'Division and multiplication share equal rank, so evaluate left to right: (36 / 3) * 2 = 12 * 2 = 24.',
            },
            challengeExample: {
              prompt: 'Evaluate 40 - 18 / 3 * 2 + (7 - 2)^2.',
              steps: [
                'Evaluate grouping and exponent first: (7 - 2)^2 = 5^2 = 25.',
                'Evaluate division then multiplication left to right: 18 / 3 = 6, then 6 * 2 = 12.',
                'Combine left to right: 40 - 12 + 25 = 28 + 25 = 53.',
              ],
              answer: '53',
            },
          },
        ),
        fullSec(
          'fom-3-2',
          'Fermi Bounds & Sanity-Check Estimation',
          'Bracket exact answers with fast upper and lower bounds before doing detailed work.',
          'a_{\\text{low}} b_{\\text{low}} < a \\cdot b < a_{\\text{high}} b_{\\text{high}}',
          'Leading digits carry almost all of the magnitude of a product or quotient. Bounding the answer catches dropped zeros and misplaced decimals instantly.',
          'Round one factor up and the other down by a similar percentage so rounding errors cancel each other out.',
          'Estimate 492 * 21 to within 5% mentally.',
          [
            'Round 492 up slightly to 500 (+1.6%) and 21 down slightly to 20 (-4.8%).',
            'Multiply 500 * 20 = 10,000; add back roughly 3% (~300) for ~10,300 (exact: 10,332).',
          ],
          '~10,300 (exact 10,332)',
          {
            deepExplanation: [
              'Strong mathematicians rarely accept a calculator output blindly. Running a 2-second magnitude check before calculating ensures you know both the leading digit and the order of magnitude.',
              'When multiplying two numbers, opposite rounding moves (one up, one down) cancel first-order error because (1 + e)(1 - e) = 1 - e^2 is much closer to 1 than either factor alone.',
            ],
            commonPitfalls: [
              'Rounding both factors in the same direction, which doubles the estimation drift.',
              'Ignoring powers of ten when dividing decimals such as 4.8 / 0.06 (which equals 80, not 8).',
            ],
            conceptCheck: {
              question: 'Which estimate is closest to 398 * 51?',
              options: ['2,000', '16,000', '20,300', '200,000'],
              correctIndex: 2,
              explanation: '400 * 50 = 20,000, and adjusting for the extra 1 * 400 minus 2 * 51 gives 20,298.',
            },
            challengeExample: {
              prompt: 'Compute 198 * 45 mentally using a bound-and-adjust strategy.',
              steps: [
                'Start from the clean upper bound 200 * 45 = 9,000.',
                'Subtract the overshoot 2 * 45 = 90.',
                '9,000 - 90 = 8,910.',
              ],
              answer: '8,910',
            },
          },
        ),
      ],
    },
    {
      id: 'fom-ch4',
      title: 'Powers of Ten, Roots & Mental Benchmarks',
      description: 'Scale scientific quantities smoothly and approximate square roots without a calculator.',
      sections: [
        fullSec(
          'fom-4-1',
          'Scientific Notation & Magnitude Arithmetic',
          'Separate significant digits from powers of ten to multiply huge or tiny values cleanly.',
          '(a \\times 10^m)(b \\times 10^n) = (ab) \\times 10^{m+n}',
          'Adding exponents tracks decimal shifts while the leading coefficients stay between 1 and 10, eliminating zero-counting mistakes.',
          'Group 10^3 (thousand), 10^6 (million), and 10^9 (billion) as engineering anchors.',
          'Compute (4.5 x 10^5) * (2 x 10^4).',
          ['Multiply leading parts: 4.5 * 2 = 9.', 'Add powers of ten: 10^(5 + 4) = 10^9.', 'Combine: 9 x 10^9.'],
          '9 x 10^9',
          {
            deepExplanation: [
              'Scientific notation decouples precision (the mantissa) from scale (the exponent). This is the exact same principle behind floating-point arithmetic inside modern CPUs.',
              'Whenever a mantissa product exceeds 10 (such as 6 * 5 = 30), normalize it by dividing the mantissa by 10 and adding 1 to the exponent (3.0 x 10^1).',
            ],
            commonPitfalls: [
              'Multiplying exponents instead of adding them during multiplication.',
              'Forgetting to shift the exponent when normalizing 30 x 10^6 into 3.0 x 10^7.',
            ],
            conceptCheck: {
              question: 'What is (6 x 10^4) * (5 x 10^3) in standard scientific notation?',
              options: ['3.0 x 10^7', '3.0 x 10^8', '30 x 10^12', '1.1 x 10^8'],
              correctIndex: 1,
              explanation: '6 * 5 = 30 and 10^4 * 10^3 = 10^7; normalizing 30 x 10^7 gives 3.0 x 10^8.',
            },
            challengeExample: {
              prompt: 'Divide (7.2 x 10^8) by (9 x 10^3).',
              steps: [
                'Divide mantissas: 7.2 / 9 = 0.8.',
                'Subtract exponents: 10^(8 - 3) = 10^5.',
                'Normalize 0.8 x 10^5 by shifting one place right: 8 x 10^4.',
              ],
              answer: '8 x 10^4',
            },
          },
        ),
        fullSec(
          'fom-4-2',
          'Linear Approximation of Square Roots',
          'Estimate non-perfect square roots to two decimals in your head.',
          '\\sqrt{a^2 + d} \\approx a + \\frac{d}{2a}',
          'Adding a small border of area d to an a-by-a square adds two strips of length a, so the side grows by roughly d / (2a).',
          'Pick the nearest square a^2, divide the leftover d by 2a, and add it to a.',
          'Approximate sqrt(52) mentally.',
          [
            'Nearest perfect square is 7^2 = 49, leaving remainder d = 3.',
            'Divide 3 by 2 * 7 = 14: 3/14 is about 0.214.',
            'Add to 7: sqrt(52) ~ 7.21 (exact: 7.211).',
          ],
          '~7.21',
          {
            deepExplanation: [
              'This mental formula is actually the first-order Taylor expansion of sqrt(x) around x = a^2. Because the square root curve is concave down, the tangent line always slightly overestimates the true root by about d^2 / (8a^3).',
              'Even one iteration of this rule gives three significant digits for any number near a known square from 1^2 through 25^2.',
            ],
            commonPitfalls: [
              'Dividing the remainder d by a instead of 2a, which doubles the fractional part.',
              'Choosing a distant base square instead of the closest one (for sqrt(62), use 8^2 - 2 rather than 7^2 + 13).',
            ],
            conceptCheck: {
              question: 'Using sqrt(a^2 + d) ~ a + d/(2a) around 8^2 = 64, what is the estimate for sqrt(68)?',
              options: ['8.50', '8.25', '8.125', '8.40'],
              correctIndex: 1,
              explanation: 'Here a = 8 and d = 4, so 8 + 4 / (2 * 8) = 8 + 4/16 = 8.25 (exact: 8.246).',
            },
            challengeExample: {
              prompt: 'Approximate sqrt(97) mentally using 10^2 = 100.',
              steps: [
                'Write 97 = 10^2 - 3, so a = 10 and d = -3.',
                'Compute 10 + (-3)/(2 * 10) = 10 - 0.15 = 9.85.',
                'Check: 9.85^2 = 97.0225, within 0.002 of exact sqrt(97) = 9.849.',
              ],
              answer: '9.85',
            },
          },
        ),
      ],
    },
  ],
  algebra_i: [
    {
      id: 'alg1-ch3',
      title: 'Systems of Linear Equations & Elimination Tricks',
      description: 'Find exact intersections of two lines by eliminating variables without messy fractions.',
      sections: [
        fullSec(
          'alg1-3-1',
          'Elimination by Sum-and-Difference Alignment',
          'Add or subtract scaled equations to cancel one variable in a single step.',
          '\\begin{cases} a_1 x + b_1 y = c_1 \\\\ a_2 x + b_2 y = c_2 \\end{cases}',
          'Adding equal quantities to both sides of a true equation produces another true equation passing through the exact same intersection point (x, y).',
          'When coefficients match in magnitude (like +3y and -3y), add immediately; when they share the same sign, subtract cleanly.',
          'Solve x + y = 14 and x - y = 4.',
          ['Add both equations: 2x = 18 -> x = 9.', 'Substitute into x + y = 14 -> y = 5.'],
          '(9, 5)',
          {
            deepExplanation: [
              'Geometrically, every linear combination of two lines rotates around their shared intersection point. Elimination chooses the exact combination that creates a vertical line (x = const) or horizontal line (y = const).',
              'Sum-and-difference systems (x + y = S and x - y = D) appear everywhere in algebra and competition math: the larger value is always (S + D)/2 and the smaller is (S - D)/2.',
            ],
            commonPitfalls: [
              'Forgetting to multiply the right-hand constant when scaling an entire equation.',
              'Distributing a subtraction sign to only the first term of the second equation.',
            ],
            conceptCheck: {
              question: 'If x + y = 20 and x - y = 6, what is x?',
              options: ['7', '13', '14', '26'],
              correctIndex: 1,
              explanation: 'Add both equations to get 2x = 26, so x = 13 (and y = 7).',
            },
            challengeExample: {
              prompt: 'Solve 2x + 3y = 19 and 4x - y = 3.',
              steps: [
                'Multiply the second equation by 3 to match y-coefficients: 12x - 3y = 9.',
                'Add to the first equation: 14x = 28 -> x = 2.',
                'Plug x = 2 into 4x - y = 3 -> 8 - y = 3 -> y = 5.',
              ],
              answer: '(2, 5)',
            },
          },
        ),
        fullSec(
          'alg1-3-2',
          'Parallel, Coincident & Unique Intersections',
          'Diagnose whether a linear system has 1, 0, or infinitely many solutions from its slopes.',
          '\\det = a_1 b_2 - a_2 b_1 \\neq 0 \\iff \\text{unique solution}',
          'Two lines in a plane either cross once (different slopes), stay parallel forever (same slope, different intercepts), or overlap completely (identical equations).',
          'Compare coefficient ratios a1/a2 vs b1/b2 before solving: if they differ, a unique solution is guaranteed.',
          'Classify 2x - 3y = 6 and 4x - 6y = 15.',
          [
            'Compare ratios: 2/4 = 1/2 and -3/(-6) = 1/2 (same slope).',
            'Compare constants: 6/15 = 2/5 != 1/2 (different intercepts).',
            'Lines are parallel -> 0 solutions.',
          ],
          'No solution (parallel)',
          {
            deepExplanation: [
              'Checking a1*b2 - a2*b1 = 0 connects Algebra I directly to the 2x2 determinant in Linear Algebra. When that determinant vanishes, the two rows are linearly dependent.',
              'If the constants scale by the same factor as the left-hand side, the equations describe the same line (infinitely many solutions); otherwise they contradict each other (inconsistent).',
            ],
            commonPitfalls: [
              'Assuming 0 = 0 means x = 0 instead of infinitely many solutions.',
              'Confusing parallel lines (inconsistent) with perpendicular lines (which intersect at a right angle).',
            ],
            conceptCheck: {
              question: 'How many solutions does the system 3x + 2y = 8 and 6x + 4y = 16 have?',
              options: ['0 solutions', 'Exactly 1 solution', 'Infinitely many solutions', '2 solutions'],
              correctIndex: 2,
              explanation: 'The second equation is exactly 2 times the first equation, so both represent the same line.',
            },
            challengeExample: {
              prompt: 'Find k so that kx + 6y = 12 and 2x + 3y = 5 have no solution.',
              steps: [
                'Set slope ratios equal: k/2 = 6/3 = 2 -> k = 4.',
                'Check constant ratio: 12/5 != 2, confirming parallel non-overlapping lines.',
              ],
              answer: 'k = 4',
            },
          },
        ),
      ],
    },
    {
      id: 'alg1-ch4',
      title: 'Exponent Laws, Polynomials & Factoring Patterns',
      description: 'Recognize algebraic structure instantly so polynomials factor in seconds.',
      sections: [
        fullSec(
          'alg1-4-1',
          'Exponent Laws & Negative/Zero Powers',
          'Extend repeated multiplication cleanly to zero, negative, and rational exponents.',
          'a^m \\cdot a^n = a^{m+n}, \\quad a^{-n} = \\frac{1}{a^n}, \\quad a^0 = 1 \\ (a \\neq 0)',
          'Each time you lower an exponent by 1, you divide by the base a. Dividing a^1 by a forces a^0 = 1, and dividing once more forces a^(-1) = 1/a.',
          'Multiply same bases -> add exponents; raise a power to a power -> multiply exponents.',
          'Simplify (2x^3)^2 * x^(-4).',
          ['Distribute the outer square: 2^2 * x^(3*2) = 4x^6.', 'Combine exponents: 4x^(6 - 4) = 4x^2.'],
          '4x^2',
          {
            deepExplanation: [
              'Exponent laws are not arbitrary rules; they are the unique extension of repeated multiplication that keeps a^(m+n) = a^m * a^n true across all integers and fractions.',
              'Notice that negative exponents never make a positive base negative; they simply invert the base across the fraction bar.',
            ],
            commonPitfalls: [
              'Writing (2x^3)^2 as 2x^6 by forgetting to square the coefficient 2.',
              'Treating 3^(-2) as -9 instead of 1/9.',
            ],
            conceptCheck: {
              question: 'What is the simplified value of (3x^2)^3 / x^4?',
              options: ['9x^2', '27x^2', '27x^10', '3x^2'],
              correctIndex: 1,
              explanation: '(3x^2)^3 = 27x^6, and dividing by x^4 subtracts exponents to yield 27x^2.',
            },
            challengeExample: {
              prompt: 'Evaluate (27)^(2/3) mentally without a calculator.',
              steps: [
                'Take the cube root first to keep numbers small: 27^(1/3) = 3.',
                'Square the result: 3^2 = 9.',
              ],
              answer: '9',
            },
          },
        ),
        fullSec(
          'alg1-4-2',
          'Special Factoring Patterns & Grouping',
          'Spot difference of squares and perfect square trinomials on sight.',
          'a^2 - b^2 = (a - b)(a + b), \\quad a^2 \\pm 2ab + b^2 = (a \\pm b)^2',
          'Expanding (a - b)(a + b) cancels the cross terms +ab and -ab identically, leaving pure squared terms.',
          'Always factor out the greatest common factor (GCF) first; hidden difference-of-squares patterns appear immediately.',
          'Factor 3x^2 - 75 completely.',
          ['Pull out GCF 3: 3(x^2 - 25).', 'Apply difference of squares: 3(x - 5)(x + 5).'],
          '3(x - 5)(x + 5)',
          {
            deepExplanation: [
              'Factoring reverses the distributive law and reveals the zeros of a polynomial immediately via the Zero Product Property: if A * B = 0, then A = 0 or B = 0.',
              'Before applying any quadratic formula or trial-and-error, scan in order: (1) GCF, (2) difference of squares, (3) perfect square trinomial, (4) sum/product pairs.',
            ],
            commonPitfalls: [
              'Attempting to factor a^2 + b^2 as (a + b)^2 over the real numbers (missing the +2ab middle term).',
              'Stopping after one step on x^4 - 16 = (x^2 - 4)(x^2 + 4) instead of factoring x^2 - 4 further into (x - 2)(x + 2).',
            ],
            conceptCheck: {
              question: 'Which expression is the complete factorization of 2x^2 - 18?',
              options: ['2(x - 9)(x + 9)', '2(x - 3)^2', '2(x - 3)(x + 3)', '(2x - 6)(x + 3)'],
              correctIndex: 2,
              explanation: 'Factor out 2 first to get 2(x^2 - 9), then factor the difference of squares into 2(x - 3)(x + 3).',
            },
            challengeExample: {
              prompt: 'Factor x^4 - 81 completely over the real numbers.',
              steps: [
                'Recognize (x^2)^2 - 9^2 = (x^2 - 9)(x^2 + 9).',
                'Factor x^2 - 9 = (x - 3)(x + 3); x^2 + 9 is irreducible over reals.',
                'Final factorization: (x - 3)(x + 3)(x^2 + 9).',
              ],
              answer: '(x - 3)(x + 3)(x^2 + 9)',
            },
          },
        ),
      ],
    },
  ],
  geometry: [
    {
      id: 'geom-ch3',
      title: 'Circles, Arcs, Sectors & Inscribed Angles',
      description: 'Connect central angles, inscribed angles, chord geometry, and sector areas.',
      sections: [
        fullSec(
          'geom-3-1',
          'Inscribed Angle Theorem & Thales Right Triangles',
          'Relate angles on a circle boundary directly to the central arc they subtend.',
          '\\theta_{\\text{inscribed}} = \\frac{1}{2} \\theta_{\\text{central}}',
          'Pulling the vertex of a central angle back onto the rim halves the opening angle by isosceles-triangle exterior angle balance.',
          'Any triangle inscribed across a diameter is automatically a 90-degree right triangle (half of 180 degrees).',
          'An inscribed angle intercepts an arc of 110 degrees. Find the inscribed angle.',
          [
            'Identify the intercepted central arc measure as 110 degrees.',
            'Apply the Inscribed Angle Theorem by halving: 110 / 2 = 55 degrees.',
          ],
          '55 degrees',
          {
            deepExplanation: [
              'The Inscribed Angle Theorem explains why all angles on the same side of a chord are congruent, no matter where the vertex slides along the major arc.',
              'Thales Theorem is its most useful special case: because a diameter spans a 180-degree semicircle, every point on the circle sees the diameter at a 90-degree angle.',
            ],
            commonPitfalls: [
              'Doubling the arc measure instead of halving it when moving from central to inscribed angle.',
              'Applying the half-arc rule to an angle whose vertex lies inside the circle rather than on the circumference.',
            ],
            conceptCheck: {
              question: 'If an inscribed angle measures 38 degrees, what is the measure of its intercepted arc?',
              options: ['19 degrees', '38 degrees', '76 degrees', '142 degrees'],
              correctIndex: 2,
              explanation: 'The intercepted arc equals twice the inscribed angle: 2 * 38 = 76 degrees.',
            },
            challengeExample: {
              prompt: 'A right triangle is inscribed in a circle of radius 6.5 cm with one leg equal to 5 cm. Find the other leg.',
              steps: [
                'By Thales Theorem, the hypotenuse is the diameter: 2 * 6.5 = 13 cm.',
                'Apply the 5-12-13 Pythagorean triple: other leg = sqrt(13^2 - 5^2) = 12 cm.',
              ],
              answer: '12 cm',
            },
          },
        ),
        fullSec(
          'geom-3-2',
          'Arc Length & Sector Area Proportions',
          'Compute curved lengths and pie-slice areas as simple fractions of a full circle.',
          's = r\\theta, \\quad A_{\\text{sector}} = \\frac{1}{2} r^2 \\theta \\quad (\\theta \\text{ in radians})',
          'A sector covering fraction f of a full turn takes fraction f of the circumference 2*pi*r and fraction f of the area pi*r^2.',
          'In degrees, replace theta/(2pi) with deg/360; notice 60 degrees is 1/6 of a circle and 90 degrees is 1/4.',
          'Find the area of a 60-degree sector with radius 6.',
          ['Full circle area = pi * 6^2 = 36*pi.', '60/360 = 1/6 of the circle -> 36*pi / 6 = 6*pi.'],
          '6*pi',
          {
            deepExplanation: [
              'Measuring angles in radians makes arc length s = r*theta literally the definition of a radian: one radian is the angle that cuts off an arc equal in length to the radius.',
              'Notice that sector area A = (1/2) * r * (r*theta) = (1/2) * r * s mirrors triangle area (1/2) * base * height, because slicing a sector into thin wedges creates triangles of height r whose bases sum to s.',
            ],
            commonPitfalls: [
              'Plugging degrees directly into s = r*theta without converting degrees to radians.',
              'Confusing circumference (2*pi*r) with area (pi*r^2) when computing arc length.',
            ],
            conceptCheck: {
              question: 'What is the arc length of a 90-degree arc on a circle of radius 8?',
              options: ['4*pi', '8*pi', '16*pi', '2*pi'],
              correctIndex: 0,
              explanation: '90 degrees is 1/4 of full circumference 2*pi*8 = 16*pi, giving 4*pi.',
            },
            challengeExample: {
              prompt: 'A sector has radius 10 and arc length 6. Find its exact area without converting to degrees.',
              steps: [
                'Use A = (1/2) * r * s directly.',
                'Compute (1/2) * 10 * 6 = 30 square units.',
              ],
              answer: '30',
            },
          },
        ),
      ],
    },
    {
      id: 'geom-ch4',
      title: '3D Solids, Volume Scaling & Coordinate Geometry',
      description: 'Master surface area, volume ratios, and distance/midpoint formulas in Cartesian space.',
      sections: [
        fullSec(
          'geom-4-1',
          'Square-Cube Scaling Law for Similar Solids',
          'Predict how surface area and volume change when every linear dimension scales by k.',
          'L\' = kL, \\quad A\' = k^2 A, \\quad V\' = k^3 V',
          'Area multiplies two orthogonal lengths (k * k = k^2) and volume multiplies three orthogonal lengths (k * k * k = k^3).',
          'Double every edge -> area jumps 4x and volume jumps 8x. Triple every edge -> area 9x, volume 27x.',
          'A solid of volume 12 cm^3 is scaled by factor 3 in every dimension. Find the new volume.',
          ['Volume scales by k^3 = 3^3 = 27.', 'New volume = 12 * 27 = 324 cm^3.'],
          '324 cm^3',
          {
            deepExplanation: [
              'The square-cube law explains geometry far beyond textbooks: why tiny insects can carry multiples of their body weight, why large mammals need thicker leg bones, and why small ice cubes melt faster than a single large block of the same mass.',
              'Whenever two shapes are similar, you never need the individual dimensions to compute area or volume ratios; only the linear scale factor k matters.',
            ],
            commonPitfalls: [
              'Multiplying volume by k instead of k^3 when scaling a 3D figure.',
              'Applying k^3 when only one dimension (such as cylinder height) changes instead of all three.',
            ],
            conceptCheck: {
              question: 'If two spheres have radii in the ratio 2:5, what is the ratio of their volumes?',
              options: ['2:5', '4:25', '8:125', '6:15'],
              correctIndex: 2,
              explanation: 'Volume ratios equal the cube of linear ratios: 2^3 : 5^3 = 8 : 125.',
            },
            challengeExample: {
              prompt: 'Two similar cones have surface areas 36 pi and 81 pi. If the smaller cone has volume 40, find the larger cone volume.',
              steps: [
                'Find the area ratio: 81 / 36 = 9 / 4, so linear scale factor k = sqrt(9/4) = 3/2.',
                'Cube k for the volume factor: (3/2)^3 = 27/8.',
                'Multiply 40 * (27/8) = 5 * 27 = 135.',
              ],
              answer: '135',
            },
          },
        ),
        fullSec(
          'geom-4-2',
          'Coordinate Distance, Midpoint & Circle Equations',
          'Translate Euclidean geometry into fast algebraic coordinates.',
          '(x - h)^2 + (y - k)^2 = r^2',
          'The circle equation is simply the Pythagorean theorem insisting that every point (x, y) stays at fixed distance r from center (h, k).',
          'Flip the signs inside (x - h) and (y - k) to read the center, and take the square root of the right-hand side for radius r.',
          'Find the center and radius of (x + 2)^2 + (y - 5)^2 = 49.',
          ['Read center by flipping signs: (-2, 5).', 'Take sqrt(49) = 7 for the radius.'],
          'Center (-2, 5), radius 7',
          {
            deepExplanation: [
              'Analytic geometry unites algebra and Euclidean geometry: distance is the hypotenuse of (dx, dy), midpoint is the coordinate average ((x1+x2)/2, (y1+y2)/2), and perpendicularity means slopes multiply to -1.',
              'When a circle appears in expanded form x^2 + y^2 + Dx + Ey + F = 0, completing the square in x and y immediately restores center-radius form.',
            ],
            commonPitfalls: [
              'Reading the center of (x + 2)^2 + (y - 5)^2 = 49 as (2, -5) without flipping signs.',
              'Reporting 49 as the radius instead of sqrt(49) = 7.',
            ],
            conceptCheck: {
              question: 'What is the distance between points (-1, 2) and (5, 10)?',
              options: ['8', '10', '14', 'sqrt(28)'],
              correctIndex: 1,
              explanation: 'dx = 6 and dy = 8, forming a scaled 3-4-5 right triangle with hypotenuse 10.',
            },
            challengeExample: {
              prompt: 'Find the center and radius of x^2 - 4x + y^2 + 6y = 12.',
              steps: [
                'Complete the square for x: (x - 2)^2 adds 4.',
                'Complete the square for y: (y + 3)^2 adds 9.',
                'Add 4 + 9 = 13 to the right side: (x - 2)^2 + (y + 3)^2 = 25 -> center (2, -3), radius 5.',
              ],
              answer: 'Center (2, -3), radius 5',
            },
          },
        ),
      ],
    },
  ],
  trigonometry: [
    {
      id: 'trig-ch3',
      title: 'Angle-Addition, Double-Angle & Half-Angle Identities',
      description: 'Derive exact trig values and collapse calculus integrals using rotation identities.',
      sections: [
        fullSec(
          'trig-3-1',
          'Angle-Sum & Double-Angle Formulas',
          'Compose two rotations in the plane and derive sin(2x) and cos(2x) in one line.',
          '\\sin(2\\theta) = 2\\sin\\theta\\cos\\theta, \\quad \\cos(2\\theta) = \\cos^2\\theta - \\sin^2\\theta',
          'Rotating a unit vector by alpha and then by beta multiplies their rotation matrices, yielding cos(a+b) = cos a cos b - sin a sin b and sin(a+b) = sin a cos b + cos a sin b.',
          'Mnemonic: Sine mixes (sin cos, same sign); Cosine clumps (cos cos, flip sign). Set a = b for double angles.',
          'Compute exact sin(75 degrees) using 45 + 30.',
          [
            'sin(45 + 30) = sin(45)cos(30) + cos(45)sin(30).',
            '= (sqrt(2)/2)(sqrt(3)/2) + (sqrt(2)/2)(1/2) = (sqrt(6) + sqrt(2))/4.',
          ],
          '(sqrt(6) + sqrt(2))/4',
          {
            deepExplanation: [
              'Nearly every advanced trigonometric identity flows from a single geometric fact: rotating by alpha + beta is the composition of two rotations. Even Euler formula e^(i(a+b)) = e^(ia)e^(ib) encodes both sum identities simultaneously.',
              'Setting alpha = beta gives cos(2x) = cos^2(x) - sin^2(x), which rewrites via sin^2 + cos^2 = 1 into 2cos^2(x) - 1 and 1 - 2sin^2(x).',
            ],
            commonPitfalls: [
              'Assuming sin(a + b) = sin(a) + sin(b), which fails immediately at a = b = 45 degrees.',
              'Forgetting that cos(a + b) carries a minus sign between cos a cos b and sin a sin b.',
            ],
            conceptCheck: {
              question: 'If sin(x) = 3/5 and x is in Quadrant I, what is sin(2x)?',
              options: ['6/5', '24/25', '7/25', '12/25'],
              correctIndex: 1,
              explanation: 'In Quadrant I, cos(x) = 4/5, so sin(2x) = 2(3/5)(4/5) = 24/25.',
            },
            challengeExample: {
              prompt: 'Use power-reduction to rewrite sin^2(x) in terms of cos(2x).',
              steps: [
                'Start from cos(2x) = 1 - 2sin^2(x).',
                'Solve for sin^2(x): 2sin^2(x) = 1 - cos(2x) -> sin^2(x) = (1 - cos(2x))/2.',
              ],
              answer: '(1 - cos(2x))/2',
            },
          },
        ),
        fullSec(
          'trig-3-2',
          'Pythagorean Identities & Trig Simplification',
          'Convert tangent and secant expressions cleanly using unit-circle geometry.',
          '1 + \\tan^2\\theta = \\sec^2\\theta, \\quad 1 + \\cot^2\\theta = \\csc^2\\theta',
          'Dividing sin^2 + cos^2 = 1 by cos^2 produces 1 + tan^2 = sec^2 automatically, so you only ever need to memorize one identity.',
          'When stuck proving a trig identity, convert everything to sin and cos and seek a common denominator.',
          'Simplify (sec^2 x - 1) / sin^2 x.',
          ['Replace sec^2 x - 1 with tan^2 x = sin^2 x / cos^2 x.', 'Divide by sin^2 x to get 1 / cos^2 x = sec^2 x.'],
          'sec^2 x',
          {
            deepExplanation: [
              'All three Pythagorean identities describe the same unit-circle triangle scaled by 1, 1/cos(theta), or 1/sin(theta).',
              'These substitutions are indispensable in Calculus II for trigonometric substitution integrals involving sqrt(a^2 - x^2), sqrt(a^2 + x^2), and sqrt(x^2 - a^2).',
            ],
            commonPitfalls: [
              'Writing tan^2(x) - sec^2(x) = 1 instead of -1.',
              'Dividing both sides of a trig equation by sin(x) and losing solutions where sin(x) = 0.',
            ],
            conceptCheck: {
              question: 'Which expression is identically equal to sec^2(x) - tan^2(x)?',
              options: ['0', '1', '-1', 'cos^2(x)'],
              correctIndex: 1,
              explanation: 'From 1 + tan^2(x) = sec^2(x), subtracting tan^2(x) from both sides leaves 1.',
            },
            challengeExample: {
              prompt: 'Find sec(x) if tan(x) = 5/12 and x is in Quadrant III.',
              steps: [
                'Compute sec^2(x) = 1 + (5/12)^2 = 1 + 25/144 = 169/144.',
                'Take the square root: |sec(x)| = 13/12.',
                'Cosine is negative in Quadrant III, so sec(x) = -13/12.',
              ],
              answer: '-13/12',
            },
          },
        ),
      ],
    },
    {
      id: 'trig-ch4',
      title: 'Inverse Trig, Law of Sines & Law of Cosines',
      description: 'Solve oblique (non-right) triangles and invert trig ratios on principal domains.',
      sections: [
        fullSec(
          'trig-4-1',
          'Law of Cosines as Generalized Pythagoras',
          'Find any missing side or angle in an oblique triangle.',
          'c^2 = a^2 + b^2 - 2ab\\cos C',
          'When C = 90 degrees, cos C = 0 and the formula reduces to Pythagoras; acute angles shrink c^2 while obtuse angles expand it.',
          'Use Law of Cosines for SAS (two sides and included angle) or SSS (all three sides).',
          'Find side c when a = 5, b = 8, and C = 60 degrees.',
          ['cos(60) = 1/2.', 'c^2 = 25 + 64 - 2(5)(8)(1/2) = 89 - 40 = 49 -> c = 7.'],
          'c = 7',
          {
            deepExplanation: [
              'The Law of Cosines is the exact geometric version of the vector dot-product identity ||u - v||^2 = ||u||^2 + ||v||^2 - 2(u . v).',
              'Unlike the Law of Sines, solving for cos C via (a^2 + b^2 - c^2)/(2ab) uniquely distinguishes acute from obtuse angles because cosine is one-to-one on [0, 180 degrees].',
            ],
            commonPitfalls: [
              'Forgetting the minus sign in -2ab cos(C), especially when cos(C) itself is negative for an obtuse angle.',
              'Applying Law of Cosines with an angle that is not opposite side c.',
            ],
            conceptCheck: {
              question: 'If a^2 + b^2 < c^2 in a triangle, what must be true about angle C?',
              options: ['C is acute', 'C is a right angle', 'C is obtuse', 'The triangle is impossible'],
              correctIndex: 2,
              explanation: 'For c^2 to exceed a^2 + b^2, -2ab cos(C) must be positive, which requires cos(C) < 0 (obtuse angle).',
            },
            challengeExample: {
              prompt: 'Find angle C in a triangle with sides a = 3, b = 5, c = 7.',
              steps: [
                'Rearrange: cos(C) = (3^2 + 5^2 - 7^2) / (2 * 3 * 5) = (9 + 25 - 49) / 30 = -15/30 = -1/2.',
                'Since cos(C) = -1/2 on (0, 180), C = 120 degrees.',
              ],
              answer: '120 degrees',
            },
          },
        ),
        fullSec(
          'trig-4-2',
          'Law of Sines & Principal Inverse Domains',
          'Match opposite side-angle pairs and respect restricted ranges of arcsin, arccos, and arctan.',
          '\\frac{a}{\\sin A} = \\frac{b}{\\sin B} = \\frac{c}{\\sin C} = 2R',
          'Every side length in a triangle is a chord of its circumcircle of radius R, equal to 2R sin(opposite angle).',
          'Principal ranges: arcsin and arctan live on the right half [-pi/2, pi/2]; arccos lives on the top half [0, pi].',
          'In triangle ABC, A = 30 degrees, B = 45 degrees, and a = 10. Find b.',
          ['b / sin(45) = 10 / sin(30) = 10 / 0.5 = 20.', 'b = 20 * (sqrt(2)/2) = 10*sqrt(2).'],
          '10*sqrt(2)',
          {
            deepExplanation: [
              'Because periodic trig functions repeat infinitely, their inverses must restrict the output to a single monotonic interval so every valid input maps to exactly one angle.',
              'When using Law of Sines in the SSA case, always check whether 180 - B also fits inside the triangle because sin(B) = sin(180 - B).',
            ],
            commonPitfalls: [
              'Returning 3pi/2 instead of -pi/2 for arcsin(-1).',
              'Missing the second obtuse-triangle solution in the ambiguous SSA configuration.',
            ],
            conceptCheck: {
              question: 'What is the exact value of arccos(-1/2)?',
              options: ['-pi/3', '2pi/3', '4pi/3', '5pi/6'],
              correctIndex: 1,
              explanation: 'arccos outputs angles in [0, pi], and cos(2pi/3) = -1/2.',
            },
            challengeExample: {
              prompt: 'Evaluate sin(arccos(5/13)) without a calculator.',
              steps: [
                'Let theta = arccos(5/13) in Quadrant I, so adjacent = 5 and hypotenuse = 13.',
                'By the 5-12-13 triangle, opposite = 12, giving sin(theta) = 12/13.',
              ],
              answer: '12/13',
            },
          },
        ),
      ],
    },
  ],
  calculus: [
    {
      id: 'calc-ch3',
      title: 'Optimization, Related Rates & Mean Value Intuition',
      description: 'Use derivatives to find optimal designs and connect linked rates of change.',
      sections: [
        fullSec(
          'calc-3-1',
          'Critical Points & Applied Optimization',
          'Maximize profit, volume, or efficiency by locating where marginal change hits zero.',
          'f\'(c) = 0 \\text{ or undefined}, \\quad f\'\'(c) < 0 \\implies \\text{local max}',
          'At a smooth peak or valley, the tangent line flattens horizontally before reversing direction. Always compare critical points against domain endpoints.',
          'Write the target function, eliminate extra variables using the constraint, differentiate, and check endpoints.',
          'Maximize the area of a rectangle with fixed perimeter 40.',
          [
            'Constraint: 2x + 2y = 40 -> y = 20 - x.',
            'Area A(x) = x(20 - x) = 20x - x^2; A\'(x) = 20 - 2x = 0 -> x = 10.',
            'Since A\'\'(x) = -2 < 0, a 10 x 10 square gives maximum area 100.',
          ],
          '100 (10 x 10 square)',
          {
            deepExplanation: [
              'Fermat theorem states that every interior extremum of a differentiable function has zero derivative, yet zero derivative alone does not guarantee an extremum (consider x^3 at x = 0).',
              'The Second Derivative Test inspects curvature: concave down (f\'\' < 0) holds a peak, concave up (f\'\' > 0) holds a trough, and f\'\' = 0 sends you back to the First Derivative sign chart.',
            ],
            commonPitfalls: [
              'Forgetting to check closed-interval endpoints when finding an absolute maximum or minimum.',
              'Optimizing the constraint equation instead of the objective quantity.',
            ],
            conceptCheck: {
              question: 'If f\'(2) = 0 and f\'\'(2) = 5, what happens at x = 2?',
              options: ['Local maximum', 'Local minimum', 'Inflection point', 'Vertical asymptote'],
              correctIndex: 1,
              explanation: 'Positive second derivative means concave up (like a cup), so a flat tangent at x = 2 is a local minimum.',
            },
            challengeExample: {
              prompt: 'Find the positive number x that minimizes x + 9/x.',
              steps: [
                'Differentiate f(x) = x + 9x^(-1): f\'(x) = 1 - 9/x^2.',
                'Set f\'(x) = 0 -> x^2 = 9 -> x = 3 (for x > 0).',
                'Check f\'\'(3) = 18/27 > 0 (minimum), with minimum value 3 + 3 = 6.',
              ],
              answer: 'x = 3 (min value 6)',
            },
          },
        ),
        fullSec(
          'calc-3-2',
          'Related Rates & Chain Rule in Motion',
          'Link rates of change of geometry variables evolving simultaneously over time t.',
          '\\frac{dA}{dt} = \\frac{dA}{dr} \\cdot \\frac{dr}{dt}',
          'Every time-varying quantity is implicitly a function of t. Differentiating a geometric relation with respect to t preserves its exact instantaneous coupling.',
          'Never substitute changing numbers before differentiating! Differentiate first, then plug in the snapshot values.',
          'A circle radius grows at dr/dt = 3 cm/s. Find dA/dt when r = 5 cm.',
          ['Differentiate A = pi*r^2 with respect to t: dA/dt = 2*pi*r*(dr/dt).', 'Plug in r = 5, dr/dt = 3: 30*pi cm^2/s.'],
          '30*pi cm^2/s',
          {
            deepExplanation: [
              'Notice that dA/dt = (2*pi*r) * dr/dt has a crisp physical meaning: the rate at which area grows equals the current circumference times the outward speed of the boundary.',
              'The exact same pattern holds in 3D: for a sphere V = (4/3)*pi*r^3, dV/dt = (4*pi*r^2) * dr/dt = surface area times radial speed.',
            ],
            commonPitfalls: [
              'Plugging in r = 5 before taking the derivative, which falsely makes dA/dt = 0.',
              'Dropping the negative sign when a distance or volume is shrinking over time.',
            ],
            conceptCheck: {
              question: 'A cube edge grows at 2 cm/s. How fast is its volume V = s^3 growing when s = 4 cm?',
              options: ['24 cm^3/s', '48 cm^3/s', '96 cm^3/s', '128 cm^3/s'],
              correctIndex: 2,
              explanation: 'dV/dt = 3s^2 (ds/dt) = 3(16)(2) = 96 cm^3/s.',
            },
            challengeExample: {
              prompt: 'A 10 ft ladder slides down a wall. When the base is 6 ft from the wall and moving away at 2 ft/s, how fast is the top sliding down?',
              steps: [
                'Relate x^2 + y^2 = 100 -> 2x(dx/dt) + 2y(dy/dt) = 0 -> dy/dt = -(x/y)(dx/dt).',
                'At x = 6, y = sqrt(100 - 36) = 8.',
                'Compute dy/dt = -(6/8)(2) = -1.5 ft/s (sliding down at 1.5 ft/s).',
              ],
              answer: '-1.5 ft/s',
            },
          },
        ),
      ],
    },
    {
      id: 'calc-ch4',
      title: 'Integration by Substitution, Areas & Accumulation',
      description: 'Undo the Chain Rule cleanly and interpret definite integrals as net accumulated change.',
      sections: [
        fullSec(
          'calc-4-1',
          'u-Substitution (Reversing the Chain Rule)',
          'Collapse composite integrands by matching an inner function with its derivative.',
          '\\int f(g(x)) g\'(x)\\,dx = \\int f(u)\\,du',
          'When you differentiate F(g(x)), the Chain Rule multiplies by g\'(x). u-substitution spots that derivative factor and folds it back into du.',
          'For definite integrals, convert the limits x = a, b into u = g(a), g(b) so you never need to back-substitute.',
          'Evaluate integral of 2x * cos(x^2) dx.',
          ['Set u = x^2 so du = 2x dx.', 'Integrate cos(u) du = sin(u) + C = sin(x^2) + C.'],
          'sin(x^2) + C',
          {
            deepExplanation: [
              'u-substitution works whenever the integrand contains both a composite piece and a constant multiple of the inner derivative. You can adjust constant factors freely, but you can never pull a variable x outside the integral sign.',
              'Changing bounds on a definite integral also reveals symmetry shortcuts immediately, such as any odd function integrated over [-a, a] equaling zero.',
            ],
            commonPitfalls: [
              'Keeping the original x-limits after switching the integrand to u.',
              'Forgetting the constant adjustment factor when du = k dx (missing the 1/k).',
            ],
            conceptCheck: {
              question: 'What is the integral from 0 to 1 of 3x^2 * e^(x^3) dx?',
              options: ['e', 'e - 1', '3(e - 1)', 'e^3 - 1'],
              correctIndex: 1,
              explanation: 'Let u = x^3, du = 3x^2 dx; bounds map 0 -> 0 and 1 -> 1, giving [e^u]_0^1 = e - 1.',
            },
            challengeExample: {
              prompt: 'Evaluate integral from 0 to 2 of x / sqrt(x^2 + 5) dx.',
              steps: [
                'Set u = x^2 + 5, so du = 2x dx -> x dx = (1/2) du.',
                'Convert bounds: x = 0 -> u = 5; x = 2 -> u = 9.',
                'Integrate (1/2) * u^(-1/2) du = [sqrt(u)]_5^9 = 3 - sqrt(5).',
              ],
              answer: '3 - sqrt(5)',
            },
          },
        ),
        fullSec(
          'calc-4-2',
          'Net Change Theorem & Area Between Curves',
          'Separate signed displacement from total geometric area between intersecting graphs.',
          '\\text{Area} = \\int_a^b \\big(f_{\\text{top}}(x) - f_{\\text{bottom}}(x)\\big)\\,dx',
          'Integrating a rate of change gives net displacement, whereas integrating upper minus lower curve always sums positive vertical slice heights.',
          'Find intersection points first to verify which curve stays on top across each subinterval.',
          'Find the area enclosed by y = x and y = x^2 on [0, 1].',
          [
            'On [0, 1], x >= x^2, so top is x and bottom is x^2.',
            'Integrate (x - x^2) from 0 to 1: [x^2/2 - x^3/3]_0^1 = 1/2 - 1/3 = 1/6.',
          ],
          '1/6',
          {
            deepExplanation: [
              'The Fundamental Theorem of Calculus states that integral_a^b F\'(t) dt = F(b) - F(a). For velocity v(t), integrating v(t) gives net displacement, while integrating |v(t)| gives total distance traveled.',
              'For region areas bounded by curves that cross inside [a, b], splitting the integral at the crossing point ensures negative pieces never cancel positive area.',
            ],
            commonPitfalls: [
              'Subtracting bottom minus top and obtaining a negative area.',
              'Confusing net displacement with total distance when velocity changes sign.',
            ],
            conceptCheck: {
              question: 'If velocity v(t) = 2t - 4 on [0, 4], what is the net displacement?',
              options: ['0', '4', '8', '-4'],
              correctIndex: 0,
              explanation: 'Integral of (2t - 4) from 0 to 4 is [t^2 - 4t]_0^4 = (16 - 16) - 0 = 0 (moves -4 then +4).',
            },
            challengeExample: {
              prompt: 'Find the total distance traveled by v(t) = 2t - 4 on [0, 4].',
              steps: [
                'v(t) = 0 at t = 2; it is negative on [0, 2] and positive on [2, 4].',
                'Area on [0, 2] is |0 - 4| = 4; area on [2, 4] is 4.',
                'Total distance = 4 + 4 = 8 units.',
              ],
              answer: '8',
            },
          },
        ),
      ],
    },
  ],
  linear_algebra_with_computer_science_applications: [
    {
      id: 'la-ch3',
      title: 'Orthogonality, Projections & Least Squares',
      description: 'Project high-dimensional data onto subspaces and solve overdetermined systems cleanly.',
      sections: [
        fullSec(
          'la-3-1',
          'Orthogonal Projections & Gram-Schmidt Intuition',
          'Decompose any vector into a shadow along a subspace plus a perpendicular error vector.',
          '\\text{proj}_{\\mathbf{u}}(\\mathbf{v}) = \\frac{\\mathbf{v} \\cdot \\mathbf{u}}{\\mathbf{u} \\cdot \\mathbf{u}} \\mathbf{u}',
          'Dropping a perpendicular onto line u finds the closest point in that subspace, minimizing Euclidean distance.',
          'Remember: dot product on top (v . u), self-dot on bottom (u . u), then multiply by vector u.',
          'Project v = (3, 4) onto u = (1, 0).',
          ['Compute v . u = 3 and u . u = 1.', 'Projection = (3/1)(1, 0) = (3, 0); orthogonal error = (0, 4).'],
          '(3, 0)',
          {
            deepExplanation: [
              'Orthonormal bases (Q^T Q = I) turn messy matrix inverses into instant transposes because each coordinate is simply a dot product with a basis vector.',
              'Gram-Schmidt builds an orthonormal basis iteratively by taking each new vector, subtracting its projections onto all earlier basis vectors, and normalizing to unit length.',
            ],
            commonPitfalls: [
              'Dividing by v . v instead of u . u (always divide by the squared length of the vector you project ONTO).',
              'Forgetting to scale the direction vector u at the end, leaving a scalar instead of a vector.',
            ],
            conceptCheck: {
              question: 'If Q is an orthogonal matrix (Q^T Q = I), what is Q^(-1)?',
              options: ['Q', 'Q^T', '-Q', 'det(Q) * Q'],
              correctIndex: 1,
              explanation: 'By definition Q^T Q = I, so the transpose of an orthogonal matrix is its exact inverse.',
            },
            challengeExample: {
              prompt: 'Project v = (4, 2) onto u = (1, 1) and verify the residual is orthogonal to u.',
              steps: [
                'v . u = 4(1) + 2(1) = 6; u . u = 1 + 1 = 2.',
                'proj = (6/2)(1, 1) = (3, 3).',
                'Residual r = v - proj = (1, -1); check r . u = 1 - 1 = 0.',
              ],
              answer: 'proj = (3, 3), residual = (1, -1)',
            },
          },
        ),
        fullSec(
          'la-3-2',
          'Normal Equations & Linear Least Squares',
          'Fit the optimal line or model when noisy measurements exceed the number of unknowns.',
          'A^T A \\hat{\\mathbf{x}} = A^T \\mathbf{b}',
          'When b lies outside the column space of A, the residual b - A x_hat must be orthogonal to every column of A, which directly writes A^T(b - A x_hat) = 0.',
          'Multiply both sides of Ax = b on the left by A^T to turn a tall rectangular system into a square symmetric system.',
          'Find the best constant fit x to measurements b = (2, 5, 8) using A = [1; 1; 1].',
          ['A^T A = 3 and A^T b = 2 + 5 + 8 = 15.', 'Solve 3x = 15 -> x = 5 (the sample mean!).'],
          'x = 5',
          {
            deepExplanation: [
              'Linear regression in statistics and machine learning is pure orthogonal projection: projecting the target vector y onto the feature column space spans the exact minimum-MSE predictor.',
              'In numerical computing, QR factorization solves least squares more stably than forming A^T A explicitly because A^T A squares the condition number of A.',
            ],
            commonPitfalls: [
              'Attempting to invert a non-square matrix A directly instead of solving A^T A x = A^T b.',
              'Assuming A^T A is always invertible even when columns of A are linearly dependent (collinear features).',
            ],
            conceptCheck: {
              question: 'In least squares, the residual vector r = b - A x_hat is orthogonal to which space?',
              options: ['The null space of A', 'The column space of A', 'The row space of A', 'All of R^n'],
              correctIndex: 1,
              explanation: 'A^T r = 0 means r has zero dot product with every column of A, placing r in the left null space.',
            },
            challengeExample: {
              prompt: 'Find the best line through origin y = mx for points (1, 2) and (2, 3).',
              steps: [
                'Set A = [1; 2] and b = [2; 3].',
                'Compute A^T A = 1^2 + 2^2 = 5 and A^T b = 1(2) + 2(3) = 8.',
                'Solve 5m = 8 -> m = 8/5 = 1.6.',
              ],
              answer: 'm = 1.6',
            },
          },
        ),
      ],
    },
    {
      id: 'la-ch4',
      title: 'SVD, Low-Rank Approximation & PCA',
      description: 'Compress images, extract principal data axes, and understand every matrix as rotate-stretch-rotate.',
      sections: [
        fullSec(
          'la-4-1',
          'Singular Value Decomposition (SVD) Geometry',
          'Factor any rectangular matrix into orthogonal rotations and non-negative stretches.',
          'A = U \\Sigma V^T',
          'Every linear map from R^n to R^m turns the unit sphere into an ellipsoid: V^T aligns input axes, Sigma stretches each axis by sigma_i, and U rotates into output space.',
          'Read A = U Sigma V^T right to left: Rotate (V^T) -> Stretch (Sigma) -> Rotate (U).',
          'Find the singular values of diagonal matrix A = diag(5, -3).',
          [
            'Singular values are always non-negative magnitudes of the stretches.',
            'Sorted descending: sigma_1 = 5, sigma_2 = 3 (the minus sign goes into U or V).',
          ],
          'sigma_1 = 5, sigma_2 = 3',
          {
            deepExplanation: [
              'Unlike eigendecomposition (which only works on square diagonalizable matrices), SVD exists for EVERY matrix of any shape m x n.',
              'The Eckart-Young theorem proves that keeping only the top k singular values gives the mathematically optimal rank-k approximation to A in both Frobenius and spectral norms, powering image compression and recommender systems.',
            ],
            commonPitfalls: [
              'Allowing negative singular values instead of absorbing signs into U or V.',
              'Confusing singular values of A with eigenvalues of A (singular values are square roots of eigenvalues of A^T A).',
            ],
            conceptCheck: {
              question: 'How many nonzero singular values does a rank-3 matrix of size 100 x 50 have?',
              options: ['50', '100', '3', '47'],
              correctIndex: 2,
              explanation: 'The number of strictly positive singular values always equals the exact rank of the matrix.',
            },
            challengeExample: {
              prompt: 'A 1000 x 1000 grayscale image is approximated using rank k = 20 SVD. How many numbers are stored vs original?',
              steps: [
                'Original image stores 1000 * 1000 = 1,000,000 pixels.',
                'Rank-20 SVD stores 20 * (1000 + 1000 + 1) = 40,020 numbers.',
                'Compression ratio: 1,000,000 / 40,020 ~ 25x smaller!',
              ],
              answer: '40,020 numbers (~25x compression)',
            },
          },
        ),
        fullSec(
          'la-4-2',
          'Principal Component Analysis (PCA) & Variance Capture',
          'Discover the orthogonal directions along which high-dimensional data varies most.',
          '\\text{Var}(\\text{PC}_i) = \\frac{\\sigma_i^2}{n - 1}',
          'Centering data X and running SVD aligns the right singular vectors v_i with the directions of maximum spread in the data cloud.',
          'Fraction of variance explained by the top k components = (sum of first k sigma_i^2) / (sum of all sigma_i^2).',
          'If squared singular values are 90, 8, and 2, what percentage of variance does PC1 capture?',
          ['Total sum = 90 + 8 + 2 = 100.', 'PC1 captures 90 / 100 = 90% of total variance.'],
          '90%',
          {
            deepExplanation: [
              'PCA is literally SVD applied to a mean-centered data matrix. Because covariance C = X^T X / (n - 1) is symmetric positive semi-definite, its eigenvectors are mutually orthogonal.',
              'Always standardize features before PCA when columns use wildly different units (such as salary in dollars vs age in years), otherwise the large-unit column dominates PC1 artificially.',
            ],
            commonPitfalls: [
              'Running PCA without centering each feature column to mean zero first.',
              'Forgetting to square singular values when computing variance ratios.',
            ],
            conceptCheck: {
              question: 'Why must feature columns be mean-centered before applying SVD for PCA?',
              options: [
                'To make the matrix square',
                'So PC1 points along maximum variance instead of toward the mean offset',
                'To force all singular values to equal 1',
                'To remove orthogonality',
              ],
              correctIndex: 1,
              explanation: 'Without mean-centering, the first singular vector simply tracks the direction from the origin to the data mean.',
            },
            challengeExample: {
              prompt: 'A dataset has covariance eigenvalues 12, 4, 3, and 1. How many components are needed to capture at least 80% of variance?',
              steps: [
                'Total variance = 12 + 4 + 3 + 1 = 20.',
                'PC1 alone captures 12/20 = 60%; PC1 + PC2 captures (12 + 4)/20 = 16/20 = 80%.',
              ],
              answer: '2 principal components (80%)',
            },
          },
        ),
      ],
    },
  ],
  discrete_mathematics: [
    {
      id: 'disc-ch3',
      title: 'Mathematical Induction & Recurrence Relations',
      description: 'Prove infinite families of statements and solve divide-and-conquer runtime recurrences.',
      sections: [
        fullSec(
          'disc-3-1',
          'Mathematical Induction & Strong Induction',
          'Prove a theorem for every integer n >= n0 via a base anchor and an inductive domino step.',
          'P(1) \\land \\forall k\\big(P(k) \\implies P(k+1)\\big) \\implies \\forall n\\, P(n)',
          'If the first domino falls (base case) and every falling domino knocks down the next (inductive step), then every domino in the infinite chain must fall.',
          'In the inductive step, explicitly isolate P(k) inside the expression for P(k+1) and substitute the inductive hypothesis.',
          'Verify the inductive step for sum_{i=1}^n i = n(n+1)/2.',
          [
            'Assume sum up to k is k(k+1)/2.',
            'Add (k+1): k(k+1)/2 + (k+1) = (k+1)(k/2 + 1) = (k+1)(k+2)/2.',
          ],
          '(k+1)(k+2)/2',
          {
            deepExplanation: [
              'Strong induction assumes P(1), P(2), ..., P(k) all hold when proving P(k+1). It is logically equivalent to standard induction, yet far cleaner for proofs about prime factorization, binary trees, and Fibonacci sequences.',
              'Induction fails silently whenever the base case is omitted or when the inductive step breaks at a small boundary value (as in the famous "all horses are the same color" fallacy at k = 1 -> 2).',
            ],
            commonPitfalls: [
              'Assuming P(k+1) and working backwards without verifying every step is reversible.',
              'Skipping the base case or letting the inductive step fail at k = 1.',
            ],
            conceptCheck: {
              question: 'Which statement proves that every integer n >= 2 has a prime factor?',
              options: [
                'Weak induction using only n - 1',
                'Strong induction factoring composite k + 1 = a * b with 2 <= a, b <= k',
                'Checking n = 2, 3, 5, 7',
                'Pigeonhole principle alone',
              ],
              correctIndex: 1,
              explanation: 'Because the factors a and b of k + 1 are strictly smaller than k + 1 (not necessarily equal to k), strong induction handles them directly.',
            },
            challengeExample: {
              prompt: 'Use induction intuition to find the closed form of 1 + 3 + 5 + ... + (2n - 1).',
              steps: [
                'Test small n: n=1 -> 1; n=2 -> 4; n=3 -> 9; conjecture n^2.',
                'Inductive step: k^2 + (2(k+1) - 1) = k^2 + 2k + 1 = (k + 1)^2.',
              ],
              answer: 'n^2',
            },
          },
        ),
        fullSec(
          'disc-3-2',
          'Master Theorem & Divide-and-Conquer Recurrences',
          'Predict algorithm complexity T(n) = a T(n/b) + f(n) at a glance.',
          'T(n) = a T\\!\\left(\\frac{n}{b}\\right) + \\Theta(n^d) \\implies \\text{compare } \\log_b a \\text{ vs } d',
          'Each recursion level splits work into a subproblems of size n/b. Compare the leaf branching exponent log_b(a) against the combine cost exponent d to see where work dominates.',
          'Three cases: leaves win -> O(n^(log_b a)); tie -> O(n^d log n); root wins -> O(n^d).',
          'Solve Merge Sort recurrence T(n) = 2T(n/2) + O(n).',
          ['Here a = 2, b = 2, d = 1.', 'log_2(2) = 1 equals d = 1 -> tie case -> Theta(n log n).'],
          'Theta(n log n)',
          {
            deepExplanation: [
              'In a recursion tree of depth log_b(n), level j does (a / b^d)^j * n^d work. That geometric series is dominated by its root (a < b^d), balanced equally across all levels (a = b^d), or dominated by its leaves (a > b^d).',
              'Binary search has a = 1, b = 2, d = 0, so log_2(1) = 0 = d, giving Theta(log n) immediately.',
            ],
            commonPitfalls: [
              'Forgetting the extra log n factor in the balanced tie case.',
              'Confusing a (number of subcalls) with b (shrink factor per call).',
            ],
            conceptCheck: {
              question: 'What is the asymptotic runtime of T(n) = 4T(n/2) + O(n)?',
              options: ['O(n)', 'O(n log n)', 'O(n^2)', 'O(n^2 log n)'],
              correctIndex: 2,
              explanation: 'log_2(4) = 2 > d = 1, so leaf work dominates: Theta(n^2).',
            },
            challengeExample: {
              prompt: 'Solve Karatsuba multiplication T(n) = 3T(n/2) + O(n).',
              steps: [
                'Identify a = 3, b = 2, d = 1.',
                'Compute log_2(3) ~ 1.585 > 1, so leaf work dominates.',
                'Runtime is Theta(n^(log_2 3)) ~ O(n^1.585), strictly faster than O(n^2).',
              ],
              answer: 'Theta(n^(log_2 3))',
            },
          },
        ),
      ],
    },
    {
      id: 'disc-ch4',
      title: 'Modular Arithmetic, Number Theory & Cryptography',
      description: 'Compute large powers modulo m and see how primes power RSA encryption.',
      sections: [
        fullSec(
          'disc-4-1',
          'Modular Congruence & Fast Exponentiation',
          'Reduce intermediate values modulo m at every step to compute astronomical powers effortlessly.',
          '(a \\cdot b) \\bmod m = \\big((a \\bmod m)(b \\bmod m)\\big) \\bmod m',
          'Modular arithmetic wraps integers around a clock of size m; reducing early keeps numbers tiny without ever changing the final remainder.',
          'Use repeated squaring: square the base, reduce mod m, and multiply only the powers matching binary 1-bits of the exponent.',
          'Compute 2^10 mod 7 mentally.',
          ['Notice 2^3 = 8 = 1 (mod 7).', 'Write 2^10 = (2^3)^3 * 2 = 1^3 * 2 = 2 (mod 7).'],
          '2',
          {
            deepExplanation: [
              'Repeated squaring computes a^e mod m in O(log e) multiplications, allowing computers to evaluate 2048-bit cryptographic exponents in milliseconds.',
              'Fermat Little Theorem states that for any prime p not dividing a, a^(p-1) = 1 (mod p), giving an instant exponent-reduction shortcut.',
            ],
            commonPitfalls: [
              'Dividing both sides of a congruence by c when gcd(c, m) > 1.',
              'Reducing exponents mod p instead of mod (p - 1) when applying Fermat Little Theorem.',
            ],
            conceptCheck: {
              question: 'By Fermat Little Theorem, what is 3^6 mod 7?',
              options: ['0', '1', '3', '6'],
              correctIndex: 1,
              explanation: 'Since 7 is prime and 7 does not divide 3, 3^(7 - 1) = 3^6 = 1 (mod 7).',
            },
            challengeExample: {
              prompt: 'Find the last digit of 7^100.',
              steps: [
                'Last digit means working mod 10. Check powers: 7^1=7, 7^2=9, 7^3=3, 7^4=1 (mod 10).',
                'Since 100 = 4 * 25, 7^100 = (7^4)^25 = 1^25 = 1 (mod 10).',
              ],
              answer: '1',
            },
          },
        ),
        fullSec(
          'disc-4-2',
          'Euclidean GCD & Modular Inverses',
          'Find greatest common divisors in logarithmic steps and invert numbers mod m.',
          '\\gcd(a, b) = \\gcd(b, a \\bmod b)',
          'Any common divisor of a and b also divides their remainder a - qb, so replacing (a, b) with (b, a mod b) shrinks the numbers rapidly while preserving the exact GCD.',
          'A modular inverse of a mod m exists if and only if gcd(a, m) = 1.',
          'Find gcd(84, 30) via Euclidean steps.',
          ['84 = 2(30) + 24 -> gcd(30, 24).', '30 = 1(24) + 6 -> gcd(24, 6).', '24 = 4(6) + 0 -> gcd = 6.'],
          '6',
          {
            deepExplanation: [
              'Running the Euclidean steps in reverse (Extended Euclidean Algorithm) finds integers x, y with ax + by = gcd(a, b). When gcd(a, m) = 1, x mod m is the exact modular inverse a^(-1) mod m.',
              'RSA key generation uses this exact step to compute the private decryption exponent d = e^(-1) mod phi(n).',
            ],
            commonPitfalls: [
              'Trying to invert an even number modulo an even modulus (no inverse exists when gcd > 1).',
              'Returning the last zero remainder instead of the last nonzero remainder.',
            ],
            conceptCheck: {
              question: 'What is the modular inverse of 3 modulo 11 (find x in 0..10 with 3x = 1 mod 11)?',
              options: ['3', '4', '7', '9'],
              correctIndex: 1,
              explanation: '3 * 4 = 12 = 1 (mod 11), so 3^(-1) = 4 (mod 11).',
            },
            challengeExample: {
              prompt: 'Solve 5x = 3 (mod 11) for x in {0, ..., 10}.',
              steps: [
                'Find 5^(-1) mod 11: 5 * 9 = 45 = 1 (mod 11), so inverse is 9.',
                'Multiply both sides by 9: x = 9 * 3 = 27 = 5 (mod 11).',
              ],
              answer: 'x = 5',
            },
          },
        ),
      ],
    },
  ],
  statistics_and_probability: [
    {
      id: 'stat-ch3',
      title: 'Conditional Probability, Bayes Theorem & Base Rates',
      description: 'Update beliefs rationally as new evidence arrives and avoid base-rate fallacies.',
      sections: [
        fullSec(
          'stat-3-1',
          'Bayes Theorem & Diagnostic Base Rates',
          'Invert conditional probabilities cleanly using natural frequencies or odds.',
          'P(A \\mid B) = \\frac{P(B \\mid A) P(A)}{P(B)}',
          'P(disease | positive test) is NOT the same as P(positive test | disease). When a condition is rare, false positives from the huge healthy group can outnumber true positives.',
          'Mental trick: picture 1,000 people and count true positives vs false positives instead of juggling tiny decimals.',
          'A disease affects 1% of people; a test has 90% sensitivity and 10% false-positive rate. Find P(disease | +).',
          [
            'Out of 1,000 people: 10 sick -> 9 test positive; 990 healthy -> 99 test positive.',
            'Total positives = 108; true positives = 9 -> 9/108 = 1/12 (~8.3%).',
          ],
          '1/12 (~8.3%)',
          {
            deepExplanation: [
              'Natural-frequency trees eliminate the cognitive blindness that makes Bayes formula feel mysterious. By starting with 1,000 or 10,000 concrete individuals, every conditional probability becomes an integer count.',
              'In odds form, Bayes Theorem is even simpler for rapid mental math: Posterior Odds = Prior Odds * Likelihood Ratio, where Likelihood Ratio = P(evidence | H) / P(evidence | not H).',
            ],
            commonPitfalls: [
              'Equating P(A | B) with P(B | A), known as the prosecutor fallacy.',
              'Ignoring the prior base rate P(A) when evaluating a positive screening result.',
            ],
            conceptCheck: {
              question: 'If prior odds of an event are 1:9 and a test has a likelihood ratio of 9, what are the posterior odds?',
              options: ['1:9', '1:1 (50%)', '9:1 (90%)', '1:81'],
              correctIndex: 1,
              explanation: 'Posterior odds = (1/9) * 9 = 1:1, which corresponds to 50% probability.',
            },
            challengeExample: {
              prompt: 'Two fair coins and one double-headed coin are in a bag. You pick one at random, flip Heads. What is P(double-headed)?',
              steps: [
                'Out of 6 equally likely coin faces total, 4 are Heads (2 from the double-headed coin, 1 from each fair coin).',
                'Given you saw Heads, 2 of those 4 Heads belong to the double-headed coin: 2/4 = 1/2.',
              ],
              answer: '1/2 (50%)',
            },
          },
        ),
        fullSec(
          'stat-3-2',
          'Independence vs Mutual Exclusivity',
          'Distinguish events that cannot overlap from events that share no predictive information.',
          'P(A \\cap B) = P(A)P(B) \\quad (\\text{independent})',
          'Mutually exclusive events cannot happen together (P(A and B) = 0), which actually makes them maximally DEPENDENT: knowing A occurred guarantees B did not!',
          'Quick check: mutually exclusive -> add probabilities; independent -> multiply probabilities.',
          'If P(A) = 0.4 and P(B) = 0.5 are independent, find P(A or B).',
          ['Compute overlap P(A and B) = 0.4 * 0.5 = 0.2.', 'Inclusion-exclusion: 0.4 + 0.5 - 0.2 = 0.7.'],
          '0.7',
          {
            deepExplanation: [
              'Inclusion-exclusion P(A U B) = P(A) + P(B) - P(A and B) always holds. When events are mutually exclusive, the overlap is 0; when independent, the overlap is P(A)P(B).',
              'For "at least one success in n independent trials", always compute the complement: 1 - (1 - p)^n.',
            ],
            commonPitfalls: [
              'Thinking mutually exclusive events are independent (for nonzero probabilities, they never are).',
              'Adding probabilities of independent events without subtracting their intersection.',
            ],
            conceptCheck: {
              question: 'If you roll a fair die twice, what is the probability of rolling at least one 6?',
              options: ['2/6', '1/36', '11/36', '25/36'],
              correctIndex: 2,
              explanation: 'Complement: 1 - P(no 6 on either roll) = 1 - (5/6)^2 = 1 - 25/36 = 11/36.',
            },
            challengeExample: {
              prompt: 'Three independent servers each have 90% uptime. What is the probability at least one server is up?',
              steps: [
                'Failure probability per server is 0.1.',
                'Probability all three fail together is 0.1^3 = 0.001.',
                'At least one up = 1 - 0.001 = 0.999 (99.9%).',
              ],
              answer: '99.9%',
            },
          },
        ),
      ],
    },
    {
      id: 'stat-ch4',
      title: 'Hypothesis Testing, p-Values & Confidence Intervals',
      description: 'Quantify sampling uncertainty and separate statistical significance from real-world effect size.',
      sections: [
        fullSec(
          'stat-4-1',
          'Confidence Intervals & Margin of Error Scaling',
          'Construct 95% confidence intervals and know how sample size shrinks uncertainty.',
          '\\bar{x} \\pm z^* \\frac{\\sigma}{\\sqrt{n}}',
          'Because standard error falls as 1/sqrt(n), cutting your margin of error in half requires quadrupling your sample size.',
          '95% rule of thumb: mean +/- 2 * SE. To halve the error bar, multiply n by 4.',
          'A sample of n = 100 has mean 50 and sigma = 10. Find the approximate 95% CI.',
          ['SE = 10 / sqrt(100) = 1.', '95% CI ~ 50 +/- 2(1) = [48, 52].'],
          '[48, 52]',
          {
            deepExplanation: [
              'A 95% confidence interval means the procedure captures the fixed unknown population parameter in 95% of repeated samples, not that a fixed number jumps randomly with 95% probability.',
              'Higher confidence (like 99% vs 95%) widens the interval because z* rises from 1.96 to 2.58; larger n narrows it via 1/sqrt(n).',
            ],
            commonPitfalls: [
              'Thinking doubling sample size n cuts the margin of error in half (it only shrinks by 1/sqrt(2) ~ 0.71).',
              'Confusing sample standard deviation s (spread of individuals) with standard error s/sqrt(n) (uncertainty of the mean).',
            ],
            conceptCheck: {
              question: 'To reduce a survey margin of error from +/- 4% down to +/- 1%, by what factor must sample size n grow?',
              options: ['2x', '4x', '8x', '16x'],
              correctIndex: 3,
              explanation: 'Error scales as 1/sqrt(n), so reducing error by 4x requires 4^2 = 16x as many samples.',
            },
            challengeExample: {
              prompt: 'In an A/B test with n = 400 users and p_hat = 0.50 conversion, estimate the 95% CI margin of error.',
              steps: [
                'SE = sqrt(p(1-p)/n) = sqrt(0.25 / 400) = 0.5 / 20 = 0.025 (2.5%).',
                '95% margin of error ~ 2 * 2.5% = +/- 5% -> [45%, 55%].',
              ],
              answer: '+/- 5% ([45%, 55%])',
            },
          },
        ),
        fullSec(
          'stat-4-2',
          'p-Values, Type I/II Errors & Statistical Power',
          'Interpret p-values accurately without misstating the probability of the null hypothesis.',
          'p = P(\\text{data this extreme} \\mid H_0 \\text{ is true})',
          'A p-value measures how surprising the observed data would be if the null hypothesis were true. Small p argues against H0, never proving H0 has probability p.',
          'Type I error (alpha) = False Alarm (rejecting true H0); Type II error (beta) = Missed Signal (failing to reject false H0).',
          'A z-test produces z = 2.5 (two-sided). Decide at alpha = 0.05.',
          ['Critical threshold for alpha = 0.05 (two-sided) is |z| = 1.96.', 'Since 2.5 > 1.96 (p ~ 0.012 < 0.05), reject H0.'],
          'Reject H0 (p ~ 0.012)',
          {
            deepExplanation: [
              'Statistical significance only tells you an effect is unlikely to be pure sampling noise; with n = 10,000,000, even a tiny meaningless difference yields p < 0.001. Always inspect effect size alongside the p-value.',
              'Running 20 independent tests at alpha = 0.05 expects 1 false positive purely by chance (multiple comparisons problem), which is why Bonferroni or FDR corrections exist.',
            ],
            commonPitfalls: [
              'Interpreting p = 0.03 as "there is a 3% chance the null hypothesis is true".',
              'Treating p = 0.06 as proof that no effect exists instead of insufficient evidence.',
            ],
            conceptCheck: {
              question: 'What is a Type I error in hypothesis testing?',
              options: [
                'Rejecting a true null hypothesis (false positive)',
                'Failing to reject a false null hypothesis (false negative)',
                'Choosing too large a sample size',
                'Having a wide confidence interval',
              ],
              correctIndex: 0,
              explanation: 'Type I error (rate alpha) occurs when you falsely reject H0 even though H0 is actually true.',
            },
            challengeExample: {
              prompt: 'You run 10 independent null-effect experiments at alpha = 0.05. What is the probability of at least one false positive?',
              steps: [
                'Probability a single test avoids false positive is 0.95.',
                'Probability all 10 avoid false positives is 0.95^10 ~ 0.599.',
                'At least one false positive ~ 1 - 0.599 = 40.1%.',
              ],
              answer: '~40.1%',
            },
          },
        ),
      ],
    },
  ],
  game_theory: [
    {
      id: 'gt-ch3',
      title: 'Repeated Games, Credible Commitments & Deterrence',
      description: 'Understand how reputation, discount factors, and commitment devices sustain cooperation.',
      sections: [
        fullSec(
          'gt-3-1',
          'Infinitely Repeated Games & Grim Trigger Cooperation',
          'Derive the exact patience threshold where cooperation beats short-term defection.',
          '\\frac{R}{1 - \\delta} \\ge T + \\frac{\\delta P}{1 - \\delta} \\implies \\delta \\ge \\frac{T - R}{T - P}',
          'In a one-shot Prisoner Dilemma, defection dominates. When players interact repeatedly with discount factor delta, the infinite future value of cooperation can outweigh a one-time betrayal windfall.',
          'Memorize delta >= (Temptation - Reward) / (Temptation - Punishment) = (short-term gain) / (total swing).',
          'In a repeated Prisoner Dilemma with R = 3, T = 5, P = 1, find the minimum delta for Grim Trigger cooperation.',
          ['Numerator T - R = 5 - 3 = 2.', 'Denominator T - P = 5 - 1 = 4 -> delta >= 2/4 = 0.5.'],
          'delta >= 0.5',
          {
            deepExplanation: [
              'The geometric series 1 + delta + delta^2 + ... = 1 / (1 - delta) converts a recurring payoff stream into present value. Comparing the present value of permanent cooperation against one period of temptation plus eternal punishment yields the exact threshold.',
              'By contrast, if a Prisoner Dilemma has a known fixed final round N, backward induction unravels cooperation from round N all the way back to round 1.',
            ],
            commonPitfalls: [
              'Assuming repeated interaction sustains cooperation even when the final round is fixed and commonly known.',
              'Swapping P and R in the denominator of (T - R)/(T - P).',
            ],
            conceptCheck: {
              question: 'If R = 4, T = 6, P = 2 in an infinitely repeated Prisoner Dilemma, what minimum discount factor delta sustains Grim Trigger?',
              options: ['0.25', '0.50', '0.75', '0.67'],
              correctIndex: 1,
              explanation: 'delta >= (T - R)/(T - P) = (6 - 4)/(6 - 2) = 2/4 = 0.50.',
            },
            challengeExample: {
              prompt: 'If a game continues each round with probability 80% (delta = 0.8), what is the present value of receiving $10 every round starting now?',
              steps: [
                'Use infinite geometric sum V = 10 / (1 - 0.8) = 10 / 0.2.',
                'Evaluate 10 / 0.2 = $50.',
              ],
              answer: '$50',
            },
          },
        ),
        fullSec(
          'gt-3-2',
          'Commitment Devices & First-Mover Advantage',
          'See how intentionally removing your own future options can make a threat credible.',
          'u_1(s_1^*, BR_2(s_1^*)) > u_1(\\text{simultaneous NE})',
          'In Stackelberg competition, moving first and visibly committing forces a rational rival to best-respond around your choice, turning empty talk into binding strategy.',
          'Ask: if my rival tests my threat, is carrying it out still my best move? If not, it is a non-credible threat.',
          'An incumbent threatens a price war (-2, -2) if an entrant enters, vs accommodating (+2, +2). Entrant gets 0 staying out. What happens?',
          [
            'At the final node after entry, incumbent prefers Accommodate (+2) over Price War (-2).',
            'Entrant predicts accommodation and Enters; the threat is non-credible.',
          ],
          'Entrant enters; incumbent accommodates',
          {
            deepExplanation: [
              'Burning bridges (literally eliminating retreat) changes the payoff matrix at downstream nodes so that standing firm becomes subgame-perfect. That is why contracts, deposits, and public pledges carry strategic value.',
              'First-mover advantage is not universal: in Matching Pennies or Rock-Paper-Scissors, committing visibly hands your opponent a guaranteed win (second-mover advantage).',
            ],
            commonPitfalls: [
              'Accepting a Nash equilibrium built on a non-credible threat as subgame-perfect.',
              'Assuming moving first is always better regardless of game structure.',
            ],
            conceptCheck: {
              question: 'Why does a non-credible threat fail subgame perfection?',
              options: [
                'It violates mixed-strategy indifference',
                'The threatener would strictly lose by executing it if that node is reached',
                'It requires a zero-sum matrix',
                'It increases both players payoffs',
              ],
              correctIndex: 1,
              explanation: 'Subgame perfection demands rational best responses inside every subgame, ruling out self-harming threats.',
            },
            challengeExample: {
              prompt: 'In the entry game above, what minimum side-contract penalty K on accommodating makes the incumbent price-war threat credible?',
              steps: [
                'Without penalty, incumbent gets +2 accommodating vs -2 fighting (gap of 4).',
                'With penalty K > 4 for accommodating, 2 - K < -2, making fighting rational and deterring entry.',
              ],
              answer: 'K > 4',
            },
          },
        ),
      ],
    },
    {
      id: 'gt-ch4',
      title: 'Auctions, Revenue Equivalence & Asymmetric Information',
      description: 'Compare first-price vs second-price bidding strategies and diagnose adverse selection.',
      sections: [
        fullSec(
          'gt-4-1',
          'First-Price Shading & Revenue Equivalence',
          'Compute optimal bid shading when the highest bidder pays their own bid.',
          'b^*(v) = \\frac{n - 1}{n} v \\quad (\\text{Uniform}[0, 1] \\text{ valuations})',
          'In a first-price sealed-bid auction, bidding your full value guarantees zero surplus even if you win. Shading down by 1/n balances winning probability against profit margin.',
          'With n bidders on Uniform[0, 1], shade to (n-1)/n of your value: 2 bidders -> bid 1/2 v; 4 bidders -> bid 3/4 v.',
          'You value an item at $120 in a 3-bidder Uniform first-price auction. What is the Bayes-Nash optimal bid?',
          ['Compute (n - 1)/n = 2/3.', 'Optimal bid = (2/3) * $120 = $80.'],
          '$80',
          {
            deepExplanation: [
              'The Revenue Equivalence Theorem is one of the crown jewels of economics: under independent private values and risk-neutral bidders, first-price, second-price, English, and Dutch auctions all yield the exact same expected revenue to the seller!',
              'In a 2-bidder first-price auction with Uniform[0, 1], bidding v/2 maximizes (v - b) * P(win) = (v - b) * 2b, whose derivative with respect to b vanishes at b = v/2.',
            ],
            commonPitfalls: [
              'Bidding truthfully in a first-price auction (yielding zero surplus on every win).',
              'Shading your bid in a second-price (Vickrey) auction, where truthful bidding is weakly dominant.',
            ],
            conceptCheck: {
              question: 'In a 4-bidder first-price auction with Uniform[0, 100] values, what should a bidder with value $80 bid?',
              options: ['$80', '$60', '$40', '$75'],
              correctIndex: 1,
              explanation: 'Optimal bid is ((4 - 1)/4) * $80 = (3/4) * $80 = $60.',
            },
            challengeExample: {
              prompt: 'Verify expected seller revenue with n = 2 Uniform[0, 1] bidders under both first-price and second-price auctions.',
              steps: [
                'Second-price: seller gets min(v1, v2), whose expectation is 1/(n+1) = 1/3.',
                'First-price: winner bids (1/2) * max(v1, v2); E[max] = 2/3, so E[revenue] = (1/2)(2/3) = 1/3.',
              ],
              answer: '1/3 in both auctions',
            },
          },
        ),
        fullSec(
          'gt-4-2',
          'Winner Curse & Adverse Selection (Market for Lemons)',
          'Adjust bids in common-value auctions and understand how hidden quality breaks markets.',
          'E[V \\mid \\text{you win}] < E[V]',
          'When an asset has a shared unknown true value (like an oil lease), winning means your estimate was the MOST optimistic of all bidders, so naive bidding loses money on average.',
          'Condition your bid not on your estimate alone, but on the bad news that everyone else valued it lower than you did.',
          'Used cars are 50% peaches (worth $10k to buyer, $8k to seller) and 50% lemons ($4k buyer, $3k seller). Can a pooling price work?',
          [
            'Buyer expected value of a random car is 0.5(10k) + 0.5(4k) = $7k.',
            'Peach owners demand >= $8k, so they exit at $7k; only lemons remain at <= $4k.',
          ],
          'No; peaches exit (market unravels to lemons)',
          {
            deepExplanation: [
              'George Akerlof Market for Lemons shows how asymmetric information can collapse mutually beneficial trades: even though buyers value peaches at $10k and sellers only need $8k, buyers cannot distinguish them from lemons without warranties or inspections.',
              'Costly signaling (degrees, warranties, third-party audits) restores separation only when signaling is strictly cheaper for high-quality types than for low-quality types (Spence single-crossing condition).',
            ],
            commonPitfalls: [
              'Bidding your unbiased estimate in a common-value auction without discounting for the Winner Curse.',
              'Treating a cheap signal as credible when low-quality actors can copy it at the same cost.',
            ],
            conceptCheck: {
              question: 'Why does the Winner Curse occur in common-value auctions?',
              options: [
                'Auction fees exceed asset value',
                'Winning selects for the bidder with the highest upward estimation error',
                'Second-price auctions charge too much',
                'Bidders always collude',
              ],
              correctIndex: 1,
              explanation: 'Even if every bidder estimate is unbiased on average, the maximum of n noisy estimates systematically exceeds the true value.',
            },
            challengeExample: {
              prompt: 'In the lemons example above, what minimum share p of peaches allows buyers to pay >= $8k so peaches stay in the market?',
              steps: [
                'Require expected value p(10) + (1 - p)(4) >= 8.',
                'Solve 4 + 6p >= 8 -> 6p >= 4 -> p >= 2/3 (66.7%).',
              ],
              answer: 'p >= 2/3 (66.7% peaches)',
            },
          },
        ),
      ],
    },
  ],
};

const BESPOKE_DEEP_OVERRIDES: Record<string, SectionDeepContent> = {
  'fom-1-1': {
    deepExplanation: [
      'Traditional column addition starts on the right so carries propagate neatly on paper, yet human working memory holds large-magnitude digits far more reliably than small ones. Adding tens first gives you an immediate working estimate while keeping carries tiny.',
      'Compensation turns ugly digits like 8 or 9 into clean tens: every +2 you borrow to round 68 up to 70 can be repaid either from the other addend (68 + 47 = 70 + 45) or subtracted at the very end.',
    ],
    commonPitfalls: [
      'Adding the overshoot twice instead of subtracting it after rounding up.',
      'Forgetting to carry when the ones digits cross 10 during left-to-right addition.',
    ],
    conceptCheck: {
      question: 'Using compensation, 79 + 64 rewrites cleanly as:',
      options: ['80 + 65', '80 + 63', '70 + 73', '80 + 64 + 1'],
      correctIndex: 1,
      explanation: 'Transfer 1 from 64 to 79: 79 + 64 = (79 + 1) + (64 - 1) = 80 + 63 = 143.',
    },
    challengeExample: {
      prompt: 'Compute 396 + 247 + 154 mentally in under 5 seconds.',
      steps: [
        'Pair 396 with 4 from 154 -> 400 + 150 = 550.',
        'Add 550 + 247 left to right: 750 + 47 = 797.',
      ],
      answer: '797',
    },
  },
  'alg1-1-1': {
    deepExplanation: [
      'Slope-intercept form y = mx + b encodes a linear model as two concrete physical numbers: where you start (b at x = 0) and how fast you change per unit step (m).',
      'Whenever two points (x1, y1) and (x2, y2) are given, point-slope form y - y1 = m(x - x1) skips solving for b altogether and generalizes directly into tangent lines in Calculus.',
    ],
    commonPitfalls: [
      'Computing run/rise instead of rise/run when calculating slope.',
      'Swapping the order of subtraction between numerator and denominator (doing (y2 - y1)/(x1 - x2) flips the sign).',
    ],
    conceptCheck: {
      question: 'What is the slope of the line passing through (2, 9) and (5, 3)?',
      options: ['2', '-2', '-1/2', '4'],
      correctIndex: 1,
      explanation: 'm = (3 - 9) / (5 - 2) = -6 / 3 = -2.',
    },
    challengeExample: {
      prompt: 'Find the equation of the line perpendicular to y = (1/3)x + 4 passing through (2, -1).',
      steps: [
        'Perpendicular slope is the negative reciprocal: m = -3.',
        'Use point-slope: y - (-1) = -3(x - 2) -> y + 1 = -3x + 6 -> y = -3x + 5.',
      ],
      answer: 'y = -3x + 5',
    },
  },
  'calc-1-1': {
    deepExplanation: [
      'The derivative is the local linear magnification factor of a function: zooming in closely on any smooth curve makes it indistinguishable from a straight line of slope f\'(x).',
      'Notice that continuity is necessary for differentiability, but not sufficient: a sharp corner like |x| at x = 0 is continuous yet has conflicting left (-1) and right (+1) slopes.',
    ],
    commonPitfalls: [
      'Plugging h = 0 directly into (f(x+h) - f(x))/h before canceling h algebraically.',
      'Assuming a continuous function must be differentiable everywhere.',
    ],
    conceptCheck: {
      question: 'What is the instantaneous rate of change of f(x) = x^3 at x = 2?',
      options: ['6', '8', '12', '24'],
      correctIndex: 2,
      explanation: 'By the power rule, f\'(x) = 3x^2, so f\'(2) = 3(4) = 12.',
    },
    challengeExample: {
      prompt: 'Find the equation of the tangent line to y = x^2 - 3x + 4 at x = 3.',
      steps: [
        'Point: y(3) = 9 - 9 + 4 = 4, so (3, 4).',
        'Slope: y\'(x) = 2x - 3 -> y\'(3) = 3.',
        'Tangent line: y - 4 = 3(x - 3) -> y = 3x - 5.',
      ],
      answer: 'y = 3x - 5',
    },
  },
  'la-1-1': {
    deepExplanation: [
      'Viewing Ax as a linear combination of the columns of A rather than a mechanical grid of dot products unlocks the entire subject: Ax = b simply asks whether b can be built by scaling and adding the columns of A.',
      'The set of all reachable outputs forms the column space. If the columns collapse into a lower dimension (det = 0), the transformation flattens space and loses invertibility.',
    ],
    commonPitfalls: [
      'Multiplying matrices in the wrong order: in general AB != BA because applying B then A differs from A then B.',
      'Forgetting that matrix dimensions (m x k)(k x n) require matching inner dimensions.',
    ],
    conceptCheck: {
      question: 'If A is a 2x2 matrix with columns c1 = (2, 1) and c2 = (-1, 3), what is A times (3, 2)^T?',
      options: ['(4, 9)', '(8, 9)', '(4, 5)', '(5, 7)'],
      correctIndex: 0,
      explanation: '3*(2, 1) + 2*(-1, 3) = (6 - 2, 3 + 6) = (4, 9).',
    },
    challengeExample: {
      prompt: 'Find the 2x2 matrix that rotates every vector 90 degrees counterclockwise and then scales x by 2.',
      steps: [
        'Track basis e1 = (1, 0): rotates to (0, 1), scaling x by 2 leaves (0, 1).',
        'Track basis e2 = (0, 1): rotates to (-1, 0), scaling x by 2 gives (-2, 0).',
        'Stack columns: [[0, -2], [1, 0]].',
      ],
      answer: '[[0, -2], [1, 0]]',
    },
  },
  'la-2-1': {
    deepExplanation: [
      'Most vectors get knocked off their span when multiplied by a matrix A. Eigenvectors are the special invariant axes that only stretch or flip by their scalar eigenvalue lambda, revealing the intrinsic dynamics of Markov chains, differential equations, and Google PageRank.',
      'Because the characteristic polynomial of a 2x2 matrix is lambda^2 - tr(A)*lambda + det(A) = 0, Vieta formulas guarantee that lambda_1 + lambda_2 = tr(A) and lambda_1 * lambda_2 = det(A) without expanding any determinant.',
    ],
    commonPitfalls: [
      'Confusing the trace (sum of main diagonal entries) with the determinant (ad - bc).',
      'Treating the zero vector as an eigenvector (eigenvectors must be nonzero by definition).',
    ],
    conceptCheck: {
      question: 'A 2x2 matrix has trace 7 and determinant 10. What are its eigenvalues?',
      options: ['1 and 10', '2 and 5', '-2 and -5', '3 and 4'],
      correctIndex: 1,
      explanation: '2 + 5 = 7 (trace) and 2 * 5 = 10 (determinant).',
    },
    challengeExample: {
      prompt: 'Find the eigenvalues of [[4, 2], [1, 3]] mentally using trace and determinant.',
      steps: [
        'Compute trace = 4 + 3 = 7 and determinant = 4(3) - 2(1) = 10.',
        'Find two numbers summing to 7 and multiplying to 10: lambda = 5 and lambda = 2.',
      ],
      answer: '5 and 2',
    },
  },
};

function domainPitfallsForBranch(branchSlug: string, sectionTitle: string): string[] {
  if (branchSlug.includes('calculus') || branchSlug === 'pre_calculus') {
    return [
      `Checking boundary and domain behavior before applying ${sectionTitle} shortcuts.`,
      'Dropping chain-rule inner factors or sign reversals when simplifying multi-step expressions.',
    ];
  }
  if (branchSlug.includes('linear') || branchSlug.includes('discrete')) {
    return [
      `Verifying dimensions, base cases, or edge constraints before executing ${sectionTitle}.`,
      'Assuming operations commute or stay invertible without checking rank, modulus, or preconditions.',
    ];
  }
  if (branchSlug.includes('stat') || branchSlug.includes('prob') || branchSlug.includes('game') || branchSlug.includes('financ')) {
    return [
      `Confirming whether quantities scale linearly, multiplicatively, or conditionally in ${sectionTitle}.`,
      'Sanity-checking units, percentages, and base rates so extreme outliers never slip through.',
    ];
  }
  if (branchSlug.includes('geom') || branchSlug.includes('trig')) {
    return [
      `Checking angle units (degrees vs radians) and quadrant signs before finalizing ${sectionTitle}.`,
      'Verifying length, area, and volume units match the dimension of the formula.',
    ];
  }
  return [
    `Checking signs, parentheses, and domain exclusions when applying ${sectionTitle}.`,
    'Testing the result with a simple mental plug-in value to confirm equivalence before moving on.',
  ];
}

export function enrichLessonSection(
  branchSlug: string,
  chapterTitle: string,
  section: BaseLessonSection,
): EnrichedLessonSection {
  const override = BESPOKE_DEEP_OVERRIDES[section.id];
  if (override) {
    return { ...section, ...override };
  }

  return {
    ...section,
    deepExplanation: [
      `${section.summary} Inside ${chapterTitle}, recognizing the underlying pattern lets you transform complex expressions into clean, low-friction steps rather than relying on rote memorization.`,
      `Verify every transformation by checking boundary behavior, dimensional consistency, and a quick mental test case before locking in your final result.`,
    ],
    commonPitfalls: domainPitfallsForBranch(branchSlug, section.title),
    conceptCheck: {
      question: `In "${section.title}", which principle best explains why the core identity holds?`,
      options: [
        section.intuition,
        'The formula only holds when every variable is set equal to zero.',
        'You can drop constants and sign changes without affecting equivalence.',
      ],
      correctIndex: 0,
      explanation: `Correct reasoning: ${section.intuition}`,
    },
    challengeExample: {
      prompt: `Verify and extend: ${section.workedExamplePrompt}`,
      steps: [
        ...section.workedSteps,
        `Double-check the final answer (${section.workedAnswer}) by substituting back or estimating magnitude.`,
      ],
      answer: section.workedAnswer,
    },
  };
}
