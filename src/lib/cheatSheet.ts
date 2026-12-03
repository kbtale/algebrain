import type { BranchItem } from '../data/branches';
import type { BranchCurriculum } from '../data/curriculum';
import type { StudyNotebookState } from './studyNotebook';

export function buildBranchCheatSheetMarkdown(
  branch: BranchItem,
  curriculum: BranchCurriculum,
  notebook: StudyNotebookState,
): string {
  const lines: string[] = [
    `# Algebrain Study Guide: ${branch.name}`,
    '',
    `> ${branch.description}`,
    '',
    `- **Core Formula:** \`${branch.formula}\``,
    `- **Mental Hook:** ${branch.mentalHook}`,
    `- **Tier:** ${curriculum.tier} (${curriculum.track})`,
    '',
  ];

  curriculum.chapters.forEach((chapter, chIdx) => {
    lines.push(`## Chapter ${chIdx + 1}: ${chapter.title}`);
    lines.push('');
    lines.push(chapter.description);
    lines.push('');

    chapter.sections.forEach((section, secIdx) => {
      lines.push(`### ${chIdx + 1}.${secIdx + 1} ${section.title}`);
      lines.push('');
      lines.push(`- **Summary:** ${section.summary}`);
      lines.push(`- **Formula:** \`${section.formula}\``);
      lines.push(`- **Intuition:** ${section.intuition}`);
      lines.push(`- **Mental Speed Trick:** ${section.mentalTrick}`);
      lines.push('');
      lines.push('**Common Pitfalls:**');
      section.commonPitfalls.forEach((pitfall) => {
        lines.push(`- ${pitfall}`);
      });
      lines.push('');
      lines.push(`**Worked Example:** ${section.workedExamplePrompt}`);
      section.workedSteps.forEach((step, idx) => {
        lines.push(`${idx + 1}. ${step}`);
      });
      lines.push(`- **Result:** ${section.workedAnswer}`);

      const userNote = notebook.notes[section.id]?.trim();
      if (userNote) {
        lines.push('');
        lines.push(`**My Study Note:** ${userNote}`);
      }
      lines.push('');
    });
  });

  return lines.join('\n');
}

export function downloadBranchCheatSheet(
  branch: BranchItem,
  curriculum: BranchCurriculum,
  notebook: StudyNotebookState,
): void {
  const markdown = buildBranchCheatSheetMarkdown(branch, curriculum, notebook);
  const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `algebrain-${branch.slug}-study-guide.md`;
  anchor.click();
  URL.revokeObjectURL(url);
}
