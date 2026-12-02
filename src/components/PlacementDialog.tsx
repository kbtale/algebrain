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
import { ArrowRight, CheckCircle2, Compass, RotateCcw, X } from 'lucide-react';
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
      <DialogTrigger className="aero-btn-primary inline-flex min-h-10 items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold cursor-pointer">
        <Compass className="h-4 w-4" aria-hidden="true" />
        Where Should I Start?
      </DialogTrigger>
      <DialogBackdrop />
      <DialogContent className="aero-pane overflow-y-auto rounded-2xl p-6 text-[#0b1f33]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <DialogTitle className="text-lg font-bold text-[#0b1f33]">
              Placement Check
            </DialogTitle>
            <DialogDescription className="mt-1 text-sm text-[#2d4a66]">
              Answer 6 quick questions to find your ideal entry branch across Algebrain.
            </DialogDescription>
          </div>
          <DialogClose
            aria-label="Close placement check"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#2d4a66] hover:bg-sky-900/8 cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </DialogClose>
        </div>

        {!finished ? (
          <div className="mt-5 space-y-4">
            <div className="flex items-center justify-between text-xs font-semibold text-[#0369a1]">
              <span>
                Question {stepIndex + 1} of {PLACEMENT_QUESTIONS.length}
              </span>
              <span className="rounded-full bg-sky-100 px-2.5 py-0.5">{currentQuestion.topic}</span>
            </div>

            <div className="h-2 w-full overflow-hidden rounded-full bg-sky-900/10">
              <div
                className="h-full rounded-full bg-[#0284c7] transition-[width] duration-200"
                style={{ width: `${((stepIndex + 1) / PLACEMENT_QUESTIONS.length) * 100}%` }}
              />
            </div>

            <div className="rounded-xl border border-sky-900/12 bg-white/90 p-4">
              <p className="text-sm font-semibold text-[#0b1f33]">{currentQuestion.prompt}</p>
              {currentQuestion.formula && (
                <div className="mt-3 overflow-x-auto rounded-lg bg-sky-50/80 px-3 py-2 text-center">
                  <MathBlock expression={currentQuestion.formula} display className="text-base" />
                </div>
              )}
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2">
              {currentQuestion.options.map((option) => (
                <Button
                  key={option.id}
                  onClick={() => handleSelectOption(option.id)}
                  className="aero-btn-glass flex min-h-12 items-center justify-center rounded-xl px-4 py-2.5 text-sm font-semibold text-[#0b1f33] cursor-pointer"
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
                className="aero-btn-glass rounded-lg px-3 py-1.5 text-xs font-semibold disabled:opacity-45 cursor-pointer"
              >
                Previous
              </Button>
              <Button
                onClick={() => setFinished(true)}
                className="text-xs font-semibold text-[#0369a1] hover:underline cursor-pointer"
              >
                Skip to recommendation
              </Button>
            </div>
          </div>
        ) : (
          result && (
            <div className="mt-5 space-y-5">
              <div className="rounded-2xl border border-teal-800/20 bg-teal-50/85 p-5">
                <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-[#0f766e] uppercase">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  Score: {result.score} / {result.total}
                </div>
                <p className="mt-2 text-sm leading-relaxed text-[#0b1f33]">{result.summary}</p>
              </div>

              {recommendedBranch && (
                <div className="rounded-2xl border border-sky-900/15 bg-white/90 p-5">
                  <div className="text-xs font-semibold tracking-wide text-[#0369a1] uppercase">
                    Recommended Starting Branch
                  </div>
                  <div className="mt-1.5 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="text-base font-bold text-[#0b1f33]">
                        {recommendedBranch.name}
                      </div>
                      <p className="mt-0.5 text-xs text-[#2d4a66]">
                        {recommendedBranch.description}
                      </p>
                    </div>
                    <Button
                      onClick={() => launchBranch(recommendedBranch)}
                      className="aero-btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold cursor-pointer"
                    >
                      Open Branch
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </div>
                </div>
              )}

              {alternateBranches.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs font-semibold tracking-wide text-[#2d4a66] uppercase">
                    Also a Strong Fit
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {alternateBranches.map((alt) => (
                      <Button
                        key={alt.slug}
                        onClick={() => launchBranch(alt)}
                        className="aero-btn-glass rounded-xl px-3.5 py-2 text-xs font-semibold cursor-pointer"
                      >
                        {alt.name}
                      </Button>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between border-t border-sky-900/10 pt-4">
                <Button
                  onClick={resetQuiz}
                  className="aero-btn-glass inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Retake Check
                </Button>
                <DialogClose className="aero-btn-glass rounded-xl px-4 py-2 text-sm font-semibold cursor-pointer">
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
