import { describe, it, expect } from 'vitest';
import { PATHWAYS } from '../src/data/branches';
import {
  evaluateMathExpression,
  areAnswersEquivalent,
  formatExactFraction,
} from '../src/lib/mathEval';
import { generateProblemForPathway } from '../src/lib/problemGenerator';

describe('Safe mathematical expression parser and equivalence checker', () => {
  it('evaluates arithmetic, fractions, powers, constants, and functions without eval', () => {
    expect(evaluateMathExpression('2 + 3 * 4')).toBe(14);
    expect(evaluateMathExpression('(2 + 3) * 4')).toBe(20);
    expect(evaluateMathExpression('2^5 - 7')).toBe(25);
    expect(evaluateMathExpression('sqrt(81) / 3')).toBe(3);
    expect(evaluateMathExpression('sin(pi / 6)')).toBeCloseTo(0.5, 6);
    expect(evaluateMathExpression('3x^2 - 2x + 1', { x: 4 })).toBe(41);
    expect(evaluateMathExpression('2(x + 3)', { x: 5 })).toBe(16);
  });

  it('grades equivalent fractions, decimals, symbolic expressions, and unordered root pairs', () => {
    expect(areAnswersEquivalent('0.5', '1/2', 'numeric')).toBe(true);
    expect(areAnswersEquivalent('2/4', '0.5', 'numeric')).toBe(true);
    expect(areAnswersEquivalent('sqrt(3)/2', '0.866025', 'numeric')).toBe(true);
    expect(areAnswersEquivalent('0.49', '1/2', 'numeric')).toBe(false);

    expect(areAnswersEquivalent('2(x + 2)', '2x + 4', 'symbolic')).toBe(true);
    expect(areAnswersEquivalent('4 + 3*x^2 - 2x', '3x^2 - 2x + 4', 'symbolic')).toBe(true);
    expect(areAnswersEquivalent('3x^2 + 1', '3x^2 + 2', 'symbolic')).toBe(false);

    expect(areAnswersEquivalent('1/2, 2', '2, 0.5', 'pair')).toBe(true);
    expect(areAnswersEquivalent('1, 2', '2, 3', 'pair')).toBe(false);
  });

  it('safely rejects invalid or malicious input strings', () => {
    expect(() => evaluateMathExpression('process.exit(1)')).toThrow();
    expect(() => evaluateMathExpression('alert(1)')).toThrow();
    expect(areAnswersEquivalent('constructor.constructor', '5', 'numeric')).toBe(false);
    expect(areAnswersEquivalent('', '5', 'numeric')).toBe(false);
  });

  it('formats terminating and simple rational numbers cleanly as exact fractions', () => {
    expect(formatExactFraction(0.75)).toBe('3/4');
    expect(formatExactFraction(1 / 3)).toBe('1/3');
    expect(formatExactFraction(-2.5)).toBe('-5/2');
    expect(formatExactFraction(7)).toBe('7');
  });
});

describe('Parametric problem generator across all pathways', () => {
  it('generates valid solvable problems with progressive hints and derivations for every pathway', () => {
    for (const pathway of PATHWAYS) {
      for (let seed = 1; seed <= 8; seed++) {
        const problem = generateProblemForPathway(pathway.id, seed * 97 + 13);
        expect(problem.prompt.length).toBeGreaterThan(5);
        expect(problem.formula.length).toBeGreaterThan(0);
        expect(problem.hints.length).toBe(2);
        expect(problem.steps.length).toBeGreaterThanOrEqual(2);
        expect(
          areAnswersEquivalent(problem.expectedAnswer, problem.expectedAnswer, problem.answerKind),
          `Self-equivalence failed for ${pathway.id} seed ${seed}: ${problem.expectedAnswer}`,
        ).toBe(true);
      }
    }
  });
});
