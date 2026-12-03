import { useEffect, useState } from 'react';
import { Button } from '@ui-sdk/react/button';
import { Input } from '@ui-sdk/react/input';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Flag,
  RefreshCw,
  XCircle,
} from 'lucide-react';
import { PATHWAYS, type BranchItem, type PathwayId } from '../data/branches';
import { buildExam, gradeExam, type BuiltExam, type ExamReport } from '../lib/examEngine';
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

export function ExamBuilder({
  branches,
  onQueueReviewBranches,
  onOpenBranch,
}: ExamBuilderProps) {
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
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-sky-900/12 bg-white/95 p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-100 text-[#0369a1]">
              <Award className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <div className="text-xs font-semibold tracking-wide text-[#0369a1] uppercase">
                Mock Exam Report
              </div>
              <h3 className="text-2xl font-bold text-[#0b1f33]">
                {report.correctCount} / {report.total} Correct ({report.scorePercent}%)
              </h3>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {report.missedBranchSlugs.length > 0 && (
              <Button
                onClick={() => {
                  onQueueReviewBranches(report.missedBranchSlugs);
                  setQueuedNotice(true);
                }}
                className="aero-btn-primary inline-flex min-h-10 items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer"
              >
                <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                {queuedNotice
                  ? 'Added to Spaced Review Queue'
                  : `Queue ${report.missedBranchSlugs.length} Weak ${report.missedBranchSlugs.length === 1 ? 'Branch' : 'Branches'} for Review`}
              </Button>
            )}
            <Button
              onClick={handleReset}
              className="aero-btn-glass inline-flex min-h-10 items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5 text-[#0369a1]" aria-hidden="true" />
              New Exam
            </Button>
          </div>
        </div>

        <div className="rounded-2xl border border-sky-900/12 bg-white/92 p-5 space-y-3">
          <div className="text-xs font-semibold tracking-wide text-[#0369a1] uppercase">
            Per-Branch Breakdown (Weakest First)
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {report.byBranch.map((entry) => {
              const branchObj = branches.find((b) => b.slug === entry.branchSlug);
              const needsWork = entry.percent < 100;
              return (
                <div
                  key={entry.branchSlug}
                  className={`rounded-xl border p-3.5 space-y-2 ${
                    needsWork
                      ? 'border-amber-500/35 bg-amber-50/70'
                      : 'border-emerald-600/30 bg-emerald-50/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#0b1f33]">{entry.branchName}</span>
                    <span className="text-xs font-bold text-[#0369a1]">
                      {entry.correct}/{entry.total} ({entry.percent}%)
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-sky-900/10">
                    <div
                      className={`h-full rounded-full ${needsWork ? 'bg-amber-600' : 'bg-emerald-600'}`}
                      style={{ width: `${entry.percent}%` }}
                    />
                  </div>
                  {branchObj && needsWork && (
                    <Button
                      onClick={() => onOpenBranch(branchObj)}
                      className="text-xs font-semibold text-[#0369a1] hover:underline cursor-pointer"
                    >
                      Open {entry.branchName} Lesson
                    </Button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="space-y-3">
          <div className="text-xs font-semibold tracking-wide text-[#0369a1] uppercase">
            Question Review & Worked Steps
          </div>
          {report.questions.map((q, index) => (
            <div
              key={q.id}
              className={`rounded-2xl border p-4 space-y-2.5 ${
                q.isCorrect
                  ? 'border-emerald-600/25 bg-emerald-50/50'
                  : 'border-rose-500/30 bg-rose-50/50'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-bold text-[#0b1f33]">
                  {q.isCorrect ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                  ) : (
                    <XCircle className="h-4 w-4 text-rose-600" aria-hidden="true" />
                  )}
                  Q{index + 1} · {q.branchName}: {q.topic}
                </div>
                <div className="text-xs font-semibold text-[#2d4a66]">
                  Your answer:{' '}
                  <strong className="text-[#0b1f33]">{q.userAnswer || '(blank)'}</strong> · Expected:{' '}
                  <strong className="text-[#0f766e]">{q.displayAnswer}</strong>
                </div>
              </div>
              <p className="text-xs font-medium text-[#2d4a66]">{q.prompt}</p>
              <div className="overflow-x-auto rounded-lg bg-white/90 px-3 py-2 text-center">
                <MathBlock expression={q.formula} className="text-sm text-[#0b1f33]" />
              </div>
              <ol className="space-y-1 text-xs text-[#0b1f33]">
                {q.steps.map((step, sIdx) => (
                  <li key={step}>
                    <strong>{sIdx + 1}.</strong> {step}
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (activeExam) {
    const currentQ = activeExam.questions[currentIdx];
    const isFlagged = flaggedIds.includes(currentQ.id);
    const answeredCount = activeExam.questions.filter((q) => (responses[q.id] ?? '').trim()).length;

    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sky-900/12 bg-white/92 p-4">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            <span className="rounded-full bg-sky-100 px-3 py-1 text-[#0369a1]">
              Question {currentIdx + 1} of {activeExam.questions.length}
            </span>
            <span className="rounded-full bg-teal-50 px-3 py-1 text-[#0f766e]">
              {currentQ.branchName}
            </span>
            <span className="text-[#2d4a66]">
              Answered: {answeredCount}/{activeExam.questions.length}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {timerSeconds > 0 && (
              <span
                aria-label="Exam time remaining"
                className="inline-flex items-center gap-1 rounded-full border border-sky-900/15 bg-sky-50 px-3 py-1 text-xs font-bold text-[#0b1f33]"
              >
                <Clock className="h-3.5 w-3.5 text-[#0369a1]" aria-hidden="true" />
                {formatClock(remainingSeconds)}
              </span>
            )}
            <Button
              onClick={() => toggleFlag(currentQ.id)}
              className={`inline-flex min-h-9 items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                isFlagged
                  ? 'border border-amber-500/50 bg-amber-100 text-amber-950'
                  : 'aero-btn-glass'
              }`}
            >
              <Flag className="h-3.5 w-3.5" aria-hidden="true" />
              {isFlagged ? 'Flagged' : 'Flag'}
            </Button>
            <Button
              onClick={handleSubmitExam}
              className="aero-btn-primary inline-flex min-h-9 items-center gap-1.5 rounded-xl px-4 py-1.5 text-xs font-semibold cursor-pointer"
            >
              <ClipboardCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Submit Exam
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5" role="navigation" aria-label="Exam question selector">
          {activeExam.questions.map((q, idx) => {
            const hasAnswer = Boolean((responses[q.id] ?? '').trim());
            const flagged = flaggedIds.includes(q.id);
            const active = idx === currentIdx;
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => setCurrentIdx(idx)}
                className={`h-8 min-w-8 rounded-lg px-2 text-xs font-bold cursor-pointer transition-colors ${
                  active
                    ? 'aero-btn-primary text-white'
                    : flagged
                      ? 'border border-amber-500/50 bg-amber-100 text-amber-950'
                      : hasAnswer
                        ? 'border border-teal-700/30 bg-teal-50 text-[#0f766e]'
                        : 'border border-sky-900/15 bg-white text-[#2d4a66]'
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>

        <div className="rounded-2xl border border-sky-900/12 bg-white/95 p-5 space-y-4">
          <div>
            <div className="text-xs font-semibold text-[#0369a1] uppercase">{currentQ.topic}</div>
            <p className="mt-1 text-base font-bold text-[#0b1f33]">{currentQ.prompt}</p>
          </div>

          <div className="overflow-x-auto rounded-xl bg-sky-50/80 px-4 py-4 text-center">
            <MathBlock expression={currentQ.formula} display className="text-lg text-[#0b1f33]" />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="exam-answer-input"
              className="block text-xs font-semibold tracking-wide text-[#2d4a66] uppercase"
            >
              Your Answer (exact fractions, decimals, or equivalent expressions)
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
              className="min-h-11 w-full rounded-xl border border-sky-900/20 bg-white px-4 py-2.5 text-sm font-medium text-[#0b1f33] placeholder:text-[#5c7894] focus:border-[#0284c7] focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-between pt-2">
            <Button
              disabled={currentIdx === 0}
              onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
              className="aero-btn-glass inline-flex min-h-10 items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold disabled:opacity-45 cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Previous
            </Button>

            {currentIdx + 1 < activeExam.questions.length ? (
              <Button
                onClick={() => setCurrentIdx((i) => Math.min(activeExam.questions.length - 1, i + 1))}
                className="aero-btn-primary inline-flex min-h-10 items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer"
              >
                Next Question
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            ) : (
              <Button
                onClick={handleSubmitExam}
                className="aero-btn-primary inline-flex min-h-10 items-center gap-1.5 rounded-xl px-5 py-2 text-xs font-semibold cursor-pointer"
              >
                Finish & Grade Exam
                <ClipboardCheck className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-5 lg:grid-cols-[1.35fr_1fr]">
        <div className="rounded-2xl border border-sky-900/12 bg-white/92 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-xs font-semibold tracking-wide text-[#0369a1] uppercase">
                Step 1 · Select Branches ({selectedSlugs.length} selected)
              </div>
              <p className="mt-0.5 text-xs text-[#2d4a66]">
                Pick a pathway preset or mix any combination of the 29 branches for a targeted exam.
              </p>
            </div>
            <Button
              onClick={() => setSelectedSlugs(branches.map((b) => b.slug))}
              className="text-xs font-semibold text-[#0369a1] hover:underline cursor-pointer"
            >
              Select All 29
            </Button>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {PATHWAYS.map((pathway) => (
              <Button
                key={pathway.id}
                onClick={() => applyPathwayPreset(pathway.id)}
                className="aero-btn-glass rounded-lg px-2.5 py-1 text-xs font-semibold cursor-pointer"
              >
                Preset: {pathway.label}
              </Button>
            ))}
          </div>

          <div className="grid max-h-64 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-2">
            {branches.map((branch) => {
              const checked = selectedSlugs.includes(branch.slug);
              return (
                <button
                  key={branch.slug}
                  type="button"
                  onClick={() => toggleBranchSlug(branch.slug)}
                  aria-pressed={checked}
                  className={`flex items-center justify-between rounded-xl border px-3 py-2 text-left text-xs font-semibold transition-colors cursor-pointer ${
                    checked
                      ? 'border-sky-600/45 bg-sky-100/80 text-[#0b1f33]'
                      : 'border-sky-900/10 bg-white text-[#2d4a66] hover:bg-sky-50/50'
                  }`}
                >
                  <span className="truncate">{branch.name}</span>
                  {checked && <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#0369a1]" />}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-sky-900/12 bg-white/92 p-5 space-y-5">
          <div className="space-y-4">
            <div className="text-xs font-semibold tracking-wide text-[#0369a1] uppercase">
              Step 2 · Exam Settings
            </div>

            <div className="space-y-2">
              <div className="text-xs font-bold text-[#0b1f33]">Number of Questions</div>
              <div className="flex flex-wrap gap-2">
                {QUESTION_COUNTS.map((count) => (
                  <Button
                    key={count}
                    onClick={() => setQuestionCount(count)}
                    className={`min-h-9 rounded-xl px-4 py-1.5 text-xs font-semibold cursor-pointer ${
                      questionCount === count ? 'aero-btn-primary' : 'aero-btn-glass'
                    }`}
                  >
                    {count} Questions
                  </Button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-bold text-[#0b1f33]">Time Limit</div>
              <div className="flex flex-wrap gap-2">
                {TIMER_PRESETS.map((preset) => (
                  <Button
                    key={preset.label}
                    onClick={() => setTimerSeconds(preset.seconds)}
                    className={`min-h-9 rounded-xl px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${
                      timerSeconds === preset.seconds ? 'aero-btn-primary' : 'aero-btn-glass'
                    }`}
                  >
                    {preset.label}
                  </Button>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-2 border-t border-sky-900/10 pt-4">
            <Button
              disabled={selectedSlugs.length === 0}
              onClick={handleStartExam}
              className="aero-btn-primary flex min-h-11 w-full items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold disabled:opacity-45 cursor-pointer"
            >
              <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
              Start {questionCount}-Question Mock Exam
            </Button>
            <p className="text-center text-[11px] text-[#2d4a66]">
              Missed topics can be sent directly into your Spaced Review Queue after grading.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
