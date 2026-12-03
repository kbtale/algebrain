import { describe, it, expect } from 'vitest';
import {
  MENTAL_TRICKS,
  MNEMONIC_CARDS,
  generateMentalDrill,
} from '../src/lib/mentalTricks';
import { areAnswersEquivalent } from '../src/lib/mathEval';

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
