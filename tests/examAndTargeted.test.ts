import { describe, it, expect } from 'vitest';
import { BRANCHES } from '../src/data/branches';
import { areAnswersEquivalent } from '../src/lib/mathEval';
import { generateProblemForBranch } from '../src/lib/problemGenerator';
import { buildExam, gradeExam } from '../src/lib/examEngine';

describe('Branch-targeted problem generation across all 29 branches', () => {
  it('generates valid, self-consistent problems tailored to every branch', () => {
    for (const branch of BRANCHES) {
      for (let seed = 1; seed <= 6; seed += 1) {
        const problem = generateProblemForBranch(branch.slug, seed * 89 + 17);
        expect(problem.branchSlug).toBe(branch.slug);
        expect(problem.hints.length).toBe(2);
        expect(problem.steps.length).toBeGreaterThanOrEqual(2);
        expect(
          areAnswersEquivalent(problem.expectedAnswer, problem.expectedAnswer, problem.answerKind),
          `Failed self-equivalence for ${branch.slug} seed ${seed}`,
        ).toBe(true);
      }
    }
  });

  it('keeps specialized branch pools isolated without cross-branch leakage', () => {
    for (let seed = 1; seed <= 10; seed += 1) {
      const la = generateProblemForBranch(
        'linear_algebra_with_computer_science_applications',
        seed * 41,
      );
      expect(la.topic.toLowerCase()).not.toContain('combinat');

      const gt = generateProblemForBranch('game_theory', seed * 53);
      expect(gt.topic.toLowerCase()).not.toContain('rule of 72');

      const geo = generateProblemForBranch('geometry', seed * 67);
      expect(geo.topic.toLowerCase()).not.toContain('unit circle');

      const mvc = generateProblemForBranch('multivariable_calculus', seed * 79);
      expect(mvc.topic.toLowerCase()).toContain('partial');
    }
  });
});

describe('Custom quiz and mock exam engine', () => {
  it('builds balanced multi-branch exams and computes weak-spot analytics cleanly', () => {
    const exam = buildExam(
      ['algebra_i', 'calculus', 'linear_algebra_with_computer_science_applications'],
      6,
      501,
    );
    expect(exam.questions.length).toBe(6);

    const responses: Record<string, string> = {};
    exam.questions.forEach((q, idx) => {
      responses[q.id] = idx % 2 === 0 ? q.expectedAnswer : '999999';
    });

    const report = gradeExam(exam, responses);
    expect(report.total).toBe(6);
    expect(report.correctCount).toBe(3);
    expect(report.scorePercent).toBe(50);
    expect(report.byBranch.length).toBe(3);
    expect(report.missedBranchSlugs.length).toBeGreaterThan(0);
  });
});
