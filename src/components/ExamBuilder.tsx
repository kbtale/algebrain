import { useEffect, useState } from 'react';
import { Input } from '@ui-sdk/react/input';
import { ArrowLeft, ArrowRight, CheckCircle2, ChevronRight, XCircle } from 'lucide-react';
import { PATHWAYS, type BranchItem, type PathwayId } from '../data/branches';
import { buildExam, gradeExam, type BuiltExam, type ExamReport } from '../lib/examEngine';
import { pluralize } from '../lib/format';
import { recordMistake } from '../lib/journal';
import { MathBlock } from './MathBlock';
import { ActionButton } from './ui/ActionButton';
import { Surface } from './ui/Surface';

interface ExamBuilderProps {
  branches: BranchItem[];
  onQueueReviewBranches: (branchSlugs: string[]) => void;
  onOpenBranch: (branch: BranchItem) => void;
}

const QUESTION_COUNTS = [5, 10, 15] as const;
const TIMER_PRESETS = [
  { label: 'Untimed', seconds: 0 },
  { label: '5 min', seconds: 300 },
  { label: '10 min', seconds: 600 },
  { label: '15 min', seconds: 900 },
] as const;

function formatClock(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function ExamBuilder({ branches, onQueueReviewBranches, onOpenBranch }: ExamBuilderProps) {
  const [selectedSlugs, setSelectedSlugs] = useState<string[]>([
    'algebra_i',
    'geometry',
    'calculus',
  ]);
  const [questionCount, setQuestionCount] = useState<number>(5);
  const [timerSeconds, setTimerSeconds] = useState<number>(0);
  const [examSeed, setExamSeed] = useState<number>(1);
  const [activeExam, setActiveExam] = useState<BuiltExam | null>(null);
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [responses, setResponses] = useState<Record<string, string>>({});
  const [flaggedIds, setFlaggedIds] = useState<string[]>([]);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(0);
  const [report, setReport] = useState<ExamReport | null>(null);
  const [queuedNotice, setQueuedNotice] = useState<boolean>(false);

  useEffect(() => {
    report?.questions
      .filter((q) => !q.isCorrect && q.userAnswer)
      .forEach((q) =>
        recordMistake({
          topic: q.topic,
          question: q.prompt,
          formula: q.formula,
          submitted: q.userAnswer,
          expected: q.displayAnswer,
          guidance: q.hints[0],
        }),
      );
  }, [report]);

  const isRunningTimed = Boolean(activeExam && !report && timerSeconds > 0);

  useEffect(() => {
    if (!isRunningTimed || !activeExam) {
      return;
    }
    const timer = window.setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          setReport(gradeExam(activeExam, responses));
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isRunningTimed, activeExam, responses]);

  function toggleBranchSlug(slug: string) {
    setSelectedSlugs((prev) =>
      prev.includes(slug) ? prev.filter((item) => item !== slug) : [...prev, slug],
    );
  }

  function applyPathwayPreset(pathwayId: PathwayId) {
    const slugs = branches.filter((b) => b.pathway === pathwayId).map((b) => b.slug);
    setSelectedSlugs(slugs);
  }

  function handleStartExam() {
    const nextSeed = examSeed + 1;
    setExamSeed(nextSeed);
    const built = buildExam(selectedSlugs, questionCount, nextSeed * 97 + 13);
    setActiveExam(built);
    setCurrentIdx(0);
    setResponses({});
    setFlaggedIds([]);
    setRemainingSeconds(timerSeconds);
    setReport(null);
    setQueuedNotice(false);
  }

  function handleSubmitExam() {
    if (!activeExam) return;
    setReport(gradeExam(activeExam, responses));
  }

  function handleReset() {
    setActiveExam(null);
    setReport(null);
    setQueuedNotice(false);
  }

  function toggleFlag(questionId: string) {
    setFlaggedIds((prev) =>
      prev.includes(questionId) ? prev.filter((id) => id !== questionId) : [...prev, questionId],
    );
  }

  if (report && activeExam) {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b ds-divider pb-4">
          <div>
            <p className="text-xs font-semibold ds-muted">Mock exam report</p>
            <h2 className="text-2xl font-extrabold ds-ink tabular-nums">
              {report.correctCount}/{report.total} correct ({report.scorePercent}%)
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {report.missedBranchSlugs.length > 0 && (
              <ActionButton
                variant="primary"
                onClick={() => {
                  onQueueReviewBranches(report.missedBranchSlugs);
                  setQueuedNotice(true);
                }}
              >
                {queuedNotice
                  ? 'Queued for review'
                  : `Queue ${pluralize(report.missedBranchSlugs.length, 'weak branch', 'weak branches')}`}
              </ActionButton>
            )}
            <ActionButton variant="secondary" onClick={handleReset}>
              New exam
            </ActionButton>
          </div>
        </div>

        <section className="space-y-3">
          <h3 className="text-sm font-bold ds-ink">Per-branch breakdown</h3>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {report.byBranch.map((entry) => {
              const branchObj = branches.find((b) => b.slug === entry.branchSlug);
              const needsWork = entry.percent < 100;
              if (branchObj && needsWork) {
                return (
                  <button
                    key={entry.branchSlug}
                    type="button"
                    onClick={() => onOpenBranch(branchObj)}
                    className="ds-callout-warning ds-card-interactive flex min-h-11 w-full flex-col gap-2 p-4 text-left"
                  >
                    <div className="flex w-full items-center justify-between gap-2">
                      <span className="truncate text-xs font-bold ds-ink">{entry.branchName}</span>
                      <span className="inline-flex shrink-0 items-center gap-1 text-xs font-bold ds-warning tabular-nums">
                        {entry.correct}/{entry.total} ({entry.percent}%)
                        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                    </div>
                    <div className="ds-track">
                      <div
                        className="h-full rounded-full bg-amber-600"
                        style={{ width: `${entry.percent}%` }}
                      />
                    </div>
                  </button>
                );
              }
              return (
                <Surface key={entry.branchSlug} variant="success" className="space-y-2 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-xs font-bold ds-ink">{entry.branchName}</span>
                    <span className="shrink-0 text-xs font-bold ds-success tabular-nums">
                      {entry.correct}/{entry.total} ({entry.percent}%)
                    </span>
                  </div>
                  <div className="ds-track">
                    <div className="ds-track-fill" style={{ width: `${entry.percent}%` }} />
                  </div>
                </Surface>
              );
            })}
          </div>
        </section>

        <section className="space-y-3 border-t ds-divider pt-5">
          <h3 className="text-sm font-bold ds-ink">Question review</h3>
          {report.questions.map((q, index) => (
            <Surface
              key={q.id}
              variant={q.isCorrect ? 'success' : 'danger'}
              className="space-y-2.5 p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-bold ds-ink">
                  {q.isCorrect ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 ds-success" aria-hidden="true" />
                  ) : (
                    <XCircle className="h-4 w-4 shrink-0 ds-danger" aria-hidden="true" />
                  )}
                  Q{index + 1} {q.branchName}: {q.topic}
                </div>
                <div className="text-xs ds-muted">
                  Yours: <strong className="ds-ink">{q.userAnswer || 'Blank'}</strong> · Expected:{' '}
                  <strong className="ds-success">{q.displayAnswer}</strong>
                </div>
              </div>
              <p className="text-xs font-medium ds-muted">{q.prompt}</p>
              <Surface variant="formula" className="py-2">
                <MathBlock expression={q.formula} className="text-sm" />
              </Surface>
              <ol className="space-y-1 text-xs ds-ink">
                {q.steps.map((step, sIdx) => (
                  <li key={step}>
                    <strong>{sIdx + 1}.</strong> {step}
                  </li>
                ))}
              </ol>
            </Surface>
          ))}
        </section>
      </div>
    );
  }

  if (activeExam) {
    const currentQ = activeExam.questions[currentIdx];
    const isFlagged = flaggedIds.includes(currentQ.id);
    const answeredCount = activeExam.questions.filter((q) => (responses[q.id] ?? '').trim()).length;

    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b ds-divider pb-4">
          <div className="flex flex-wrap items-center gap-3 text-xs font-semibold tabular-nums">
            <span className="ds-ink">
              Question {currentIdx + 1} of {activeExam.questions.length}
            </span>
            <span className="ds-accent">{currentQ.branchName}</span>
            <span className="ds-muted">
              Answered {answeredCount}/{activeExam.questions.length}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {timerSeconds > 0 && (
              <Surface
                variant="tinted"
                aria-label="Exam time remaining"
                className="rounded-lg px-3 py-2 font-mono text-xs font-bold ds-ink tabular-nums"
              >
                {formatClock(remainingSeconds)}
              </Surface>
            )}
            <ActionButton
              variant="secondary"
              size="sm"
              className={isFlagged ? 'ds-callout-warning ds-warning' : ''}
              onClick={() => toggleFlag(currentQ.id)}
            >
              {isFlagged ? 'Flagged' : 'Flag'}
            </ActionButton>
            <ActionButton variant="primary" size="sm" onClick={handleSubmitExam}>
              Submit exam
            </ActionButton>
          </div>
        </div>

        <nav className="flex flex-wrap gap-1.5" aria-label="Exam question selector">
          {activeExam.questions.map((q, idx) => {
            const hasAnswer = Boolean((responses[q.id] ?? '').trim());
            const flagged = flaggedIds.includes(q.id);
            const active = idx === currentIdx;
            return (
              <ActionButton
                key={q.id}
                variant={active ? 'primary' : 'secondary'}
                size="sm"
                className={`min-w-11 tabular-nums ${
                  !active && flagged
                    ? 'ds-callout-warning ds-warning'
                    : !active && hasAnswer
                      ? 'ds-callout-success ds-success'
                      : ''
                }`}
                onClick={() => setCurrentIdx(idx)}
              >
                {idx + 1}
              </ActionButton>
            );
          })}
        </nav>

        <div className="space-y-4">
          <div>
            <p className="text-xs font-semibold ds-muted">{currentQ.topic}</p>
            <p className="mt-1 text-base font-bold ds-ink">{currentQ.prompt}</p>
          </div>

          <Surface variant="tinted" className="overflow-x-auto px-4 py-4 text-center">
            <MathBlock expression={currentQ.formula} display className="text-lg" />
          </Surface>

          <div className="space-y-1.5">
            <label htmlFor="exam-answer-input" className="block text-sm font-bold ds-ink">
              Answer
            </label>
            <Input
              id="exam-answer-input"
              value={responses[currentQ.id] ?? ''}
              onValueChange={(val) =>
                setResponses((prev) => ({
                  ...prev,
                  [currentQ.id]: val,
                }))
              }
              placeholder={currentQ.placeholder}
              autoComplete="off"
              spellCheck={false}
              className="ds-input"
            />
          </div>

          <div className="flex items-center justify-between pt-2">
            <ActionButton
              variant="secondary"
              disabled={currentIdx === 0}
              onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Previous
            </ActionButton>

            {currentIdx + 1 < activeExam.questions.length ? (
              <ActionButton
                variant="primary"
                onClick={() =>
                  setCurrentIdx((i) => Math.min(activeExam.questions.length - 1, i + 1))
                }
              >
                Next question
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </ActionButton>
            ) : (
              <ActionButton variant="primary" onClick={handleSubmitExam}>
                Grade exam
              </ActionButton>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.35fr_1fr]">
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold ds-ink tabular-nums">
            Branches ({selectedSlugs.length} selected)
          </h2>
          <ActionButton
            variant="ghost"
            size="sm"
            onClick={() => setSelectedSlugs(branches.map((b) => b.slug))}
          >
            Select all 29
          </ActionButton>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {PATHWAYS.map((pathway) => (
            <ActionButton
              key={pathway.id}
              variant="secondary"
              size="sm"
              onClick={() => applyPathwayPreset(pathway.id)}
            >
              {pathway.label}
            </ActionButton>
          ))}
        </div>

        <div className="grid max-h-72 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-2">
          {branches.map((branch) => {
            const checked = selectedSlugs.includes(branch.slug);
            return (
              <button
                key={branch.slug}
                type="button"
                onClick={() => toggleBranchSlug(branch.slug)}
                aria-pressed={checked}
                className={`flex min-h-11 items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-xs font-semibold transition-colors ${
                  checked ? 'ds-tinted ds-ink' : 'ds-card ds-muted'
                }`}
              >
                <span className="truncate">{branch.name}</span>
                {checked && <CheckCircle2 className="h-4 w-4 shrink-0 ds-accent" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      </section>

      <section className="flex flex-col justify-between gap-6 border-t ds-divider pt-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-7">
        <div className="space-y-5">
          <h2 className="text-sm font-bold ds-ink">Exam settings</h2>

          <div className="space-y-2">
            <div className="text-xs font-semibold ds-muted">Questions</div>
            <div className="flex flex-wrap gap-2">
              {QUESTION_COUNTS.map((count) => (
                <ActionButton
                  key={count}
                  variant={questionCount === count ? 'primary' : 'secondary'}
                  size="sm"
                  className="tabular-nums"
                  onClick={() => setQuestionCount(count)}
                >
                  {count}
                </ActionButton>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-semibold ds-muted">Time limit</div>
            <div className="flex flex-wrap gap-2">
              {TIMER_PRESETS.map((preset) => (
                <ActionButton
                  key={preset.label}
                  variant={timerSeconds === preset.seconds ? 'primary' : 'secondary'}
                  size="sm"
                  onClick={() => setTimerSeconds(preset.seconds)}
                >
                  {preset.label}
                </ActionButton>
              ))}
            </div>
          </div>
        </div>

        <ActionButton
          variant="primary"
          disabled={selectedSlugs.length === 0}
          onClick={handleStartExam}
          className="w-full"
        >
          Start {questionCount}-question exam
        </ActionButton>
      </section>
    </div>
  );
}
