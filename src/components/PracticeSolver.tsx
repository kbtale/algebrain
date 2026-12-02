import { useState, type FormEvent } from 'react';
import { Button } from '@ui-sdk/react/button';
import { Field, FieldLabel } from '@ui-sdk/react/field';
import { Input } from '@ui-sdk/react/input';
import {
  CheckCircle2,
  Eye,
  Flame,
  HelpCircle,
  RefreshCw,
  XCircle,
  Zap,
} from 'lucide-react';
import type { PathwayId } from '../data/branches';
import { areAnswersEquivalent } from '../lib/mathEval';
import { generateProblemForPathway, type PracticeProblem } from '../lib/problemGenerator';
import { MathBlock } from './MathBlock';

interface PracticeSolverProps {
  pathway: PathwayId;
  branchName: string;
  onSolved?: () => void;
}

export function PracticeSolver({ pathway, branchName, onSolved }: PracticeSolverProps) {
  const [seedCounter, setSeedCounter] = useState(1);
  const [problem, setProblem] = useState<PracticeProblem>(() =>
    generateProblemForPathway(pathway, 101),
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
    setProblem(generateProblemForPathway(pathway, nextCounter * 137 + 41));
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
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sky-900/10 pb-4">
        <div>
          <div className="text-xs font-semibold tracking-wide text-[#0369a1] uppercase">
            {branchName} · Interactive Step Practice
          </div>
          <h3 className="mt-1 text-lg font-bold text-[#0b1f33]">{problem.topic}</h3>
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold">
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-amber-800 border border-amber-500/30">
            <Flame className="h-3.5 w-3.5" aria-hidden="true" />
            Streak: {streak}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-3 py-1 text-[#0f766e] border border-teal-700/20">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            Solved: {solvedCount}
          </span>
        </div>
      </div>

      <div className="rounded-2xl border border-sky-900/12 bg-sky-50/85 p-5">
        <p className="text-sm font-semibold text-[#0b1f33]">{problem.prompt}</p>
        <div className="mt-3 overflow-x-auto rounded-xl bg-white/95 px-4 py-3 text-center shadow-inner">
          <MathBlock expression={problem.formula} display className="text-lg text-[#0b1f33]" />
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <Field name="practice-answer">
          <FieldLabel className="block text-xs font-semibold tracking-wide text-[#2d4a66] uppercase">
            Your Answer (exact fractions, decimals, or equivalent expressions accepted)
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
              className="min-h-11 flex-1 min-w-52 rounded-xl border border-sky-900/20 bg-white/95 px-4 py-2.5 text-sm font-medium text-[#0b1f33] placeholder:text-[#5c7894] focus:border-[#0284c7] focus:outline-none"
            />
            <Button
              type="submit"
              className="aero-btn-primary min-h-11 rounded-xl px-5 py-2.5 text-sm font-semibold cursor-pointer"
            >
              Check Answer
            </Button>
            <Button
              type="button"
              onClick={loadNextProblem}
              className="aero-btn-glass inline-flex min-h-11 items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-semibold cursor-pointer"
            >
              <RefreshCw className="h-4 w-4 text-[#0369a1]" aria-hidden="true" />
              New Problem
            </Button>
          </div>
        </Field>
      </form>

      {status === 'correct' && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-600/30 bg-emerald-50/90 p-4 text-emerald-950"
        >
          <div className="flex items-center gap-2 text-sm font-bold">
            <CheckCircle2 className="h-5 w-5 text-emerald-600" aria-hidden="true" />
            Correct! Equivalent to {problem.displayAnswer}.
          </div>
          <Button
            onClick={loadNextProblem}
            className="aero-btn-primary rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer"
          >
            Next Problem
          </Button>
        </div>
      )}

      {status === 'incorrect' && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-rose-500/30 bg-rose-50/90 p-4 text-sm text-rose-950"
        >
          <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" aria-hidden="true" />
          <div>
            <span className="font-bold">Not quite yet.</span> Try revealing a progressive hint below
            or check your signs and arithmetic, then submit again.
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <Button
          disabled={hintLevel >= 2}
          onClick={() => setHintLevel((lvl) => (lvl < 2 ? ((lvl + 1) as 1 | 2) : 2))}
          className="aero-btn-glass inline-flex min-h-10 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold disabled:opacity-50 cursor-pointer"
        >
          <HelpCircle className="h-3.5 w-3.5 text-[#0369a1]" aria-hidden="true" />
          {hintLevel === 0 ? 'Show Hint 1 (Strategy)' : hintLevel === 1 ? 'Show Hint 2 (Setup)' : 'All Hints Shown'}
        </Button>

        <Button
          onClick={() => setShowSolution((prev) => !prev)}
          className="aero-btn-glass inline-flex min-h-10 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold cursor-pointer"
        >
          <Eye className="h-3.5 w-3.5 text-[#0369a1]" aria-hidden="true" />
          {showSolution ? 'Hide Worked Derivation' : 'Reveal Worked Derivation'}
        </Button>
      </div>

      {hintLevel >= 1 && (
        <div className="space-y-2">
          <div className="rounded-xl border border-amber-500/30 bg-amber-50/85 p-3.5 text-sm text-[#0b1f33]">
            <span className="font-bold text-amber-900">Hint 1 (Strategy): </span>
            {problem.hints[0]}
          </div>
          {hintLevel >= 2 && (
            <div className="rounded-xl border border-amber-500/30 bg-amber-50/85 p-3.5 text-sm text-[#0b1f33]">
              <span className="font-bold text-amber-900">Hint 2 (Setup): </span>
              {problem.hints[1]}
            </div>
          )}
        </div>
      )}

      {showSolution && (
        <div className="space-y-3 rounded-2xl border border-sky-900/12 bg-white/95 p-5">
          <div className="text-xs font-semibold tracking-wide text-[#0369a1] uppercase">
            Worked Step-by-Step Derivation
          </div>
          <ol className="space-y-2 text-sm text-[#0b1f33]">
            {problem.steps.map((step, index) => (
              <li key={step} className="flex items-start gap-2.5">
                <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sky-100 text-xs font-bold text-[#0369a1]">
                  {index + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-sky-900/10 pt-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0f766e]">
              <Zap className="h-3.5 w-3.5" aria-hidden="true" />
              {problem.mentalNote}
            </span>
            <span className="rounded-lg bg-teal-50 px-3 py-1 text-xs font-bold text-[#0f766e]">
              Answer: {problem.displayAnswer}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
