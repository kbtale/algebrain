import { BRANCHES } from '../data/branches';
import { areAnswersEquivalent } from './mathEval';
import { generateProblemForBranch, type PracticeProblem } from './problemGenerator';

export interface ExamQuestion extends PracticeProblem {
  branchSlug: string;
  branchName: string;
}

export interface BuiltExam {
  id: string;
  branchSlugs: string[];
  questions: ExamQuestion[];
}

export interface BranchExamBreakdown {
  branchSlug: string;
  branchName: string;
  correct: number;
  total: number;
  percent: number;
}

export interface GradedQuestion extends ExamQuestion {
  userAnswer: string;
  isCorrect: boolean;
}

export interface ExamReport {
  correctCount: number;
  total: number;
  scorePercent: number;
  byBranch: BranchExamBreakdown[];
  missedBranchSlugs: string[];
  questions: GradedQuestion[];
}

export function buildExam(
  branchSlugs: string[],
  questionCount: number,
  seed: number = 1001,
): BuiltExam {
  const validSlugs = branchSlugs.filter((slug) => BRANCHES.some((b) => b.slug === slug));
  const pool = validSlugs.length > 0 ? validSlugs : ['algebra_i'];
  const nameBySlug = new Map(BRANCHES.map((b) => [b.slug, b.name]));
  const total = Math.max(1, Math.min(25, Math.round(questionCount)));

  const questions: ExamQuestion[] = [];
  for (let i = 0; i < total; i += 1) {
    const slug = pool[i % pool.length];
    const generated = generateProblemForBranch(slug, seed + i * 149 + 31);
    questions.push({
      ...generated,
      id: `exam-q-${i + 1}-${slug}`,
      branchSlug: slug,
      branchName: nameBySlug.get(slug) ?? slug,
    });
  }

  return {
    id: `exam-${seed}`,
    branchSlugs: pool,
    questions,
  };
}

export function gradeExam(
  exam: BuiltExam,
  responses: Record<string, string>,
): ExamReport {
  const graded: GradedQuestion[] = exam.questions.map((q) => {
    const userAnswer = (responses[q.id] ?? '').trim();
    const isCorrect = areAnswersEquivalent(userAnswer, q.expectedAnswer, q.answerKind);
    return {
      ...q,
      userAnswer,
      isCorrect,
    };
  });

  const correctCount = graded.filter((q) => q.isCorrect).length;
  const total = graded.length;
  const scorePercent = total > 0 ? Math.round((correctCount / total) * 100) : 0;

  const branchStats = new Map<string, { name: string; correct: number; total: number }>();
  for (const q of graded) {
    const entry = branchStats.get(q.branchSlug) ?? {
      name: q.branchName,
      correct: 0,
      total: 0,
    };
    entry.total += 1;
    if (q.isCorrect) entry.correct += 1;
    branchStats.set(q.branchSlug, entry);
  }

  const byBranch: BranchExamBreakdown[] = [...branchStats.entries()]
    .map(([branchSlug, stats]) => ({
      branchSlug,
      branchName: stats.name,
      correct: stats.correct,
      total: stats.total,
      percent: Math.round((stats.correct / stats.total) * 100),
    }))
    .sort((a, b) => a.percent - b.percent);

  const missedBranchSlugs = byBranch
    .filter((b) => b.correct < b.total)
    .map((b) => b.branchSlug);

  return {
    correctCount,
    total,
    scorePercent,
    byBranch,
    missedBranchSlugs,
    questions: graded,
  };
}
