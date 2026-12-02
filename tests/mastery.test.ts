import { describe, it, expect, beforeEach } from 'vitest';
import {
  createEmptyMasteryState,
  recordSectionPractice,
  getDueReviewSections,
  getBranchCompletionPercent,
  getMasterySummary,
  exportMasteryJson,
  importMasteryJson,
} from '../src/lib/mastery';

describe('Adaptive mastery and spaced-repetition engine', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('advances mastery levels, awards XP, and expands spaced review intervals on success', () => {
    const baseTime = Date.UTC(2026, 0, 1);
    let state = createEmptyMasteryState();

    state = recordSectionPractice(state, 'alg1-1-1', 'success', baseTime);
    expect(state.sections['alg1-1-1'].level).toBe(1);
    expect(state.sections['alg1-1-1'].intervalDays).toBe(1);
    expect(state.totalXp).toBe(25);

    state = recordSectionPractice(state, 'alg1-1-1', 'success', baseTime + 86400000);
    expect(state.sections['alg1-1-1'].level).toBe(2);
    expect(state.sections['alg1-1-1'].intervalDays).toBe(3);
    expect(state.totalXp).toBe(50);

    state = recordSectionPractice(state, 'alg1-1-1', 'needs-review', baseTime + 2 * 86400000);
    expect(state.sections['alg1-1-1'].intervalDays).toBe(1);
    expect(state.sections['alg1-1-1'].level).toBe(1);
  });

  it('surfaces due review sections accurately based on current timestamp', () => {
    const day0 = Date.UTC(2026, 0, 1);
    let state = createEmptyMasteryState();
    state = recordSectionPractice(state, 'calc-1-1', 'success', day0);

    expect(getDueReviewSections(state, day0 + 12 * 3600 * 1000)).toEqual([]);
    expect(getDueReviewSections(state, day0 + 25 * 3600 * 1000).map((r) => r.sectionId)).toEqual([
      'calc-1-1',
    ]);
  });

  it('computes branch completion percentages and overall summary cleanly', () => {
    const now = Date.UTC(2026, 0, 1);
    let state = createEmptyMasteryState();
    state = recordSectionPractice(state, 'alg1-1-1', 'mastered', now);
    state = recordSectionPractice(state, 'alg1-1-2', 'mastered', now);

    const pct = getBranchCompletionPercent(state, 'algebra_i');
    expect(pct).toBe(50);

    const summary = getMasterySummary(state, now);
    expect(summary.masteredSections).toBe(2);
    expect(summary.totalXp).toBeGreaterThanOrEqual(80);
  });

  it('validates JSON export and import safely via Zod schema', () => {
    const now = Date.UTC(2026, 0, 1);
    const state = recordSectionPractice(createEmptyMasteryState(), 'la-1-1', 'mastered', now);
    const raw = exportMasteryJson(state);

    const parsed = importMasteryJson(raw);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.state.sections['la-1-1'].level).toBe(4);
      expect(parsed.state.totalXp).toBe(state.totalXp);
    }

    const bad = importMasteryJson('{"totalXp": "corrupted"}');
    expect(bad.ok).toBe(false);
  });
});
