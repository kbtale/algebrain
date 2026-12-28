import { useEffect, useState } from 'react';
import { Button } from '@ui-sdk/react/button';
import { CheckCircle2, Pause, Play, RotateCcw } from 'lucide-react';

interface FocusTimerProps {
  sessionsCompleted: number;
  totalMinutes: number;
  onSessionComplete: (minutes: number) => void;
}

const PRESETS = [
  { label: '15m', minutes: 15 },
  { label: '25m', minutes: 25 },
  { label: '50m', minutes: 50 },
  { label: '5m break', minutes: 5 },
];

const DAILY_GOALS = [
  { id: 'g-lesson', label: 'Read one lesson and mental trick' },
  { id: 'g-solver', label: 'Solve five practice problems' },
  { id: 'g-sprint', label: 'Complete one 60-second sprint' },
  { id: 'g-cards', label: 'Review ten flashcards' },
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
      <section className="space-y-5 text-center">
        <h3 className="text-sm font-semibold aero-ink">Focus timer</h3>

        <div className="flex flex-wrap justify-center gap-1.5">
          {PRESETS.map((p) => (
            <Button
              key={p.label}
              onClick={() => selectPreset(p.minutes)}
              className={`min-h-11 rounded-xl px-4 py-2 text-xs font-semibold tabular-nums cursor-pointer ${
                selectedMinutes === p.minutes ? 'aero-btn-primary' : 'aero-btn-glass'
              }`}
            >
              {p.label}
            </Button>
          ))}
        </div>

        <div className="aero-tinted rounded-2xl border py-8">
          <div className="font-mono text-5xl font-bold tracking-tight aero-ink tabular-nums sm:text-6xl">
            {mm}:{ss}
          </div>
          <div className="mt-2 flex flex-wrap items-center justify-center gap-4 text-xs font-semibold aero-muted tabular-nums">
            <span>
              Sessions <strong className="aero-emerald">{sessionsCompleted}</strong>
            </span>
            <span>
              Total <strong className="aero-accent">{totalMinutes} min</strong>
            </span>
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
                Pause timer
              </>
            ) : (
              <>
                <Play className="h-4 w-4" aria-hidden="true" />
                {secondsLeft === selectedMinutes * 60 ? 'Start timer' : 'Resume timer'}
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
            Reset timer
          </Button>
        </div>
      </section>

      <section className="space-y-4 border-t aero-divider pt-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold aero-ink">Daily checklist</h3>
          <span className="text-xs font-semibold aero-emerald tabular-nums">
            {checkedGoals.length}/{DAILY_GOALS.length}
          </span>
        </div>

        <div className="space-y-2">
          {DAILY_GOALS.map((goal) => {
            const done = checkedGoals.includes(goal.id);
            return (
              <button
                key={goal.id}
                type="button"
                aria-pressed={done}
                onClick={() =>
                  setCheckedGoals((prev) =>
                    prev.includes(goal.id)
                      ? prev.filter((id) => id !== goal.id)
                      : [...prev, goal.id],
                  )
                }
                className={`flex min-h-11 w-full items-center gap-3 rounded-xl border p-3.5 text-left text-sm font-medium cursor-pointer ${
                  done ? 'aero-callout-emerald aero-emerald' : 'aero-surface aero-ink aero-row-btn'
                }`}
              >
                <CheckCircle2
                  className={`h-5 w-5 shrink-0 ${done ? 'aero-emerald' : 'opacity-40'}`}
                  aria-hidden="true"
                />
                <span className={done ? 'line-through' : ''}>{goal.label}</span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
