import { useState } from 'react';
import { Button } from '@ui-sdk/react/button';
import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@ui-sdk/react/dialog';
import { CheckCircle2, ChevronRight, RotateCcw, X } from 'lucide-react';
import type { BranchItem } from '../data/branches';
import { PLACEMENT_QUESTIONS, evaluatePlacement } from '../lib/placement';
import { MathBlock } from './MathBlock';

interface PlacementDialogProps {
  branches: BranchItem[];
  onOpenBranch: (branch: BranchItem) => void;
}

export function PlacementDialog({ branches, onOpenBranch }: PlacementDialogProps) {
  const [open, setOpen] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [finished, setFinished] = useState(false);

  const currentQuestion = PLACEMENT_QUESTIONS[stepIndex];
  const result = finished ? evaluatePlacement(answers) : null;
  const recommendedBranch = result
    ? branches.find((b) => b.slug === result.recommendedBranchSlug) ?? null
    : null;
  const alternateBranches = result
    ? result.alternateBranchSlugs
        .map((slug) => branches.find((b) => b.slug === slug))
        .filter((b): b is BranchItem => Boolean(b))
    : [];

  function resetQuiz() {
    setStepIndex(0);
    setAnswers({});
    setFinished(false);
  }

  function handleSelectOption(optionId: string) {
    const nextAnswers = { ...answers, [currentQuestion.id]: optionId };
    setAnswers(nextAnswers);
    if (stepIndex + 1 < PLACEMENT_QUESTIONS.length) {
      setStepIndex(stepIndex + 1);
    } else {
      setFinished(true);
    }
  }

  function launchBranch(branch: BranchItem) {
    onOpenBranch(branch);
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger className="aero-btn-primary inline-flex min-h-11 items-center rounded-xl px-4 py-2 text-sm font-semibold cursor-pointer">
        Placement check
      </DialogTrigger>
      <DialogBackdrop />
      <DialogContent className="aero-pane overflow-y-auto rounded-2xl p-6 aero-ink">
        <div className="flex items-start justify-between gap-4">
          <div>
            <DialogTitle className="text-lg font-bold aero-ink">Placement check</DialogTitle>
            <DialogDescription className="mt-1 text-sm aero-muted">
              6 questions to match your starting branch.
            </DialogDescription>
          </div>
          <DialogClose
            aria-label="Close placement check"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl aero-muted aero-row-btn cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </DialogClose>
        </div>

        {!finished ? (
          <div className="mt-5 space-y-4">
            <div className="flex items-center justify-between text-xs font-semibold tabular-nums">
              <span className="aero-accent">
                Question {stepIndex + 1} of {PLACEMENT_QUESTIONS.length}
              </span>
              <span className="aero-muted">{currentQuestion.topic}</span>
            </div>

            <div className="aero-track h-1.5 w-full overflow-hidden rounded-full">
              <div
                className="h-full rounded-full bg-[#0369a1]"
                style={{ width: `${((stepIndex + 1) / PLACEMENT_QUESTIONS.length) * 100}%` }}
              />
            </div>

            <div className="aero-surface rounded-xl border p-4">
              <p className="text-sm font-semibold aero-ink">{currentQuestion.prompt}</p>
              {currentQuestion.formula && (
                <div className="aero-tinted mt-3 overflow-x-auto rounded-lg border px-3 py-2 text-center aero-ink">
                  <MathBlock expression={currentQuestion.formula} display className="text-base" />
                </div>
              )}
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2">
              {currentQuestion.options.map((option) => (
                <Button
                  key={option.id}
                  onClick={() => handleSelectOption(option.id)}
                  className="aero-btn-glass flex min-h-12 items-center justify-center rounded-xl px-4 py-2.5 text-sm font-semibold cursor-pointer"
                >
                  {option.formula ? (
                    <MathBlock expression={option.formula} className="text-sm" />
                  ) : (
                    option.label
                  )}
                </Button>
              ))}
            </div>

            <div className="flex items-center justify-between pt-1">
              <Button
                disabled={stepIndex === 0}
                onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
                className="aero-btn-glass min-h-11 rounded-xl px-3.5 py-2 text-xs font-semibold disabled:opacity-45 cursor-pointer"
              >
                Previous
              </Button>
              <Button
                onClick={() => setFinished(true)}
                className="min-h-11 rounded-lg px-2 text-xs font-semibold aero-accent hover:underline cursor-pointer"
              >
                Skip to result
              </Button>
            </div>
          </div>
        ) : (
          result && (
            <div className="mt-5 space-y-5">
              <div className="aero-callout-emerald rounded-2xl border p-4">
                <div className="flex items-center gap-2 text-sm font-semibold aero-emerald tabular-nums">
                  <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  Score: {result.score}/{result.total}
                </div>
                <p className="mt-2 text-sm leading-relaxed aero-ink">{result.summary}</p>
              </div>

              {recommendedBranch && (
                <div className="space-y-2">
                  <div className="text-xs font-semibold aero-muted">Recommended branch</div>
                  <button
                    type="button"
                    onClick={() => launchBranch(recommendedBranch)}
                    className="aero-surface aero-row-btn flex min-h-11 w-full items-center justify-between gap-3 rounded-2xl border p-4 text-left cursor-pointer"
                  >
                    <span className="min-w-0">
                      <span className="block text-base font-bold aero-ink">
                        {recommendedBranch.name}
                      </span>
                      <span className="mt-0.5 block text-xs aero-muted">
                        {recommendedBranch.description}
                      </span>
                    </span>
                    <ChevronRight className="h-4 w-4 shrink-0 aero-muted" aria-hidden="true" />
                  </button>
                </div>
              )}

              {alternateBranches.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs font-semibold aero-muted">Also a fit</div>
                  <div className="flex flex-wrap gap-2">
                    {alternateBranches.map((alt) => (
                      <Button
                        key={alt.slug}
                        onClick={() => launchBranch(alt)}
                        className="aero-btn-glass min-h-11 rounded-xl px-3.5 py-2 text-xs font-semibold cursor-pointer"
                      >
                        {alt.name}
                      </Button>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between border-t aero-divider pt-4">
                <Button
                  onClick={resetQuiz}
                  className="aero-btn-glass inline-flex min-h-11 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Retake check
                </Button>
                <DialogClose className="aero-btn-primary min-h-11 rounded-xl px-4 py-2 text-sm font-semibold cursor-pointer">
                  Close
                </DialogClose>
              </div>
            </div>
          )
        )}
      </DialogContent>
    </Dialog>
  );
}
