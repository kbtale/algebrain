import { useState, type FormEvent } from 'react';
import { Field, FieldLabel } from '@ui-sdk/react/field';
import { Input } from '@ui-sdk/react/input';
import { CheckCircle2, XCircle } from 'lucide-react';
import type { LessonSection } from '../data/curriculum';
import { advice, recordMistake } from '../lib/journal';
import { lessonProblem, matchesLessonAnswer } from '../lib/lessonPractice';
import { MathBlock } from './MathBlock';
import { ActionButton } from './ui/ActionButton';
import { Surface } from './ui/Surface';

interface PracticeSolverProps {
  branchSlug: string;
  branchName: string;
  section: LessonSection;
  onMiss: () => void;
  onSolved?: () => void;
}

export function PracticeSolver({
  branchSlug,
  branchName,
  section,
  onSolved,
  onMiss,
}: PracticeSolverProps) {
  const [turn, setTurn] = useState(0);
  const problem = lessonProblem(branchSlug, section, turn);
  const [missed, setMissed] = useState(false);
  const [answer, setAnswer] = useState('');
  const [status, setStatus] = useState<'idle' | 'correct' | 'incorrect'>('idle');
  const [hintLevel, setHintLevel] = useState<0 | 1 | 2>(0);
  const [showSolution, setShowSolution] = useState(false);
  const [streak, setStreak] = useState(0);
  const [solvedCount, setSolvedCount] = useState(0);

  function loadNextProblem() {
    setTurn(turn + 1);
    const needsHelp = missed || status === 'incorrect';
    setMissed(false);
    setAnswer('');
    setStatus('idle');
    setHintLevel(needsHelp ? 1 : 0);
    setShowSolution(false);
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!answer.trim() || status === 'correct') return;

    const ok = matchesLessonAnswer(problem, answer);
    if (ok) {
      setStreak((s) => s + 1);
      setSolvedCount((c) => c + 1);
      onSolved?.();
      setStatus('correct');
      setShowSolution(true);
    } else {
      recordMistake({
        topic: section.title,
        sectionId: section.id,
        question: problem.prompt,
        formula: problem.formula,
        submitted: answer,
        expected: problem.expectedAnswer,
        guidance: advice(section.id, problem, answer),
      });
      if (!missed) onMiss();
      else setHintLevel(2);
      setMissed(true);
      setStatus('incorrect');
      setStreak(0);
    }
  }

  return (
    <div className="ds-prose space-y-5">
      <div className="flex flex-wrap items-baseline justify-between gap-3 border-b ds-divider pb-3">
        <div>
          <h2 className="text-lg font-bold ds-ink">{problem.topic}</h2>
          <p className="text-xs font-medium ds-muted">{branchName}</p>
        </div>

        <div className="flex items-center gap-4 text-xs font-semibold tabular-nums ds-muted">
          <span>
            Streak <strong className="ds-ink">{streak}</strong>
          </span>
          <span>
            Solved <strong className="ds-success">{solvedCount}</strong>
          </span>
        </div>
      </div>

      <Surface variant="tinted" className="space-y-3 p-5">
        <p className="text-sm font-semibold ds-ink">{problem.prompt}</p>
        <Surface variant="formula" className="py-3">
          <MathBlock expression={problem.formula} display className="text-lg" />
        </Surface>
      </Surface>

      <form onSubmit={handleSubmit} className="space-y-4">
        {problem.choices ? (
          <div className="space-y-3">
            <div className="grid gap-2">
              {problem.choices.map((choice) => (
                <ActionButton
                  key={choice}
                  variant="secondary"
                  disabled={status === 'correct'}
                  aria-pressed={choice === answer}
                  className="justify-start whitespace-normal text-left leading-snug py-3"
                  onClick={() => {
                    setAnswer(choice);
                    setStatus('idle');
                  }}
                >
                  {choice}
                </ActionButton>
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              <ActionButton type="submit" variant="primary" disabled={!answer}>
                Check answer
              </ActionButton>
              <ActionButton type="button" variant="secondary" onClick={loadNextProblem}>
                New problem
              </ActionButton>
            </div>
          </div>
        ) : (
          <Field name="practice-answer">
            <FieldLabel className="block text-sm font-bold ds-ink">Answer</FieldLabel>
            <div className="mt-2 flex flex-wrap gap-2.5">
              <Input
                value={answer}
                onValueChange={(val) => {
                  setAnswer(val);
                  if (status !== 'idle') setStatus('idle');
                }}
                readOnly={status === 'correct'}
                required
                placeholder="Enter a number or fraction…"
                autoComplete="off"
                spellCheck={false}
                className="ds-input min-w-52 flex-1"
              />
              <ActionButton type="submit" variant="primary">
                Check answer
              </ActionButton>
              <ActionButton type="button" variant="secondary" onClick={loadNextProblem}>
                New problem
              </ActionButton>
            </div>
          </Field>
        )}
      </form>

      {status === 'correct' && (
        <Surface
          variant="success"
          role="status"
          aria-live="polite"
          className="flex flex-wrap items-center justify-between gap-3 p-4"
        >
          <div className="flex items-center gap-2 text-sm font-semibold">
            <CheckCircle2 className="h-5 w-5 shrink-0 ds-success" aria-hidden="true" />
            Correct. Equivalent to {problem.expectedAnswer}.
          </div>
          <ActionButton variant="primary" size="sm" onClick={loadNextProblem}>
            Next problem
          </ActionButton>
        </Surface>
      )}

      {status === 'incorrect' && (
        <Surface
          variant="danger"
          role="alert"
          aria-live="polite"
          className="flex items-start gap-2.5 p-4 text-sm"
        >
          <XCircle className="mt-0.5 h-5 w-5 shrink-0 ds-danger" aria-hidden="true" />
          <span>Try again. {advice(section.id, problem, answer)}</span>
        </Surface>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <ActionButton
          variant="secondary"
          size="sm"
          disabled={hintLevel >= 2}
          onClick={() => setHintLevel((lvl) => (lvl < 2 ? ((lvl + 1) as 1 | 2) : 2))}
        >
          {hintLevel === 0
            ? 'Show strategy hint'
            : hintLevel === 1
              ? 'Show setup hint'
              : 'All hints shown'}
        </ActionButton>

        <ActionButton
          variant="ghost"
          size="sm"
          onClick={() => setShowSolution((prev) => !prev)}
        >
          {showSolution ? 'Hide derivation' : 'Show derivation'}
        </ActionButton>
      </div>

      {hintLevel >= 1 && (
        <div className="space-y-2">
          <Surface variant="warning" className="p-3.5 text-sm">
            <strong className="ds-warning">Strategy hint: </strong>
            {problem.hints[0]}
          </Surface>
          {hintLevel >= 2 && (
            <Surface variant="warning" className="p-3.5 text-sm">
              <strong className="ds-warning">Setup hint: </strong>
              {problem.hints[1]}
            </Surface>
          )}
        </div>
      )}

      {showSolution && (
        <section className="space-y-3 border-t ds-divider pt-4">
          <h3 className="text-sm font-bold ds-ink">Worked derivation</h3>
          <ol className="space-y-2 text-sm ds-ink">
            {problem.steps.map((step, index) => (
              <li key={step} className="flex items-start gap-2.5">
                <span className="ds-tinted mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs font-bold ds-accent tabular-nums">
                  {index + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
            <span className="text-xs font-medium ds-success">{problem.mentalNote}</span>
            <span className="text-sm font-bold ds-success">Answer: {problem.expectedAnswer}</span>
          </div>
        </section>
      )}
    </div>
  );
}
