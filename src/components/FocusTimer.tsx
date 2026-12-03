import { useEffect, useState } from 'react';
import { Button } from '@ui-sdk/react/button';
import { CheckCircle2, Pause, Play, RotateCcw, Timer } from 'lucide-react';

interface FocusTimerProps {
  sessionsCompleted: number;
  totalMinutes: number;
  onSessionComplete: (minutes: number) => void;
}

const PRESETS = [
  { label: '15m Sprint', minutes: 15 },
  { label: '25m Focus', minutes: 25 },
  { label: '50m Deep Work', minutes: 50 },
  { label: '5m Break', minutes: 5 },
];

const DAILY_GOALS = [
  { id: 'g-lesson', label: 'Study 1 conceptual derivation and its mental shortcut' },
  { id: 'g-solver', label: 'Solve 5 fresh problems in Practice & Step Solver' },
  { id: 'g-sprint', label: 'Run one 60-second Mental Math Fluency Sprint' },
  { id: 'g-cards', label: 'Clear 10 Active Recall Flashcards' },
];

export function FocusTimer({
  sessionsCompleted,
  totalMinutes,
  onSessionComplete,
}: FocusTimerProps) {
  const [selectedMinutes, setSelectedMinutes] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [checkedGoals, setCheckedGoals] = useState<string[]>([]);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          onSessionComplete(selectedMinutes);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, selectedMinutes, onSessionComplete]);

  function selectPreset(minutes: number) {
    setRunning(false);
    setSelectedMinutes(minutes);
    setSecondsLeft(minutes * 60);
  }

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="space-y-5 rounded-2xl border border-sky-900/12 bg-white/92 p-6 text-center">
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-[#0369a1] uppercase">
          <Timer className="h-3.5 w-3.5" aria-hidden="true" />
          Deep Focus Study Session
        </div>

        <div className="flex flex-wrap justify-center gap-1.5">
          {PRESETS.map((p) => (
            <Button
              key={p.label}
              onClick={() => selectPreset(p.minutes)}
              className={`min-h-9 rounded-xl px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                selectedMinutes === p.minutes ? 'aero-btn-primary' : 'aero-btn-glass'
              }`}
            >
              {p.label}
            </Button>
          ))}
        </div>

        <div className="rounded-3xl border border-sky-900/12 bg-gradient-to-br from-sky-50 via-white to-teal-50 py-8">
          <div className="font-mono text-5xl font-bold tracking-tight text-[#0b1f33] sm:text-6xl">
            {mm}:{ss}
          </div>
          <div className="mt-2 text-xs font-semibold text-[#2d4a66]">
            Completed sessions: <strong className="text-[#0f766e]">{sessionsCompleted}</strong> ·
            Total study time: <strong className="text-[#0369a1]">{totalMinutes} min</strong>
          </div>
        </div>

        <div className="flex justify-center gap-2.5">
          <Button
            onClick={() => setRunning((r) => !r)}
            className="aero-btn-primary inline-flex min-h-11 items-center gap-2 rounded-xl px-6 py-2.5 text-sm font-semibold cursor-pointer"
          >
            {running ? (
              <>
                <Pause className="h-4 w-4" aria-hidden="true" />
                Pause
              </>
            ) : (
              <>
                <Play className="h-4 w-4" aria-hidden="true" />
                {secondsLeft === selectedMinutes * 60 ? 'Start Session' : 'Resume'}
              </>
            )}
          </Button>
          <Button
            onClick={() => {
              setRunning(false);
              setSecondsLeft(selectedMinutes * 60);
            }}
            className="aero-btn-glass inline-flex min-h-11 items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-semibold cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Reset
          </Button>
        </div>
      </div>

      <div className="space-y-4 rounded-2xl border border-sky-900/12 bg-white/92 p-6">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold tracking-wide text-[#0f766e] uppercase">
              Daily Mastery Checklist
            </div>
            <h3 className="mt-0.5 text-lg font-bold text-[#0b1f33]">
              Consistent Math Study Routine
            </h3>
          </div>
          <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-[#0f766e]">
            {checkedGoals.length} / {DAILY_GOALS.length}
          </span>
        </div>

        <div className="space-y-2.5">
          {DAILY_GOALS.map((goal) => {
            const done = checkedGoals.includes(goal.id);
            return (
              <button
                key={goal.id}
                type="button"
                onClick={() =>
                  setCheckedGoals((prev) =>
                    prev.includes(goal.id)
                      ? prev.filter((id) => id !== goal.id)
                      : [...prev, goal.id],
                  )
                }
                className={`flex w-full items-center gap-3 rounded-xl border p-3.5 text-left text-sm font-medium transition-colors cursor-pointer ${
                  done
                    ? 'border-teal-600/40 bg-teal-50/85 text-[#0f766e]'
                    : 'border-sky-900/12 bg-white text-[#0b1f33] hover:bg-sky-50/60'
                }`}
              >
                <CheckCircle2
                  className={`h-5 w-5 shrink-0 ${done ? 'text-[#0f766e]' : 'text-slate-300'}`}
                  aria-hidden="true"
                />
                <span className={done ? 'line-through' : ''}>{goal.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
