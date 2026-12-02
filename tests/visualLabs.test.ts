import { describe, it, expect } from 'vitest';
import {
  analyzeFunctionAtPoint,
  computeRiemannSum,
  describeUnitCircleAngle,
  analyzeMatrix2x2,
  normalIntervalProbability,
  solveGame2x2,
} from '../src/lib/visualLabsMath';

describe('Visual Math Labs computation engines', () => {
  it('computes accurate function values, derivatives, and Riemann sums', () => {
    const analysis = analyzeFunctionAtPoint('x^2', 3);
    expect(analysis.ok).toBe(true);
    if (analysis.ok) {
      expect(analysis.value).toBeCloseTo(9, 5);
      expect(analysis.derivative).toBeCloseTo(6, 4);
    }

    const integral = computeRiemannSum('3*x^2', 0, 2, 40);
    expect(integral.ok).toBe(true);
    if (integral.ok) {
      expect(integral.area).toBeCloseTo(8, 2);
      expect(integral.rectangles.length).toBe(40);
    }
  });

  it('returns exact radical values and ASTC quadrants on the unit circle', () => {
    const deg60 = describeUnitCircleAngle(60);
    expect(deg60.radianLatex).toBe('\\frac{\\pi}{3}');
    expect(deg60.sinExact).toBe('\\frac{\\sqrt{3}}{2}');
    expect(deg60.cosExact).toBe('\\frac{1}{2}');
    expect(deg60.quadrant).toBe('Quadrant I (All positive)');

    const deg150 = describeUnitCircleAngle(150);
    expect(deg150.sinExact).toBe('\\frac{1}{2}');
    expect(deg150.cosExact).toBe('-\\frac{\\sqrt{3}}{2}');
    expect(deg150.quadrant).toBe('Quadrant II (Sine positive)');
  });

  it('computes 2x2 matrix determinant, trace, eigenvalues, and inverse', () => {
    const res = analyzeMatrix2x2(5, 2, 2, 2);
    expect(res.determinant).toBe(6);
    expect(res.trace).toBe(7);
    expect(res.realEigenvalues).toEqual([6, 1]);
    expect(res.inverse).not.toBeNull();
    if (res.inverse) {
      expect(res.inverse[0][0]).toBeCloseTo(2 / 6, 5);
      expect(res.inverse[0][1]).toBeCloseTo(-2 / 6, 5);
    }

    const singular = analyzeMatrix2x2(2, 4, 1, 2);
    expect(singular.determinant).toBe(0);
    expect(singular.inverse).toBeNull();
  });

  it('computes Normal distribution interval probabilities matching 68-95-99.7', () => {
    expect(normalIntervalProbability(0, 1, -1, 1)).toBeCloseTo(0.6827, 3);
    expect(normalIntervalProbability(0, 1, -2, 2)).toBeCloseTo(0.9545, 3);
    expect(normalIntervalProbability(100, 15, 85, 115)).toBeCloseTo(0.6827, 3);
  });

  it('identifies pure Nash equilibria in Prisoner Dilemma and mixed equilibrium in Matching Pennies', () => {
    const prisoner = solveGame2x2([
      [[-1, -1], [-3, 0]],
      [[0, -3], [-2, -2]],
    ]);
    expect(prisoner.pureNash).toEqual([[1, 1]]);

    const pennies = solveGame2x2([
      [[1, -1], [-1, 1]],
      [[-1, 1], [1, -1]],
    ]);
    expect(pennies.pureNash).toEqual([]);
    expect(pennies.mixedNash).not.toBeNull();
    if (pennies.mixedNash) {
      expect(pennies.mixedNash.pRow0).toBeCloseTo(0.5, 4);
      expect(pennies.mixedNash.qCol0).toBeCloseTo(0.5, 4);
    }
  });
});
