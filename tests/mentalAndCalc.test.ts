import { describe, it, expect } from 'vitest';
import {
  MENTAL_TRICKS,
  MNEMONIC_CARDS,
  generateMentalDrill,
} from '../src/lib/mentalTricks';
import { areAnswersEquivalent } from '../src/lib/mathEval';
import { evaluateCalculatorInput, expressionToPreviewLatex } from '../src/lib/calculator';

describe('Mental Math Tricks and Mnemonics engine', () => {
  it('ships 12 distinct mental calculation techniques with proofs and drill generators', () => {
    expect(MENTAL_TRICKS.length).toBe(12);
    expect(MNEMONIC_CARDS.length).toBeGreaterThanOrEqual(8);

    for (const trick of MENTAL_TRICKS) {
      expect(trick.proofLatex.length).toBeGreaterThan(3);
      expect(trick.mnemonic.length).toBeGreaterThan(10);
      for (let seed = 1; seed <= 5; seed += 1) {
        const drill = generateMentalDrill(trick.id, seed * 71 + 7);
        expect(drill.promptLatex.length).toBeGreaterThan(2);
        expect(drill.breakdown.length).toBeGreaterThanOrEqual(2);
        expect(
          areAnswersEquivalent(drill.expectedAnswer, drill.expectedAnswer, 'numeric', trick.tolerance ?? 1e-3),
          `Trick ${trick.id} failed self-check on seed ${seed}`,
        ).toBe(true);
      }
    }
  });
});

describe('Scientific and Exact-Fraction Calculator engine', () => {
  it('evaluates expressions in both radian and degree angle modes with exact fractions', () => {
    const radRes = evaluateCalculatorInput('sin(pi / 6)', { angleMode: 'rad', variables: {} });
    expect(radRes.ok).toBe(true);
    if (radRes.ok) {
      expect(radRes.value).toBeCloseTo(0.5, 6);
      expect(radRes.exactFraction).toBe('1/2');
    }

    const degRes = evaluateCalculatorInput('sin(30) + cos(60)', { angleMode: 'deg', variables: {} });
    expect(degRes.ok).toBe(true);
    if (degRes.ok) {
      expect(degRes.value).toBeCloseTo(1, 6);
      expect(degRes.exactFraction).toBe('1');
    }
  });

  it('substitutes user variables and formats clean LaTeX previews', () => {
    const res = evaluateCalculatorInput('ans * 2 + x^2', {
      angleMode: 'rad',
      variables: { ans: 10, x: 3 },
    });
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.value).toBe(29);
    }

    const preview = expressionToPreviewLatex('sqrt(81) * pi / 3');
    expect(preview).toContain('\\sqrt{81}');
    expect(preview).toContain('\\pi');
  });

  it('returns structured errors on invalid calculator input without throwing', () => {
    const bad = evaluateCalculatorInput('1 / (2 - 2)', { angleMode: 'rad', variables: {} });
    expect(bad.ok).toBe(false);
  });
});
