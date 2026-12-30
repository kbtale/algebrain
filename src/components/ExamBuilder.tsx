import { recordMistake } from '../lib/journal';
import { useEffect, useState } from 'react';
import { Button } from '@ui-sdk/react/button';
import { Input } from '@ui-sdk/react/input';
import { ArrowLeft, ArrowRight, CheckCircle2, ChevronRight, XCircle } from 'lucide-react';
import { PATHWAYS, type BranchItem, type PathwayId } from '../data/branches';
import { buildExam, gradeExam, type BuiltExam, type ExamReport } from '../lib/examEngine';
import { pluralize } from '../lib/format';
import { MathBlock } from './MathBlock';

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
        <div className="flex flex-wrap items-center justify-between gap-4 border-b aero-divider pb-4">
          <div>
            <p className="text-xs font-medium aero-muted">Mock exam report</p>
            <h3 className="text-2xl font-bold aero-ink tabular-nums">
              {report.correctCount}/{report.total} correct ({report.scorePercent}%)
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {report.missedBranchSlugs.length > 0 && (
              <Button
                onClick={() => {
                  onQueueReviewBranches(report.missedBranchSlugs);
                  setQueuedNotice(true);
                }}
                className="aero-btn-primary inline-flex min-h-11 items-center rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer"
              >
                {queuedNotice
                  ? 'Queued for review'
                  : `Queue ${pluralize(report.missedBranchSlugs.length, 'weak branch', 'weak branches')}`}
              </Button>
            )}
            <Button
              onClick={handleReset}
              className="aero-btn-glass inline-flex min-h-11 items-center rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer"
            >
              New exam
            </Button>
          </div>
        </div>

        <section className="space-y-3">
          <h4 className="text-sm font-semibold aero-ink">Per-branch breakdown</h4>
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
                    className="aero-callout-amber aero-row-btn flex min-h-11 w-full flex-col gap-2 rounded-xl border p-3.5 text-left cursor-pointer"
                  >
                    <div className="flex w-full items-center justify-between gap-2">
                      <span className="truncate text-xs font-bold aero-ink">
                        {entry.branchName}
                      </span>
                      <span className="inline-flex shrink-0 items-center gap-1 text-xs font-bold aero-amber-text tabular-nums">
                        {entry.correct}/{entry.total} ({entry.percent}%)
                        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                    </div>
                    <div className="aero-track h-1.5 w-full overflow-hidden rounded-full">
                      <div
                        className="h-full rounded-full bg-amber-600"
                        style={{ width: `${entry.percent}%` }}
                      />
                    </div>
                  </button>
                );
              }
              return (
                <div
                  key={entry.branchSlug}
                  className="aero-callout-emerald space-y-2 rounded-xl border p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-xs font-bold aero-ink">{entry.branchName}</span>
                    <span className="shrink-0 text-xs font-bold aero-emerald tabular-nums">
                      {entry.correct}/{entry.total} ({entry.percent}%)
                    </span>
                  </div>
                  <div className="aero-track h-1.5 w-full overflow-hidden rounded-full">
                    <div
                      className="h-full rounded-full bg-emerald-600"
                      style={{ width: `${entry.percent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="space-y-3 border-t aero-divider pt-5">
          <h4 className="text-sm font-semibold aero-ink">Question review</h4>
          {report.questions.map((q, index) => (
            <div
              key={q.id}
              className={`space-y-2.5 rounded-2xl border p-4 ${
                q.isCorrect ? 'aero-callout-emerald' : 'aero-callout-rose'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-bold aero-ink">
                  {q.isCorrect ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 aero-emerald" aria-hidden="true" />
                  ) : (
                    <XCircle className="h-4 w-4 shrink-0 aero-rose-text" aria-hidden="true" />
                  )}
                  Q{index + 1} {q.branchName}: {q.topic}
                </div>
                <div className="text-xs aero-muted">
                  Yours: <strong className="aero-ink">{q.userAnswer || 'Blank'}</strong>, Expected:{' '}
                  <strong className="aero-emerald">{q.displayAnswer}</strong>
                </div>
              </div>
              <p className="text-xs font-medium aero-muted">{q.prompt}</p>
              <div className="aero-surface overflow-x-auto rounded-lg border px-3 py-2 text-center aero-ink">
                <MathBlock expression={q.formula} className="text-sm" />
              </div>
              <ol className="space-y-1 text-xs aero-ink">
                {q.steps.map((step, sIdx) => (
                  <li key={step}>
                    <strong>{sIdx + 1}.</strong> {step}
                  </li>
                ))}
              </ol>
            </div>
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
        <div className="flex flex-wrap items-center justify-between gap-3 border-b aero-divider pb-4">
          <div className="flex flex-wrap items-center gap-3 text-xs font-semibold tabular-nums">
            <span className="aero-ink">
              Question {currentIdx + 1} of {activeExam.questions.length}
            </span>
            <span className="aero-accent">{currentQ.branchName}</span>
            <span className="aero-muted">
              Answered {answeredCount}/{activeExam.questions.length}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {timerSeconds > 0 && (
              <span
                aria-label="Exam time remaining"
                className="aero-tinted rounded-lg border px-3 py-2 font-mono text-xs font-bold aero-ink tabular-nums"
              >
                {formatClock(remainingSeconds)}
              </span>
            )}
            <Button
              onClick={() => toggleFlag(currentQ.id)}
              className={`min-h-11 rounded-xl px-3.5 py-2 text-xs font-semibold cursor-pointer ${
                isFlagged ? 'aero-callout-amber border aero-amber-text' : 'aero-btn-glass'
              }`}
            >
              {isFlagged ? 'Flagged' : 'Flag'}
            </Button>
            <Button
              onClick={handleSubmitExam}
              className="aero-btn-primary min-h-11 rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer"
            >
              Submit exam
            </Button>
          </div>
        </div>

        <div
          className="flex flex-wrap gap-1.5"
          role="navigation"
          aria-label="Exam question selector"
        >
          {activeExam.questions.map((q, idx) => {
            const hasAnswer = Boolean((responses[q.id] ?? '').trim());
            const flagged = flaggedIds.includes(q.id);
            const active = idx === currentIdx;
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => setCurrentIdx(idx)}
                className={`h-11 min-w-11 rounded-xl px-2 text-xs font-bold tabular-nums cursor-pointer ${
                  active
                    ? 'aero-btn-primary'
                    : flagged
                      ? 'aero-callout-amber border aero-amber-text'
                      : hasAnswer
                        ? 'aero-callout-emerald border aero-emerald'
                        : 'aero-btn-glass'
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>

        <div className="space-y-4">
          <div>
            <p className="text-xs font-medium aero-muted">{currentQ.topic}</p>
            <p className="mt-1 text-base font-bold aero-ink">{currentQ.prompt}</p>
          </div>

          <div className="aero-tinted overflow-x-auto rounded-xl border px-4 py-4 text-center aero-ink">
            <MathBlock expression={currentQ.formula} display className="text-lg" />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="exam-answer-input" className="block text-sm font-semibold aero-ink">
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
              className="aero-input min-h-11 w-full rounded-xl px-4 py-2 text-base font-medium sm:text-sm"
            />
          </div>

          <div className="flex items-center justify-between pt-2">
            <Button
              disabled={currentIdx === 0}
              onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
              className="aero-btn-glass inline-flex min-h-11 items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold disabled:opacity-45 cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Previous
            </Button>

            {currentIdx + 1 < activeExam.questions.length ? (
              <Button
                onClick={() =>
                  setCurrentIdx((i) => Math.min(activeExam.questions.length - 1, i + 1))
                }
                className="aero-btn-primary inline-flex min-h-11 items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer"
              >
                Next question
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            ) : (
              <Button
                onClick={handleSubmitExam}
                className="aero-btn-primary min-h-11 rounded-xl px-5 py-2 text-xs font-semibold cursor-pointer"
              >
                Grade exam
              </Button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr]">
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold aero-ink tabular-nums">
            Branches ({selectedSlugs.length} selected)
          </h3>
          <Button
            onClick={() => setSelectedSlugs(branches.map((b) => b.slug))}
            className="min-h-11 rounded-lg px-2 text-xs font-semibold aero-accent hover:underline cursor-pointer"
          >
            Select all 29
          </Button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {PATHWAYS.map((pathway) => (
            <Button
              key={pathway.id}
              onClick={() => applyPathwayPreset(pathway.id)}
              className="aero-btn-glass min-h-11 rounded-xl px-3 py-1.5 text-xs font-semibold cursor-pointer"
            >
              {pathway.label}
            </Button>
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
                className={`flex min-h-11 items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-xs font-semibold cursor-pointer ${
                  checked ? 'aero-tinted border-sky-500/60 aero-ink' : 'aero-surface aero-muted'
                }`}
              >
                <span className="truncate">{branch.name}</span>
                {checked && (
                  <CheckCircle2 className="h-4 w-4 shrink-0 aero-accent" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>
      </section>

      <section className="flex flex-col justify-between gap-5 border-t aero-divider pt-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
        <div className="space-y-4">
          <h3 className="text-sm font-semibold aero-ink">Exam settings</h3>

          <div className="space-y-2">
            <div className="text-xs font-medium aero-muted">Questions</div>
            <div className="flex flex-wrap gap-2">
              {QUESTION_COUNTS.map((count) => (
                <Button
                  key={count}
                  onClick={() => setQuestionCount(count)}
                  className={`min-h-11 rounded-xl px-4 py-2 text-xs font-semibold tabular-nums cursor-pointer ${
                    questionCount === count ? 'aero-btn-primary' : 'aero-btn-glass'
                  }`}
                >
                  {count}
                </Button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-medium aero-muted">Time limit</div>
            <div className="flex flex-wrap gap-2">
              {TIMER_PRESETS.map((preset) => (
                <Button
                  key={preset.label}
                  onClick={() => setTimerSeconds(preset.seconds)}
                  className={`min-h-11 rounded-xl px-3.5 py-2 text-xs font-semibold cursor-pointer ${
                    timerSeconds === preset.seconds ? 'aero-btn-primary' : 'aero-btn-glass'
                  }`}
                >
                  {preset.label}
                </Button>
              ))}
            </div>
          </div>
        </div>

        <Button
          disabled={selectedSlugs.length === 0}
          onClick={handleStartExam}
          className="aero-btn-primary flex min-h-11 w-full items-center justify-center rounded-xl px-5 py-2.5 text-sm font-semibold disabled:opacity-45 cursor-pointer"
        >
          Start {questionCount}-question exam
        </Button>
      </section>
    </div>
  );
}
