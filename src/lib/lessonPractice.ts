import { CURRICULUM_BY_SLUG, type LessonSection } from '../data/curriculum';
import { areAnswersEquivalent } from './mathEval';

export interface LessonProblem {
  topic: string;
  prompt: string;
  formula: string;
  hints: string[];
  steps: string[];
  expectedAnswer: string;
  mentalNote: string;
  choices?: string[];
}

function rotate(values: string[], shift: number) {
  const offset = shift % values.length;
  return [...values.slice(offset), ...values.slice(0, offset)];
}

export function lessonProblem(branch: string, section: LessonSection, turn: number): LessonProblem {
  const base = {
    topic: section.title,
    formula: section.formula,
    mentalNote: section.mentalTrick,
    hints: [section.intuition, section.workedSteps[0]],
    steps: section.workedSteps,
  };
  const a = 2 + (turn % 8);
  const b = 3 + (turn % 5);
  if (section.id === 'alg1-1-1') {
    const m = turn % 2 ? -a : a;
    const end = b + m * a;
    return {
      ...base,
      prompt: 'Find the slope of the line through these points.',
      formula: '(1,' + b + '),\\quad (' + (1 + a) + ',' + end + ')',
      expectedAnswer: String(m),
      hints: [
        'Divide the change in y by the change in x. Keep the points in the same order.',
        'The vertical change is ' + end + ' − ' + b + '. The horizontal change is ' + a + '.',
      ],
      steps: [
        'Rise = ' + end + ' − ' + b + ' = ' + (end - b),
        'Run = ' + (1 + a) + ' − 1 = ' + a,
        'Slope = ' + (end - b) + ' / ' + a + ' = ' + m,
      ],
    };
  }
  if (section.id === 'geo-1-2') {
    const power = turn % 2 ? 2 : 3;
    return {
      ...base,
      prompt:
        'Every edge grows by a factor of ' +
        a +
        '. What is the multiplier for ' +
        (power === 2 ? 'area?' : 'volume?'),
      formula: 'k = ' + a,
      expectedAnswer: String(a ** power),
      hints: [
        'Count the dimensions that change.',
        'Multiply ' + a + ' by itself across ' + power + ' dimensions.',
      ],
      steps: [
        'The length multiplier is ' + a + '.',
        Array(power).fill(a).join(' × ') + ' = ' + a ** power,
      ],
    };
  }
  if (section.id === 'geo-1-1') {
    return {
      ...base,
      prompt: 'How long is the hypotenuse of this right triangle?',
      formula: 'a=' + 3 * a + ',\\quad b=' + 4 * a,
      expectedAnswer: String(5 * a),
      hints: ['Use the Pythagorean theorem.', 'Square both lengths before adding.'],
      steps: [
        'Add the squares to get ' + 25 * a * a + '.',
        'Take the positive square root to get ' + 5 * a + '.',
      ],
    };
  }
  if (section.id === 'fom-1-1' || section.id === 'fom-1-2') {
    const add = section.id === 'fom-1-1';
    const x = 10 * a + 8,
      y = 10 * b + 5;
    return {
      ...base,
      prompt: add ? 'Add by compensation.' : 'Multiply by doubling and halving.',
      formula: x + (add ? '+' : '\\times ') + y,
      expectedAnswer: String(add ? x + y : x * y),
      hints: [section.intuition, add ? 'Round up by two.' : 'Halve the even number.'],
      steps: [
        add ? x + 2 + ' + ' + y + ' − 2 = ' + (x + y) : x / 2 + ' × ' + y * 2 + ' = ' + x * y,
      ],
    };
  }
  const check = section.conceptCheck;
  if (turn % 3 === 1)
    return {
      ...base,
      prompt: check.question,
      expectedAnswer: check.options[check.correctIndex],
      choices: rotate(check.options, turn),
      steps: [check.explanation],
      hints: [section.summary, section.intuition],
    };
  const challenge =
    turn % 3 === 2 && !section.challengeExample.prompt.startsWith('Verify and extend');
  const prompt = challenge ? section.challengeExample.prompt : section.workedExamplePrompt;
  const answer = challenge ? section.challengeExample.answer : section.workedAnswer;
  const steps = challenge ? section.challengeExample.steps : section.workedSteps;
  const peers = CURRICULUM_BY_SLUG[branch].chapters
    .flatMap((c) => c.sections)
    .filter((l) => l.id !== section.id);
  if (turn % 3 === 2 && !challenge) {
    return {
      ...base,
      prompt: 'Which strategy applies to this task? ' + section.workedExamplePrompt,
      choices: rotate(
        [...new Set([section.intuition, ...peers.map((p) => p.intuition)])].slice(0, 3),
        turn,
      ),
      expectedAnswer: section.intuition,
      hints: [section.summary, section.mentalTrick],
    };
  }
  const numeric = /^-?\d+(\.\d+)?(\/\d+)?$/.test(answer);
  const choices = numeric
    ? undefined
    : rotate([...new Set([answer, ...peers.map((l) => l.workedAnswer)])].slice(0, 3), turn + 1);
  return {
    ...base,
    prompt,
    steps,
    expectedAnswer: answer,
    choices,
    hints: [section.intuition, steps[0]],
  };
}

export function matchesLessonAnswer(problem: LessonProblem, answer: string) {
  return problem.choices
    ? answer === problem.expectedAnswer
    : areAnswersEquivalent(answer, problem.expectedAnswer, 'numeric', 1e-6);
}
