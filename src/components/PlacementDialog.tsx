import { useState } from 'react';
import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@ui-sdk/react/dialog';
import { CheckCircle2, RotateCcw, X } from 'lucide-react';
import type { BranchItem } from '../data/branches';
import { PLACEMENT_QUESTIONS, evaluatePlacement } from '../lib/placement';
import { MathBlock } from './MathBlock';
import { ActionButton } from './ui/ActionButton';
import { ActionRow } from './ui/ActionRow';
import { Surface } from './ui/Surface';

interface PlacementDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  branches: BranchItem[];
  onOpenBranch: (branch: BranchItem) => void;
}

export function PlacementDialog({
  open,
  onOpenChange,
  branches,
  onOpenBranch,
}: PlacementDialogProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [finished, setFinished] = useState(false);

  const currentQuestion = PLACEMENT_QUESTIONS[stepIndex];
  const result = finished ? evaluatePlacement(answers) : null;
  const recommendedBranch = result
    ? (branches.find((b) => b.slug === result.recommendedBranchSlug) ?? null)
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
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogBackdrop />
      <DialogContent className="ds-overlay overflow-y-auto rounded-2xl p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <DialogTitle className="text-lg font-extrabold ds-ink">Placement check</DialogTitle>
            <DialogDescription className="mt-1 text-sm ds-muted">
              6 questions to match your starting course.
            </DialogDescription>
          </div>
          <DialogClose aria-label="Close placement check" className="ds-btn ds-btn-icon">
            <X className="h-4 w-4" aria-hidden="true" />
          </DialogClose>
        </div>

        {!finished ? (
          <div className="mt-5 space-y-4">
            <div className="flex items-center justify-between text-xs font-bold tabular-nums">
              <span className="ds-accent">
                Question {stepIndex + 1} of {PLACEMENT_QUESTIONS.length}
              </span>
              <span className="ds-muted">{currentQuestion.topic}</span>
            </div>

            <div className="ds-track">
              <div
                className="ds-track-fill"
                style={{
                  width: `${((stepIndex + 1) / PLACEMENT_QUESTIONS.length) * 100}%`,
                  background: 'var(--ds-accent)',
                }}
              />
            </div>

            <Surface variant="subtle" className="space-y-3 p-4">
              <p className="text-sm font-semibold ds-ink">{currentQuestion.prompt}</p>
              {currentQuestion.formula && (
                <Surface variant="formula" className="py-2.5">
                  <MathBlock expression={currentQuestion.formula} display className="text-base" />
                </Surface>
              )}
            </Surface>

            <div className="grid gap-2.5 sm:grid-cols-2">
              {currentQuestion.options.map((option) => (
                <ActionButton
                  key={option.id}
                  variant="secondary"
                  onClick={() => handleSelectOption(option.id)}
                >
                  {option.formula ? (
                    <MathBlock expression={option.formula} className="text-sm" />
                  ) : (
                    option.label
                  )}
                </ActionButton>
              ))}
            </div>

            <div className="flex items-center justify-between pt-1">
              <ActionButton
                variant="secondary"
                size="sm"
                disabled={stepIndex === 0}
                onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
              >
                Previous
              </ActionButton>
              <ActionButton variant="ghost" size="sm" onClick={() => setFinished(true)}>
                Skip to result
              </ActionButton>
            </div>
          </div>
        ) : (
          result && (
            <div className="mt-5 space-y-5">
              <Surface variant="success" className="space-y-2 p-4">
                <div className="flex items-center gap-2 text-sm font-bold ds-success tabular-nums">
                  <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  Score: {result.score}/{result.total}
                </div>
                <p className="text-sm leading-relaxed ds-ink">{result.summary}</p>
              </Surface>

              {recommendedBranch && (
                <div className="space-y-2">
                  <div className="text-xs font-bold ds-muted">Recommended course</div>
                  <Surface variant="card" className="overflow-hidden">
                    <ActionRow
                      title={recommendedBranch.name}
                      subtitle={recommendedBranch.description}
                      onClick={() => launchBranch(recommendedBranch)}
                    />
                  </Surface>
                </div>
              )}

              {alternateBranches.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs font-bold ds-muted">Also a fit</div>
                  <div className="flex flex-wrap gap-2">
                    {alternateBranches.map((alt) => (
                      <ActionButton
                        key={alt.slug}
                        variant="secondary"
                        size="sm"
                        onClick={() => launchBranch(alt)}
                      >
                        {alt.name}
                      </ActionButton>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between border-t ds-divider pt-4">
                <ActionButton variant="secondary" size="sm" onClick={resetQuiz}>
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Retake check
                </ActionButton>
                <DialogClose className="ds-btn ds-btn-primary">Close</DialogClose>
              </div>
            </div>
          )
        )}
      </DialogContent>
    </Dialog>
  );
}
