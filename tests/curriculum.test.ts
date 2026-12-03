import { describe, it, expect } from 'vitest';
import { BRANCHES } from '../src/data/branches';
import {
  CURRICULUM_BY_SLUG,
  getPrerequisites,
  getUnlockedBranches,
  getAllSectionsIndex,
  getCurriculumStats,
} from '../src/data/curriculum';
import { PLACEMENT_QUESTIONS, evaluatePlacement } from '../src/lib/placement';

describe('Algebrain curriculum architecture and prerequisite graph', () => {
  it('provides structured chapters and sections for all 29 branches', () => {
    for (const branch of BRANCHES) {
      const entry = CURRICULUM_BY_SLUG[branch.slug];
      expect(entry, `Missing curriculum for ${branch.slug}`).toBeDefined();
      expect(entry.tier).toBeGreaterThanOrEqual(1);
      expect(entry.tier).toBeLessThanOrEqual(4);
      expect(entry.chapters.length).toBeGreaterThanOrEqual(2);
      for (const chapter of entry.chapters) {
        expect(chapter.sections.length).toBeGreaterThanOrEqual(2);
        for (const section of chapter.sections) {
          expect(section.formula.length).toBeGreaterThan(0);
          expect(section.intuition.length).toBeGreaterThan(10);
          expect(section.mentalTrick.length).toBeGreaterThan(10);
          expect(section.workedSteps.length, `Section ${section.id}`).toBeGreaterThanOrEqual(2);
          expect(section.deepExplanation.length, `Deep explanation ${section.id}`).toBeGreaterThanOrEqual(2);
          expect(section.commonPitfalls.length, `Pitfalls ${section.id}`).toBeGreaterThanOrEqual(2);
          expect(section.conceptCheck.options.length, `Concept check ${section.id}`).toBeGreaterThanOrEqual(3);
          expect(section.conceptCheck.correctIndex).toBeGreaterThanOrEqual(0);
          expect(section.conceptCheck.correctIndex).toBeLessThan(section.conceptCheck.options.length);
          expect(section.challengeExample.steps.length, `Challenge ${section.id}`).toBeGreaterThanOrEqual(2);
        }
      }
    }
  });

  it('has valid acyclic prerequisite edges across all branches', () => {
    const validSlugs = new Set(BRANCHES.map((b) => b.slug));

    for (const branch of BRANCHES) {
      const entry = CURRICULUM_BY_SLUG[branch.slug];
      for (const prereq of entry.prerequisites) {
        expect(validSlugs.has(prereq), `Unknown prerequisite ${prereq} on ${branch.slug}`).toBe(true);
      }
    }

    const visiting = new Set<string>();
    const visited = new Set<string>();

    function hasCycle(slug: string): boolean {
      if (visiting.has(slug)) return true;
      if (visited.has(slug)) return false;
      visiting.add(slug);
      const entry = CURRICULUM_BY_SLUG[slug];
      for (const prereq of entry.prerequisites) {
        if (hasCycle(prereq)) return true;
      }
      visiting.delete(slug);
      visited.add(slug);
      return false;
    }

    for (const branch of BRANCHES) {
      expect(hasCycle(branch.slug), `Cycle detected at ${branch.slug}`).toBe(false);
    }

    expect(getPrerequisites('calculus').map((b) => b.slug)).toContain('pre_calculus');
    expect(getUnlockedBranches('algebra_i').map((b) => b.slug)).toContain('algebra_ii');
  });

  it('indexes searchable sections across the entire curriculum including expanded core branches', () => {
    const sections = getAllSectionsIndex();
    const stats = getCurriculumStats();
    expect(stats.branches).toBe(29);
    expect(stats.chapters).toBeGreaterThanOrEqual(76);
    expect(stats.sections).toBeGreaterThanOrEqual(152);
    expect(sections.length).toBe(stats.sections);
    expect(sections.some((s) => s.title.toLowerCase().includes('chain rule'))).toBe(true);
    expect(sections.some((s) => s.title.toLowerCase().includes('eigen'))).toBe(true);

    const expandedBranches = [
      'fundamentals_of_math',
      'algebra_i',
      'geometry',
      'trigonometry',
      'calculus',
      'linear_algebra_with_computer_science_applications',
      'discrete_mathematics',
      'statistics_and_probability',
      'game_theory',
    ];
    for (const slug of expandedBranches) {
      expect(CURRICULUM_BY_SLUG[slug].chapters.length, `Chapters for ${slug}`).toBeGreaterThanOrEqual(4);
    }
  });

  it('evaluates placement diagnostic scores into tailored branch recommendations', () => {
    expect(PLACEMENT_QUESTIONS.length).toBe(6);

    const beginner = evaluatePlacement({});
    expect(beginner.recommendedBranchSlug).toBe('fundamentals_of_math');

    const algebraReady = evaluatePlacement({
      q1: PLACEMENT_QUESTIONS[0].correctOptionId,
      q2: PLACEMENT_QUESTIONS[1].correctOptionId,
    });
    expect(algebraReady.recommendedBranchSlug).toBe('algebra_ii');

    const perfectAnswers: Record<string, string> = {};
    for (const q of PLACEMENT_QUESTIONS) {
      perfectAnswers[q.id] = q.correctOptionId;
    }
    const advanced = evaluatePlacement(perfectAnswers);
    expect(['multivariable_calculus', 'linear_algebra_with_computer_science_applications']).toContain(
      advanced.recommendedBranchSlug,
    );
  });
});
