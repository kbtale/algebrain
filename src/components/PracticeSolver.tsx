import { useState, type FormEvent } from 'react';
import { Button } from '@ui-sdk/react/button';
import { Field, FieldLabel } from '@ui-sdk/react/field';
import { Input } from '@ui-sdk/react/input';
import { CheckCircle2, XCircle } from 'lucide-react';
import { areAnswersEquivalent } from '../lib/mathEval';
import { generateProblemForBranch, type PracticeProblem } from '../lib/problemGenerator';
import { MathBlock } from './MathBlock';

interface PracticeSolverProps {
  branchSlug: string;
  branchName: string;
  onSolved?: () => void;
}

export function PracticeSolver({ branchSlug, branchName, onSolved }: PracticeSolverProps) {
  const [seedCounter, setSeedCounter] = useState(1);
  const [problem, setProblem] = useState<PracticeProblem>(() =>
    generateProblemForBranch(branchSlug, 101),
  );
  const [answer, setAnswer] = useState('');
  const [status, setStatus] = useState<'idle' | 'correct' | 'incorrect'>('idle');
  const [hintLevel, setHintLevel] = useState<0 | 1 | 2>(0);
  const [showSolution, setShowSolution] = useState(false);
  const [streak, setStreak] = useState(0);
  const [solvedCount, setSolvedCount] = useState(0);

  function loadNextProblem() {
    const nextCounter = seedCounter + 1;
    setSeedCounter(nextCounter);
    setProblem(generateProblemForBranch(branchSlug, nextCounter * 137 + 41));
    setAnswer('');
    setStatus('idle');
    setHintLevel(0);
    setShowSolution(false);
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!answer.trim()) return;

    const ok = areAnswersEquivalent(answer, problem.expectedAnswer, problem.answerKind);
    if (ok) {
      if (status !== 'correct') {
        setStreak((s) => s + 1);
        setSolvedCount((c) => c + 1);
        onSolved?.();
      }
      setStatus('correct');
      setShowSolution(true);
    } else {
      setStatus('incorrect');
      setStreak(0);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-baseline justify-between gap-3 border-b aero-divider pb-3">
        <div>
          <h3 className="text-lg font-bold aero-ink">{problem.topic}</h3>
          <p className="text-xs aero-muted">{branchName}</p>
        </div>

        <div className="flex items-center gap-4 text-xs font-semibold tabular-nums aero-muted">
          <span>
            Streak <strong className="aero-ink">{streak}</strong>
          </span>
          <span>
            Solved <strong className="aero-emerald">{solvedCount}</strong>
          </span>
        </div>
      </div>

      <div className="aero-tinted rounded-2xl border p-5">
        <p className="text-sm font-semibold aero-ink">{problem.prompt}</p>
        <div className="aero-surface mt-3 overflow-x-auto rounded-xl border px-4 py-3 text-center aero-ink">
          <MathBlock expression={problem.formula} display className="text-lg" />
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <Field name="practice-answer">
          <FieldLabel className="block text-sm font-semibold aero-ink">
            Answer
          </FieldLabel>
          <div className="mt-1.5 flex flex-wrap gap-2.5">
            <Input
              value={answer}
              onValueChange={(val) => {
                setAnswer(val);
                if (status !== 'idle') setStatus('idle');
              }}
              placeholder={problem.placeholder}
              autoComplete="off"
              spellCheck={false}
              className="aero-input min-h-11 min-w-52 flex-1 rounded-xl px-4 py-2 text-base font-medium sm:text-sm"
            />
            <Button
              type="submit"
              className="aero-btn-primary min-h-11 rounded-xl px-5 py-2 text-sm font-semibold cursor-pointer"
            >
              Check answer
            </Button>
            <Button
              type="button"
              onClick={loadNextProblem}
              className="aero-btn-glass min-h-11 rounded-xl px-4 py-2 text-sm font-semibold cursor-pointer"
            >
              New problem
            </Button>
          </div>
        </Field>
      </form>

      {status === 'correct' && (
        <div
          role="status"
          aria-live="polite"
          className="aero-callout-emerald flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4"
        >
          <div className="flex items-center gap-2 text-sm font-semibold">
            <CheckCircle2 className="h-5 w-5 shrink-0 aero-emerald" aria-hidden="true" />
            Correct. Equivalent to {problem.displayAnswer}.
          </div>
          <Button
            onClick={loadNextProblem}
            className="aero-btn-primary min-h-11 rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer"
          >
            Next problem
          </Button>
        </div>
      )}

      {status === 'incorrect' && (
        <div
          role="alert"
          aria-live="polite"
          className="aero-callout-rose flex items-start gap-2.5 rounded-2xl border p-4 text-sm"
        >
          <XCircle className="mt-0.5 h-5 w-5 shrink-0 aero-rose-text" aria-hidden="true" />
          <span>Not quite. Try a hint or review your signs and submit again.</span>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <Button
          disabled={hintLevel >= 2}
          onClick={() => setHintLevel((lvl) => (lvl < 2 ? ((lvl + 1) as 1 | 2) : 2))}
          className="aero-btn-glass min-h-11 rounded-xl px-4 py-2 text-xs font-semibold disabled:opacity-50 cursor-pointer"
        >
          {hintLevel === 0
            ? 'Show strategy hint'
            : hintLevel === 1
              ? 'Show setup hint'
              : 'All hints shown'}
        </Button>

        <Button
          onClick={() => setShowSolution((prev) => !prev)}
          className="aero-btn-glass min-h-11 rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer"
        >
          {showSolution ? 'Hide derivation' : 'Show derivation'}
        </Button>
      </div>

      {hintLevel >= 1 && (
        <div className="space-y-2">
          <div className="aero-callout-amber rounded-xl border p-3.5 text-sm">
            <strong className="aero-amber-text">Strategy hint: </strong>
            {problem.hints[0]}
          </div>
          {hintLevel >= 2 && (
            <div className="aero-callout-amber rounded-xl border p-3.5 text-sm">
              <strong className="aero-amber-text">Setup hint: </strong>
              {problem.hints[1]}
            </div>
          )}
        </div>
      )}

      {showSolution && (
        <section className="space-y-3 border-t aero-divider pt-4">
          <h4 className="text-sm font-semibold aero-ink">Worked derivation</h4>
          <ol className="space-y-2 text-sm aero-ink">
            {problem.steps.map((step, index) => (
              <li key={step} className="flex items-start gap-2.5">
                <span className="aero-tinted aero-accent mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-xs font-bold tabular-nums">
                  {index + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
            <span className="text-xs font-medium aero-emerald">{problem.mentalNote}</span>
            <span className="text-sm font-bold aero-emerald">Answer: {problem.displayAnswer}</span>
          </div>
        </section>
      )}
    </div>
  );
}
