import { z } from 'zod';
import { areAnswersEquivalent } from './mathEval';
import type { LessonProblem } from './lessonPractice';

const entry = z.object({
  topic: z.string(),
  question: z.string(),
  submitted: z.string(),
  expected: z.string(),
  guidance: z.string(),
  sectionId: z.string().optional(),
  formula: z.string().optional(),
});
export type Mistake = z.infer<typeof entry>;
const key = 'algebrain:mistakes:v1';

export function readMistakes(): Mistake[] {
  try {
    return entry.array().parse(JSON.parse(localStorage.getItem(key) ?? '[]'));
  } catch {
    return [];
  }
}

export function recordMistake(mistake: Mistake) {
  try {
    localStorage.setItem(key, JSON.stringify([mistake, ...readMistakes()].slice(0, 200)));
  } catch {
    return;
  }
}

export function clearMistakes() {
  try {
    localStorage.removeItem(key);
  } catch {
    return;
  }
}

export function advice(sectionId: string, problem: LessonProblem, answer: string) {
  if (!problem.choices) {
    const value = Number(problem.expectedAnswer);
    if (value && areAnswersEquivalent(answer, String(-value)))
      return 'The magnitude is right. Check which direction is positive.';
    if (sectionId === 'alg1-1-1' && areAnswersEquivalent(answer, String(1 / value)))
      return 'You divided run by rise. Try vertical change divided by horizontal change.';
    if (sectionId === 'geo-1-2' && areAnswersEquivalent(answer, String(Math.cbrt(value) ** 2)))
      return 'That is the area multiplier. Volume scales in three dimensions.';
  }
  return problem.hints[0];
}
