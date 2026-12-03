import { describe, it, expect } from 'vitest';
import { BRANCHES } from '../src/data/branches';
import { CURRICULUM_BY_SLUG } from '../src/data/curriculum';
import { buildBranchCheatSheetMarkdown } from '../src/lib/cheatSheet';
import { createEmptyNotebook, saveSectionNote } from '../src/lib/studyNotebook';

describe('Branch cheat sheet export builder', () => {
  it('compiles chapters, formulas, mental tricks, pitfalls, and personal notes into Markdown', () => {
    const branch = BRANCHES.find((b) => b.slug === 'calculus')!;
    const curriculum = CURRICULUM_BY_SLUG.calculus;
    const firstSectionId = curriculum.chapters[0].sections[0].id;
    const notebook = saveSectionNote(
      createEmptyNotebook(),
      firstSectionId,
      'Always check units and limit behavior at endpoints.',
    );

    const markdown = buildBranchCheatSheetMarkdown(branch, curriculum, notebook);
    expect(markdown).toContain(`# Algebrain Study Guide: ${branch.name}`);
    expect(markdown).toContain('## Chapter 1:');
    expect(markdown).toContain('## Chapter 4:');
    expect(markdown).toContain('Mental Speed Trick');
    expect(markdown).toContain('Common Pitfalls');
    expect(markdown).toContain('Always check units and limit behavior at endpoints.');
    expect(markdown).not.toContain('\u2014');
  });
});
